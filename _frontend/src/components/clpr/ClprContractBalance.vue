// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <HbarAmount v-if="balance !== null" :amount="balance" :decimals="2"/>
  <span v-else class="h-is-low-contrast">None</span>
</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed} from "vue";
import HbarAmount from "@/components/values/HbarAmount.vue";
import {getClprMockContractBalance} from "@/components/clpr/ClprMockData.ts";

// Spendable balance of a connector: the balance of its connector contract, from the existing accounts API (one lookup
// per displayed connector). Mock data for now.
const props = defineProps({
  contractId: {
    type: String,
    required: true
  }
})

const balance = computed(() => getClprMockContractBalance(props.contractId))

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
