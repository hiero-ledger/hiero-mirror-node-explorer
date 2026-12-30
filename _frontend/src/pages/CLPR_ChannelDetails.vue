// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <PageFrameV2 :page-title="pageTitle">

    <template #page-title>
      <div style="display: flex; align-items: baseline; gap:8px">
      CLPR Channel
        <div style="display: flex; align-items: center; gap:8px">
          <span style="white-space: nowrap; font-size: smaller">{{ compactChannelId }}</span>
          <ClprChannelStatusLabel v-if="channel" :status="channel.status"/>
        </div>
      </div>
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
import {computed, onBeforeUnmount, onMounted} from "vue";
import Tabs from "@/components/Tabs.vue";
import {routeManager} from "@/utils/RouteManager.ts";
import {Bytes32} from "@/utils/Bytes32.ts";
import {ClprChannelCache} from "@/utils/cache/ClprChannelCache.ts";
import ClprChannelStatusLabel from "@/components/clpr/ClprChannelStatusLabel.vue";

const props = defineProps({
  channelId: {
    type: String,
    required: true
  },
  network: String
})

const pageTitle = computed(() => "CLPR Channel " + compactChannelId.value)

const compactChannelId = computed(() => {
  const channelId = Bytes32.parse(props.channelId)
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

const channelsLookup = ClprChannelCache.instance.makeLookup()
onMounted(() => channelsLookup.mount())
onBeforeUnmount(() => channelsLookup.unmount())
const allChannels = channelsLookup.entity

const channel = computed(() => {
  return allChannels.value?.find(c => c.channel_id === props.channelId) ?? null
})

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
