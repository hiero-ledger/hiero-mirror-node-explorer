// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Ecosystem at a glance
    </template>
    <template #content>
      <div class="clpr-dashboard">
        <NetworkDashboardItemV2
            title="Connected networks"
            :value="connectedNetworkCount.toLocaleString()"
            extra="with an active channel (claimed)"
        />
        <NetworkDashboardItemV2
            title="Channels"
            :value="activeChannelCount + ' / ' + channels.length"
            extra="active / total"
        />
        <NetworkDashboardItemV2
            title="Messages sent"
            :value="messagesSent.toLocaleString()"
            extra="all types, all time"
        />
        <NetworkDashboardItemV2
            title="Messages received"
            :value="messagesReceived.toLocaleString()"
            extra="peer messages processed"
        />
      </div>
    </template>
    <template #footer>
      <div class="note">
        All-time totals computed by the Explorer over the channels, from their counters. They are not rates: the mirror
        node has no endpoint for the activity over time.
      </div>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import NetworkDashboardItemV2 from "@/components/node/NetworkDashboardItemV2.vue";
import {getClprMockCompletedChannels} from "@/components/clpr/ClprMockData.ts";
import {ClprChannelStatus} from "@/schemas/MirrorNodeSchemas.ts";

// Static mockup data, to be replaced by the channels list (GET /api/v1/clpr/channels, paged). The pending channels,
// which have no id, are ignored.
const channels = getClprMockCompletedChannels()

const active = computed(() => channels.filter(c => c.status === ClprChannelStatus.ACTIVE))
const activeChannelCount = computed(() => active.value.length)
const connectedNetworkCount = computed(() => new Set(active.value.map(c => c.chain_id)).size)
const messagesSent = computed(() => channels.reduce((sum, c) => sum + (c.next_message_id ?? 1) - 1, 0))
const messagesReceived = computed(() => channels.reduce((sum, c) => sum + (c.received_message_id ?? 0), 0))

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.clpr-dashboard {
  display: grid;
  gap: 24px;
  grid-template-columns: repeat(2, 1fr);
}

@media (min-width: 768px) {
  div.clpr-dashboard {
    grid-template-columns: repeat(4, 1fr);
  }
}

div.note {
  color: var(--text-secondary);
  font-size: 12px;
}

</style>
