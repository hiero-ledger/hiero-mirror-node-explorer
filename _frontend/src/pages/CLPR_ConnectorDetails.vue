// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <PageFrameV2 :page-title="pageTitle">

    <template #page-title>
      CLPR Connector
      <span style="white-space: nowrap; font-size: smaller">
        {{ compactConnectorId }}
      </span>
    </template>

    <template #left-toolbar>
      <Tabs
          :tab-ids="tabIds"
          :tab-labels="tabLabels"
          :selected-tab="selectedTabId"
          @update:selected-tab="onUpdate($event)"
      />
    </template>

    <router-view/>

  </PageFrameV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import PageFrameV2 from "@/components/page/PageFrameV2.vue";
import {computed} from "vue";
import Tabs from "@/components/Tabs.vue";
import {routeManager} from "@/utils/RouteManager.ts";
import {ChannelID} from "@/utils/ChannelID.ts";

const props = defineProps({
  connectorId: {
    type: String,
    required: true
  },
  channelId: {
    type: String,
    required: true
  },
  network: String
})

const pageTitle = computed(() => "CLPR Connector " + compactConnectorId.value)

const compactConnectorId = computed(() => {
  const connectorId = ChannelID.parse(props.connectorId)
  return connectorId?.toCompactString() ?? connectorId
})

//
// Tabs
//
const tabIds = routeManager.clprConnectorDetailsOperator.tabIds
const tabLabels = routeManager.clprConnectorDetailsOperator.tabLabels
const selectedTabId = routeManager.clprConnectorDetailsOperator.selectedTabId

const onUpdate = (tabId: string | null) => {
  routeManager.routeToClprConnector(props.connectorId, props.channelId, null, tabId)
}

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
