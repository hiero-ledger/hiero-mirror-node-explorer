// SPDX-License-Identifier: Apache-2.0

import {describe, expect, it} from 'vitest'
import {mount} from "@vue/test-utils"
import ByteCountView from "@/elements/ByteCountView.vue";

describe("ByteCountView.vue", () => {

    it("0 byte", () => {
        const wrapper = mount(ByteCountView, {
            props: {
                count: 0,
            },
        })
        expect(wrapper.text()).toBe("0 byte")
    })

    it("1 byte", () => {
        const wrapper = mount(ByteCountView, {
            props: {
                count: 1,
            },
        })
        expect(wrapper.text()).toBe("1 byte")
    })

    it("2 bytes", () => {
        const wrapper = mount(ByteCountView, {
            props: {
                count: 2,
            },
        })
        expect(wrapper.text()).toBe("2 bytes")
    })

    it("1024 bytes", () => {
        const wrapper = mount(ByteCountView, {
            props: {
                count: 1024,
            },
        })
        expect(wrapper.text()).toBe("1,024 bytes")
    })

})
