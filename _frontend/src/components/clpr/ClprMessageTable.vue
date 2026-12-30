// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <div id="message-table">
    <o-table
        :current-page="currentPage"
        :data="messages"
        :hoverable="true"
        :loading="loading"
        :mobile-breakpoint="ORUGA_MOBILE_BREAKPOINT"
        :paginated="paginated"
        :per-page="perPage"
        :total="total"
        backend-pagination
        pagination-order="centered"
        row-key="message_id"
        @update:current-page="currentPage = $event as number"
        @page-change="onPageChange"
        @cell-click="handleClick"
    >
      <o-table-column v-slot="props" field="message_id" label="ID" position="right">
        <span class="h-is-bold">{{ props.row.message_id }}</span>
      </o-table-column>

      <o-table-column v-slot="props" field="type" label="TYPE">
        <div class="h-has-pill h-is-bold" style="display: inline-block">
          {{ props.row.type }}
        </div>
      </o-table-column>

      <o-table-column v-slot="props" field="sender" label="SENDER">
        <ClprHexLabel v-if="props.row.sender" :value="props.row.sender"/>
        <span v-else class="h-is-low-contrast">-</span>
      </o-table-column>

      <o-table-column v-slot="props" field="target_application" label="TARGET">
        <ClprHexLabel v-if="props.row.target_application" :value="props.row.target_application"/>
        <span v-else class="h-is-low-contrast">-</span>
      </o-table-column>

      <o-table-column v-if="!hideConnector" v-slot="props" field="connector_id" label="CONNECTOR">
        <ClprHexLabel v-if="props.row.connector_id" :value="props.row.connector_id"/>
        <span v-else class="h-is-low-contrast">-</span>
      </o-table-column>

      <o-table-column v-slot="props" field="reply_status" label="REPLY STATUS">
        <ClprReplyStatusLabel v-if="props.row.reply_status" :status="props.row.reply_status"/>
        <span v-else class="h-is-low-contrast">-</span>
      </o-table-column>

      <o-table-column v-slot="props" field="reply_to_message_id" label="REPLIES TO">
        <span v-if="props.row.reply_to_message_id !== null">peer msg {{ props.row.reply_to_message_id }}</span>
        <span v-else class="h-is-low-contrast">-</span>
      </o-table-column>

      <o-table-column v-slot="props" field="acked" label="ACKNOWLEDGED">
        <Check v-if="isMessageAcked(props.row)" :size="18" class="h-text-success "/>
      </o-table-column>

      <o-table-column v-slot="props" field="size" label="SIZE" position="right">
        <span v-if="props.row.message_data !== null">{{ getMessageSize(props.row) }} B</span>
        <span v-else class="h-is-low-contrast">-</span>
      </o-table-column>

      <o-table-column v-slot="props" field="timestamp" label="TIME">
        <RelativeTimeView :date="makeDate(props.row.timestamp)!"/>
        &nbsp;
        <DateTimeView :date="makeDate(props.row.timestamp)!" class="h-is-low-contrast"/>
      </o-table-column>

      <template v-slot:bottomLeft>
        <TablePageSize v-model:size="perPage"/>
      </template>
    </o-table>
  </div>

  <TablePageSize
      v-if="!paginated && showPageSizeSelector"
      v-model:size="perPage"
      style="width: 116px; margin-left: 4px"
  />

  <EmptyTable v-if="!messages.length"/>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import {computed, onBeforeUnmount, onMounted, PropType} from "vue";
import {OTable, OTableColumn} from "@oruga-ui/oruga-next";
import {ClprMessage} from "@/schemas/MirrorNodeSchemas.ts";
import {ORUGA_MOBILE_BREAKPOINT} from "@/BreakPoints";
import EmptyTable from "@/components/EmptyTable.vue";
import TablePageSize from "@/components/transaction/TablePageSize.vue";
import ClprHexLabel from "@/components/clpr/ClprHexLabel.vue";
import {getMessageSize} from "@/components/clpr/ClprUtils.ts";
import {ClprMessageTableController} from "@/components/clpr/ClprMessageTableController.ts";
import {routeManager} from "@/utils/RouteManager.ts";
import ClprReplyStatusLabel from "@/components/clpr/ClprReplyStatusLabel.vue";
import {ClprChannelCache} from "@/utils/cache/ClprChannelCache.ts";
import {Check} from "@lucide/vue";
import RelativeTimeView from "@/elements/RelativeTimeView.vue";
import DateTimeView from "@/elements/DateTimeView.vue";
import {Timestamp} from "@/utils/Timestamp.ts";

const props = defineProps({
  controller: {
    type: Object as PropType<ClprMessageTableController>,
    required: true
  }
})

const channelsLookup = ClprChannelCache.instance.makeLookup()
onMounted(() => channelsLookup.mount())
onBeforeUnmount(() => channelsLookup.unmount())
const allChannels = channelsLookup.entity

const channel = computed(() => {
  const channelId = props.controller.channelId.value
  return channelId
      ? allChannels.value?.find(c => c.channel_id === channelId) ?? null
      : null
})

const hideConnector = computed(() =>
    props.controller.connectorId.value !== null
)

const isMessageAcked = (message: ClprMessage): boolean => {
  const ackedMessageId = channel.value?.acked_message_id ?? null
  return ackedMessageId !== null && message.message_id <= ackedMessageId
}

const makeDate = (timestamp: string): Date | null => {
  const parsedTimestamp = Timestamp.parse(timestamp)
  return parsedTimestamp?.toDate() ?? null
}

const handleClick = (message: ClprMessage, c: unknown, i: number, ci: number, event: Event) => {
  routeManager.routeToClprMessage(message.message_id, message.channel_id, event)
}

const messages = props.controller.rows
const loading = props.controller.loading
const total = props.controller.totalRowCount
const currentPage = props.controller.currentPage
const onPageChange = props.controller.onPageChange
const perPage = props.controller.pageSize
const paginated = props.controller.paginated
const showPageSizeSelector = props.controller.showPageSizeSelector

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
