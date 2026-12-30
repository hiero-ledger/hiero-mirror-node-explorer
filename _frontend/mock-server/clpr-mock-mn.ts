// SPDX-License-Identifier: Apache-2.0

// Mock of the Mirror Node REST API, limited to the CLPR endpoints: GET /api/v1/clpr/channels,
// /api/v1/clpr/channels/{channelId}/connectors, /api/v1/clpr/channels/{channelId}/messages,
// /api/v1/clpr/configuration and /api/v1/clpr/endpoint-manifest.
// Every other request is forwarded to a real Mirror Node REST API.
//
// - Response shape and query parameters: the OpenAPI of the Mirror Node, `main` branch,
//   https://github.com/hiero-ledger/hiero-mirror-node/blob/main/rest/api/v1/openapi.yml (getClprChannels, getClprConnectors, getClprMessages, getClprLedgerConfiguration, getClprEndpointManifest).
// - Data: the CHANNELS of proposals/clpr-explorer-mockup-v3.html (the pending registrations are not exposed anymore).
//
// No dependency: Node runs this TypeScript file directly (type stripping, Node >= 22.18).
//
//   npm run mock:mn                                           (listens on 8080, forwards to testnet)
//   npm run mock:mn -- --port 8081 --target https://mainnet-public.mirrornode.hedera.com
//   npm run mock:mn -- --https                                (for Safari, see below)
//
// Safari blocks a page served over https (the Explorer dev server) from calling http://localhost. With --https, the
// mock serves a self-signed certificate (generated once with openssl in the temp directory): open
// https://localhost:8080/api/v1/clpr/channels once in Safari to accept it, and use https://localhost:8080/ as `url`.
//
// Then declare a network whose `url` is http://localhost:8080/ in the Explorer networks configuration.
//
// Not in the OpenAPI, so decided here:
// - The pagination of `links.next`: the spec does not define it, the mock uses a private `cursor` parameter.
// - The `timestamp` parameter without `channel.id` / `connector.id`: applied to every item, each one returning its state
//   at that time. For configuration and endpoint-manifest, it is applied to the consensus timestamp of the records.
// - An unknown channel in the connectors or messages path returns an empty list.
// - The messages: a Control message has a null message_data (the mockup key/value pairs are not exposed), and a sender
//   is the long-zero address of the account of the mockup.
// - A state is only known from the last change shown by the mockup (`since`, `changed`): as-of a time before it, the
//   item is not returned, even if it was created earlier.
// - The mockup has no value for some fields (salt, channel_context, proofs, peer_verifier, the connector keys and salts, configuration_timestamp, the peer max_local/max_peer
//   endpoints): they are invented or null. The account and TLS certificate of the endpoints are invented too.

import type {IncomingMessage, ServerResponse} from "node:http"
import http from "node:http"
import https from "node:https"
import {execFileSync} from "node:child_process"
import fs from "node:fs"
import {createHash} from "node:crypto"
import os from "node:os"
import path from "node:path"

//
// Command line
//

const args = process.argv.slice(2)
const option = (name: string, fallback: string): string => {
    const i = args.indexOf("--" + name)
    return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback
}
const PORT = Number(option("port", process.env.MOCK_MN_PORT ?? "8080"))
const HTTPS = args.includes("--https")
const TARGET = new URL(option("target", process.env.MOCK_MN_TARGET ?? "https://testnet.mirrornode.hedera.com"))

//
// Mock data, from the mockup
//

type ChannelStatus = "ACTIVE" | "PAUSED" | "CLOSING" | "DRAINED" | "CLOSED"

interface Throttles { // As in the mockup: payload in KB and sync in MB
    msgs: number, payloadKb: number, gas: number, depth: number, syncMb: number
}

interface Queue {
    next: number, acked: number, received: number
}

interface PastState {
    status: ChannelStatus, since: string, queue: Queue, anchor: string, anchorId: string
}

interface MockChannel {
    key: string, chain: string, status: ChannelStatus, since: string, created: string
    verifier: string | null, fingerprint: string
    queue: Queue, hashes: { out: string, in: string }, anchor: string, anchorId: string
    peer: { throttles: Throttles | null, manifestVersion: number, manifest: string[] }
    past: PastState[]
}

const MOCK_CHANNELS: MockChannel[] = [
    {
        key: "1a2b3c4d", chain: "eip155:1", status: "ACTIVE", since: "2026-10-28 08:15", created: "2026-09-20 14:05",
        verifier: "0.0.12085967", fingerprint: "0x55aa…bb01",
        queue: {next: 1245, acked: 1240, received: 998}, hashes: {out: "0x6f1a…e02c", in: "0x3b77…c1d9"},
        anchor: "0x77aa…bbcc", anchorId: "0x9f8e…7a61",
        peer: {
            throttles: {msgs: 500, payloadKb: 32, gas: 3000000, depth: 1000, syncMb: 4},
            manifestVersion: 4, manifest: ["34.72.10.5:50212", "34.72.10.6:50212"]
        },
        past: [{
            status: "ACTIVE", since: "2026-09-20 14:05", queue: {next: 1120, acked: 1118, received: 912},
            anchor: "0x66aa…0f12", anchorId: "0x51c0…9e77"
        }]
    },
    {
        key: "2f918e02", chain: "eip155:137", status: "PAUSED", since: "2026-11-10 03:12", created: "2026-09-12 09:30",
        verifier: null, fingerprint: "0x7d20…4402",
        queue: {next: 499, acked: 488, received: 481}, hashes: {out: "0x2c90…77ab", in: "0x84e1…05d3"},
        anchor: "0x1d2e…3f40", anchorId: "0x42b7…c910",
        peer: {
            throttles: {msgs: 200, payloadKb: 16, gas: 2000000, depth: 500, syncMb: 2},
            manifestVersion: 2, manifest: ["147.75.1.20:50212"]
        },
        past: [{
            status: "ACTIVE", since: "2026-09-12 09:30", queue: {next: 492, acked: 488, received: 481},
            anchor: "0x1d2e…3f40", anchorId: "0x42b7…c910"
        }]
    },
    {
        key: "5b609f3e", chain: "hedera:testnet", status: "ACTIVE", since: "2026-09-25 10:00", created: "2026-09-25 10:00",
        verifier: null, fingerprint: "0x0a0b…0c0d",
        queue: {next: 8781, acked: 8780, received: 8765}, hashes: {out: "0x90ab…12cd", in: "0xe4f5…6071"},
        anchor: "0x5566…7788", anchorId: "0x99aa…bbcc",
        peer: {throttles: null, manifestVersion: 1, manifest: ["3.18.4.9:50212"]},
        past: []
    },
    {
        key: "7c10aa21", chain: "eip155:1", status: "CLOSING", since: "2026-11-09 06:00", created: "2026-10-05 12:00",
        verifier: "0.0.601", fingerprint: "0x31f2…9a10",
        queue: {next: 205, acked: 201, received: 77}, hashes: {out: "0x3a4b…5c6d", in: "0x7e8f…9a0b"},
        anchor: "0xaa11…bb22", anchorId: "0xcc33…dd44",
        peer: {
            throttles: {msgs: 500, payloadKb: 32, gas: 3000000, depth: 1000, syncMb: 4},
            manifestVersion: 3, manifest: ["34.72.10.5:50212"]
        },
        past: []
    },
    {
        key: "3d771b90", chain: "eip155:137", status: "DRAINED", since: "2026-11-05 18:20", created: "2026-09-30 08:00",
        verifier: "0.0.512", fingerprint: "0x6b6c…6d6e",
        queue: {next: 64, acked: 63, received: 40}, hashes: {out: "0x1b2c…3d4e", in: "0x5f60…7182"},
        anchor: "0xee55…ff66", anchorId: "0x1122…3344",
        peer: {
            throttles: {msgs: 200, payloadKb: 16, gas: 2000000, depth: 500, syncMb: 2},
            manifestVersion: 2, manifest: ["147.75.1.20:50212"]
        },
        past: []
    },
    {
        key: "9e4402cd", chain: "eip155:1", status: "ACTIVE", since: "2026-10-02 11:00", created: "2026-10-02 11:00",
        verifier: "0.0.456", fingerprint: "0x55aa…bb01",
        queue: {next: 33, acked: 31, received: 12}, hashes: {out: "0xd1e2…f304", in: "0x4a5b…6c7d"},
        anchor: "0x77aa…bbcc", anchorId: "0x9f8e…7a61",
        peer: {
            throttles: {msgs: 500, payloadKb: 32, gas: 3000000, depth: 1000, syncMb: 4},
            manifestVersion: 4, manifest: ["34.72.10.5:50212", "34.72.10.6:50212"]
        },
        past: []
    },
]

//
// Building the API objects
//

const KB = 1024
const MB = 1024 * 1024

// "2026-10-28 08:15" (UTC) => "1792052100.000000000"
const epoch = (text: string): string => (Date.parse(text.replace(" ", "T") + ":00Z") / 1000).toString() + ".000000000"

// "0x6f1a…e02c" => 32 bytes: the shown start and end, zeros in between
const expand = (short: string): string => {
    const [a, b] = short.slice(2).split("…")
    return "0x" + a + "0".repeat(64 - a.length - b.length) + b
}

// "1a2b3c4d" => "0x1a2b" + zeros + "3c4d", the ids of the mockup
const channelId = (key: string): string => "0x" + key.slice(0, 4) + "0".repeat(56) + key.slice(4)

interface Version {
    from: string
    to: string | null
    channel: Record<string, unknown>
}

// The endpoints of the mockup are "ip:port" strings. The API also has the account of the node of each endpoint and
// its TLS certificate, which the mockup does not have: they are invented, consistently for a given address (the same
// endpoint has the same account and certificate in every manifest).
// The endpoints of the ledger manifest of the mockup (the latest version has them all, the previous one the first 4)
const MANIFEST_ENDPOINTS = [
    "52.14.88.201:50212", "52.14.90.17:50212", "34.72.10.5:50212", "34.72.10.6:50212", "18.205.14.9:50212"
]
const ENDPOINT_ADDRESSES: string[] = Array.from(new Set([
    ...MOCK_CHANNELS.flatMap(c => c.peer.manifest),
    ...MANIFEST_ENDPOINTS
])).sort()

// 0.0.N as the hex of the protobuf AccountID (the account number is field 3, a varint); the nodes are 0.0.3, 0.0.4…
const accountIdBytes = (num: number): string => {
    const varint: number[] = []
    for (let n = num; ; n >>= 7) {
        varint.push((n & 0x7f) | (n > 0x7f ? 0x80 : 0))
        if (n <= 0x7f) {
            break
        }
    }
    return "0x" + [0x18, ...varint].map(b => b.toString(16).padStart(2, "0")).join("")
}

// A made up DER-like certificate: a SEQUENCE header followed by 64 bytes derived from the address
const certificateBytes = (address: string): string =>
    "0x3082" + createHash("sha256").update("cert:" + address).digest("hex")
    + createHash("sha256").update("key:" + address).digest("hex")

const makeEndpoint = (address: string): Record<string, unknown> => ({
    account_id: accountIdBytes(3 + ENDPOINT_ADDRESSES.indexOf(address)),
    service_endpoint: {ip_address: address.split(":")[0], port: Number(address.split(":")[1])},
    tls_certificate: certificateBytes(address)
})

const makeChannel = (
    raw: MockChannel,
    state: { status: ChannelStatus, since: string, queue: Queue, anchor: string, anchorId: string },
    to: string | null): Record<string, unknown> => {
    const t = raw.peer.throttles
    return {
        acked_message_id: state.queue.acked,
        chain_id: raw.chain,
        channel_context: "0x" + raw.key + "0000016e",
        channel_id: channelId(raw.key),
        config_proof_bytes: "0x1122",
        created_timestamp: epoch(raw.created),
        endpoint_manifest: {
            endpoints: raw.peer.manifest.map(makeEndpoint),
            version: raw.peer.manifestVersion
        },
        endpoint_manifest_proof_bytes: "0x3344",
        endpoint_manifest_proof_timestamp: epoch(raw.created),
        endpoint_manifest_version: raw.peer.manifestVersion,
        last_config_timestamp: epoch(state.since),
        next_message_id: state.queue.next,
        peer_config_timestamp: epoch(raw.created),
        peer_manifest_recovered: false,
        peer_throttles: t === null ? null : {
            max_gas_per_message: t.gas,
            max_local_endpoints: null,
            max_message_payload_bytes: t.payloadKb * KB,
            max_messages_per_bundle: t.msgs,
            max_peer_endpoints: null,
            max_queue_depth: t.depth,
            max_sync_bytes: t.syncMb * MB
        },
        peer_verifier: "0x" + raw.key + "aabb",
        received_message_id: state.queue.received,
        received_running_hash: expand(raw.hashes.in),
        salt: "0x" + raw.key + "7ab3f1",
        sent_running_hash: expand(raw.hashes.out),
        status: state.status,
        timestamp: {from: epoch(state.since), to},
        trust_anchor: expand(state.anchor),
        trust_anchor_id: expand(state.anchorId),
        verifier_contract_id: raw.verifier,
        verifier_fingerprint: expand(raw.fingerprint)
    }
}

// The versions of every channel, oldest first: the last one is the current state (timestamp.to is null)
const VERSIONS = new Map<string, Version[]>()
for (const raw of MOCK_CHANNELS) {
    const states = [...raw.past, raw]
    VERSIONS.set(channelId(raw.key), states.map((state, i) => {
        const to = i + 1 < states.length ? epoch(states[i + 1].since) : null
        return {from: epoch(state.since), to, channel: makeChannel(raw, state, to)}
    }))
}

//
// Query parameters
//

class BadRequest extends Error {
}

class NotFound extends Error {
}

const toNanos = (text: string): bigint => {
    const [s, n = ""] = text.split(".")
    return BigInt(s) * 1_000_000_000n + BigInt(n.padEnd(9, "0"))
}

interface TimestampCondition {
    operator: "eq" | "ne" | "gt" | "gte" | "lt" | "lte"
    value: bigint
}

const parseTimestamp = (text: string): TimestampCondition => {
    const m = /^(?:(gte?|lte?|eq|ne):)?(\d{1,10}(?:\.\d{1,9})?)$/.exec(text)
    if (m === null) {
        throw new BadRequest(`Invalid parameter: timestamp`)
    }
    return {operator: (m[1] ?? "eq") as TimestampCondition["operator"], value: toNanos(m[2])}
}

// Does the state valid on [from, to) match the condition?
const matches = (v: Version, c: TimestampCondition): boolean => {
    const from = toNanos(v.from)
    const to = v.to === null ? null : toNanos(v.to)
    switch (c.operator) {
        case "eq":
            return from <= c.value && (to === null || c.value < to)
        case "ne":
            return !(from <= c.value && (to === null || c.value < to))
        case "lte":
            return from <= c.value
        case "lt":
            return from < c.value
        case "gte":
            return to === null || to > c.value
        case "gt":
            return to === null || to > c.value + 1n
    }
}

//
// Common query parameters
//

const getOne = (query: URLSearchParams, name: string): string | null => {
    const all = query.getAll(name)
    return all.length ? all[all.length - 1] : null
}

const parseLimit = (query: URLSearchParams): number => {
    const text = getOne(query, "limit")
    if (text === null) {
        return 25
    }
    const limit = Number(text)
    if (!/^\d+$/.test(text) || limit < 1 || limit > 100) {
        throw new BadRequest("Invalid parameter: limit")
    }
    return limit
}

const parseOrder = (query: URLSearchParams): "asc" | "desc" => {
    const order = getOne(query, "order") ?? "desc"
    if (order !== "asc" && order !== "desc") {
        throw new BadRequest("Invalid parameter: order")
    }
    return order
}

// Up to 2 conditions
const parseTimestamps = (query: URLSearchParams): TimestampCondition[] => {
    const conditions = query.getAll("timestamp").filter(t => t !== "").map(parseTimestamp)
    if (conditions.length > 2) {
        throw new BadRequest("Invalid parameter: timestamp")
    }
    return conditions
}

// A 32 byte id, as a lowercase 0x-prefixed string, or null if the parameter is absent or empty
const parseId = (text: string | null, name: string): string | null => {
    if (text === null || text === "") {
        return null
    }
    if (!/^(0x)?[0-9a-fA-F]{64}$/.test(text)) {
        throw new BadRequest("Invalid parameter: " + name)
    }
    return "0x" + text.replace(/^0x/, "").toLowerCase()
}

// A state valid on [from, to) is the latest one matching the conditions, or the current one without condition
const pickVersion = (versions: Version[], conditions: TimestampCondition[]): Version | null => {
    const candidates = conditions.length
        ? versions.filter(v => conditions.every(c => matches(v, c)))
        : [versions[versions.length - 1]]
    return candidates.length ? candidates[candidates.length - 1] : null
}

// Ordering by created_timestamp, then paging. The `cursor` parameter is private to the mock: the created_timestamp of
// the last item of the previous page.
const paginate = (
    path: string, query: URLSearchParams, items: Record<string, unknown>[]
): { items: Record<string, unknown>[], next: string | null } => {
    const limit = parseLimit(query)
    const order = parseOrder(query)
    const cursorText = getOne(query, "cursor")
    if (cursorText !== null && !/^\d{1,10}\.\d{9}$/.test(cursorText)) {
        throw new BadRequest("Invalid parameter: cursor")
    }
    const created = (c: Record<string, unknown>): bigint => toNanos(c.created_timestamp as string)
    let sorted = [...items].sort((a, b) => order === "asc"
        ? Number(created(a) - created(b))
        : Number(created(b) - created(a)))
    if (cursorText !== null) {
        const cursor = toNanos(cursorText)
        sorted = sorted.filter(c => order === "asc" ? created(c) > cursor : created(c) < cursor)
    }
    const page = sorted.slice(0, limit)
    let next: string | null = null
    if (sorted.length > limit) {
        const nextQuery = new URLSearchParams(query)
        nextQuery.set("limit", String(limit))
        nextQuery.set("cursor", page[page.length - 1].created_timestamp as string)
        next = path + "?" + nextQuery.toString()
    }
    return {items: page, next}
}

//
// GET /api/v1/clpr/channels
//

const CHANNELS_PATH = "/api/v1/clpr/channels"
const STATUSES = /^(ACTIVE|PAUSED|CLOSING|DRAINED|CLOSED)$/

const listChannels = (query: URLSearchParams): Record<string, unknown> => {
    const id = parseId(getOne(query, "channel.id"), "channel.id")
    const status = getOne(query, "status")
    if (status !== null && status !== "" && !STATUSES.test(status)) {
        throw new BadRequest("Invalid parameter: status")
    }
    const conditions = parseTimestamps(query)

    // The state of each channel: the current one, or the latest one matching the timestamp conditions
    let channels: Record<string, unknown>[] = []
    for (const [key, versions] of VERSIONS) {
        const version = id !== null && key !== id ? null : pickVersion(versions, conditions)
        if (version !== null) {
            channels.push(version.channel)
        }
    }
    if (status !== null && status !== "") {
        channels = channels.filter(c => c.status === status)
    }
    const page = paginate(CHANNELS_PATH, query, channels)
    return {channels: page.items, links: {next: page.next}}
}

//
// GET /api/v1/clpr/channels/{channelId}/connectors
//

interface MockConnector {
    key: string, ch: string, deleted: boolean, contract: string, admin: string
    stake: number, inFlight: number, slashes: number, created: string, changed: string
    recipient: string | null
    past: { stake: number, slashes: number, inFlight: number, changed: string }[]
}

// The CONNECTORS of the mockup. Its pending connector is not exposed anymore. `stake` is in hbar, `admin` is the
// shortened key.
const MOCK_CONNECTORS: MockConnector[] = [
    {
        key: "4d5e6f70", ch: "1a2b", deleted: false, contract: "0.0.789", admin: "302a…e5b2", stake: 1, inFlight: 2, slashes: 0,
        created: "2026-09-20 15:20", changed: "2026-11-10 09:12", recipient: null, past: []
    },
    {
        key: "88aa22bb", ch: "1a2b", deleted: false, contract: "0.0.790", admin: "302a…91c4", stake: 0.2, inFlight: 0, slashes: 4,
        created: "2026-09-21 10:00", changed: "2026-11-09 11:02", recipient: null,
        past: [{stake: 0.8, slashes: 2, inFlight: 1, changed: "2026-10-31 09:40"}]
    },
    {
        key: "0a0ab1b1", ch: "2f91", deleted: true, contract: "0.0.805", admin: "302a…77d0", stake: 0, inFlight: 0, slashes: 5,
        created: "2026-09-13 09:00", changed: "2026-11-10 03:12", recipient: null, past: []
    },
    {
        key: "5c5c9d9d", ch: "5b60", deleted: true, contract: "0.0.901", admin: "302a…55e1", stake: 0, inFlight: 0, slashes: 1,
        created: "2026-09-25 11:00", changed: "2026-10-30 14:00", recipient: "0.0.5555", past: []
    },
    {
        key: "6e6e0a0a", ch: "5b60", deleted: false, contract: "0.0.902", admin: "302a…b3a8", stake: 1, inFlight: 0, slashes: 0,
        created: "2026-09-26 08:30", changed: "2026-11-11 07:20", recipient: null, past: []
    },
    {
        key: "7d7d3f3f", ch: "7c10", deleted: false, contract: "0.0.950", admin: "302a…0c19", stake: 1, inFlight: 3, slashes: 1,
        created: "2026-10-05 13:00", changed: "2026-11-10 19:44", recipient: null, past: []
    },
    {
        key: "9a9a1e1e", ch: "9e44", deleted: false, contract: "0.0.960", admin: "302a…44f6", stake: 1, inFlight: 1, slashes: 0,
        created: "2026-10-02 11:30", changed: "2026-11-10 14:05", recipient: null, past: []
    },
]

const TINYBARS_PER_HBAR = 100_000_000

// The channel of the mockup connectors is designated by its 4 first hex digits
const connectorChannelId = (c: MockConnector): string => channelId(MOCK_CHANNELS.find(m => m.key.startsWith(c.ch))!.key)

const makeConnector = (
    raw: MockConnector,
    state: { stake: number, slashes: number, inFlight: number, changed: string },
    to: string | null): Record<string, unknown> => ({
    // The mockup shows a shortened DER key: an ED25519 key is invented from its end
    admin_key: {_type: "ED25519", key: "0".repeat(64 - raw.admin.split("…")[1].length) + raw.admin.split("…")[1]},
    channel_id: connectorChannelId(raw),
    connector_contract_id: raw.contract,
    connector_id: channelId(raw.key),
    created_timestamp: epoch(raw.created),
    deleted: raw.deleted,
    identity_key: "0x04" + raw.key,
    in_flight_message_count: state.inFlight,
    locked_stake: String(Math.round(state.stake * TINYBARS_PER_HBAR)),
    salt: "0x" + "0".repeat(62) + raw.key.slice(0, 2),
    slash_count: state.slashes,
    stake_recipient_id: raw.recipient,
    timestamp: {from: epoch(state.changed), to}
})

// The versions of every connector, oldest first
const CONNECTOR_VERSIONS: { channelId: string, connectorId: string, versions: Version[] }[] = MOCK_CONNECTORS.map(raw => {
    const states = [...raw.past, raw]
    return {
        channelId: connectorChannelId(raw),
        connectorId: channelId(raw.key),
        versions: states.map((state, i) => {
            const to = i + 1 < states.length ? epoch(states[i + 1].changed) : null
            return {from: epoch(state.changed), to, channel: makeConnector(raw, state, to)}
        })
    }
})

const CONFIGURATION_PATH = "/api/v1/clpr/configuration"
const ENDPOINT_MANIFEST_PATH = "/api/v1/clpr/endpoint-manifest"
const CONNECTORS_PATH = /^\/api\/v1\/clpr\/channels\/([^/]+)\/connectors$/

const listConnectors = (channel: string, query: URLSearchParams): Record<string, unknown> => {
    const channelFilter = parseId(channel, "channelId")
    const id = parseId(getOne(query, "connector.id"), "connector.id")
    const conditions = parseTimestamps(query)
    const connectors: Record<string, unknown>[] = []
    for (const c of CONNECTOR_VERSIONS) {
        const version = c.channelId !== channelFilter || (id !== null && c.connectorId !== id)
            ? null
            : pickVersion(c.versions, conditions)
        if (version !== null) {
            connectors.push(version.channel)
        }
    }
    const page = paginate(`/api/v1/clpr/channels/${channel}/connectors`, query, connectors)
    return {connectors: page.items, links: {next: page.next}}
}

//
// GET /api/v1/clpr/channels/{channelId}/messages
//

type MessageType = "DATA" | "RESPONSE" | "CONTROL"
type ReplyStatus = "SUCCESS" | "APPLICATION_ERROR" | "CONNECTOR_NOT_FOUND" | "CONNECTOR_UNDERFUNDED"

interface MockMessage {
    ch: string, id: number, type: MessageType, ts: string, hash: string
    // Data messages
    sender?: string, target?: string, cn?: string
    // Response messages
    reply?: ReplyStatus, replyTo?: number
    // Data and Response messages: the application payload, if any
    payload?: string
}

// The MESSAGES of the mockup, the outbound queues of the channels. Not in the API, so not in the mock: the transaction
// of a message, its size, and the key/value pairs of a control message (its message_data is null).
// The payloads of the mockup are previews: they are completed here.
const MOCK_MESSAGES: MockMessage[] = [
    {ch: "1a2b", id: 1244, type: "DATA", sender: "0.0.2101", target: "0x7788…1a1a", cn: "4d5e", ts: "2026-11-10 09:12", hash: "0x91c2…ab07", payload: "0x7b227072696365223a22302e3132227d"},
    {ch: "1a2b", id: 1243, type: "CONTROL", ts: "2026-11-10 08:00", hash: "0x5d1e…c3a9"},
    {ch: "1a2b", id: 1242, type: "RESPONSE", reply: "CONNECTOR_UNDERFUNDED", replyTo: 998, ts: "2026-11-10 06:05", hash: "0x0e4f…8812"},
    {ch: "1a2b", id: 1241, type: "DATA", sender: "0.0.2101", target: "0x7788…1a1a", cn: "4d5e", ts: "2026-11-09 17:45", hash: "0x73b0…e6d4", payload: "0x7b227072696365223a22302e3131227d"},
    {ch: "1a2b", id: 1240, type: "RESPONSE", reply: "SUCCESS", replyTo: 997, ts: "2026-11-09 10:20", hash: "0xa2c8…1f35"},
    {ch: "1a2b", id: 1239, type: "DATA", sender: "0.0.2144", target: "0x4455…9e9e", cn: "88aa", ts: "2026-11-08 14:00", hash: "0x6c19…07be", payload: "0x686f6c6c61"},
    {ch: "2f91", id: 498, type: "RESPONSE", reply: "APPLICATION_ERROR", replyTo: 480, ts: "2026-11-10 03:05", hash: "0xf0e1…d2c3", payload: "0x08c379a00000000000000000000000000000000000000000000000000000000000000020"},
    {ch: "2f91", id: 497, type: "DATA", sender: "0.0.3100", target: "0x91aa…0b0b", cn: "0a0a", ts: "2026-11-09 22:30", hash: "0x1357…9bdf", payload: "0x7b226f726465724964223a34327d"},
    {ch: "2f91", id: 496, type: "DATA", sender: "0.0.3100", target: "0x91aa…0b0b", cn: "0a0a", ts: "2026-11-09 21:10", hash: "0x2468…ace0", payload: "0x7b226f726465724964223a34317d"},
    {ch: "5b60", id: 8780, type: "DATA", sender: "0.0.4410", target: "0x0000…0c0c", cn: "6e6e", ts: "2026-11-11 07:20", hash: "0xbeef…0123", payload: "0x7b2274797065223a22686561727462656174227d"},
    {ch: "7c10", id: 204, type: "DATA", sender: "0.0.5021", target: "0x2211…dd00", cn: "7d7d", ts: "2026-11-10 19:44", hash: "0x4455…6677", payload: "0x70696e67"},
    {ch: "7c10", id: 203, type: "RESPONSE", reply: "SUCCESS", replyTo: 76, ts: "2026-11-10 12:10", hash: "0x8899…aabb"},
    {ch: "7c10", id: 202, type: "DATA", sender: "0.0.5021", target: "0x2211…dd00", cn: "7d7d", ts: "2026-11-10 08:30", hash: "0xccdd…eeff", payload: "0x70696e67"},
    {ch: "9e44", id: 32, type: "DATA", sender: "0.0.6120", target: "0xabcd…ef01", cn: "9a9a", ts: "2026-11-10 14:05", hash: "0x1020…3040", payload: "0x7b22616d6f756e74223a31307d"},
]

// The sender of the mockup is an account: it is exposed as the 20 bytes "long zero" address of that account
const accountToHex = (account: string): string => "0x" + Number(account.split(".")[2]).toString(16).padStart(40, "0")

interface MessageRecord {
    channelId: string
    connectorId: string | null
    id: number
    message: Record<string, unknown>
}

const MESSAGE_RECORDS: MessageRecord[] = MOCK_MESSAGES.map(m => {
    const channel = MOCK_CHANNELS.find(c => c.key.startsWith(m.ch))!
    const connector = m.cn === undefined ? null : MOCK_CONNECTORS.find(c => c.ch === m.ch && c.key.startsWith(m.cn!))!
    const connectorId = connector === null ? null : channelId(connector.key)
    return {
        channelId: channelId(channel.key),
        connectorId,
        id: m.id,
        message: {
            channel_id: channelId(channel.key),
            connector_id: connectorId,
            message_data: m.payload ?? null,
            message_id: m.id,
            reply_status: m.reply ?? null,
            reply_to_message_id: m.replyTo ?? null,
            running_hash: expand(m.hash),
            sender: m.sender === undefined ? null : accountToHex(m.sender),
            target_application: m.target === undefined ? null : expand(m.target),
            timestamp: epoch(m.ts),
            type: m.type
        }
    }
})

const MESSAGES_PATH = /^\/api\/v1\/clpr\/channels\/([^/]+)\/messages$/

interface MessageIdCondition {
    operator: "eq" | "gt" | "gte" | "lt" | "lte"
    value: bigint
}

// ne is not supported, and the value is an int64
const parseMessageId = (text: string): MessageIdCondition => {
    const m = /^(?:(eq|gt|gte|lt|lte):)?(\d{1,19})$/.exec(text)
    if (m === null) {
        throw new BadRequest("Invalid parameter: message.id")
    }
    return {operator: (m[1] ?? "eq") as MessageIdCondition["operator"], value: BigInt(m[2])}
}

const matchesMessageId = (id: number, c: MessageIdCondition): boolean => {
    const v = BigInt(id)
    switch (c.operator) {
        case "eq":
            return v === c.value
        case "gt":
            return v > c.value
        case "gte":
            return v >= c.value
        case "lt":
            return v < c.value
        case "lte":
            return v <= c.value
    }
}

// Ordered by message_id. `links.next` continues from the last message id returned: it sets message.id, replacing the
// bound of the paging direction of the request and keeping the other one.
const listMessages = (channel: string, query: URLSearchParams): Record<string, unknown> => {
    const channelFilter = parseId(channel, "channelId")
    const connectorFilter = parseId(getOne(query, "connector.id"), "connector.id")
    const limit = parseLimit(query)
    const order = parseOrder(query)
    const conditions = query.getAll("message.id").filter(t => t !== "").map(parseMessageId)

    const sorted = MESSAGE_RECORDS
        .filter(r => r.channelId === channelFilter)
        .filter(r => connectorFilter === null || r.connectorId === connectorFilter)
        .filter(r => conditions.every(c => matchesMessageId(r.id, c)))
        .sort((a, b) => order === "asc" ? a.id - b.id : b.id - a.id)
    const page = sorted.slice(0, limit)

    let next: string | null = null
    const single = conditions.some(c => c.operator === "eq")
    if (!single && sorted.length > limit) {
        const nextQuery = new URLSearchParams(query)
        nextQuery.delete("message.id")
        const forward = order === "asc" ? ["gt", "gte"] : ["lt", "lte"]
        for (const c of query.getAll("message.id").filter(t => t !== "")) {
            if (!forward.includes(parseMessageId(c).operator)) {
                nextQuery.append("message.id", c)
            }
        }
        nextQuery.append("message.id", `${order === "asc" ? "gt" : "lt"}:${page[page.length - 1].id}`)
        nextQuery.set("limit", String(limit))
        next = `/api/v1/clpr/channels/${channel}/messages?` + nextQuery.toString()
    }
    return {links: {next}, messages: page.map(r => r.message)}
}

//
// GET /api/v1/clpr/configuration and GET /api/v1/clpr/endpoint-manifest
//

// LEDGER_VERSIONS, LEDGER_FIXED and MANIFEST_VERSIONS of the mockup, latest first
const LEDGER_FIXED = {chainId: "hedera:mainnet", service: "0x" + "0".repeat(36) + "016e", protocolVersion: 1}
const LEDGER_VERSIONS = [
    {
        ts: "2026-10-03 08:30", maxMsgs: 1000, maxPayloadKb: 64, maxGas: 15000000, maxDepth: 10000, maxSyncMb: 4, maxLocal: 39,
        maxPeer: 39, anchor: "0x3344…aa01", anchorId: "0x9f8e…7a61"
    },
    {
        ts: "2026-09-01 09:00", maxMsgs: 500, maxPayloadKb: 32, maxGas: 8000000, maxDepth: 5000, maxSyncMb: 4, maxLocal: 39,
        maxPeer: 39, anchor: "0x3344…aa01", anchorId: "0x9f8e…7a61"
    },
]
const MANIFEST_VERSIONS = [
    {
        version: 7, ts: "2026-10-29 00:00",
        endpoints: MANIFEST_ENDPOINTS
    },
    {
        version: 6, ts: "2026-09-29 00:00",
        endpoints: MANIFEST_ENDPOINTS.slice(0, 4)
    },
]

// The configuration timestamp is the one embedded in the source configuration: the mockup has none, an hour earlier
// than the consensus timestamp is invented.
const makeConfiguration = (v: typeof LEDGER_VERSIONS[number]): Record<string, unknown> => ({
    chain_id: LEDGER_FIXED.chainId,
    configuration_timestamp: (Number(epoch(v.ts).split(".")[0]) - 3600) + ".000000000",
    consensus_timestamp: epoch(v.ts),
    initial_trust_anchor: expand(v.anchor),
    initial_trust_anchor_id: expand(v.anchorId),
    protocol_version: LEDGER_FIXED.protocolVersion,
    service_address: LEDGER_FIXED.service,
    throttles: {
        max_gas_per_message: v.maxGas,
        max_local_endpoints: v.maxLocal,
        max_message_payload_bytes: v.maxPayloadKb * KB,
        max_messages_per_bundle: v.maxMsgs,
        max_peer_endpoints: v.maxPeer,
        max_queue_depth: v.maxDepth,
        max_sync_bytes: v.maxSyncMb * MB
    }
})

const makeManifest = (v: typeof MANIFEST_VERSIONS[number]): Record<string, unknown> => ({
    consensus_timestamp: epoch(v.ts),
    endpoints: v.endpoints.map(makeEndpoint),
    service_address: LEDGER_FIXED.service,
    version: v.version
})

// The latest record whose consensus timestamp satisfies the conditions, 404 if none
const latestRecord = <T extends { ts: string }>(records: T[], conditions: TimestampCondition[], what: string): T => {
    const point = (r: T): bigint => toNanos(epoch(r.ts))
    const found = records
        .filter(r => conditions.every(c => {
            switch (c.operator) {
                case "eq":
                    return point(r) === c.value
                case "ne":
                    return point(r) !== c.value
                case "gt":
                    return point(r) > c.value
                case "gte":
                    return point(r) >= c.value
                case "lt":
                    return point(r) < c.value
                case "lte":
                    return point(r) <= c.value
            }
        }))
        .sort((a, b) => Number(point(b) - point(a)))
    if (found.length === 0) {
        throw new NotFound(`${what} not found`)
    }
    return found[0]
}

const getConfiguration = (query: URLSearchParams): Record<string, unknown> =>
    makeConfiguration(latestRecord(LEDGER_VERSIONS, parseTimestamps(query), "Ledger configuration"))

const getEndpointManifest = (query: URLSearchParams): Record<string, unknown> =>
    makeManifest(latestRecord(MANIFEST_VERSIONS, parseTimestamps(query), "Endpoint manifest"))

//
// Server
//

const send = (res: ServerResponse, code: number, body: unknown): void => {
    res.writeHead(code, {"Content-Type": "application/json"})
    res.end(JSON.stringify(body))
}

// Same format as the Mirror Node errors
const sendError = (res: ServerResponse, code: number, message: string): void =>
    send(res, code, {_status: {messages: [{message}]}})

const FORWARDED_PATH = /^\/api\/v1(\/[A-Za-z0-9_.~:%@-]+)*\/?$/

const HOP_BY_HOP = ["connection", "keep-alive", "transfer-encoding", "upgrade", "host", "content-length"]

const forward = async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    // Only the Mirror Node REST API is forwarded, and only to the configured target: the host of the request target
    // is never used, and its path is restricted to the characters of the REST API paths, without any dot segment.
    const requestedUrl = new URL(req.url ?? "/", "http://localhost")
    if (requestedUrl.origin !== "http://localhost" || !FORWARDED_PATH.test(requestedUrl.pathname)
        || /(^|\/)(\.|%2e){1,2}(\/|$)/i.test(requestedUrl.pathname)) {
        sendError(res, 400, "Mock mirror node: this request cannot be forwarded")
        return
    }
    const url = new URL(TARGET.origin)
    url.pathname = requestedUrl.pathname
    url.search = new URLSearchParams(requestedUrl.search).toString()
    const headers = new Headers()
    for (const [name, value] of Object.entries(req.headers)) {
        // accept-encoding is not forwarded: fetch() decodes the response, which is then sent as is
        if (value !== undefined && !HOP_BY_HOP.includes(name) && name !== "accept-encoding") {
            headers.set(name, Array.isArray(value) ? value.join(", ") : value)
        }
    }
    const hasBody = req.method !== "GET" && req.method !== "HEAD"
    const body = hasBody ? Buffer.concat(await req.toArray()) : undefined
    try {
        const response = await fetch(url, {method: req.method, headers, body, redirect: "manual"})
        const out: Record<string, string> = {}
        response.headers.forEach((value, name) => {
            if (!HOP_BY_HOP.includes(name) && name !== "content-encoding") {
                out[name] = value
            }
        })
        res.writeHead(response.status, out)
        res.end(Buffer.from(await response.arrayBuffer()))
    } catch (error) {
        sendError(res, 502, `Mock mirror node: cannot forward to ${url.origin}: ${(error as Error).message}`)
    }
}

const handle = async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    // The Explorer is served from another origin
    res.setHeader("Access-Control-Allow-Origin", "*")
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    res.setHeader("Access-Control-Allow-Headers", req.headers["access-control-request-headers"] ?? "*")
    if (req.method === "OPTIONS") {
        res.writeHead(204)
        res.end()
        return
    }

    const url = new URL(req.url ?? "/", "http://localhost")
    const path = url.pathname.replace(/\/+$/, "")
    const connectors = CONNECTORS_PATH.exec(path)
    const messages = MESSAGES_PATH.exec(path)
    let mocked: (() => Record<string, unknown>) | null = null
    if (req.method === "GET") {
        if (path === CHANNELS_PATH) {
            mocked = () => listChannels(url.searchParams)
        } else if (connectors !== null) {
            mocked = () => listConnectors(connectors[1], url.searchParams)
        } else if (messages !== null) {
            mocked = () => listMessages(messages[1], url.searchParams)
        } else if (path === CONFIGURATION_PATH) {
            mocked = () => getConfiguration(url.searchParams)
        } else if (path === ENDPOINT_MANIFEST_PATH) {
            mocked = () => getEndpointManifest(url.searchParams)
        }
    }
    if (mocked === null) {
        await forward(req, res)
        return
    }
    try {
        send(res, 200, mocked())
    } catch (error) {
        if (error instanceof BadRequest) {
            sendError(res, 400, error.message)
        } else if (error instanceof NotFound) {
            sendError(res, 404, error.message)
        } else {
            throw error
        }
    }
}

const listener = (req: IncomingMessage, res: ServerResponse): void => {
    handle(req, res)
        .then(() => console.log(`${req.method} ${req.url} => ${res.statusCode}`))
        .catch((error: Error) => {
            console.error(error)
            if (!res.headersSent) {
                sendError(res, 500, error.message)
            }
        })
}

// Self-signed certificate for localhost, generated once
const makeCertificate = (): { key: Buffer, cert: Buffer } => {
    const dir = path.join(os.tmpdir(), "clpr-mock-mn-cert")
    const keyPath = path.join(dir, "key.pem")
    const certPath = path.join(dir, "cert.pem")
    if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
        fs.mkdirSync(dir, {recursive: true})
        execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "365", "-subj", "/CN=localhost",
            "-addext", "subjectAltName=DNS:localhost,IP:127.0.0.1", "-keyout", keyPath, "-out", certPath], {stdio: "ignore"})
    }
    return {key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath)}
}

const server = HTTPS ? https.createServer(makeCertificate(), listener) : http.createServer(listener)
server.listen(PORT, () => {
    console.log(`Mock mirror node on ${HTTPS ? "https" : "http"}://localhost:${PORT}: CLPR endpoints mocked, everything else => ${TARGET.origin}`)
})
