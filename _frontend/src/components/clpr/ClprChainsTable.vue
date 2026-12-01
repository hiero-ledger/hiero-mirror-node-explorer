// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <ClprTableFrame>
    <o-table
        :data="chains"
        :hoverable="true"
        :mobile-breakpoint="ORUGA_MOBILE_BREAKPOINT"
        :paginated="false"
        :striped="false"
        row-key="chainId"
        @cell-click="handleClick"
    >
      <o-table-column v-slot="props" field="chainId" label="PEER CHAIN ID">
        {{ props.row.chainId }}
        <span v-if="props.row.name" class="h-is-secondary-text"> ({{ props.row.name }})</span>
      </o-table-column>

      <o-table-column v-slot="props" field="total" label="CHANNELS" position="right">
        {{ props.row.total }}
      </o-table-column>

      <o-table-column v-slot="props" field="active" label="ACTIVE" position="right">
        {{ props.row.active }}
      </o-table-column>

      <o-table-column v-slot="props" field="explorer" label="PEER EXPLORER">
        <span v-if="props.row.explorer">{{ props.row.explorer }}</span>
        <span v-else class="h-is-low-contrast">None listed</span>
      </o-table-column>
    </o-table>
  </ClprTableFrame>

  <EmptyTable v-if="!chains.length"/>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {OTable, OTableColumn} from "@oruga-ui/oruga-next";
import EmptyTable from "@/components/EmptyTable.vue";
import ClprTableFrame from "@/components/clpr/ClprTableFrame.vue";
import {getPeerChainName, getPeerExplorerLabel} from "@/components/clpr/ClprPeerExplorers.ts";
import {getClprMockCompletedChannels} from "@/components/clpr/ClprMockData.ts";
import {ClprChannelStatus} from "@/schemas/MirrorNodeSchemas.ts";
import {ORUGA_MOBILE_BREAKPOINT} from "@/BreakPoints";
import {routeManager} from "@/utils/RouteManager.ts";

interface Chain {
  chainId: string
  name: string | null
  total: number
  active: number
  explorer: string | null
}

// Channels grouped by the peer chain they claim to connect to. Static mockup data, to be replaced by the channels
// list (GET /api/v1/clpr/channels, paged), grouped by the Explorer since the chain id is not filterable.
const buildChains = (): Chain[] => {
  const channels = getClprMockCompletedChannels()
  return Array.from(new Set(channels.map(c => c.chain_id!))).sort().map(chainId => ({
    chainId,
    name: getPeerChainName(chainId),
    total: channels.filter(c => c.chain_id === chainId).length,
    active: channels.filter(c => c.chain_id === chainId && c.status === ClprChannelStatus.ACTIVE).length,
    explorer: getPeerExplorerLabel(chainId)
  }))
}

const chains = buildChains()

const handleClick = (chain: Chain, c: unknown, i: number, ci: number, event: Event) => {
  routeManager.routeToClprPeerChain(chain.chainId, event)
}

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
