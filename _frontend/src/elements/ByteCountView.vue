// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <span>{{ formattedCount }} {{ unitSuffix }}</span>
</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed} from "vue";

const props = defineProps<{
  count: number
}>()

const formattedCount = computed(() => props.count.toLocaleString())
const unitSuffix = computed(() => props.count <= 1 ? "byte" : "bytes")

</script>
