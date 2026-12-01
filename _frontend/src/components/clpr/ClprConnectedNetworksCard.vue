// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Connected networks
    </template>
    <template #right-control>
      <span class="h-is-secondary-text">{{ networks.length }} networks</span>
      <router-link :to="routeManager.makeRouteToClprChannels('by-chain')" class="view-all">View all networks</router-link>
    </template>
    <template #content>
      <ClprTableFrame>
        <o-table
            :data="networks"
            :hoverable="true"
            :mobile-breakpoint="ORUGA_MOBILE_BREAKPOINT"
            :paginated="false"
            :striped="false"
            row-key="chainId"
            @cell-click="handleClick"
        >
          <o-table-column v-slot="props" field="chainId" label="NETWORK">
            {{ props.row.name ?? props.row.chainId }}
            <span v-if="props.row.name" class="h-is-secondary-text"> ({{ props.row.chainId }})</span>
          </o-table-column>

          <o-table-column v-slot="props" field="channels" label="CHANNELS (ACTIVE / TOTAL)" position="right">
            {{ props.row.active }} / {{ props.row.total }}
          </o-table-column>

          <o-table-column v-slot="props" field="mix" label="STATUS MIX">
            {{ props.row.mix }}
          </o-table-column>

          <o-table-column v-slot="props" field="messages" label="MESSAGES SENT / RECEIVED" position="right">
            {{ props.row.sent.toLocaleString() }} / {{ props.row.received.toLocaleString() }}
          </o-table-column>
        </o-table>
      </ClprTableFrame>
      <EmptyTable v-if="!networks.length"/>
    </template>
    <template #footer>
      <div class="note">
        Networks are shown as claimed, not verified: anyone can register a channel and claim any peer chain ID. Busiest
        first. The last message time and the connector counts per network are not shown: they would need a query per
        channel.
      </div>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {OTable, OTableColumn} from "@oruga-ui/oruga-next";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import EmptyTable from "@/components/EmptyTable.vue";
import ClprTableFrame from "@/components/clpr/ClprTableFrame.vue";
import {CLPR_STATUS_ORDER} from "@/components/clpr/ClprDerived.ts";
import {getPeerChainName} from "@/components/clpr/ClprPeerExplorers.ts";
import {getClprMockCompletedChannels} from "@/components/clpr/ClprMockData.ts";
import {ClprChannelStatus} from "@/schemas/MirrorNodeSchemas.ts";
import {ORUGA_MOBILE_BREAKPOINT} from "@/BreakPoints";
import {routeManager} from "@/utils/RouteManager.ts";

interface Network {
  chainId: string
  name: string | null
  active: number
  total: number
  mix: string
  sent: number
  received: number
}

// Static mockup data, to be replaced by the channels list (GET /api/v1/clpr/channels, paged), grouped by the Explorer
// since the chain id is not filterable
const buildNetworks = (): Network[] => {
  const byChain = new Map<string, ReturnType<typeof getClprMockCompletedChannels>>()
  for (const c of getClprMockCompletedChannels()) {
    byChain.set(c.chain_id!, [...(byChain.get(c.chain_id!) ?? []), c])
  }
  return Array.from(byChain.entries()).map(([chainId, cs]) => {
    const counts = new Map<ClprChannelStatus, number>()
    cs.forEach(c => counts.set(c.status, (counts.get(c.status) ?? 0) + 1))
    return {
      chainId,
      name: getPeerChainName(chainId),
      active: cs.filter(c => c.status === ClprChannelStatus.ACTIVE).length,
      total: cs.length,
      mix: CLPR_STATUS_ORDER.filter(st => counts.has(st)).map(st => counts.get(st) + " " + st.toLowerCase()).join(", "),
      sent: cs.reduce((n, c) => n + (c.next_message_id ?? 1) - 1, 0),
      received: cs.reduce((n, c) => n + (c.received_message_id ?? 0), 0)
    }
  }).sort((a, b) => (b.sent + b.received) - (a.sent + a.received))
}

const networks = buildNetworks()

const handleClick = (network: Network, c: unknown, i: number, ci: number, event: Event) => {
  routeManager.routeToClprPeerChain(network.chainId, event)
}

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

a.view-all {
  margin-left: 16px;
}

div.note {
  color: var(--text-secondary);
  font-size: 12px;
  margin-top: 8px;
}

</style>
