// SPDX-License-Identifier: Apache-2.0

import {describe, expect, test, vi} from 'vitest'
import {flushPromises, mount} from "@vue/test-utils";
import {nextTick} from "vue";
import EVMAddress from "@/components/values/EVMAddress.vue";
import Oruga from "@oruga-ui/oruga-next";
import {SAMPLE_ACCOUNT_WITH_NATIVE_EVM_ADDRESS} from "../Mocks";
import MockAdapter from "axios-mock-adapter";
import axios from "axios";
import router from "@/utils/RouteManager.ts";

describe("EVMAddress", () => {

    const evmAddress = "0xe6d5514b8de7ef9e5f5c4cc2e8ca0207129deb65"
    const compactAddress = "0xe6…9deb65"
    const longZeroAddress = "0x00000000000000000000000000000000002d21e6"
    const entityId = "0.0.2957798"
    const systemContractAddress = "0x0000000000000000000000000000000000000167"
    const systemContractLabel = "Hedera Token Service System Contract"

    test("Constructing with EVM address and no Hedera ID", async () => {

        const mock = new MockAdapter(axios as any);
        const matcher1 = "/api/v1/accounts/" + evmAddress
        mock.onGet(matcher1).reply(200, SAMPLE_ACCOUNT_WITH_NATIVE_EVM_ADDRESS);

        await router.push("/") // To avoid "missing required param 'network'" error
        const wrapper = mount(EVMAddress, {
            global: {
                plugins: [router, Oruga]
            },
            props: {
                address: evmAddress
            },
        });
        await flushPromises()

        expect(wrapper.text()).toBe(`${evmAddress}(${entityId})`)

        wrapper.unmount()
        await flushPromises()
        mock.restore()
    })

    test("Constructing a compact form with EVM address and no Hedera ID", async () => {

        const mock = new MockAdapter(axios as any);
        const matcher1 = "/api/v1/accounts/" + evmAddress
        mock.onGet(matcher1).reply(200, SAMPLE_ACCOUNT_WITH_NATIVE_EVM_ADDRESS);

        await router.push("/") // To avoid "missing required param 'network'" error
        const wrapper = mount(EVMAddress, {
            global: {
                plugins: [router, Oruga]
            },
            props: {
                address: evmAddress,
                compact: true
            },
        });
        await flushPromises()

        expect(wrapper.text()).toBe(`${compactAddress}(${entityId})`)

        wrapper.unmount()
        await flushPromises()
        mock.restore()
    })

    test("Constructing with long-zero address and no Hedera ID", async () => {

        const mock = new MockAdapter(axios as any);
        const matcher2 = "/api/v1/accounts/" + longZeroAddress
        mock.onGet(matcher2).reply(200, SAMPLE_ACCOUNT_WITH_NATIVE_EVM_ADDRESS);

        await router.push("/") // To avoid "missing required param 'network'" error
        const wrapper = mount(EVMAddress, {
            global: {
                plugins: [router, Oruga]
            },
            props: {
                address: longZeroAddress
            },
        });
        await flushPromises()

        expect(wrapper.text()).toBe(`${evmAddress}(${entityId})`)

        wrapper.unmount()
        await flushPromises()
        mock.restore()
    })

    test("Constructing with Hedera ID and EVM address", async () => {

        const mock = new MockAdapter(axios)
        mock.onGet("api/v1/contracts/" + evmAddress).reply(404)
        await router.push("/") // To avoid "missing required param 'network'" error
        const wrapper = mount(EVMAddress, {
            global: {
                plugins: [router, Oruga]
            },
            props: {
                address: evmAddress,
                id: entityId,
            },
        });
        await flushPromises()

        expect(wrapper.text()).toBe(`${evmAddress}(${entityId})`)

        wrapper.unmount()
        await flushPromises()
        mock.restore()
    })

    test("Constructing with Hedera ID and EVM address, not showing ID and showing type", async () => {

        const mock = new MockAdapter(axios)
        mock.onGet("api/v1/contracts/" + evmAddress).reply(404)
        await router.push("/") // To avoid "missing required param 'network'" error
        const wrapper = mount(EVMAddress, {
            global: {
                plugins: [router, Oruga]
            },
            props: {
                address: evmAddress,
                id: entityId,
                showId: false,
                showType: true
            },
        });
        await flushPromises()

        expect(wrapper.text()).toBe(`${evmAddress}`)

        wrapper.unmount()
        await flushPromises()
        mock.restore()
    })

    test("Hides the verification badge while an address is pending and after it fails to resolve", async () => {
        const unknownAddress = "0x1234567890123456789012345678901234567890"
        const mock = new MockAdapter(axios)
        mock.onGet("api/v1/contracts/" + unknownAddress).reply(404)
        mock.onGet("api/v1/accounts/" + unknownAddress).reply(404)

        await router.push("/")
        const wrapper = mount(EVMAddress, {
            global: {
                plugins: [router, Oruga]
            },
            props: {
                address: unknownAddress,
                showType: true
            },
        })

        try {
            await nextTick() // Render the address before the lookup finishes.
            expect(wrapper.text()).toBe(unknownAddress)
            expect(wrapper.find(".address-type .circle-check").exists()).toBe(false)

            await flushPromises()
            expect(wrapper.text()).toBe(unknownAddress)
            expect(wrapper.find(".address-type .circle-check").exists()).toBe(false)
        } finally {
            wrapper.unmount()
            mock.restore()
        }
    })

    test("Constructing with System Contract address", async () => {

        await router.push("/") // To avoid "missing required param 'network'" error
        const wrapper = mount(EVMAddress, {
            global: {
                plugins: [router, Oruga]
            },
            props: {
                address: systemContractAddress,
            },
        });
        await flushPromises()
        await vi.dynamicImportSettled()

        expect(wrapper.text()).toBe(`${systemContractAddress}(${systemContractLabel})`)

        wrapper.unmount()
        await flushPromises()
    })

})
