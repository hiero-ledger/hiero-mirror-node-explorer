// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <div id="channel-table">
    <o-table
        :current-page="currentPage"
        :data="channels"
        :hoverable="true"
        :mobile-breakpoint="ORUGA_MOBILE_BREAKPOINT"
        :per-page="perPage"
        :paginated="paginated"
        pagination-order="centered"
        row-key="channel_id"
        @update:current-page="currentPage = $event as number"
        @cell-click="handleClick"
    >
      <o-table-column v-slot="props" field="channel_id" label="CHANNEL ID">
        <ClprHexLabel :value="props.row.channel_id" class="h-is-bold"/>
      </o-table-column>

      <o-table-column v-slot="props" field="chain_id" label="PEER CHAIN">
        <StringValue :string-value="props.row.chain_id"/>
      </o-table-column>

      <o-table-column v-slot="props" field="status" label="STATUS">
        <ClprChannelStatusLabel :status="props.row.status"/>
      </o-table-column>

      <o-table-column v-slot="props" field="verifier_contract_id" label="VERIFIER CONTRACT">
        <StringValue :string-value="props.row.verifier_contract_id"/>
      </o-table-column>

      <o-table-column v-slot="props" field="backlog" label="BACKLOG" position="right">
        <PlainAmount :amount="makeBacklog(props.row)"/>
      </o-table-column>

      <o-table-column v-slot="props" field="created_timestamp" label="CREATED">
        <TimestampValue :timestamp="props.row.created_timestamp"/>
      </o-table-column>

      <template v-slot:bottomLeft>
        <TablePageSize v-model:size="perPage"/>
      </template>
    </o-table>

    <TablePageSize
        v-if="!paginated && showPageSizeSelector"
        v-model:size="perPage"
        style="width: 116px; margin-left: 4px"
    />
  </div>

  <EmptyTable v-if="!channels.length"/>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import {computed, inject, PropType, ref, watch} from "vue";
import {OTable, OTableColumn} from "@oruga-ui/oruga-next";
import {ClprChannel} from "@/schemas/MirrorNodeSchemas.ts";
import {ORUGA_MOBILE_BREAKPOINT} from "@/BreakPoints";
import EmptyTable from "@/components/EmptyTable.vue";
import PlainAmount from "@/components/values/PlainAmount.vue";
import StringValue from "@/components/values/StringValue.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import TablePageSize from "@/components/transaction/TablePageSize.vue";
import ClprHexLabel from "@/components/clpr/ClprHexLabel.vue";
import ClprChannelStatusLabel from "@/components/clpr/ClprChannelStatusLabel.vue";
import {routeManager} from "@/utils/RouteManager.ts";

const props = defineProps({
  channels: {
    type: Array as PropType<ClprChannel[]>,
    required: true
  },
})

const handleClick = (channel: ClprChannel, c: unknown, i: number, ci: number, event: Event) => {
  routeManager.routeToClprChannel(channel.channel_id, event)
}

const isMediumScreen = inject('isMediumScreen', true)
const currentPage = ref(1)
const perPage = ref(isMediumScreen ? 15 : 5)

// Show the pagination controls and page size selector only when they are needed.
const paginated = computed(() => props.channels.length > perPage.value)
const showPageSizeSelector = computed(() => props.channels.length > 5)

// Back to the first page whenever the list changes (status and/or chain selection)
watch(() => props.channels, () => currentPage.value = 1)

// Messages sent by this ledger and not yet acknowledged by the peer.
const makeBacklog = (channel: ClprChannel): number | undefined =>
    channel.next_message_id !== null && channel.acked_message_id !== null
        ? channel.next_message_id - 1 - channel.acked_message_id
        : undefined

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
