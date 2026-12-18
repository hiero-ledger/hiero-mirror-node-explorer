// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Summary
    </template>

    <template #content>
      <div class="network-dashboard">
        <NetworkDashboardItemV2
            title="Connected Networks"
            :value="activePeerNetworks.length.toLocaleString()"
            extra="with an active channel (claimed)"
        />
        <NetworkDashboardItemV2
            title="Channels ()"
            :value="formattedChannelCounters"
            extra="active / total"
        />
        <NetworkDashboardItemV2
            title="Messages Sent"
            :value="sentMessageCount.toLocaleString()"
            extra="all types, all time"
        />
        <NetworkDashboardItemV2
            title="Messages Received"
            :value="receivedMessageCount.toLocaleString()"
            extra="peer messages processed"
        />
      </div>
    </template>
  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Connected Networks
    </template>

    <template #content>
      <ClprPeerNetworkTable :peer-networks="peerNetworks"/>
    </template>
  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Network Health
    </template>

    <template #content v-if="flaggedChannels">
      <ClprFlaggedChannelTable :channels="flaggedChannels"/>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import {computed, onBeforeUnmount, onMounted} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import {ClprNetworkAnalyzer} from "@/utils/analyzer/ClprNetworkAnalyzer.ts";
import ClprFlaggedChannelTable from "@/components/clpr/ClprFlaggedChannelTable.vue";
import ClprPeerNetworkTable from "@/components/clpr/ClprPeerNetworkTable.vue";
import NetworkDashboardItemV2 from "@/components/node/NetworkDashboardItemV2.vue";

defineProps<{
  network: string
}>()

//
// clprNetworkAnalyzer
//
const clprNetworkAnalyzer = new ClprNetworkAnalyzer()
onMounted(() => clprNetworkAnalyzer.mount())
onBeforeUnmount(() => clprNetworkAnalyzer.unmount())
const peerNetworks = clprNetworkAnalyzer.peerNetworks
const channels = clprNetworkAnalyzer.channels
const flaggedChannels = clprNetworkAnalyzer.flaggedChannels
const activePeerNetworks = clprNetworkAnalyzer.activePeerNetworks
const sentMessageCount = clprNetworkAnalyzer.sentMessageCount
const receivedMessageCount = clprNetworkAnalyzer.receivedMessageCount


//
// formattedChannelCounters
//
const formattedChannelCounters = computed (() => {
  let result: string

  const totalCount = channels.value?.length ?? null
  const activeCount = clprNetworkAnalyzer.activeChannels.value?.length ?? null
  if (totalCount !== null && activeCount !== null) {
    result = activeCount.toLocaleString() + " / " + totalCount.toLocaleString()
  } else {
    result = "…"
  }
  return result
})

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.network-dashboard {
  display: grid;
  gap: 24px;
  grid-auto-flow: row;
  grid-template-columns: repeat(2, auto);
}

@media (min-width: 768px) {
  div.network-dashboard {
    grid-template-columns: repeat(6, auto);
    justify-content: space-between;
  }
}

@media (min-width: 1080px) {
  div.network-dashboard {
    grid-template-columns: repeat(8, auto);
    justify-content: space-between;
  }
}

</style>
