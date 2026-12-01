// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Network health
    </template>
    <template #right-control>
      <span v-if="attention.length" class="h-is-secondary-text">{{ attention.length }} need attention</span>
      <router-link :to="routeManager.makeRouteToClprChannels()" class="view-all">View all channels</router-link>
    </template>
    <template #content>
      <div class="status-bar" data-cy="status-bar">
        <span
            v-for="s in statusCounts"
            :key="s.status"
            :title="s.count + ' ' + s.status.toLowerCase()"
            :style="{flex: s.count, backgroundColor: COLORS[s.status]}"
        />
      </div>
      <div class="legend h-is-secondary-text">
        {{ statusCounts.map(s => s.count + " " + s.status.toLowerCase()).join(" · ") }}
      </div>

      <ClprTableFrame>
        <o-table
            :data="attention"
            :hoverable="true"
            :mobile-breakpoint="ORUGA_MOBILE_BREAKPOINT"
            :paginated="false"
            :striped="false"
            row-key="channel_id"
            @cell-click="handleClick"
        >
          <o-table-column v-slot="props" field="channel_id" label="NEEDS ATTENTION: CHANNEL">
            <ClprHexLabel :value="props.row.channel_id"/>
          </o-table-column>

          <o-table-column v-slot="props" field="chain_id" label="PEER CHAIN">
            <StringValue :string-value="props.row.chain_id"/>
          </o-table-column>

          <o-table-column v-slot="props" field="status" label="STATUS">
            <ClprChannelStatusLabel :status="props.row.status"/>
          </o-table-column>

          <o-table-column v-slot="props" field="backlog" label="BACKLOG" position="right">
            <PlainAmount :amount="getChannelBacklog(props.row) ?? undefined"/>
          </o-table-column>

          <o-table-column v-slot="props" field="since" label="STATUS SINCE">
            <TimestampValue :timestamp="props.row.timestamp?.from"/>
          </o-table-column>
        </o-table>
      </ClprTableFrame>
      <div v-if="!attention.length" class="h-is-secondary-text">No channel needs attention.</div>

      <div class="ledger-state">
        <Property id="ledgerConfiguration" full-width>
          <template #name>This ledger's configuration</template>
          <template #value>
            <span v-if="configuration">
              in effect since
              <TimestampValue :timestamp="configuration.consensus_timestamp"/>
              · max queue depth {{ maxQueueDepth?.toLocaleString() }} ·
            </span>
            <router-link :to="routeManager.makeRouteToClpr('CLPR_Configuration')">Configuration</router-link>
          </template>
        </Property>
        <Property id="endpointManifest" full-width>
          <template #name>Endpoint manifest</template>
          <template #value>
            <span v-if="manifest">
              version {{ manifest.version }} · {{ manifest.endpoints.length }} endpoints · updated
              <TimestampValue :timestamp="manifest.consensus_timestamp"/>
            </span>
          </template>
        </Property>
      </div>
    </template>
    <template #footer>
      <div class="note">
        Shown: the channels which are paused, closing or drained, or whose backlog is at least
        {{ CLPR_ATTENTION_BACKLOG_RATIO * 100 }}% of this ledger's max queue depth (a display choice, not a protocol
        value). Worst first, at most {{ MAX_ROWS }}. <b>Backlog</b> is the messages sent from this ledger that the peer
        has not yet acknowledged. <b>Status since</b> is the start of the current record of the channel: counter-only
        updates do not start a new one.
      </div>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed} from "vue";
import {OTable, OTableColumn} from "@oruga-ui/oruga-next";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import Property from "@/components/Property.vue";
import PlainAmount from "@/components/values/PlainAmount.vue";
import StringValue from "@/components/values/StringValue.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import ClprChannelStatusLabel from "@/components/clpr/ClprChannelStatusLabel.vue";
import ClprHexLabel from "@/components/clpr/ClprHexLabel.vue";
import ClprTableFrame from "@/components/clpr/ClprTableFrame.vue";
import {
  channelNeedsAttention,
  CLPR_ATTENTION_BACKLOG_RATIO,
  CLPR_STATUS_ORDER,
  getChannelBacklog
} from "@/components/clpr/ClprDerived.ts";
import {
  getClprMockCompletedChannels,
  getClprMockConfiguration,
  getClprMockEndpointManifest
} from "@/components/clpr/ClprMockData.ts";
import {ClprChannel, ClprChannelStatus} from "@/schemas/MirrorNodeSchemas.ts";
import {ORUGA_MOBILE_BREAKPOINT} from "@/BreakPoints";
import {routeManager} from "@/utils/RouteManager.ts";

const MAX_ROWS = 10
const COLORS: Record<string, string> = {
  ACTIVE: "#2e9e5b",
  PAUSED: "#d64545",
  CLOSING: "#e0a030",
  DRAINED: "#8a8f98",
  CLOSED: "#c4c7cc"
}

// Static mockup data, to be replaced by the channels list (GET /api/v1/clpr/channels, paged) and by one read of the
// configuration and of the endpoint manifest
const channels = getClprMockCompletedChannels()
const configuration = getClprMockConfiguration()
const manifest = getClprMockEndpointManifest()
const maxQueueDepth = configuration?.throttles.max_queue_depth ?? null

const statusCounts = computed(() => CLPR_STATUS_ORDER
    .map(status => ({status: status as ClprChannelStatus, count: channels.filter(c => c.status === status).length}))
    .filter(s => s.count > 0))

const attention = computed(() => channels
    .filter(c => channelNeedsAttention(c, maxQueueDepth))
    .sort((a, b) => CLPR_STATUS_ORDER.indexOf(a.status) - CLPR_STATUS_ORDER.indexOf(b.status)
        || (getChannelBacklog(b) ?? 0) - (getChannelBacklog(a) ?? 0))
    .slice(0, MAX_ROWS))

const handleClick = (channel: ClprChannel, c: unknown, i: number, ci: number, event: Event) => {
  if (channel.channel_id !== null) {
    routeManager.routeToClprChannel(channel.channel_id, event)
  }
}

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.status-bar {
  border-radius: 4px;
  display: flex;
  height: 10px;
  overflow: hidden;
}

div.legend {
  font-size: 12px;
  margin: 6px 0 12px 0;
}

a.view-all {
  margin-left: 16px;
}

div.ledger-state {
  margin-top: 16px;
}

div.note {
  color: var(--text-secondary);
  font-size: 12px;
  margin-top: 8px;
}

</style>
