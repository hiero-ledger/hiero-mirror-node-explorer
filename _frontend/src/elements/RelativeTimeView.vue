// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <span>{{ formattedRelativeTime }}</span>
</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, onBeforeUnmount, onMounted, ref} from "vue";

const props = defineProps<{
  date: Date
}>()

//
// now
//
const now = ref(new Date())
let intervalId = -1
onMounted(() => {
  intervalId = window.setInterval(() => now.value = new Date(), 3600_000);
})
onBeforeUnmount(() => {
  window.clearInterval(intervalId)
  intervalId = -1
})

//
// formattedElapsedTime
//
const formattedRelativeTime = computed(() => {
  let result: string
  const formatter = new Intl.RelativeTimeFormat("en-US", {
    numeric: "always",
    style: "short"
  });
  const oneMonthAgo = makeOneMonthAgo(now.value)
  const oneYearAgo = makeOneYearAgo(now.value)
  if (props.date >= oneMonthAgo) {
    // Relative time in days
    const dayCount = computeDayDelta(props.date, now.value)
    result = formatter.format(-dayCount, "day")
  } else if (props.date >= oneYearAgo) {
    // Relative time in months
    const monthCount = computeMonthDelta(props.date, now.value)
    result = formatter.format(-monthCount, "month")
  } else {
    // Relative time in years
    const yearCount = computeYearDelta(props.date, now.value)
    result = formatter.format(-yearCount, "year")
  }
  return result
})


//
// Date utils
//

function makeOneMonthAgo(date: Date): Date {
  const result = new Date(date)
  if (result.getMonth() > 0) {
    result.setMonth(result.getMonth() - 1)
  } else { // january
    result.setFullYear(result.getFullYear()-1, 11)
  }
  return result
}

function makeOneYearAgo(date: Date): Date {
  const result = new Date(date)
  result.setFullYear(result.getFullYear()-1)
  return result
}

function computeDayDelta(d1: Date, d2: Date): number {
  const msPerDay = 24 * 3600 * 1000
  return Math.floor((d2.getTime() - d1.getTime()) / msPerDay)
}

function computeMonthDelta(d1: Date, d2: Date): number {
  let result: number
  const yearStart = computeStartOfYear(d2)
  if (d1 >= yearStart) {
    result = d2.getMonth() - d1.getMonth()
  } else {
    result = d2.getMonth() + (12 - d1.getMonth())
  }
  return result
}

function computeYearDelta(d1: Date, d2: Date): number {
  return d2.getFullYear() - d1.getFullYear()
}

function computeStartOfYear(date: Date): Date {
  const result = new Date(date)
  result.setMonth(0)
  result.setDate(1)
  result.setHours(0, 0, 0, 0)
  return result
}

</script>
