// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <PageFrameV2 :page-title="pageTitle">

    <template #page-title>
      CLPR Channel
      <span style="white-space: nowrap; font-size: smaller">
        {{ compactChannelId }}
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
  channelId: {
    type: String,
    required: true
  },
  network: String
})

const pageTitle = computed(() => "CLPR Channel " + compactChannelId.value)

const compactChannelId = computed(() => {
  const channelId = ChannelID.parse(props.channelId)
  return channelId?.toCompactString() ?? channelId
})

//
// Tabs
//
const tabIds = routeManager.clprChannelDetailsOperator.tabIds
const tabLabels = routeManager.clprChannelDetailsOperator.tabLabels
const selectedTabId = routeManager.clprChannelDetailsOperator.selectedTabId

const onUpdate = (tabId: string | null) => {
  if (props.channelId && tabId !== null) {
    routeManager.routeToClprChannel(props.channelId, null, tabId)
  }
}

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
