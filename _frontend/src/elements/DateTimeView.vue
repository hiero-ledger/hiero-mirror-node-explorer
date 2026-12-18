// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <span>{{ formattedDate }}</span>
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
  intervalId = window.setInterval(() => now.value = new Date(), 12 * 3600);
})
onBeforeUnmount(() => {
  window.clearInterval(intervalId)
  intervalId = -1
})

//
// formattedElapsedTime
//
const formatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "short",
  timeStyle: "short",
})

const formattedDate = computed(() => {
  return formatter.format(props.date)
})

</script>
