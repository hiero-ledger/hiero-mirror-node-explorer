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
        :mobile-breakpoint="ORUGA_MOBILE_BREAKPOINT"
        :paginated="paginated"
        :per-page="perPage"
        pagination-order="centered"
        row-key="message_id"
        @update:current-page="currentPage = $event as number"
        @cell-click="handleClick"
    >
      <o-table-column v-slot="props" field="message_id" label="ID" position="right">
        <span class="h-is-bold">{{ props.row.message_id }}</span>
      </o-table-column>

      <o-table-column v-slot="props" field="type" label="TYPE">
        {{ props.row.type }}
      </o-table-column>

      <o-table-column v-slot="props" field="sender" label="SENDER">
        <ClprHexLabel :value="props.row.sender"/>
      </o-table-column>

      <o-table-column v-slot="props" field="target_application" label="TARGET">
        <ClprHexLabel :value="props.row.target_application"/>
      </o-table-column>

      <o-table-column v-slot="props" field="connector_id" label="CONNECTOR">
        <ClprHexLabel :value="props.row.connector_id"/>
      </o-table-column>

      <o-table-column v-slot="props" field="reply_status" label="REPLY STATUS">
        {{ props.row.reply_status }}
      </o-table-column>

      <o-table-column v-slot="props" field="reply_to_message_id" label="REPLIES TO">
        <span v-if="props.row.reply_to_message_id !== null">peer msg {{ props.row.reply_to_message_id }}</span>
        <span v-else class="h-is-low-contrast">None</span>
      </o-table-column>

      <o-table-column v-slot="props" field="size" label="SIZE" position="right">
        <span v-if="props.row.message_data !== null">{{ getMessageSize(props.row) }} B</span>
        <span v-else class="h-is-low-contrast">None</span>
      </o-table-column>

      <o-table-column v-slot="props" field="timestamp" label="TIME">
        <TimestampValue :timestamp="props.row.timestamp"/>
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

import {computed, inject, PropType, ref, watch} from "vue";
import {OTable, OTableColumn} from "@oruga-ui/oruga-next";
import {ClprMessage} from "@/schemas/MirrorNodeSchemas.ts";
import {ORUGA_MOBILE_BREAKPOINT} from "@/BreakPoints";
import EmptyTable from "@/components/EmptyTable.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import TablePageSize from "@/components/transaction/TablePageSize.vue";
import ClprHexLabel from "@/components/clpr/ClprHexLabel.vue";
import {getMessageSize} from "@/components/clpr/ClprUtils.ts";

const props = defineProps({
  messages: {
    type: Array as PropType<ClprMessage[]>,
    required: true
  }
})

const handleClick = (message: ClprMessage, c: unknown, i: number, ci: number, event: Event) => {
  alert(`NOT IMPLEMENTED -- Clicked on message ${message.message_id}`)
  // routeManager.routeToClprMessage(message.connector_id, message.channel_id, event)
}

const isMediumScreen = inject('isMediumScreen', true)
const currentPage = ref(1)
const perPage = ref(isMediumScreen ? 15 : 5)

// Show the pagination controls and page size selector only when they are needed.
const paginated = computed(() => props.messages.length > perPage.value)
const showPageSizeSelector = computed(() => props.messages.length > 5)

// Back to the first page whenever the list changes (channel or type selection)
watch(() => props.messages, () => currentPage.value = 1)

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
