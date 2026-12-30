// noinspection DuplicatedCode

// SPDX-License-Identifier: Apache-2.0

import {describe, expect, test} from 'vitest'
import {flushPromises} from "@vue/test-utils";
import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import {
    SAMPLE_CLPR_CHANNEL_ACTIVE,
    SAMPLE_CLPR_CHANNELS,
    SAMPLE_CLPR_FLAGGED_CHANNELS,
    SAMPLE_PEER_NETWORK_REPORT_1,
    SAMPLE_PEER_NETWORK_REPORTS
} from "../Mocks";
import {ClprNetworkAnalyzer} from "@/utils/analyzer/ClprNetworkAnalyzer.ts";
import {fetchGetURLs} from "../MockUtils.ts";

describe("ClprNetworkAnalyzer.spec.ts", () => {

    test("mount + unmount", async () => {

        const matcher1 = "api/v1/clpr/channels"
        const mock = new MockAdapter(axios as any);
        mock.onGet(matcher1).reply(200, SAMPLE_CLPR_CHANNELS)

        // 1) new
        const clprNetworkAnalyzer = new ClprNetworkAnalyzer()
        expect(fetchGetURLs(mock)).toStrictEqual([])
        expect(clprNetworkAnalyzer.channels.value).toBe(null)
        expect(clprNetworkAnalyzer.peerNetworks.value).toStrictEqual([])
        expect(clprNetworkAnalyzer.activePeerNetworks.value).toStrictEqual([])
        expect(clprNetworkAnalyzer.activeChannels.value).toBe(null)
        expect(clprNetworkAnalyzer.flaggedChannels.value).toBe(null)
        expect(clprNetworkAnalyzer.sentMessageCount.value).toBe(0)
        expect(clprNetworkAnalyzer.receivedMessageCount.value).toBe(0)

        // 2) mount
        clprNetworkAnalyzer.mount()
        await flushPromises()
        expect(fetchGetURLs(mock)).toStrictEqual([
            "api/v1/clpr/channels"
        ])
        expect(clprNetworkAnalyzer.channels.value).toStrictEqual(SAMPLE_CLPR_CHANNELS.channels)
        expect(clprNetworkAnalyzer.peerNetworks.value).toStrictEqual(SAMPLE_PEER_NETWORK_REPORTS)
        expect(clprNetworkAnalyzer.activePeerNetworks.value).toStrictEqual([SAMPLE_PEER_NETWORK_REPORT_1])
        expect(clprNetworkAnalyzer.activeChannels.value).toStrictEqual([SAMPLE_CLPR_CHANNEL_ACTIVE])
        expect(clprNetworkAnalyzer.flaggedChannels.value).toStrictEqual(SAMPLE_CLPR_FLAGGED_CHANNELS)
        expect(clprNetworkAnalyzer.sentMessageCount.value).toBe(
            SAMPLE_PEER_NETWORK_REPORTS.reduce((total, report) => total + report.sentMessagesCount, 0)
        )
        expect(clprNetworkAnalyzer.receivedMessageCount.value).toBe(
            SAMPLE_PEER_NETWORK_REPORTS.reduce((total, report) => total + report.receivedMessagesCount, 0)
        )

        // 4) unmount
        clprNetworkAnalyzer.unmount()
        await flushPromises()
        expect(fetchGetURLs(mock)).toStrictEqual([
            "api/v1/clpr/channels"
        ])
        expect(clprNetworkAnalyzer.channels.value).toBe(null)
        expect(clprNetworkAnalyzer.peerNetworks.value).toStrictEqual([])
        expect(clprNetworkAnalyzer.activePeerNetworks.value).toStrictEqual([])
        expect(clprNetworkAnalyzer.activeChannels.value).toBe(null)
        expect(clprNetworkAnalyzer.flaggedChannels.value).toBe(null)
        expect(clprNetworkAnalyzer.sentMessageCount.value).toBe(0)
        expect(clprNetworkAnalyzer.receivedMessageCount.value).toBe(0)
    })

})
