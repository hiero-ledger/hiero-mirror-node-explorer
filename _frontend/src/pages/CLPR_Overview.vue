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
        />
        <NetworkDashboardItemV2
            title="Channels (active / total)"
            :value="formattedChannelCounters"
        />
        <NetworkDashboardItemV2
            title="Messages Sent"
            value="?"
        />
        <NetworkDashboardItemV2
            title="Messages Received"
            value="?"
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
import {ClprChannelStatus} from "@/schemas/MirrorNodeSchemas.ts";
import {ClprNetworkAnalyzer, ClprPeerNetworkReport} from "@/utils/analyzer/ClprNetworkAnalyzer.ts";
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

const activePeerNetworks = computed(() => {
  let result: ClprPeerNetworkReport[] = []
  for (const pn of peerNetworks.value) {
    const activeChannels = pn.channels.filter(c => c.status == ClprChannelStatus.ACTIVE)
    if (activeChannels.length > 0) {
      result.push(pn)
    }
  }
  return result
})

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
