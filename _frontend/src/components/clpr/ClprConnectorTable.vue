// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <div id="connector-table">
    <o-table
        :current-page="currentPage"
        :data="connectors"
        :hoverable="true"
        :mobile-breakpoint="ORUGA_MOBILE_BREAKPOINT"
        :paginated="paginated"
        :per-page="perPage"
        pagination-order="centered"
        row-key="connector_id"
        :td-attrs="(row, column) => row.deleted && column.field !== 'deleted' ? { class: 'deleted-connector-cell' } : {}"
        @update:current-page="currentPage = $event as number"
        @cell-click="handleClick"
    >
      <o-table-column v-slot="props" field="connector_id" label="CONNECTOR ID">
        <ClprHexLabel :class="{'h-is-bold': !props.row.deleted }" :value="props.row.connector_id"/>
      </o-table-column>

      <o-table-column v-slot="props" field="connector_contract_id" label="CONTRACT">
        <ContractIOL :contract-id="props.row.connector_contract_id"/>
      </o-table-column>

      <o-table-column v-slot="props" field="locked_stake" label="LOCKED STAKE" position="right">
        <HbarAmount :amount="Number(props.row.locked_stake)" :decimals="2"/>
      </o-table-column>

      <o-table-column v-slot="props" field="balance" label="BALANCE" position="right">
        <ClprContractBalance :contract-id="props.row.connector_contract_id"/>
      </o-table-column>

      <o-table-column v-slot="props" field="in_flight_message_count" label="IN-FLIGHT" position="right">
        <PlainAmount :amount="props.row.in_flight_message_count"/>
      </o-table-column>

      <o-table-column v-slot="props" field="slash_count" label="SLASHES" position="right">
        <PlainAmount :amount="props.row.slash_count"/>
      </o-table-column>

      <o-table-column v-slot="props" field="deleted" label="DELETED" position="right">
        <CircleX v-if="props.row.deleted" :size="16" class="h-text-error"/>
      </o-table-column>

      <o-table-column v-slot="props" field="created_timestamp" label="CREATED">
        <TimestampValue :timestamp="props.row.created_timestamp"/>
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

  <EmptyTable v-if="!connectors.length"/>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import {computed, inject, PropType, ref, watch} from "vue";
import {OTable, OTableColumn} from "@oruga-ui/oruga-next";
import {routeManager} from "@/utils/RouteManager.ts";
import {ClprConnector} from "@/schemas/MirrorNodeSchemas.ts";
import {ORUGA_MOBILE_BREAKPOINT} from "@/BreakPoints";
import EmptyTable from "@/components/EmptyTable.vue";
import HbarAmount from "@/components/values/HbarAmount.vue";
import PlainAmount from "@/components/values/PlainAmount.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import TablePageSize from "@/components/transaction/TablePageSize.vue";
import ClprHexLabel from "@/components/clpr/ClprHexLabel.vue";
import ContractIOL from "@/components/values/link/ContractIOL.vue";
import ClprContractBalance from "@/components/clpr/ClprContractBalance.vue";
import {CircleX} from "@lucide/vue";

const props = defineProps({
  connectors: {
    type: Array as PropType<ClprConnector[]>,
    required: true
  }
})

const handleClick = (connector: ClprConnector, c: unknown, i: number, ci: number, event: Event) => {
  routeManager.routeToClprConnector(connector.connector_id, connector.channel_id, event)
}

const isMediumScreen = inject('isMediumScreen', true)
const currentPage = ref(1)
const perPage = ref(isMediumScreen ? 15 : 5)

// Show the pagination controls and page size selector only when they are needed.
const paginated = computed(() => props.connectors.length > perPage.value)
const showPageSizeSelector = computed(() => props.connectors.length > 5)

// Back to the first page whenever the list changes
watch(() => props.connectors, () => currentPage.value = 1)

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

#connector-table :deep(td.deleted-connector-cell) {
  font-style: italic;
  color: var(--text-secondary);
}

</style>
