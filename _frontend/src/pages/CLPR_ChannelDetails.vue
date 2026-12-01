// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <ClprBreadcrumb :items="crumbs"/>

  <NotificationBanner v-if="notification" :message="notification"/>

  <template v-if="current">
    <div class="channel-header">
      <h2 class="channel-title">
        Channel {{ shortenHex(current.channel_id ?? props.channelId) }}
      </h2>
      <ClprChannelStatusLabel v-if="channel" :status="channel.status"/>
      <div class="as-of-container">
        <ClprAsOfControl v-model="asOf"/>
      </div>
    </div>

    <div v-if="asOf !== null && channel" class="as-of-banner" data-cy="as-of-banner">
      Showing this channel as it was at <b>{{ asOfLabel }} UTC</b>: a point-in-time lookup of its record (status, queue
      counters and trust anchor). The messages and connectors below are not affected.
    </div>
    <div v-else-if="asOf !== null" class="as-of-banner" data-cy="as-of-banner">
      This channel did not exist at {{ asOfLabel }} UTC.
    </div>

    <Tabs
        :selected-tab="selectedTab"
        :tab-ids="tabIds"
        :tab-labels="tabLabels"
        :sub-tabs="true"
        @update:selected-tab="selectedTab = $event"
    />
  </template>

  <template v-if="current && channel">
    <ClprChannelSummary v-if="selectedTab === 'summary'" :channel="channel"/>
    <ClprMessagesCard v-else-if="selectedTab === 'messages'" :channel-id="current.channel_id!"/>
    <ClprConnectorsCard v-else-if="selectedTab === 'connectors'" :channel-id="current.channel_id!"/>
    <ClprChannelTrust v-else :channel="channel"/>
  </template>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, ref} from "vue";
import NotificationBanner from "@/components/NotificationBanner.vue";
import Tabs from "@/components/Tabs.vue";
import ClprAsOfControl from "@/components/clpr/ClprAsOfControl.vue";
import ClprBreadcrumb from "@/components/clpr/ClprBreadcrumb.vue";
import ClprChannelStatusLabel from "@/components/clpr/ClprChannelStatusLabel.vue";
import ClprChannelSummary from "@/components/clpr/ClprChannelSummary.vue";
import ClprChannelTrust from "@/components/clpr/ClprChannelTrust.vue";
import ClprConnectorsCard from "@/components/clpr/ClprConnectorsCard.vue";
import ClprMessagesCard from "@/components/clpr/ClprMessagesCard.vue";
import {getClprMockChannel} from "@/components/clpr/ClprMockData.ts";
import {shortenHex} from "@/components/clpr/ClprUtils.ts";
import {routeManager} from "@/utils/RouteManager.ts";

const props = defineProps({
  channelId: {
    type: String,
    required: true
  },
  network: String
})

// "View as of": timestamp of a past time, null for the latest version
const asOf = ref<string | null>(null)
const asOfLabel = computed(() => asOf.value !== null
    ? new Date(Number(asOf.value) * 1000).toISOString().slice(0, 16).replace("T", " ")
    : "")

// Static mockup data, to be replaced by a call to GET /api/v1/clpr/channels?channel.id=eq:{channelId}, with the
// timestamp parameter for the point-in-time lookup. "current" is the latest version, which tells whether the channel
// exists.
const current = computed(() => getClprMockChannel(props.channelId))
const channel = computed(() => getClprMockChannel(props.channelId, asOf.value))
const notification = computed(() => current.value === null ? "CLPR channel " + props.channelId + " not found" : null)

const crumbs = computed(() => [
  {label: "Channels", route: routeManager.makeRouteToClprChannels()},
  ...(current.value?.chain_id ? [{label: current.value.chain_id, route: routeManager.makeRouteToClprPeerChain(current.value.chain_id)}] : []),
  {label: "Channel"}
])

const tabIds = ['summary', 'messages', 'connectors', 'verifier']
const tabLabels = ['Summary', 'Messages', 'Connectors', 'Verifier & Trust']
const selectedTab = ref<string | null>(tabIds[0])

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.channel-header {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin: 8px 0 12px 0;
}

h2.channel-title {
  font-family: var(--font-family-heading), sans-serif;
  font-size: 20px;
  font-weight: 500;
  margin: 0;
}

div.as-of-container {
  margin-left: auto;
}

div.as-of-banner {
  border: 1px solid var(--text-secondary);
  border-radius: 4px;
  font-size: 12px;
  margin-bottom: 12px;
  padding: 8px 12px;
}

</style>
