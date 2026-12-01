// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <ClprBreadcrumb :items="crumbs"/>

  <NotificationBanner v-if="notification" :message="notification"/>

  <template v-if="current">
    <div class="connector-header">
      <h2 class="connector-title">
        Connector {{ shortenHex(current.connector_id) }}
      </h2>
      <ClprConnectorStateLabel :connector="connector ?? current"/>
      <div class="as-of-container">
        <ClprAsOfControl v-model="asOf"/>
      </div>
    </div>

    <div v-if="asOf !== null && connector" class="as-of-banner" data-cy="as-of-banner">
      Showing this connector as it was at <b>{{ asOfLabel }} UTC</b>: a point-in-time lookup of its record.
    </div>
    <div v-else-if="asOf !== null" class="as-of-banner" data-cy="as-of-banner">
      No record of this connector at {{ asOfLabel }} UTC.
    </div>

    <Tabs
        :selected-tab="selectedTab"
        :tab-ids="tabIds"
        :tab-labels="tabLabels"
        :sub-tabs="true"
        @update:selected-tab="selectedTab = $event"
    />
  </template>

  <template v-if="current && connector">
    <ClprConnectorSummary v-if="selectedTab === 'summary'" :connector="connector" @show-unacknowledged="onShowUnacknowledged"/>
    <ClprMessagesCard
        v-else
        v-model:ack="ackFilter"
        :channel-id="current.channel_id"
        :connector-id="current.connector_id"
    />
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
import ClprConnectorStateLabel from "@/components/clpr/ClprConnectorStateLabel.vue";
import ClprConnectorSummary from "@/components/clpr/ClprConnectorSummary.vue";
import ClprMessagesCard from "@/components/clpr/ClprMessagesCard.vue";
import {getClprMockConnector} from "@/components/clpr/ClprMockData.ts";
import {shortenHex} from "@/components/clpr/ClprUtils.ts";
import {routeManager} from "@/utils/RouteManager.ts";

const props = defineProps({
  channelId: {
    type: String,
    required: true
  },
  connectorId: {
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

// Static mockup data, to be replaced by a call to
// GET /api/v1/clpr/channels/{channelId}/connectors?connector.id=eq:{connectorId}, with the timestamp parameter for the
// point-in-time lookup. "current" is the latest version, which tells whether the connector exists.
const current = computed(() => getClprMockConnector(props.channelId, props.connectorId))
const connector = computed(() => getClprMockConnector(props.channelId, props.connectorId, asOf.value))
const notification = computed(() => current.value === null
    ? "CLPR connector " + props.connectorId + " not found in channel " + props.channelId : null)

const crumbs = computed(() => [
  {label: "Channels", route: routeManager.makeRouteToClprChannels()},
  {label: shortenHex(props.channelId), route: routeManager.makeRouteToClprChannel(props.channelId)},
  {label: "Connector"}
])

const tabIds = ['summary', 'messages']
const tabLabels = ['Summary', 'Messages']
const selectedTab = ref<string | null>(tabIds[0])

// From the in-flight count: the messages of the connector which are not acknowledged yet
const ackFilter = ref<string>("")
const onShowUnacknowledged = () => {
  ackFilter.value = "no"
  selectedTab.value = 'messages'
}

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.connector-header {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin: 8px 0 12px 0;
}

h2.connector-title {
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
