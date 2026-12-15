// SPDX-License-Identifier: Apache-2.0

import {afterEach, beforeEach, describe, expect, test} from "vitest"
import {flushPromises, mount, VueWrapper} from "@vue/test-utils"
import axios from "axios"
import MockAdapter from "axios-mock-adapter"
import Oruga from "@oruga-ui/oruga-next"
import router from "@/utils/RouteManager.ts"
import {HMSF} from "@/utils/HMSF"
import CLPR_Channels from "@/pages/CLPR_Channels.vue"
import DashboardCardV2 from "@/components/DashboardCardV2.vue"
import ClprChannelTable from "@/components/clpr/ClprChannelTable.vue"
import {ClprChannel, ClprChannelsResponse, ClprChannelStatus} from "@/schemas/MirrorNodeSchemas.ts"
import {ClprChannelCache} from "@/utils/cache/ClprChannelCache.ts"

HMSF.forceUTC = true

const TABLE_HEADERS = "CHANNEL IDPEER CHAINSTATUSVERIFIER CONTRACTBACKLOGCREATED"

// 0x1a2b000…3c4d: the 32 bytes channel id of a 4 digits prefix and a 4 digits suffix
const makeChannelId = (prefix: string, suffix: string): string => "0x" + prefix + "0".repeat(56) + suffix

const makeChannel = (
    channelId: string,
    chainId: string,
    status: ClprChannelStatus,
    created: string,
    verifier: string,
    nextMessageId: number,
    ackedMessageId: number): ClprChannel => ({
    acked_message_id: ackedMessageId,
    chain_id: chainId,
    channel_context: "0x0000016e",
    channel_id: channelId,
    config_proof_bytes: "0x1122",
    created_timestamp: created,
    endpoint_manifest: {
        endpoints: [{
            account_id: null,
            service_endpoint: {ip_address: "34.72.10.5", port: 50212},
            tls_certificate: null
        }],
        version: 4
    },
    endpoint_manifest_proof_bytes: "0x3344",
    endpoint_manifest_proof_timestamp: null,
    endpoint_manifest_version: 4,
    last_config_timestamp: null,
    next_message_id: nextMessageId,
    peer_config_timestamp: null,
    peer_manifest_recovered: false,
    peer_throttles: {
        max_gas_per_message: 3000000,
        max_local_endpoints: null,
        max_message_payload_bytes: 32768,
        max_messages_per_bundle: 500,
        max_peer_endpoints: null,
        max_queue_depth: 1000,
        max_sync_bytes: 4194304
    },
    peer_verifier: "0x55aabb",
    received_message_id: 12,
    received_running_hash: "0xbb22",
    salt: "0x7ab3f1",
    sent_running_hash: "0xaa11",
    status: status,
    timestamp: {from: created, to: null},
    trust_anchor: "0x3344",
    trust_anchor_id: "0x9f8e",
    verifier_contract_id: verifier,
    verifier_fingerprint: "0x55aabb"
})

const CHANNEL_A = makeChannel(
    makeChannelId("7c10", "aa21"), "eip155:1", ClprChannelStatus.CLOSING, "1791201600.000000000", "0.0.601", 205, 201)
const CHANNEL_B = makeChannel(
    makeChannelId("3d77", "1b90"), "eip155:137", ClprChannelStatus.DRAINED, "1790755200.000000000", "0.0.512", 64, 63)
const CHANNEL_C = makeChannel(
    makeChannelId("1a2b", "3c4d"), "eip155:1", ClprChannelStatus.ACTIVE, "1789913100.000000000", "0.0.456", 1245, 1240)
const CHANNEL_D = makeChannel(
    makeChannelId("2f91", "8e02"), "eip155:137", ClprChannelStatus.ACTIVE, "1789205400.000000000", "0.0.500", 499, 488)
const CHANNELS = [CHANNEL_A, CHANNEL_B, CHANNEL_C, CHANNEL_D]

const ROW_A = "0x7c10…aa21eip155:1CLOSING0.0.601312:00:00.0000\u00a0PMOct 5, 2026, UTC"
const ROW_B = "0x3d77…1b90eip155:137DRAINED0.0.51208:00:00.0000\u00a0AMSep 30, 2026, UTC"
const ROW_C = "0x1a2b…3c4deip155:1ACTIVE0.0.45642:05:00.0000\u00a0PMSep 20, 2026, UTC"
const ROW_D = "0x2f91…8e02eip155:137ACTIVE0.0.500109:30:00.0000\u00a0AMSep 12, 2026, UTC"

// Channels created at distinct times, the most recent first
const makeManyChannels = (
    count: number,
    prefix = "aaaa",
    chainId = "eip155:1",
    status = ClprChannelStatus.ACTIVE): ClprChannel[] => {
    const result: ClprChannel[] = []
    for (let i = 0; i < count; i++) {
        const suffix = i.toString(16).padStart(4, "0")
        result.push(makeChannel(
            makeChannelId(prefix, suffix), chainId, status, "17900000" + (99 - i) + ".000000000", "0.0.456", 10, 9))
    }
    return result
}

describe("CLPR_Channels.vue", () => {

    let mock: MockAdapter
    let wrapper: VueWrapper | null = null

    beforeEach(() => {
        ClprChannelCache.instance.clear()
        mock = new MockAdapter(axios as any)
    })

    afterEach(async () => {
        wrapper?.unmount()
        wrapper = null
        await flushPromises()
        mock.restore()
    })

    const mountPage = async (channels: ClprChannel[]): Promise<VueWrapper> => {
        const response: ClprChannelsResponse = {channels: channels, links: {next: null}}
        mock.onGet("api/v1/clpr/channels").reply(200, response)
        wrapper = mount(CLPR_Channels, {
            global: {plugins: [router, Oruga]},
            props: {},
        })
        await flushPromises()
        return wrapper
    }

    const selectOptions = (w: VueWrapper, dataCy: string): string[] =>
        w.get(`[data-cy="${dataCy}"]`).findAll("option").map(o => o.text())

    const bodyRows = (w: VueWrapper): string[] =>
        w.get("tbody").findAll("tr:not(.o-table__tr-empty)").map(r => r.text())

    //
    // Content
    //

    test("channels table content", async () => {
        const w = await mountPage(CHANNELS)

        const card = w.findComponent(DashboardCardV2)
        expect(card.exists()).toBe(true)
        expect(card.text()).toMatch(RegExp("^Channels"))

        const table = card.findComponent(ClprChannelTable)
        expect(table.exists()).toBe(true)
        expect(table.get("thead").text()).toBe(TABLE_HEADERS)
        expect(bodyRows(w)).toStrictEqual([ROW_A, ROW_B, ROW_C, ROW_D])

        expect(mock.history.get.map(r => r.url)).toStrictEqual(["api/v1/clpr/channels"])
        expect(mock.history.get[0].params).toStrictEqual({limit: 100})
    })

    test("channel id is shortened, with the full value as title", async () => {
        const w = await mountPage(CHANNELS)

        const label = w.get("tbody tr").get(".hex-label")
        expect(label.text()).toBe("0x7c10…aa21")
        expect(label.attributes("title")).toBe(CHANNEL_A.channel_id)
    })

    test("backlog is the number of messages sent and not yet acknowledged", async () => {
        const w = await mountPage([CHANNEL_A, CHANNEL_B])

        const rows = w.get("tbody").findAll("tr:not(.o-table__tr-empty)")
        expect(rows[0].findAll("td")[4].text()).toBe("3")   // 205 - 1 - 201
        expect(rows[1].findAll("td")[4].text()).toBe("0")   // 64 - 1 - 63
    })

    //
    // Filters
    //

    test("filter options", async () => {
        const w = await mountPage(CHANNELS)

        expect(selectOptions(w, "select-chain")).toStrictEqual(["CHAINS: ALL", "eip155:1", "eip155:137"])
        expect(selectOptions(w, "select-status")).toStrictEqual(
            ["STATUS: ALL", "ACTIVE", "PAUSED", "CLOSING", "DRAINED", "CLOSED"])
    })

    test("filter by status", async () => {
        const w = await mountPage(CHANNELS)

        await w.get('[data-cy="select-status"]').setValue(ClprChannelStatus.ACTIVE)
        expect(bodyRows(w)).toStrictEqual([ROW_C, ROW_D])

        await w.get('[data-cy="select-status"]').setValue(ClprChannelStatus.DRAINED)
        expect(bodyRows(w)).toStrictEqual([ROW_B])

        await w.get('[data-cy="select-status"]').setValue("")
        expect(bodyRows(w)).toStrictEqual([ROW_A, ROW_B, ROW_C, ROW_D])
    })

    test("filter by chain", async () => {
        const w = await mountPage(CHANNELS)

        await w.get('[data-cy="select-chain"]').setValue("eip155:137")
        expect(bodyRows(w)).toStrictEqual([ROW_B, ROW_D])

        await w.get('[data-cy="select-chain"]').setValue("eip155:1")
        expect(bodyRows(w)).toStrictEqual([ROW_A, ROW_C])

        await w.get('[data-cy="select-chain"]').setValue("")
        expect(bodyRows(w)).toStrictEqual([ROW_A, ROW_B, ROW_C, ROW_D])
    })

    test("filter by chain and status", async () => {
        const w = await mountPage(CHANNELS)

        await w.get('[data-cy="select-chain"]').setValue("eip155:137")
        await w.get('[data-cy="select-status"]').setValue(ClprChannelStatus.ACTIVE)
        expect(bodyRows(w)).toStrictEqual([ROW_D])

        await w.get('[data-cy="select-chain"]').setValue("eip155:1")
        expect(bodyRows(w)).toStrictEqual([ROW_C])
    })

    test("column headers are kept when no channel matches the filters", async () => {
        const w = await mountPage(CHANNELS)

        await w.get('[data-cy="select-chain"]').setValue("eip155:137")
        await w.get('[data-cy="select-status"]').setValue(ClprChannelStatus.CLOSING)

        expect(w.get("thead").text()).toBe(TABLE_HEADERS)
        expect(bodyRows(w)).toStrictEqual([])
        expect(w.text()).toContain("No data")
    })
})
