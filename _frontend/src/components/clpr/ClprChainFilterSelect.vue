// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <SelectView
      v-model:model-value="selectedFilter"
      :small="true"
      data-cy="select-chain"
  >
    <option v-for="f in filterValues" :key="f" :value="f">
      {{ makeFilterLabel(f) }}
    </option>
  </SelectView>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import {computed, PropType} from "vue";
import SelectView from "@/elements/SelectView.vue";

const props = defineProps({
  chainIds: {
    type: Array as PropType<string[]>,
    required: true
  }
})

// The empty string selects all the chains
const selectedFilter = defineModel("selectedFilter", {
  type: String,
  required: true
})

const makeFilterLabel = (filterValue: string): string => {
  return filterValue == "" ? "CHAINS: ALL" : filterValue
}

const filterValues = computed(() => ["", ...props.chainIds])

</script>
