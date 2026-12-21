// SPDX-License-Identifier: Apache-2.0

import {beforeEach, describe, expect, it, vi} from 'vitest'
import {flushPromises, mount} from "@vue/test-utils"
import {defineComponent, h} from "vue";
import Copyable from "@/elements/Copyable.vue";
import DateTimeView from "@/elements/DateTimeView.vue";

describe("DateTimeView.vue", () => {

    it("7/14/1789, 7h45PM", () => {
        const date = new Date(189, 6, 14, 7, 45)
        const wrapper = mount(DateTimeView, {
            props: {
                date: date,
            },
        })
        expect(wrapper.text()).toBe("7/14/89, 7:45 AM")
    })

})
