// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <template v-if="contractId != null">

    <div v-if="fullMatch || partialMatch" class="h-has-pill h-chip-success">
      <CheckCheck v-if="fullMatch" :size="12" style="margin-top: 2px"/>
      <Check v-else :size="12" style="margin-top: 2px"/>
      <span class="contract-name h-is-bold">{{ name }}</span>
    </div>

    <div v-else-if="!silent" class="h-has-pill h-chip-default">
      NOT VERIFIED
    </div>

    <div v-else/>

  </template>
</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, onBeforeUnmount, onMounted, PropType} from "vue";
import {ContractAnalyzer, GlobalState} from "@/utils/analyzer/ContractAnalyzer";
import {Check, CheckCheck} from '@lucide/vue';

const props = defineProps({
  contractId: {
    type: String as PropType<string|null>,
    default: null
  },
  silent: {
    type: Boolean as PropType<boolean>,
    default: false
  }
})

const contractAnalyzer = new ContractAnalyzer(computed(() => props.contractId))
onMounted(() => contractAnalyzer.mount())
onBeforeUnmount(() => contractAnalyzer.unmount())

const name = computed(() => contractAnalyzer.contractName.value)
const partialMatch = computed(() => contractAnalyzer.globalState.value === GlobalState.PartialMatch)
const fullMatch = computed(() => contractAnalyzer.globalState.value === GlobalState.FullMatch)

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

span.contract-name {
  vertical-align: top;
  margin-left: 4px;
}

</style>

