// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <ClprTableFrame :row-count="connectors.length" :page-size="perPage">
    <o-table
        :data="connectors"
        :hoverable="true"
        :mobile-breakpoint="ORUGA_MOBILE_BREAKPOINT"
        paginated
        pagination-order="centered"
        :current-page="currentPage"
        @update:current-page="currentPage = $event as number"
        :per-page="perPage"
        row-key="commitment"
        :row-class="(row: ClprConnectorRow) => clprRowClass(row.connector_id !== null)"
        @cell-click="handleClick"
    >
      <template v-if="pending">
        <o-table-column v-slot="props" field="commitment" label="COMMITMENT">
          <ClprHexLabel :value="props.row.commitment"/>
        </o-table-column>

        <o-table-column v-slot="props" field="created_timestamp" label="REGISTERED">
          <TimestampValue :timestamp="props.row.created_timestamp"/>
        </o-table-column>
      </template>

      <template v-else>
        <o-table-column v-slot="props" field="connector_id" label="CONNECTOR ID">
          <ClprHexLabel :value="props.row.connector_id"/>
        </o-table-column>

        <o-table-column v-slot="props" field="connector_contract_id" label="CONTRACT">
          <StringValue :string-value="props.row.connector_contract_id"/>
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

        <o-table-column v-slot="props" field="state" label="STATE">
          <ClprConnectorStateLabel :connector="props.row"/>
        </o-table-column>

        <o-table-column v-slot="props" field="created_timestamp" label="CREATED">
          <TimestampValue :timestamp="props.row.created_timestamp"/>
        </o-table-column>
      </template>

      <template v-slot:bottomLeft>
        <TablePageSize v-model:size="perPage"/>
      </template>
    </o-table>
  </ClprTableFrame>

  <EmptyTable v-if="!connectors.length"/>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, inject, PropType, ref, watch} from "vue";
import {OTable, OTableColumn} from "@oruga-ui/oruga-next";
import {ClprConnectorRow, ClprConnectorStatus} from "@/schemas/MirrorNodeSchemas.ts";
import {ORUGA_MOBILE_BREAKPOINT} from "@/BreakPoints";
import EmptyTable from "@/components/EmptyTable.vue";
import HbarAmount from "@/components/values/HbarAmount.vue";
import PlainAmount from "@/components/values/PlainAmount.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import StringValue from "@/components/values/StringValue.vue";
import TablePageSize from "@/components/transaction/TablePageSize.vue";
import {routeManager} from "@/utils/RouteManager.ts";
import ClprTableFrame from "@/components/clpr/ClprTableFrame.vue";
import ClprConnectorStateLabel from "@/components/clpr/ClprConnectorStateLabel.vue";
import ClprContractBalance from "@/components/clpr/ClprContractBalance.vue";
import ClprHexLabel from "@/components/clpr/ClprHexLabel.vue";
import {clprRowClass} from "@/components/clpr/ClprUtils.ts";

// Connectors of one channel. A list of pending connectors (registered, not completed) has its own columns: they have
// no connector id, contract, stake... yet.
const props = defineProps({
  connectors: {
    type: Array as PropType<ClprConnectorRow[]>,
    required: true
  },
  status: {
    type: String as PropType<ClprConnectorStatus>,
    required: true
  }
})

const pending = computed(() => props.status === ClprConnectorStatus.PENDING)

// A pending connector has no connector id yet: there are no details to navigate to
const handleClick = (connector: ClprConnectorRow, c: unknown, i: number, ci: number, event: Event) => {
  if (connector.connector_id !== null) {
    routeManager.routeToClprConnector(connector.channel_id, connector.connector_id, event)
  }
}

const isMediumScreen = inject('isMediumScreen', true)
const currentPage = ref(1)
const perPage = ref(isMediumScreen ? 15 : 5)

// Back to the first page whenever the list changes
watch(() => props.connectors, () => currentPage.value = 1)

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
