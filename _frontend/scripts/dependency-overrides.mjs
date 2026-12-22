// SPDX-License-Identifier: Apache-2.0
//
// Pins every direct and indirect npm dependency to the exact version recorded in
// package-lock.json, through the "overrides" field of package.json.
//
// Two files hold overrides:
//
//   dependency-overrides.json  The overrides maintainers add by hand, e.g. to force a patched
//                              version of a vulnerable transitive dependency. Edit this file.
//   package.json "overrides"   Generated: an exact pin for every installed package, reproducing
//                              package-lock.json. Never edit it by hand.
//
// Commands (run from _frontend/ with the Node.js version CI uses):
//
//   npm run deps:update  After changing a version in package.json or dependency-overrides.json:
//                        resolves the lockfile with only the hand-written overrides, then pins it.
//   npm run deps:pin     Regenerates the pins from the current package-lock.json.
//   npm run deps:check   CI gate: fails if a direct dependency is not an exact version, if the
//                        pins do not match package-lock.json, if a hand-written override is not
//                        in effect, or if `npm ls` reports a problem.
//
// npm applies an override to a dependency when the override key's range intersects the range
// the dependent requested; the first matching key, in object order, wins
// (@npmcli/arborist OverrideSet.getEdgeRule). Where several versions of a package are installed,
// keys and their order are chosen so that each dependency keeps the version it has today. A
// dependency no top-level key can express (two dependents request the same range but got
// different versions) is pinned by a rule nested under its parent's pin. npm itself is the final
// judge: `pin` re-resolves the lockfile and requires the same versions, and `check` runs `npm ls`.

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import semver from 'semver'

export const MANUAL_OVERRIDES_FILE = 'dependency-overrides.json'

export class OverridesError extends Error {}

// ---------------------------------------------------------------------------------------------
// Lockfile model
// ---------------------------------------------------------------------------------------------

const NODE_MODULES = 'node_modules/'

// The name a package is installed and requested under: its node_modules folder. An aliased
// dependency ("foo": "npm:bar@1.2.3") is installed as foo but is the package bar.
function folderName(location) {
  return location.slice(location.lastIndexOf(NODE_MODULES) + NODE_MODULES.length)
}

// What an override must name to install the package found at a location: its version, or an
// alias spec when the folder holds a different package.
function installedSpec(location, meta) {
  const name = folderName(location)
  return meta.name && meta.name !== name ? `npm:${meta.name}@${meta.version}` : meta.version
}

// The semver version of an installed spec.
function specVersion(spec) {
  return spec.startsWith('npm:') ? spec.slice(spec.lastIndexOf('@') + 1) : spec
}

// Returns the range an edge requested, or null for specs npm cannot compare (dist-tags):
// npm applies any override with a matching name to those.
export function requestedRange(name, rawSpec) {
  let spec = rawSpec.trim()
  if (spec.startsWith('npm:')) {
    const aliased = spec.slice('npm:'.length)
    const at = aliased.lastIndexOf('@')
    spec = at > 0 ? aliased.slice(at + 1) : ''
  }
  if (spec === '') {
    return '*'
  }
  if (semver.validRange(spec, { loose: true }) !== null) {
    return spec
  }
  if (/^[a-z][\w.-]*$/i.test(spec)) {
    return null // dist-tag, e.g. "latest"
  }
  throw new OverridesError(`Unsupported dependency spec ${name}@${rawSpec}: only registry ranges, versions and tags are supported`)
}

// Resolves a dependency the way Node.js and npm do: the nearest node_modules up the tree.
function resolveLocation(packages, fromLocation, name) {
  let base = fromLocation
  for (;;) {
    const candidate = (base ? `${base}/` : '') + NODE_MODULES + name
    if (packages[candidate] && !packages[candidate].link) {
      return candidate
    }
    if (!base) {
      return null
    }
    const parent = base.lastIndexOf(`/${NODE_MODULES}`)
    base = parent === -1 ? '' : base.slice(0, parent)
  }
}

// Every dependency edge of the installed tree.
export function collectEdges(lock) {
  const packages = lock.packages ?? {}
  const edges = []
  for (const [location, meta] of Object.entries(packages)) {
    if (meta.link) {
      continue
    }
    const isRoot = location === ''
    const groups = [meta.dependencies, meta.optionalDependencies, meta.peerDependencies]
    if (isRoot) {
      groups.push(meta.devDependencies)
    }
    for (const group of groups) {
      for (const [name, rawSpec] of Object.entries(group ?? {})) {
        const to = resolveLocation(packages, location, name)
        if (to === null) {
          continue // optional dependency or peer that is not installed
        }
        edges.push({
          from: location,
          fromName: isRoot ? null : folderName(location),
          fromVersion: isRoot ? null : installedSpec(location, meta),
          isRoot,
          name,
          range: requestedRange(name, rawSpec),
          to,
          version: installedSpec(to, packages[to]),
        })
      }
    }
  }
  return edges
}

// Map of package name -> installed specs (see installedSpec) at any location.
export function lockVersions(lock) {
  const versions = new Map()
  for (const [location, meta] of Object.entries(lock.packages ?? {})) {
    if (!location || meta.link) {
      continue
    }
    const name = folderName(location)
    if (!versions.has(name)) {
      versions.set(name, new Set())
    }
    versions.get(name).add(installedSpec(location, meta))
  }
  return versions
}

// ---------------------------------------------------------------------------------------------
// Override matching, as implemented by @npmcli/arborist OverrideSet.getEdgeRule
// ---------------------------------------------------------------------------------------------

export function splitKey(key) {
  const at = key.indexOf('@', 1)
  return at === -1 ? { name: key, keySpec: '*' } : { name: key.slice(0, at), keySpec: key.slice(at + 1) || '*' }
}

function keyMatches(keySpec, range) {
  if (keySpec === '*' || range === null) {
    return true
  }
  return semver.intersects(range, keySpec)
}

// ---------------------------------------------------------------------------------------------
// Pin generation
// ---------------------------------------------------------------------------------------------

const compareSpecs = (a, b) => semver.rcompare(specVersion(a), specVersion(b)) || a.localeCompare(b)

function versionBand(spec) {
  const { major, minor, patch } = semver.parse(specVersion(spec))
  if (major > 0) return `${major}.x`
  if (minor > 0) return `0.${minor}.x`
  return `0.0.${patch}`
}

// Candidate key ranges for the rule installing `spec`. Packages with many installed versions get
// fewer candidates to keep the search small.
function keyCandidates(spec, edges, versionCount) {
  const candidates = [versionBand(spec), specVersion(spec)]
  const ranges = [...new Set(edges.filter((edge) => edge.version === spec).map((edge) => edge.range))]
  if (versionCount < 5 && ranges.length > 0 && !ranges.includes(null)) {
    candidates.push(ranges.join(' || '))
  }
  return [...new Set(candidates)]
}

function* product(choices, index = 0, current = []) {
  if (index === choices.length) {
    yield current
    return
  }
  for (const choice of choices[index]) {
    yield* product(choices, index + 1, [...current, choice])
  }
}

function* permutations(items) {
  if (items.length <= 1) {
    yield items
    return
  }
  for (let i = 0; i < items.length; i++) {
    for (const rest of permutations([...items.slice(0, i), ...items.slice(i + 1)])) {
      yield [items[i], ...rest]
    }
  }
}

// Chooses top-level rules for one package so that as many edges as possible resolve through them
// to their current version. Returns { rules: [{ keySpec, value }], nested: [edge] } where `nested`
// lists the edges that need a rule under their parent's pin.
export function planPackage(name, versions, edges) {
  const sorted = [...versions].sort(compareSpecs)
  if (sorted.length === 1) {
    return { rules: [{ keySpec: '*', value: sorted[0] }], nested: [] }
  }

  const candidates = sorted.map((spec) => keyCandidates(spec, edges, sorted.length))
  const matchCache = new Map()
  const matches = (keySpec, edgeIndex) => {
    const id = `${keySpec}\u0000${edgeIndex}`
    if (!matchCache.has(id)) {
      matchCache.set(id, keyMatches(keySpec, edges[edgeIndex].range))
    }
    return matchCache.get(id)
  }

  let best = null
  for (const keys of product(candidates)) {
    if (new Set(keys).size !== keys.length) {
      continue // each rule becomes an object key, so two versions cannot share one
    }
    for (const order of permutations(sorted.map((_, index) => index))) {
      const nested = []
      let feasible = true
      edges.forEach((edge, edgeIndex) => {
        const first = order.find((versionIndex) => matches(keys[versionIndex], edgeIndex))
        if (first === undefined || sorted[first] !== edge.version) {
          if (edge.isRoot) {
            feasible = false // a direct dependency cannot be nested
          }
          nested.push(edge)
        }
      })
      if (feasible && (best === null || nested.length < best.nested.length)) {
        best = { rules: order.map((versionIndex) => ({ keySpec: keys[versionIndex], value: sorted[versionIndex] })), nested }
        if (nested.length === 0) {
          return best
        }
      }
    }
  }
  if (best === null) {
    throw new OverridesError(`Cannot pin ${name} (${sorted.join(', ')}): its direct dependency cannot be pinned`)
  }
  return best
}

const overrideKey = (name, keySpec) => (keySpec === '*' ? name : `${name}@${keySpec}`)

// Returns the generated "overrides" object for package.json.
export function generateOverrides(packageJson, lock) {
  const direct = { ...packageJson.dependencies, ...packageJson.devDependencies, ...packageJson.optionalDependencies }
  const edges = collectEdges(lock)
  const edgesByName = Map.groupBy(edges, (edge) => edge.name)

  const selfDependent = edges.filter((edge) => edge.fromName === edge.name)
  if (selfDependent.length > 0) {
    // npm checks a node's own override first for dependencies on its own name; not modelled.
    throw new OverridesError(`Packages depending on their own name are not supported: ${selfDependent.map((edge) => edge.from).join(', ')}`)
  }

  const plans = new Map()
  const versionsByName = lockVersions(lock)
  for (const name of [...versionsByName.keys()].sort()) {
    plans.set(name, planPackage(name, versionsByName.get(name), edgesByName.get(name) ?? []))
  }

  const overrides = {}
  const keyOfVersion = new Map()
  for (const [name, plan] of plans) {
    for (const rule of plan.rules) {
      const key = overrideKey(name, rule.keySpec)
      keyOfVersion.set(`${name}@${rule.value}`, key)
      // npm rejects an override that changes a direct dependency's spec, unless it is a "$name"
      // reference to that spec (EOVERRIDE).
      const isDirectVersion = Object.hasOwn(direct, name) && direct[name] === rule.value
      overrides[key] = isDirectVersion ? `$${name}` : rule.value
    }
  }

  // Nest each remaining edge under the pin its parent is installed through.
  const nestedTargets = new Set([...plans.values()].flatMap((plan) => plan.nested.map((edge) => edge.to)))
  for (const plan of plans.values()) {
    for (const edge of plan.nested) {
      if (nestedTargets.has(edge.from)) {
        throw new OverridesError(`Cannot pin ${edge.name} for ${edge.from}: its parent is itself pinned by a nested override`)
      }
      const parentKey = keyOfVersion.get(`${edge.fromName}@${edge.fromVersion}`)
      const parentRule = overrides[parentKey]
      const nestedRules = typeof parentRule === 'string' ? { '.': parentRule } : parentRule
      if (Object.hasOwn(nestedRules, edge.name) && nestedRules[edge.name] !== edge.version) {
        throw new OverridesError(
          `Cannot pin ${edge.name} under "${parentKey}": installed copies of ${edge.fromName}@${edge.fromVersion} use ${nestedRules[edge.name]} and ${edge.version}`)
      }
      nestedRules[edge.name] = edge.version
      overrides[parentKey] = nestedRules
    }
  }
  return overrides
}

// ---------------------------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------------------------

export function unpinnedDirectDependencies(packageJson) {
  const problems = []
  for (const group of ['dependencies', 'devDependencies', 'optionalDependencies']) {
    for (const [name, spec] of Object.entries(packageJson[group] ?? {})) {
      if (semver.valid(spec) === null) {
        problems.push(`${group}.${name} is "${spec}", not an exact version`)
      }
    }
  }
  return problems
}

// Hand-written overrides must still be in effect: every dependency a rule matches first must
// resolve to the version the rule names.
export function ineffectiveManualOverrides(manual, lock) {
  const rulesByName = new Map()
  for (const [key, value] of Object.entries(manual)) {
    if (typeof value !== 'string') {
      throw new OverridesError(`${MANUAL_OVERRIDES_FILE}: nested override "${key}" is not supported`)
    }
    const { name, keySpec } = splitKey(key)
    if (!rulesByName.has(name)) {
      rulesByName.set(name, [])
    }
    rulesByName.get(name).push({ key, keySpec, value })
  }
  const problems = []
  for (const edge of collectEdges(lock)) {
    const rule = rulesByName.get(edge.name)?.find((candidate) => keyMatches(candidate.keySpec, edge.range))
    if (rule && !rule.value.startsWith('$') && rule.value !== edge.version) {
      problems.push(`"${rule.key}": "${rule.value}" is not in effect: ${edge.from || '<root>'} resolves ${edge.name} to ${edge.version}`)
    }
  }
  return problems
}

export function diffOverrides(expected, actual) {
  const lines = []
  for (const [key, value] of Object.entries(expected)) {
    if (!Object.hasOwn(actual, key)) {
      lines.push(`  missing  "${key}": ${JSON.stringify(value)}`)
    } else if (JSON.stringify(actual[key]) !== JSON.stringify(value)) {
      lines.push(`  changed  "${key}": ${JSON.stringify(actual[key])} should be ${JSON.stringify(value)}`)
    }
  }
  for (const key of Object.keys(actual)) {
    if (!Object.hasOwn(expected, key)) {
      lines.push(`  extra    "${key}"`)
    }
  }
  if (lines.length === 0 && JSON.stringify(Object.keys(expected)) !== JSON.stringify(Object.keys(actual))) {
    lines.push('  the keys are in the wrong order (npm applies the first matching key)')
  }
  return lines
}

// Returns "location: old -> new" lines for packages whose resolved version changed.
export function diffLockVersions(before, after) {
  const versions = (lock) => Object.fromEntries(Object.entries(lock.packages ?? {}).filter(([location]) => location).map(([location, meta]) => [location, meta.version]))
  const a = versions(before)
  const b = versions(after)
  const lines = []
  for (const location of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) {
    if (a[location] !== b[location]) {
      lines.push(`  ${location}: ${a[location] ?? '(none)'} -> ${b[location] ?? '(none)'}`)
    }
  }
  return lines
}

// ---------------------------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------------------------

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function writePackageJson(file, packageJson) {
  fs.writeFileSync(file, `${JSON.stringify(packageJson, null, 2)}\n`)
}

function npmLockOnlyInstall(dir) {
  execFileSync('npm', ['install', '--package-lock-only', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: dir, stdio: 'inherit' })
}

function npmLsProblems(dir) {
  try {
    execFileSync('npm', ['ls', '--all', '--package-lock-only'], { cwd: dir, stdio: ['ignore', 'ignore', 'pipe'] })
    return null
  } catch (error) {
    return String(error.stderr).trim()
  }
}

function pin(dir) {
  const packageFile = path.join(dir, 'package.json')
  const lockFile = path.join(dir, 'package-lock.json')
  const originalPackage = fs.readFileSync(packageFile, 'utf8')
  const originalLock = fs.readFileSync(lockFile, 'utf8')
  const packageJson = JSON.parse(originalPackage)
  const lockBefore = JSON.parse(originalLock)
  packageJson.overrides = generateOverrides(packageJson, lockBefore)

  try {
    writePackageJson(packageFile, packageJson)
    // npm re-resolves the tree with the pins: every package must keep its version.
    npmLockOnlyInstall(dir)
    const changed = diffLockVersions(lockBefore, readJson(lockFile))
    if (changed.length > 0) {
      throw new OverridesError(`The generated overrides do not reproduce package-lock.json:\n${changed.join('\n')}`)
    }
    const lsProblems = npmLsProblems(dir)
    if (lsProblems !== null) {
      throw new OverridesError(`npm ls reports problems with the generated overrides:\n${lsProblems}`)
    }
  } catch (error) {
    fs.writeFileSync(packageFile, originalPackage)
    fs.writeFileSync(lockFile, originalLock)
    throw error
  }
  console.log(`Pinned ${Object.keys(packageJson.overrides).length} overrides in package.json.`)
}

function update(dir) {
  const packageFile = path.join(dir, 'package.json')
  const packageJson = readJson(packageFile)
  packageJson.overrides = readJson(path.join(dir, MANUAL_OVERRIDES_FILE))
  writePackageJson(packageFile, packageJson)
  npmLockOnlyInstall(dir)
  pin(dir)
}

function check(dir) {
  const packageJson = readJson(path.join(dir, 'package.json'))
  const lock = readJson(path.join(dir, 'package-lock.json'))
  const problems = []

  problems.push(...unpinnedDirectDependencies(packageJson))
  problems.push(...ineffectiveManualOverrides(readJson(path.join(dir, MANUAL_OVERRIDES_FILE)), lock))

  const drift = diffOverrides(generateOverrides(packageJson, lock), packageJson.overrides ?? {})
  if (drift.length > 0) {
    problems.push(`package.json "overrides" does not match package-lock.json:\n${drift.join('\n')}`)
  }

  const lsProblems = npmLsProblems(dir)
  if (lsProblems !== null) {
    problems.push(`npm ls reports problems:\n${lsProblems}`)
  }

  if (problems.length > 0) {
    console.error(problems.map((problem) => `error: ${problem}`).join('\n'))
    console.error('\nRun `npm run deps:update` and commit package.json and package-lock.json.')
    process.exitCode = 1
    return
  }
  console.log(`All ${Object.keys(packageJson.overrides).length} dependency overrides match package-lock.json.`)
}

const COMMANDS = { check, pin, update }

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command] = process.argv.slice(2)
  if (!Object.hasOwn(COMMANDS, command)) {
    console.error(`usage: node scripts/dependency-overrides.mjs <${Object.keys(COMMANDS).join('|')}>`)
    process.exit(2)
  }
  try {
    COMMANDS[command](path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'))
  } catch (error) {
    if (!(error instanceof OverridesError)) {
      throw error
    }
    console.error(`error: ${error.message}`)
    process.exit(1)
  }
}
