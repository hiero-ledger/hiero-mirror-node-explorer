// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <SelectView
      v-model:model-value="selectedFilter"
      :small="true"
      data-cy="select-status"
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

import {ClprChannelStatus} from "@/schemas/MirrorNodeSchemas";
import SelectView from "@/elements/SelectView.vue";

// The empty string selects all the statuses
const selectedFilter = defineModel("selectedFilter", {
  type: String,
  required: true
})

const makeFilterLabel = (filterValue: string): string => {
  return filterValue == "" ? "STATUS: ALL" : filterValue
}

const filterValues = ["", ...Object.values(ClprChannelStatus)]

</script>
