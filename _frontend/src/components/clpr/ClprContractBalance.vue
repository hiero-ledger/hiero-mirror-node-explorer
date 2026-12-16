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

<script lang="ts" setup>

import {computed, onBeforeUnmount, onMounted} from "vue";
import HbarAmount from "@/components/values/HbarAmount.vue";
import {AccountByIdCache} from "@/utils/cache/AccountByIdCache.ts";

const props = defineProps({
  contractId: {
    type: String,
    required: true
  }
})

// get the balance of the account associated to the contract
const contractId = computed(() => props.contractId ?? null)
const accountLookup = AccountByIdCache.instance.makeLookup(contractId)
onMounted(() => accountLookup.mount())
onBeforeUnmount(() => accountLookup.unmount())
const balance = computed(() => accountLookup.entity.value?.balance?.balance ?? null)

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
