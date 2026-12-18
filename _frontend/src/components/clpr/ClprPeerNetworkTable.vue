// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <o-table
      :data="props.peerNetworks"

      :mobile-breakpoint="ORUGA_MOBILE_BREAKPOINT"

      row-key="chainId"
  >
    <o-table-column v-slot="props" field="string" label="NETWORK">
      <p>{{ props.row.chainId }}</p>
    </o-table-column>

    <o-table-column v-slot="props" field="string" label="CHANNELS (active/total)">
      <p>{{ props.row.activeChannelCount }} / {{ props.row.channels.length }}</p>
    </o-table-column>

    <o-table-column v-slot="props" field="string" label="STATUS MIX">
      <p>{{ formatStatusMix(props.row) }}</p>
    </o-table-column>

    <o-table-column v-slot="props" field="string" label="MESSAGES SENT / RECEIVED">
      <p>{{ props.row.sentMessagesCount }} / {{ props.row.receivedMessagesCount }}</p>
    </o-table-column>

  </o-table>

  <EmptyTable v-if="!props.peerNetworks.length"/>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {ORUGA_MOBILE_BREAKPOINT} from "@/BreakPoints.ts";
import {OTable, OTableColumn} from "@oruga-ui/oruga-next";
import EmptyTable from "@/components/EmptyTable.vue";
import {ClprPeerNetworkReport} from "@/utils/analyzer/ClprNetworkAnalyzer.ts";

const props = defineProps<{
  peerNetworks: ClprPeerNetworkReport[]
}>()

const formatStatusMix = (report: ClprPeerNetworkReport) => {
  let result = ""

  if (report.activeChannelCount > 0) {
    result += report.activeChannelCount + " active"
  }
  if (report.pausedChannelCount > 0) {
    if (result.length > 0) result += ", "
    result += report.pausedChannelCount + " paused"
  }
  if (report.closingChannelCount > 0) {
    if (result.length > 0) result += ", "
    result += report.closingChannelCount + " closing"
  }
  if (report.drainedChannelCount > 0) {
    if (result.length > 0) result += ", "
    result += report.drainedChannelCount + " drained"
  }
  if (report.closedChannelCount > 0) {
    if (result.length > 0) result += ", "
    result += report.closedChannelCount + " closed"
  }

  return result
}

</script>
