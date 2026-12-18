// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <div id="channel-table">
    <o-table
        :data="props.channels"
        :mobile-breakpoint="ORUGA_MOBILE_BREAKPOINT"
        row-key="channel_id"
        @cell-click="handleClick"
    >
      <o-table-column v-slot="props" field="channel_id" label="NEEDS ATTENTION: CHANNEL">
        <ClprHexLabel :value="props.row.channel_id" class="h-is-bold"/>
      </o-table-column>

      <o-table-column v-slot="props" field="chain_id" label="PEER CHAIN">
        <StringValue :string-value="props.row.chain_id"/>
      </o-table-column>

      <o-table-column v-slot="props" field="status" label="STATUS">
        <ClprChannelStatusLabel :status="props.row.status"/>
      </o-table-column>

      <o-table-column v-slot="props" field="backlog" label="BACKLOG" position="right">
        <PlainAmount :amount="makeBacklog(props.row)"/>
      </o-table-column>

      <o-table-column v-slot="props" field="status_since" label="STATUS SINCE">
        <span v-if="makeStatusDate(props.row) !== null">
          <RelativeTimeView :date="makeStatusDate(props.row)!"/>
          &nbsp;
          <DateTimeView :date="makeStatusDate(props.row)!" class="h-is-low-contrast"/>
        </span>
      </o-table-column>
    </o-table>
  </div>

  <EmptyTable v-if="!channels.length"/>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import {PropType} from "vue";
import {OTable, OTableColumn} from "@oruga-ui/oruga-next";
import {ClprChannel} from "@/schemas/MirrorNodeSchemas.ts";
import {ORUGA_MOBILE_BREAKPOINT} from "@/BreakPoints";
import EmptyTable from "@/components/EmptyTable.vue";
import PlainAmount from "@/components/values/PlainAmount.vue";
import StringValue from "@/components/values/StringValue.vue";
import ClprHexLabel from "@/components/clpr/ClprHexLabel.vue";
import ClprChannelStatusLabel from "@/components/clpr/ClprChannelStatusLabel.vue";
import {routeManager} from "@/utils/RouteManager.ts";
import RelativeTimeView from "@/elements/RelativeTimeView.vue";
import DateTimeView from "@/elements/DateTimeView.vue";
import {Timestamp} from "@/utils/Timestamp.ts";

const props = defineProps({
  channels: {
    type: Array as PropType<ClprChannel[]>,
    required: true
  },
})

const handleClick = (channel: ClprChannel, _c: unknown, _i: number, _ci: number, event: Event) => {
  routeManager.routeToClprChannel(channel.channel_id, event)
}

// Messages sent by this ledger and not yet acknowledged by the peer.
const makeBacklog = (channel: ClprChannel): number | undefined =>
    channel.next_message_id !== null && channel.acked_message_id !== null
        ? channel.next_message_id - 1 - channel.acked_message_id
        : undefined

const makeStatusDate = (channel: ClprChannel): Date | null =>  {
  const from = channel.timestamp?.from ?? null
  const timestamp = from !== null ? Timestamp.parse(from) : null
  return timestamp?.toDate() ?? null
}

</script>
