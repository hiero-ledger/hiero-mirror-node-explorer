// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <o-table
      :data="props.endpoints"

      :mobile-breakpoint="ORUGA_MOBILE_BREAKPOINT"

      row-key="service_endpoint"
  >
    <o-table-column v-slot="props" field="string" label="SERVICE ENDPOINT">
      <p v-if="props.row.service_endpoint">{{ props.row.service_endpoint.ip_address }}:{{ props.row.service_endpoint.port }}</p>
      <p v-else class="h-is-low-contrast">None</p>
    </o-table-column>

    <o-table-column v-slot="props" field="string" label="ACCOUNT">
      <p v-if="props.row.account_id">{{ props.row.account_id }}</p>
      <p v-else class="h-is-low-contrast">None</p>
    </o-table-column>

    <o-table-column v-slot="props" field="string" label="TLS CERTIFICATE">
      <HexaValue :byte-string="props.row.tls_certificate"/>
    </o-table-column>

  </o-table>

  <EmptyTable v-if="!props.endpoints.length"/>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {ORUGA_MOBILE_BREAKPOINT} from "@/BreakPoints.ts";
import {OTable, OTableColumn} from "@oruga-ui/oruga-next";
import EmptyTable from "@/components/EmptyTable.vue";
import HexaValue from "@/components/values/HexaValue.vue";
import {ClprChannelEndpoint} from "@/schemas/MirrorNodeSchemas.ts";

const props = defineProps<{
  endpoints: ClprChannelEndpoint[]
}>()

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      STYLE                                                      -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

:deep(table.o-table > tbody > tr) {
  cursor: initial;
}

</style>
