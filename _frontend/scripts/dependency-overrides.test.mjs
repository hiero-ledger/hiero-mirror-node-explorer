// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import semver from 'semver'

import {
  OverridesError,
  collectEdges,
  diffLockVersions,
  diffOverrides,
  generateOverrides,
  ineffectiveManualOverrides,
  requestedRange,
  splitKey,
  unpinnedDirectDependencies,
} from './dependency-overrides.mjs'

const lockOf = (packages) => ({ lockfileVersion: 3, packages })

// The version npm would give an edge under the generated overrides, for the simple trees used
// here: a rule nested under the parent's pin wins, otherwise the first matching top-level key.
// "$name" refers to the direct dependency's version.
function effectiveSpec(packageJson, overrides, edge) {
  const direct = { ...packageJson.dependencies, ...packageJson.devDependencies }
  const resolve = (value) => (value?.startsWith('$') ? direct[value.slice(1)] : value)
  const matches = (key, name) => {
    const { name: keyName, keySpec } = splitKey(key)
    return keyName === name && (keySpec === '*' || edge.range === null || semver.intersects(edge.range, keySpec))
  }
  const valueOf = (rule) => resolve(typeof rule === 'string' ? rule : rule['.'])
  if (!edge.isRoot) {
    const parentKey = Object.keys(overrides).find((key) => {
      const rule = overrides[key]
      return matches(key, edge.fromName) && valueOf(rule) === edge.fromVersion
    })
    const parentRule = parentKey && overrides[parentKey]
    if (typeof parentRule === 'object' && Object.hasOwn(parentRule, edge.name)) {
      return parentRule[edge.name]
    }
  }
  const key = Object.keys(overrides).find((candidate) => matches(candidate, edge.name))
  return key === undefined ? undefined : valueOf(overrides[key])
}

function assertReproduces(packageJson, lock) {
  const overrides = generateOverrides(packageJson, lock)
  for (const edge of collectEdges(lock)) {
    assert.equal(effectiveSpec(packageJson, overrides, edge), edge.version, `${edge.from || '<root>'} -> ${edge.name}@${edge.range}`)
  }
  return overrides
}

describe('requestedRange', () => {
  it('returns ranges and versions as they are', () => {
    assert.equal(requestedRange('a', '^1.2.3'), '^1.2.3')
    assert.equal(requestedRange('a', '1.2.3'), '1.2.3')
  })
  it('reads the range of an npm alias', () => {
    assert.equal(requestedRange('a', 'npm:@scope/b@1.17.0'), '1.17.0')
    assert.equal(requestedRange('a', 'npm:b@>=7.1.0-beta <7.1.0-dev'), '>=7.1.0-beta <7.1.0-dev')
    assert.equal(requestedRange('a', 'npm:b'), '*')
  })
  it('treats an empty spec as any version and a dist-tag as unknown', () => {
    assert.equal(requestedRange('a', ''), '*')
    assert.equal(requestedRange('a', 'latest'), null)
  })
  it('rejects git and file specs', () => {
    assert.throws(() => requestedRange('a', 'github:owner/repo'), OverridesError)
    assert.throws(() => requestedRange('a', 'file:../a'), OverridesError)
  })
})

describe('generateOverrides', () => {
  it('pins a single installed version with a plain key', () => {
    const lock = lockOf({
      '': { dependencies: { app: '1.0.0' } },
      'node_modules/app': { version: '1.0.0', dependencies: { util: '^2.0.0' } },
      'node_modules/util': { version: '2.3.4' },
    })
    assert.deepEqual(assertReproduces({ dependencies: { app: '1.0.0' } }, lock), { app: '$app', util: '2.3.4' })
  })

  it('separates majors with version bands', () => {
    const lock = lockOf({
      '': { dependencies: { a: '1.0.0', b: '1.0.0' } },
      'node_modules/a': { version: '1.0.0', dependencies: { ws: '^7.4.0' } },
      'node_modules/a/node_modules/ws': { version: '7.5.15' },
      'node_modules/b': { version: '1.0.0', dependencies: { ws: '^8.0.0' } },
      'node_modules/ws': { version: '8.23.2' },
    })
    const overrides = assertReproduces({ dependencies: { a: '1.0.0', b: '1.0.0' } }, lock)
    assert.equal(overrides['ws@8.x'], '8.23.2')
    assert.equal(overrides['ws@7.x'], '7.5.15')
  })

  it('pins a version forced outside the requested range', () => {
    const lock = lockOf({
      '': { dependencies: { a: '1.0.0' } },
      'node_modules/a': { version: '1.0.0', dependencies: { qs: '~6.5.0' } },
      'node_modules/qs': { version: '6.16.1' },
    })
    assert.equal(assertReproduces({ dependencies: { a: '1.0.0' } }, lock).qs, '6.16.1')
  })

  it('nests a rule under the parent when two dependents request the same range', () => {
    // picomatch: tinyglobby and @vue/language-core both request ^4.0.4 but have 4.0.5 and 4.0.7.
    const lock = lockOf({
      '': { dependencies: { tinyglobby: '1.0.0', 'language-core': '1.0.0', vite: '1.0.0' } },
      'node_modules/tinyglobby': { version: '1.0.0', dependencies: { picomatch: '^4.0.4' } },
      'node_modules/tinyglobby/node_modules/picomatch': { version: '4.0.5' },
      'node_modules/language-core': { version: '1.0.0', dependencies: { picomatch: '^4.0.4' } },
      'node_modules/vite': { version: '1.0.0', dependencies: { picomatch: '^4.0.7' } },
      'node_modules/picomatch': { version: '4.0.7' },
    })
    const overrides = assertReproduces({ dependencies: { tinyglobby: '1.0.0', 'language-core': '1.0.0', vite: '1.0.0' } }, lock)
    const nested = Object.values(overrides).filter((rule) => typeof rule === 'object')
    assert.equal(nested.length, 1)
  })

  it('never gives two versions the same key', () => {
    // lru-cache: ^11.2.7 resolved to 11.5.2 while ^11.0.0 and ^11.6.0 resolved to 11.6.0.
    const lock = lockOf({
      '': { dependencies: { unstorage: '1.0.0', 'path-scurry': '1.0.0', jsdom: '1.0.0', babel: '1.0.0' } },
      'node_modules/unstorage': { version: '1.0.0', dependencies: { 'lru-cache': '^11.2.7' } },
      'node_modules/unstorage/node_modules/lru-cache': { version: '11.5.2' },
      'node_modules/path-scurry': { version: '1.0.0', dependencies: { 'lru-cache': '^11.0.0' } },
      'node_modules/path-scurry/node_modules/lru-cache': { version: '11.6.0' },
      'node_modules/jsdom': { version: '1.0.0', dependencies: { 'lru-cache': '^11.6.0' } },
      'node_modules/jsdom/node_modules/lru-cache': { version: '11.6.0' },
      'node_modules/babel': { version: '1.0.0', dependencies: { 'lru-cache': '^5.1.1' } },
      'node_modules/lru-cache': { version: '5.1.1' },
    })
    assertReproduces({ dependencies: { unstorage: '1.0.0', 'path-scurry': '1.0.0', jsdom: '1.0.0', babel: '1.0.0' } }, lock)
  })

  it('pins an alias by the name it is requested under, with an alias value', () => {
    const lock = lockOf({
      '': { dependencies: { sdk: '1.0.0', 'new-sdk': '2.0.0' } },
      'node_modules/sdk': { version: '1.0.0', dependencies: { '@hiero-ledger/cryptography': 'npm:@hashgraph/cryptography@1.17.0' } },
      'node_modules/sdk/node_modules/@hiero-ledger/cryptography': { name: '@hashgraph/cryptography', version: '1.17.0' },
      'node_modules/new-sdk': { version: '2.0.0', dependencies: { '@hiero-ledger/cryptography': '^2.0.0' } },
      'node_modules/@hiero-ledger/cryptography': { version: '2.1.0' },
    })
    const overrides = assertReproduces({ dependencies: { sdk: '1.0.0', 'new-sdk': '2.0.0' } }, lock)
    assert.equal(overrides['@hiero-ledger/cryptography@1.x'], 'npm:@hashgraph/cryptography@1.17.0')
    assert.equal(overrides['@hiero-ledger/cryptography@2.x'], '2.1.0')
    assert.equal(Object.hasOwn(overrides, '@hashgraph/cryptography'), false)
  })

  it('refers to direct dependencies with $name so npm accepts the override', () => {
    const lock = lockOf({
      '': { dependencies: { vue: '3.5.47' } },
      'node_modules/vue': { version: '3.5.47' },
      'node_modules/lib': { version: '1.0.0', dependencies: { vue: '^3.0.0' } },
    })
    assert.equal(assertReproduces({ dependencies: { vue: '3.5.47' } }, lock).vue, '$vue')
  })

  it('is deterministic', () => {
    const lock = lockOf({
      '': { dependencies: { a: '1.0.0' } },
      'node_modules/a': { version: '1.0.0', dependencies: { b: '^1.0.0', c: '^2.0.0' } },
      'node_modules/b': { version: '1.2.0' },
      'node_modules/c': { version: '2.0.1' },
    })
    const packageJson = { dependencies: { a: '1.0.0' } }
    assert.equal(JSON.stringify(generateOverrides(packageJson, lock)), JSON.stringify(generateOverrides(packageJson, lock)))
  })
})

describe('checks', () => {
  it('flags direct dependencies that are not exact versions', () => {
    const problems = unpinnedDirectDependencies({ dependencies: { a: '1.0.0', b: '^1.0.0' }, devDependencies: { c: '~2.0.0' } })
    assert.equal(problems.length, 2)
  })

  it('flags a hand-written override that is no longer in effect', () => {
    const lock = lockOf({
      '': { dependencies: { a: '1.0.0' } },
      'node_modules/a': { version: '1.0.0', dependencies: { ws: '^8.0.0' } },
      'node_modules/ws': { version: '8.20.0' },
    })
    assert.equal(ineffectiveManualOverrides({ 'ws@>=8.0.0': '8.23.2' }, lock).length, 1)
    assert.deepEqual(ineffectiveManualOverrides({ 'ws@>=8.0.0': '8.20.0', 'ws@<8.0.0': '7.5.15' }, lock), [])
  })

  it('reports missing, changed, extra and reordered overrides', () => {
    assert.deepEqual(diffOverrides({ a: '1', b: '2' }, { b: '2', a: '1' }), ['  the keys are in the wrong order (npm applies the first matching key)'])
    assert.equal(diffOverrides({ a: '1', b: '2' }, { a: '3', c: '4' }).length, 3)
    assert.deepEqual(diffOverrides({ a: { '.': '1', b: '2' } }, { a: { '.': '1', b: '2' } }), [])
  })

  it('reports packages whose resolved version changed', () => {
    const before = lockOf({ '': {}, 'node_modules/a': { version: '1.0.0' }, 'node_modules/b': { version: '1.0.0' } })
    const after = lockOf({ '': {}, 'node_modules/a': { version: '1.0.1' } })
    assert.deepEqual(diffLockVersions(before, after), ['  node_modules/a: 1.0.0 -> 1.0.1', '  node_modules/b: 1.0.0 -> (none)'])
  })
})
