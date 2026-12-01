// SPDX-License-Identifier: Apache-2.0

// Static mockup data for the CLPR pages, shaped like the mirror node REST API responses:
//   GET /api/v1/clpr/channels                              (all statuses, including PENDING)
//   GET /api/v1/clpr/channels/{channelId}/messages
//   GET /api/v1/clpr/channels/{channelId}/connectors       (all statuses, including PENDING)
//   GET /api/v1/clpr/configuration, GET /api/v1/clpr/endpoint-manifest
// plus the existing accounts and transactions APIs. The data is the one of the v3 HTML mockup
// (proposals/clpr-explorer-mockup-v3.html). To be replaced by real API calls once the endpoints are available.
// Past versions allow to mock the "as of" lookups (timestamp parameter with channel.id, connector.id, and for the
// configuration and the endpoint manifest).

import {
    ClprChannel,
    ClprChannelStatus,
    ClprConnector,
    ClprConnectorRow,
    ClprConnectorStatus,
    ClprCurrentEndpointManifest,
    ClprLedgerConfiguration,
    ClprMessage,
    ClprMessageReplyStatus,
    ClprMessageType,
    ClprPendingConnector,
    KeyType
} from "@/schemas/MirrorNodeSchemas.ts";

//
// Helpers
//

// The "present" of the mock data: the one of the v3 mockup (2026-11-11 12:00 UTC).
// To be replaced by the actual current time once real data is displayed.
export const CLPR_MOCK_NOW_SECONDS = Date.UTC(2026, 10, 11, 12, 0, 0) / 1000

const epoch = (s: string, nanos = 0): string =>
    (Date.parse(s.replace(" ", "T") + ":00Z") / 1000) + "." + String(nanos).padStart(9, "0")
// 32-byte id displayed as 0xPREFIX…SUFFIX in the mockup
const hexId = (prefix: string, suffix: string): string => "0x" + prefix + "0".repeat(64 - prefix.length - suffix.length) + suffix
const shortHex = (abbreviated: string): string => {
    const [prefix, suffix] = abbreviated.slice(2).split("…")
    return hexId(prefix, suffix)
}
// 20-byte address displayed as 0xPREFIX…SUFFIX in the mockup
const addressId = (abbreviated: string): string => {
    const [prefix, suffix] = abbreviated.slice(2).split("…")
    return "0x" + prefix + "0".repeat(40 - prefix.length - suffix.length) + suffix
}
// EVM (long-zero) address of an account 0.0.num
const accountAddress = (account: string): string => "0x" + Number(account.split(".")[2]).toString(16).padStart(40, "0")
// Hex bytes of the given size, starting with the given prefix (the mockup only gives the beginning of the payloads)
const payloadHex = (prefix: string, size: number): string => {
    let hex = prefix.replace("…", "").slice(2)
    if (hex.length % 2) hex += "0"
    return "0x" + (hex + "ab".repeat(size)).slice(0, size * 2)
}
const KB = 1024
const MB = 1024 * 1024
const HBAR = 100_000_000

//
// Channels
//

interface ChannelVersion {
    from: string        // timestamp the version is in effect from
    channel: ClprChannel
}

interface RawChannel {
    key: string, id: string, chain: string, status: ClprChannelStatus, since: string, created: string
    verifier: string | null, fingerprint: string
    queue: { next: number, acked: number, received: number }
    hashes: { out: string, in: string }, anchor: string, anchorId: string
    peer: { throttles: { msgs: number, payloadKb: number, gas: number, depth: number, syncMb: number } | null, manifestVersion: number, manifest: string[] }
    past: { status: ClprChannelStatus, since: string, queue: { next: number, acked: number, received: number }, anchor: string, anchorId: string }[]
}

const RAW_CHANNELS: RawChannel[] = [
    {
        key: "1a2b", id: "0x1a2b…3c4d", chain: "eip155:1", status: ClprChannelStatus.ACTIVE, since: "2026-10-28 08:15", created: "2026-09-20 14:05",
        verifier: "0.0.456", fingerprint: "0x55aa…bb01", queue: {next: 1245, acked: 1240, received: 998},
        hashes: {out: "0x6f1a…e02c", in: "0x3b77…c1d9"}, anchor: "0x77aa…bbcc", anchorId: "0x9f8e…7a61",
        peer: {throttles: {msgs: 500, payloadKb: 32, gas: 3000000, depth: 1000, syncMb: 4}, manifestVersion: 4, manifest: ["34.72.10.5:50212", "34.72.10.6:50212"]},
        past: [{status: ClprChannelStatus.ACTIVE, since: "2026-09-20 14:05", queue: {next: 1120, acked: 1118, received: 912}, anchor: "0x66aa…0f12", anchorId: "0x51c0…9e77"}]
    },
    {
        key: "2f91", id: "0x2f91…8e02", chain: "eip155:137", status: ClprChannelStatus.PAUSED, since: "2026-11-10 03:12", created: "2026-09-12 09:30",
        verifier: null, fingerprint: "0x7d20…4402", queue: {next: 499, acked: 488, received: 481},
        hashes: {out: "0x2c90…77ab", in: "0x84e1…05d3"}, anchor: "0x1d2e…3f40", anchorId: "0x42b7…c910",
        peer: {throttles: {msgs: 200, payloadKb: 16, gas: 2000000, depth: 500, syncMb: 2}, manifestVersion: 2, manifest: ["147.75.1.20:50212"]},
        past: [{status: ClprChannelStatus.ACTIVE, since: "2026-09-12 09:30", queue: {next: 492, acked: 488, received: 481}, anchor: "0x1d2e…3f40", anchorId: "0x42b7…c910"}]
    },
    {
        key: "5b60", id: "0x5b60…9f3e", chain: "hedera:testnet", status: ClprChannelStatus.ACTIVE, since: "2026-09-25 10:00", created: "2026-09-25 10:00",
        verifier: null, fingerprint: "0x0a0b…0c0d", queue: {next: 8781, acked: 8780, received: 8765},
        hashes: {out: "0x90ab…12cd", in: "0xe4f5…6071"}, anchor: "0x5566…7788", anchorId: "0x99aa…bbcc",
        peer: {throttles: null, manifestVersion: 1, manifest: ["3.18.4.9:50212"]}, past: []
    },
    {
        key: "7c10", id: "0x7c10…aa21", chain: "eip155:1", status: ClprChannelStatus.CLOSING, since: "2026-11-09 06:00", created: "2026-10-05 12:00",
        verifier: "0.0.601", fingerprint: "0x31f2…9a10", queue: {next: 205, acked: 201, received: 77},
        hashes: {out: "0x3a4b…5c6d", in: "0x7e8f…9a0b"}, anchor: "0xaa11…bb22", anchorId: "0xcc33…dd44",
        peer: {throttles: {msgs: 500, payloadKb: 32, gas: 3000000, depth: 1000, syncMb: 4}, manifestVersion: 3, manifest: ["34.72.10.5:50212"]}, past: []
    },
    {
        key: "3d77", id: "0x3d77…1b90", chain: "eip155:137", status: ClprChannelStatus.DRAINED, since: "2026-11-05 18:20", created: "2026-09-30 08:00",
        verifier: "0.0.512", fingerprint: "0x6b6c…6d6e", queue: {next: 64, acked: 63, received: 40},
        hashes: {out: "0x1b2c…3d4e", in: "0x5f60…7182"}, anchor: "0xee55…ff66", anchorId: "0x1122…3344",
        peer: {throttles: {msgs: 200, payloadKb: 16, gas: 2000000, depth: 500, syncMb: 2}, manifestVersion: 2, manifest: ["147.75.1.20:50212"]}, past: []
    },
    {
        key: "9e44", id: "0x9e44…02cd", chain: "eip155:1", status: ClprChannelStatus.ACTIVE, since: "2026-10-02 11:00", created: "2026-10-02 11:00",
        verifier: "0.0.456", fingerprint: "0x55aa…bb01", queue: {next: 33, acked: 31, received: 12},
        hashes: {out: "0xd1e2…f304", in: "0x4a5b…6c7d"}, anchor: "0x77aa…bbcc", anchorId: "0x9f8e…7a61",
        peer: {throttles: {msgs: 500, payloadKb: 32, gas: 3000000, depth: 1000, syncMb: 4}, manifestVersion: 4, manifest: ["34.72.10.5:50212", "34.72.10.6:50212"]}, past: []
    },
]

const PENDING_CHANNELS = [
    {commitment: "0xcc44…8801", ts: "2026-11-10 07:40"},
    {commitment: "0x1199…55aa", ts: "2026-11-08 22:05"},
    {commitment: "0x8a3e…d2f0", ts: "2026-11-11 09:10"},
]

const toChannel = (raw: RawChannel, v: {
    status: ClprChannelStatus, since: string, queue: { next: number, acked: number, received: number }, anchor: string, anchorId: string
}): ClprChannel => {
    const t = raw.peer.throttles
    return {
        acked_message_id: v.queue.acked,
        chain_id: raw.chain,
        channel_id: shortHex(raw.id),
        created_timestamp: epoch(raw.created),
        endpoint_manifest: {
            endpoints: raw.peer.manifest.map(e => ({service_endpoint: {ip_address: e.split(":")[0], port: Number(e.split(":")[1])}})),
            version: raw.peer.manifestVersion
        },
        endpoint_manifest_version: raw.peer.manifestVersion,
        last_config_timestamp: null,
        next_message_id: v.queue.next,
        ownership_commitment: hexId(raw.key, "c0de"),
        peer_config_timestamp: null,
        peer_throttles: t === null ? null : {
            max_gas_per_message: t.gas,
            max_local_endpoints: null,
            max_message_payload_bytes: t.payloadKb * KB,
            max_messages_per_bundle: t.msgs,
            max_peer_endpoints: null,
            max_queue_depth: t.depth,
            max_sync_bytes: t.syncMb * MB
        },
        received_message_id: v.queue.received,
        received_running_hash: shortHex(raw.hashes.in),
        sent_running_hash: shortHex(raw.hashes.out),
        status: v.status,
        timestamp: {from: epoch(v.since), to: null},
        trust_anchor: "0x" + shortHex(v.anchor).slice(2, 10) + "ab".repeat(28),
        trust_anchor_id: shortHex(v.anchorId),
        verifier_contract_id: raw.verifier,
        verifier_fingerprint: shortHex(raw.fingerprint)
    }
}

const pendingChannel = (p: { commitment: string, ts: string }): ClprChannel => ({
    acked_message_id: null,
    chain_id: null,
    channel_id: null,
    created_timestamp: epoch(p.ts),
    endpoint_manifest: null,
    endpoint_manifest_version: null,
    last_config_timestamp: null,
    next_message_id: null,
    ownership_commitment: shortHex(p.commitment),
    peer_config_timestamp: null,
    peer_throttles: null,
    received_message_id: null,
    received_running_hash: null,
    sent_running_hash: null,
    status: ClprChannelStatus.PENDING,
    timestamp: null,
    trust_anchor: null,
    trust_anchor_id: null,
    verifier_contract_id: null,
    verifier_fingerprint: null
})

// Versions of the channels, oldest first: the last one is the current state
const CHANNEL_VERSIONS = new Map<string, ChannelVersion[]>()
for (const raw of RAW_CHANNELS) {
    const versions: ChannelVersion[] = raw.past.map(p => ({from: epoch(p.since), channel: toChannel(raw, p)}))
    versions.push({from: epoch(raw.since), channel: toChannel(raw, raw)})
    CHANNEL_VERSIONS.set(shortHex(raw.id), versions)
}

// The channels list as returned without status filter: completed and pending channels, newest first
export const CLPR_MOCK_CHANNELS: ClprChannel[] = [
    ...Array.from(CHANNEL_VERSIONS.values()).map(v => v[v.length - 1].channel),
    ...PENDING_CHANNELS.map(pendingChannel)
].sort((a, b) => Number(b.created_timestamp) - Number(a.created_timestamp))

// GET /clpr/channels, optionally filtered by status
export function getClprMockChannels(status: ClprChannelStatus | null = null): ClprChannel[] {
    return CLPR_MOCK_CHANNELS.filter(c => status === null || c.status === status)
}

// The channels having an id, i.e. all but the pending ones
export function getClprMockCompletedChannels(): ClprChannel[] {
    return CLPR_MOCK_CHANNELS.filter(c => c.channel_id !== null)
}

// GET /clpr/channels?channel.id=eq:{id}, with the as-of timestamp parameter if any (null if the channel did not exist)
export function getClprMockChannel(channelId: string, asOf: string | null = null): ClprChannel | null {
    const versions = CHANNEL_VERSIONS.get(channelId) ?? []
    const candidates = asOf === null ? versions : versions.filter(v => Number(v.from) <= Number(asOf))
    return candidates.length ? candidates[candidates.length - 1].channel : null
}

// GET /clpr/channels?timestamp=eq:{timestamp}: the channel created by the completion transaction of that timestamp
export function getClprMockChannelByCreatedTimestamp(timestamp: string): ClprChannel | null {
    return CLPR_MOCK_CHANNELS.find(c => c.channel_id !== null && c.created_timestamp === timestamp) ?? null
}

//
// Connectors
//

interface RawConnector {
    key: string, ch: string, id: string | null, status: ClprConnectorStatus, contract?: string, admin?: string
    stake?: number, balance?: number, inFlight?: number, slashes?: number, created: string, changed?: string
    recipient?: string | null, commitment?: string
    past: { stake: number, slashes: number, inFlight: number, changed: string }[]
}

const RAW_CONNECTORS: RawConnector[] = [
    {key: "4d5e", ch: "1a2b", id: "0x4d5e…6f70", status: ClprConnectorStatus.ACTIVE, contract: "0.0.789", admin: "302a…e5b2", stake: 1, balance: 25.4, inFlight: 2, slashes: 0, created: "2026-09-20 15:20", changed: "2026-11-10 09:12", recipient: null, past: []},
    {key: "88aa", ch: "1a2b", id: "0x88aa…22bb", status: ClprConnectorStatus.ACTIVE, contract: "0.0.790", admin: "302a…91c4", stake: 0.2, balance: 1.1, inFlight: 0, slashes: 4, created: "2026-09-21 10:00", changed: "2026-11-09 11:02", recipient: null,
        past: [{stake: 0.8, slashes: 2, inFlight: 1, changed: "2026-10-31 09:40"}]},
    {key: "p1", ch: "1a2b", id: null, status: ClprConnectorStatus.PENDING, commitment: "0x9c2e…4a11", created: "2026-11-10 16:40", past: []},
    {key: "0a0a", ch: "2f91", id: "0x0a0a…b1b1", status: ClprConnectorStatus.DELETED, contract: "0.0.805", admin: "302a…77d0", stake: 0, balance: 0.3, inFlight: 0, slashes: 5, created: "2026-09-13 09:00", changed: "2026-11-10 03:12", recipient: null, past: []},
    {key: "5c5c", ch: "5b60", id: "0x5c5c…9d9d", status: ClprConnectorStatus.DELETED, contract: "0.0.901", admin: "302a…55e1", stake: 0, balance: 2, inFlight: 0, slashes: 1, created: "2026-09-25 11:00", changed: "2026-10-30 14:00", recipient: "0.0.5555", past: []},
    {key: "6e6e", ch: "5b60", id: "0x6e6e…0a0a", status: ClprConnectorStatus.ACTIVE, contract: "0.0.902", admin: "302a…b3a8", stake: 1, balance: 12, inFlight: 0, slashes: 0, created: "2026-09-26 08:30", changed: "2026-11-11 07:20", recipient: null, past: []},
    {key: "7d7d", ch: "7c10", id: "0x7d7d…3f3f", status: ClprConnectorStatus.ACTIVE, contract: "0.0.950", admin: "302a…0c19", stake: 1, balance: 6.2, inFlight: 3, slashes: 1, created: "2026-10-05 13:00", changed: "2026-11-10 19:44", recipient: null, past: []},
    {key: "9a9a", ch: "9e44", id: "0x9a9a…1e1e", status: ClprConnectorStatus.ACTIVE, contract: "0.0.960", admin: "302a…44f6", stake: 1, balance: 0.4, inFlight: 1, slashes: 0, created: "2026-10-02 11:30", changed: "2026-11-10 14:05", recipient: null, past: []},
]

const channelIdOf = (key: string): string => shortHex(RAW_CHANNELS.find(c => c.key === key)!.id)
const connectorIdOf = (channelKey: string, key: string | null): string | null =>
    key === null ? null : shortHex(RAW_CONNECTORS.find(c => c.ch === channelKey && c.key === key)!.id!)

const toConnector = (raw: RawConnector, v: { stake: number, slashes: number, inFlight: number, changed: string }): ClprConnector => ({
    admin_key: {_type: KeyType.ED25519, key: raw.admin!.replace("…", "300506032b6570032100") + "e5b2".repeat(15)},
    channel_id: channelIdOf(raw.ch),
    commitment: hexId(raw.key, "c0de"),
    connector_contract_id: raw.contract!,
    connector_id: shortHex(raw.id!),
    created_timestamp: epoch(raw.created),
    in_flight_message_count: v.inFlight,
    locked_stake: String(Math.round(v.stake * HBAR)),
    slash_count: v.slashes,
    stake_recipient_id: raw.recipient ?? null,
    status: raw.status as ClprConnector["status"],
    timestamp: {from: epoch(v.changed), to: null}
})

interface ConnectorVersion {
    from: string
    connector: ClprConnector
}

const CONNECTOR_VERSIONS = new Map<string, ConnectorVersion[]>() // key: channelId + connectorId
const PENDING_CONNECTORS: ClprPendingConnector[] = []
for (const raw of RAW_CONNECTORS) {
    if (raw.status === ClprConnectorStatus.PENDING) {
        PENDING_CONNECTORS.push({
            channel_id: channelIdOf(raw.ch),
            commitment: shortHex(raw.commitment!),
            connector_contract_id: null,
            connector_id: null,
            created_timestamp: epoch(raw.created),
            status: ClprConnectorStatus.PENDING
        })
    } else {
        const versions: ConnectorVersion[] = raw.past.map(p => ({from: epoch(p.changed), connector: toConnector(raw, p)}))
        versions.push({
            from: raw.past.length ? epoch(raw.changed!) : epoch(raw.created),
            connector: toConnector(raw, {stake: raw.stake!, slashes: raw.slashes!, inFlight: raw.inFlight!, changed: raw.changed!})
        })
        CONNECTOR_VERSIONS.set(channelIdOf(raw.ch) + shortHex(raw.id!), versions)
    }
}

// GET /clpr/channels/{channelId}/connectors, optionally filtered by status: completed and pending connectors of the
// channel, newest first
export function getClprMockConnectors(channelId: string, status: ClprConnectorStatus | null = null): ClprConnectorRow[] {
    const rows: ClprConnectorRow[] = [
        ...Array.from(CONNECTOR_VERSIONS.values()).map(v => v[v.length - 1].connector),
        ...PENDING_CONNECTORS
    ]
    return rows
        .filter(c => c.channel_id === channelId && (status === null || c.status === status))
        .sort((a, b) => Number(b.created_timestamp) - Number(a.created_timestamp))
}

// GET /clpr/channels/{channelId}/connectors?connector.id=eq:{id}, with the as-of timestamp parameter if any
export function getClprMockConnector(channelId: string, connectorId: string, asOf: string | null = null): ClprConnector | null {
    const versions = CONNECTOR_VERSIONS.get(channelId + connectorId) ?? []
    const candidates = asOf === null ? versions : versions.filter(v => Number(v.from) <= Number(asOf))
    return candidates.length ? candidates[candidates.length - 1].connector : null
}

// Balance in tinybars of a connector contract, as returned by the existing accounts API
const CONTRACT_BALANCES = new Map<string, number>(RAW_CONNECTORS.filter(c => c.contract).map(c => [c.contract!, Math.round(c.balance! * HBAR)]))

export function getClprMockContractBalance(contractId: string): number | null {
    return CONTRACT_BALANCES.get(contractId) ?? null
}

//
// Messages
//

interface RawMessage {
    ch: string, id: number, type: ClprMessageType, ts: string, hash: string
    tx?: string, sender?: string, target?: string, cn?: string, size?: number | null, payload?: string
    reply?: ClprMessageReplyStatus, replyTo?: number, ctrl?: [string, string][]
}

const RAW_MESSAGES: RawMessage[] = [
    {ch: "1a2b", id: 1244, type: ClprMessageType.DATA, tx: "t", sender: "0.0.2101", target: "0x7788…1a1a", cn: "4d5e", size: 112, ts: "2026-11-10 09:12", hash: "0x91c2…ab07", payload: "0x7b227072696365223a22302e3132227d…"},
    {ch: "1a2b", id: 1243, type: ClprMessageType.CONTROL, size: null, ts: "2026-11-10 08:00", hash: "0x5d1e…c3a9",
        ctrl: [["payload", "config_update"], ["configuration version", "3"], ["max messages per bundle", "1000"], ["max message payload", "65536"], ["max gas per message", "15000000"]]},
    {ch: "1a2b", id: 1242, type: ClprMessageType.RESPONSE, reply: ClprMessageReplyStatus.CONNECTOR_UNDERFUNDED, replyTo: 998, size: 0, ts: "2026-11-10 06:05", hash: "0x0e4f…8812", payload: "0x"},
    {ch: "1a2b", id: 1241, type: ClprMessageType.DATA, tx: "t", sender: "0.0.2101", target: "0x7788…1a1a", cn: "4d5e", size: 96, ts: "2026-11-09 17:45", hash: "0x73b0…e6d4", payload: "0x7b227072696365223a22302e3131227d…"},
    {ch: "1a2b", id: 1240, type: ClprMessageType.RESPONSE, reply: ClprMessageReplyStatus.SUCCESS, replyTo: 997, size: 0, ts: "2026-11-09 10:20", hash: "0xa2c8…1f35", payload: "0x"},
    {ch: "1a2b", id: 1239, type: ClprMessageType.DATA, tx: "t", sender: "0.0.2144", target: "0x4455…9e9e", cn: "88aa", size: 64, ts: "2026-11-08 14:00", hash: "0x6c19…07be", payload: "0x686f6c6c61…"},
    {ch: "2f91", id: 498, type: ClprMessageType.RESPONSE, reply: ClprMessageReplyStatus.APPLICATION_ERROR, replyTo: 480, size: 36, ts: "2026-11-10 03:05", hash: "0xf0e1…d2c3", payload: "0x08c379a0000000000000000000000000000000000000000000000000000000000000002000…"},
    {ch: "2f91", id: 497, type: ClprMessageType.DATA, tx: "t", sender: "0.0.3100", target: "0x91aa…0b0b", cn: "0a0a", size: 128, ts: "2026-11-09 22:30", hash: "0x1357…9bdf", payload: "0x7b226f726465724964223a3432…"},
    {ch: "2f91", id: 496, type: ClprMessageType.DATA, tx: "t", sender: "0.0.3100", target: "0x91aa…0b0b", cn: "0a0a", size: 128, ts: "2026-11-09 21:10", hash: "0x2468…ace0", payload: "0x7b226f726465724964223a3431…"},
    {ch: "5b60", id: 8780, type: ClprMessageType.DATA, tx: "t", sender: "0.0.4410", target: "0x0000…0c0c", cn: "6e6e", size: 200, ts: "2026-11-11 07:20", hash: "0xbeef…0123", payload: "0x7b2274797065223a2268656172746265617422…"},
    {ch: "7c10", id: 204, type: ClprMessageType.DATA, tx: "t", sender: "0.0.5021", target: "0x2211…dd00", cn: "7d7d", size: 88, ts: "2026-11-10 19:44", hash: "0x4455…6677", payload: "0x70696e67…"},
    {ch: "7c10", id: 203, type: ClprMessageType.RESPONSE, reply: ClprMessageReplyStatus.SUCCESS, replyTo: 76, size: 0, ts: "2026-11-10 12:10", hash: "0x8899…aabb", payload: "0x"},
    {ch: "7c10", id: 202, type: ClprMessageType.DATA, tx: "t", sender: "0.0.5021", target: "0x2211…dd00", cn: "7d7d", size: 88, ts: "2026-11-10 08:30", hash: "0xccdd…eeff", payload: "0x70696e67…"},
    {ch: "9e44", id: 32, type: ClprMessageType.DATA, tx: "t", sender: "0.0.6120", target: "0xabcd…ef01", cn: "9a9a", size: 150, ts: "2026-11-10 14:05", hash: "0x1020…3040", payload: "0x7b22616d6f756e74223a31307d…"},
]

// The Data messages are written in the transaction which sent them: they share its consensus timestamp
const DATA_NANOS = 555000111
const MESSAGE_TRANSACTIONS = new Map<string, string>() // key: channelId + ":" + messageId

const acknowledgedThrough = (channelKey: string): number =>
    RAW_CHANNELS.find(c => c.key === channelKey)!.queue.acked

export const CLPR_MOCK_MESSAGES: ClprMessage[] = RAW_MESSAGES.map(m => {
    const channelId = channelIdOf(m.ch)
    const timestamp = epoch(m.ts, m.type === ClprMessageType.DATA ? DATA_NANOS : 0)
    if (m.type === ClprMessageType.DATA) {
        MESSAGE_TRANSACTIONS.set(channelId + ":" + m.id, m.sender + "@" + timestamp)
    }
    return {
        acknowledged: m.id <= acknowledgedThrough(m.ch),
        channel_id: channelId,
        connector_id: connectorIdOf(m.ch, m.cn ?? null),
        control_message: m.ctrl ? Object.fromEntries(m.ctrl) : null,
        message_data: m.type === ClprMessageType.CONTROL ? null : payloadHex(m.payload ?? "0x", m.size ?? 0),
        message_id: m.id,
        reply_status: m.reply ?? null,
        reply_to_message_id: m.replyTo ?? null,
        running_hash: shortHex(m.hash),
        sender: m.sender ? accountAddress(m.sender) : null,
        target_application: m.target ? addressId(m.target) : null,
        timestamp: timestamp,
        type: m.type
    }
})

// GET /clpr/channels/{channelId}/messages: the timestamp parameter is required by the API. Messages newest first.
export function getClprMockMessages(channelId: string, sinceTimestamp: string | null = null): ClprMessage[] {
    return CLPR_MOCK_MESSAGES
        .filter(m => m.channel_id === channelId && (sinceTimestamp === null || Number(m.timestamp) >= Number(sinceTimestamp)))
        .sort((a, b) => Number(b.timestamp) - Number(a.timestamp) || b.message_id - a.message_id)
}

// GET /clpr/channels/{channelId}/messages?timestamp=eq:{timestamp}, selecting the message with the id
export function getClprMockMessage(channelId: string, messageId: number, timestamp: string): ClprMessage | null {
    return CLPR_MOCK_MESSAGES.find(
        m => m.channel_id === channelId && m.message_id === messageId && m.timestamp === timestamp) ?? null
}

// Age in hours of the oldest message not yet acknowledged by the peer, if any (channel messages, newest first,
// limited to the backlog size: the last one returned)
export function getClprMockOldestUnackedHours(channelId: string): number | null {
    const unacked = CLPR_MOCK_MESSAGES.filter(m => m.channel_id === channelId && !m.acknowledged)
    return unacked.length
        ? Math.max(...unacked.map(m => (CLPR_MOCK_NOW_SECONDS - Number(m.timestamp)) / 3600))
        : null
}

// Existing transactions API: GET /transactions?timestamp={timestamp}. The transaction which sent a Data message.
export function getClprMockSendingTransaction(message: ClprMessage): string | null {
    return MESSAGE_TRANSACTIONS.get(message.channel_id + ":" + message.message_id) ?? null
}

//
// Configuration and endpoint manifest
//

const RAW_LEDGER_VERSIONS = [
    {ts: "2026-10-03 08:30", maxMsgs: 1000, payloadKb: 64, gas: 15000000, depth: 10000, syncMb: 4, local: 39, peer: 39, anchor: "0x3344…aa01", anchorId: "0x9f8e…7a61"},
    {ts: "2026-09-01 09:00", maxMsgs: 500, payloadKb: 32, gas: 8000000, depth: 5000, syncMb: 4, local: 39, peer: 39, anchor: "0x3344…aa01", anchorId: "0x9f8e…7a61"},
]

const toConfiguration = (v: typeof RAW_LEDGER_VERSIONS[number]): ClprLedgerConfiguration => ({
    chain_id: "hedera:mainnet",
    consensus_timestamp: epoch(v.ts),
    initial_trust_anchor: "0x" + shortHex(v.anchor).slice(2, 10) + "ab".repeat(28),
    initial_trust_anchor_id: shortHex(v.anchorId),
    protocol_version: 1,
    service_address: "0x" + "0".repeat(37) + "16e",
    throttles: {
        max_gas_per_message: v.gas,
        max_local_endpoints: v.local,
        max_message_payload_bytes: v.payloadKb * KB,
        max_messages_per_bundle: v.maxMsgs,
        max_peer_endpoints: v.peer,
        max_queue_depth: v.depth,
        max_sync_bytes: v.syncMb * MB
    }
})

// GET /clpr/configuration, with the as-of timestamp parameter if any (null if no configuration existed)
export function getClprMockConfiguration(asOf: string | null = null): ClprLedgerConfiguration | null {
    const versions = RAW_LEDGER_VERSIONS.map(toConfiguration) // newest first
    return versions.find(v => asOf === null || Number(v.consensus_timestamp) <= Number(asOf)) ?? null
}

const RAW_MANIFEST_VERSIONS = [
    {version: 7, ts: "2026-10-29 00:00", endpoints: ["52.14.88.201:50212", "52.14.90.17:50212", "34.72.10.5:50212", "34.72.10.6:50212", "18.205.14.9:50212"]},
    {version: 6, ts: "2026-09-29 00:00", endpoints: ["52.14.88.201:50212", "52.14.90.17:50212", "34.72.10.5:50212", "34.72.10.6:50212"]},
]

const toManifest = (v: typeof RAW_MANIFEST_VERSIONS[number]): ClprCurrentEndpointManifest => ({
    consensus_timestamp: epoch(v.ts),
    endpoints: v.endpoints.map(e => ({service_endpoint: {ip_address: e.split(":")[0], port: Number(e.split(":")[1])}})),
    service_address: "0x" + "0".repeat(37) + "16e",
    version: v.version
})

// GET /clpr/endpoint-manifest, with the as-of timestamp parameter if any (null if no manifest existed)
export function getClprMockEndpointManifest(asOf: string | null = null): ClprCurrentEndpointManifest | null {
    const versions = RAW_MANIFEST_VERSIONS.map(toManifest) // newest first
    return versions.find(v => asOf === null || Number(v.consensus_timestamp) <= Number(asOf)) ?? null
}
