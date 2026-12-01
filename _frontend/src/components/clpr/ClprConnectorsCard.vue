// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Connectors
    </template>
    <template #right-control>
      <SelectView v-model="selectedStatus" :small="true" data-cy="select-status">
        <option v-for="st in STATUSES" :key="st" :value="st">STATUS: {{ st }}</option>
      </SelectView>
    </template>
    <template #content>
      <ClprConnectorTable :connectors="connectors" :status="selectedStatus"/>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, ref} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import SelectView from "@/elements/SelectView.vue";
import ClprConnectorTable from "@/components/clpr/ClprConnectorTable.vue";
import {getClprMockConnectors} from "@/components/clpr/ClprMockData.ts";
import {ClprConnectorStatus} from "@/schemas/MirrorNodeSchemas.ts";

// Connectors of one channel, filtered by status (ACTIVE by default)
const props = defineProps({
  channelId: {
    type: String,
    required: true
  }
})

const STATUSES = [ClprConnectorStatus.ACTIVE, ClprConnectorStatus.PENDING, ClprConnectorStatus.DELETED]
const selectedStatus = ref<ClprConnectorStatus>(ClprConnectorStatus.ACTIVE)

// Static mockup data, to be replaced by a call to GET /api/v1/clpr/channels/{channelId}/connectors?status=eq:{status}
const connectors = computed(() => getClprMockConnectors(props.channelId, selectedStatus.value))

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
