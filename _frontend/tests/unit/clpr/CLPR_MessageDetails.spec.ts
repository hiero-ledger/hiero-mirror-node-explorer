// SPDX-License-Identifier: Apache-2.0

import {describe, expect, it} from 'vitest'
import {flushPromises, mount} from "@vue/test-utils"
import Oruga from "@oruga-ui/oruga-next";
import {HMSF} from "@/utils/HMSF";
import router from "@/utils/RouteManager.ts";
import CLPR from "@/pages/CLPR.vue";
import CLPR_MessageDetails from "@/pages/CLPR_MessageDetails.vue";
import ClprMessagesCard from "@/components/clpr/ClprMessagesCard.vue";
import {getClprMockCompletedChannels, getClprMockMessages} from "@/components/clpr/ClprMockData.ts";

HMSF.forceUTC = true

const CHANNEL_ID = getClprMockCompletedChannels().find(c => c.channel_id!.startsWith("0x1a2b"))!.channel_id!
const MESSAGE = getClprMockMessages(CHANNEL_ID).find(m => m.message_id === 1244)!

describe("CLPR_MessageDetails.vue", () => {

    it("Should navigate to the message details when clicking on a row of the messages table", async () => {

        await router.push("/")

        const wrapper = mount(ClprMessagesCard, {
            global: {plugins: [router, Oruga]},
            props: {channelId: CHANNEL_ID},
        });
        await flushPromises()

        const firstMessage = getClprMockMessages(CHANNEL_ID)[0]
        await wrapper.get('tbody tr td').trigger('click')
        await flushPromises()

        expect(router.currentRoute.value.name).toBe("CLPR_MessageDetails")
        expect(router.currentRoute.value.params.channelId).toBe(CHANNEL_ID)
        expect(router.currentRoute.value.params.timestamp).toBe(firstMessage.timestamp)
        expect(router.currentRoute.value.params.messageId).toBe(firstMessage.message_id.toString())

        wrapper.unmount()
    });

    it("Should display the message details", async () => {

        await router.push("/")

        const wrapper = mount(CLPR_MessageDetails, {
            global: {plugins: [router, Oruga]},
            props: {channelId: CHANNEL_ID, timestamp: MESSAGE.timestamp, messageId: "1244"},
        });
        await flushPromises()

        expect(wrapper.text()).toContain("Message 1244")
        expect(wrapper.get("#type").text()).toContain("DATA")
        expect(wrapper.get("#acknowledged").text()).toContain("No")
        expect(wrapper.get("[data-cy='outcome-banner']").text()).toContain("Queued")
        expect(wrapper.text()).not.toContain("not found")

        wrapper.unmount()
    });

    it("Should display a notification when the message is unknown", async () => {

        await router.push("/")

        const wrapper = mount(CLPR_MessageDetails, {
            global: {plugins: [router, Oruga]},
            props: {channelId: CHANNEL_ID, timestamp: MESSAGE.timestamp, messageId: "999999"},
        });
        await flushPromises()

        expect(wrapper.text()).toContain("not found")

        wrapper.unmount()
    });

    it("Should keep the CLPR tabs, with Channels selected, and go back to the channels from the Channels tab", async () => {

        await router.push("/mainnet/clpr/channel/" + CHANNEL_ID + "/message/" + MESSAGE.timestamp + "/1244")

        const wrapper = mount(CLPR, {
            global: {plugins: [router, Oruga]},
            props: {},
        });
        await flushPromises()

        expect(wrapper.find("#tab-CLPR_Messages").exists()).toBe(false)
        expect(wrapper.get("#tab-CLPR_Channels").classes()).toContain("is-active")
        expect(wrapper.text()).toContain("Message 1244")

        await wrapper.get("#tab-CLPR_Channels").trigger("click")
        await flushPromises()

        expect(router.currentRoute.value.name).toBe("CLPR_Channels")
        expect(wrapper.find("table").exists()).toBe(true)

        wrapper.unmount()
    });
});
