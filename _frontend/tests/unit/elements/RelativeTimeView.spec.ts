// SPDX-License-Identifier: Apache-2.0

import {afterAll, beforeAll, describe, expect, it, vi} from 'vitest'
import {mount} from "@vue/test-utils"
import RelativeTimeView from "@/elements/RelativeTimeView.vue";

describe("RelativeTimeView.vue", () => {

    const msPerDay = 24 * 3600 * 1000


    beforeAll(() => {
        vi.useFakeTimers()
    })

    afterAll(() => {
        vi.useRealTimers()
    })

    it("4 days ago", async () => {
        const now = new Date("2026-01-15T12:00:00Z")
        const eventDate = new Date("2026-01-11T12:00:00Z")

        vi.setSystemTime(now)
        const wrapper = mount(RelativeTimeView, {
            props: {
                date: eventDate,
            },
        })
        expect(wrapper.text()).toBe("4 days ago")

        await vi.advanceTimersByTimeAsync(msPerDay)
        expect(wrapper.text()).toBe("5 days ago")

        wrapper.unmount()
    })

    it("4 months ago", async () => {
        const now = new Date("2026-01-15T12:00:00Z")
        const eventDate = new Date("2025-09-11T12:00:00Z")

        vi.setSystemTime(now)
        const wrapper = mount(RelativeTimeView, {
            props: {
                date: eventDate,
            },
        })
        expect(wrapper.text()).toBe("4 mo. ago")

        await vi.advanceTimersByTimeAsync(31 * msPerDay)
        expect(wrapper.text()).toBe("5 mo. ago")

        wrapper.unmount()
    })

    it("4 months ago - within year", async () => {
        const now = new Date("2026-06-15T12:00:00Z")
        const eventDate = new Date("2026-02-11T12:00:00Z")

        vi.setSystemTime(now)
        const wrapper = mount(RelativeTimeView, {
            props: {
                date: eventDate,
            },
        })
        expect(wrapper.text()).toBe("4 mo. ago")

        await vi.advanceTimersByTimeAsync(31 * msPerDay)
        expect(wrapper.text()).toBe("5 mo. ago")

        wrapper.unmount()
    })

    it("4 years ago", async () => {
        const now = new Date("2026-01-15T12:00:00Z")
        const eventDate = new Date("2022-01-11T12:00:00Z")

        vi.setSystemTime(now)
        const wrapper = mount(RelativeTimeView, {
            props: {
                date: eventDate,
            },
        })
        expect(wrapper.text()).toBe("4 yr. ago")

        await vi.advanceTimersByTimeAsync(365 * msPerDay)
        expect(wrapper.text()).toBe("5 yr. ago")

        wrapper.unmount()
    })

})
