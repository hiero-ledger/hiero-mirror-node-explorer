// SPDX-License-Identifier: Apache-2.0

import {beforeEach, describe, expect, it, vi} from "vitest";
import {flushPromises, mount} from "@vue/test-utils";
import CopyButtonView from "@/elements/CopyButtonView.vue";

describe("CopyButtonView.vue", () => {

    let writeText: ReturnType<typeof vi.fn>

    beforeEach(() => {
        writeText = vi.fn().mockResolvedValue(undefined)
        Object.defineProperty(navigator, "clipboard", {
            value: {writeText},
            configurable: true
        })
    })

    it("default label", async () => {
        const wrapper = mount(CopyButtonView, {
            props: {
                contentToCopy: "0.0.42",
            }
        })
        await flushPromises()
        expect(wrapper.text()).toBe("Copy")
    })

    it("custom label", async () => {
        const wrapper = mount(CopyButtonView, {
            props: {
                contentToCopy: "0.0.42",
                label: "Copy It"
            }
        })
        await flushPromises()
        expect(wrapper.text()).toBe("Copy It")
    })

    it("click action", async () => {
        vi.useFakeTimers()

        const wrapper = mount(CopyButtonView, {
            props: {
                contentToCopy: "0.0.42",
            }
        })
        await flushPromises()

        await wrapper.find('button').trigger('click')
        await flushPromises()
        expect(writeText).toHaveBeenCalledWith("0.0.42")
        expect(wrapper.text()).toBe("Copied")
        await vi.advanceTimersByTimeAsync(799)
        expect(wrapper.text()).toBe("Copied")
        await vi.advanceTimersByTimeAsync(1)
        expect(wrapper.text()).toBe("Copy")

        wrapper.unmount()
        await flushPromises()
    })

})
