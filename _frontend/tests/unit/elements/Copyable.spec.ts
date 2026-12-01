// SPDX-License-Identifier: Apache-2.0

import {beforeEach, describe, expect, it, vi} from 'vitest'
import {flushPromises, mount} from "@vue/test-utils"
import {defineComponent, h} from "vue";
import Copyable from "@/elements/Copyable.vue";

describe("Copyable.vue", () => {

    let writeText: ReturnType<typeof vi.fn>

    beforeEach(() => {
        writeText = vi.fn().mockResolvedValue(undefined)
        Object.defineProperty(navigator, "clipboard", {
            value: {writeText},
            configurable: true
        })
    })

    it("has no copy button when enableCopy is false", async () => {

        const wrapper = mount(Copyable, {
            props: {
                contentToCopy: "0.0.42",
                enableCopy: false
            },
            slots: {
                default: "0.0.42"
            }
        })
        await flushPromises()

        expect(wrapper.text()).toBe("0.0.42")
        expect(wrapper.find(".copy-button").exists()).toBe(false)

        wrapper.unmount()
        await flushPromises()
    });

    it("has no copy button when there is nothing to copy", async () => {

        const wrapper = mount(Copyable, {
            props: {
                contentToCopy: ""
            }
        })
        await flushPromises()

        expect(wrapper.find(".copy-button").exists()).toBe(false)

        wrapper.unmount()
        await flushPromises()
    });

    it("the whole content is the click target and the icon is only a hint", async () => {

        const parentClick = vi.fn()
        const Parent = defineComponent({
            render: () => h("div", {onClick: parentClick}, [
                h(Copyable, {contentToCopy: "0.0.42"}, () => h("span", {class: "content"}, "0.0.42"))
            ])
        })
        const wrapper = mount(Parent)
        await flushPromises()

        const target = wrapper.get(".copy-on-click")
        expect(target.attributes("role")).toBe("button")
        expect(target.attributes("aria-label")).toBe("Copy")
        expect(target.attributes("title")).toBe("Copy")
        expect(wrapper.find("button.copy-button").exists()).toBe(false)
        const icon = wrapper.get("#shyCopyButton .copy-button")
        expect(icon.attributes("aria-hidden")).toBe("true")
        expect(icon.find("svg").exists()).toBe(true)

        await wrapper.get("span.content").trigger("click")
        await flushPromises()

        expect(writeText).toHaveBeenCalledWith("0.0.42")
        expect(wrapper.findComponent(Copyable).emitted("copyMade")).toHaveLength(1)
        expect(parentClick).not.toHaveBeenCalled()

        wrapper.unmount()
        await flushPromises()
    });

    it("copies with the keyboard (Enter)", async () => {

        const wrapper = mount(Copyable, {
            props: {
                contentToCopy: "0.0.42"
            },
            slots: {
                default: "0.0.42"
            }
        })
        await flushPromises()

        await wrapper.get(".copy-on-click").trigger("keydown", {key: "Enter"})
        await flushPromises()

        expect(writeText).toHaveBeenCalledWith("0.0.42")

        wrapper.unmount()
        await flushPromises()
    });

    it("does not copy when there is nothing to copy", async () => {

        const wrapper = mount(Copyable, {
            props: {
                contentToCopy: ""
            },
            slots: {
                default: "None"
            }
        })
        await flushPromises()

        expect(wrapper.find(".copy-on-click").exists()).toBe(false)
        await wrapper.trigger("click")
        expect(writeText).not.toHaveBeenCalled()

        wrapper.unmount()
        await flushPromises()
    });

});
