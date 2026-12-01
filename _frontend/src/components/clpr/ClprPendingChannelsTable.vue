// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <ClprTableFrame>
    <o-table
        :data="channels"
        :hoverable="true"
        :mobile-breakpoint="ORUGA_MOBILE_BREAKPOINT"
        :paginated="false"
        :striped="false"
        row-key="ownership_commitment"
        :row-class="() => clprRowClass(false)"
    >
      <o-table-column v-slot="props" field="ownership_commitment" label="OWNERSHIP COMMITMENT">
        <ClprHexLabel :value="props.row.ownership_commitment"/>
      </o-table-column>

      <o-table-column v-slot="props" field="created_timestamp" label="COMMITTED">
        <TimestampValue :timestamp="props.row.created_timestamp"/>
      </o-table-column>

      <o-table-column v-slot="props" field="age" label="AGE" position="right">
        {{ formatAge(props.row.created_timestamp) }}
      </o-table-column>
    </o-table>
  </ClprTableFrame>

  <EmptyTable v-if="!channels.length"/>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {OTable, OTableColumn} from "@oruga-ui/oruga-next";
import EmptyTable from "@/components/EmptyTable.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import ClprHexLabel from "@/components/clpr/ClprHexLabel.vue";
import ClprTableFrame from "@/components/clpr/ClprTableFrame.vue";
import {clprRowClass} from "@/components/clpr/ClprUtils.ts";
import {CLPR_MOCK_NOW_SECONDS, getClprMockChannels} from "@/components/clpr/ClprMockData.ts";
import {ClprChannelStatus} from "@/schemas/MirrorNodeSchemas.ts";
import {ORUGA_MOBILE_BREAKPOINT} from "@/BreakPoints";

// Static mockup data, to be replaced by GET /api/v1/clpr/channels?status=eq:PENDING (newest first)
const channels = getClprMockChannels(ClprChannelStatus.PENDING)

// "5 h" or "2 d". The current time is a mock one.
const formatAge = (timestamp: string): string => {
  const hours = (CLPR_MOCK_NOW_SECONDS - Number(timestamp)) / 3600
  return hours < 24 ? Math.max(1, Math.round(hours)) + " h" : Math.round(hours / 24) + " d"
}

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
