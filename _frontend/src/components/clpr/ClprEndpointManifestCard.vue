// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Endpoint Manifest
    </template>
    <template #right-control>
      <ClprAsOfControl v-model="asOf"/>
    </template>
    <template #content>
      <div v-if="asOf !== null" class="as-of-banner" data-cy="as-of-banner">
        <template v-if="manifest">
          The manifest in effect at <b>{{ asOfLabel }} UTC</b>.
        </template>
        <template v-else>No manifest was in effect at {{ asOfLabel }} UTC.</template>
      </div>
      <template v-if="manifest">
        <Property id="manifestVersion" full-width>
          <template #name>Version</template>
          <template #value>v{{ manifest.version }}</template>
        </Property>
        <Property id="manifestUpdated" full-width>
          <template #name>Last Updated</template>
          <template #value>
            <TimestampValue :show-none="true" :timestamp="manifest.consensus_timestamp"/>
          </template>
        </Property>
        <Property id="manifestEndpoints" full-width>
          <template #name>Endpoints</template>
          <template #value>
            <PlainAmount :amount="manifest.endpoints.length"/>
          </template>
        </Property>

        <ClprTableFrame>
          <o-table
              :data="manifest.endpoints"
              :hoverable="true"
              :mobile-breakpoint="ORUGA_MOBILE_BREAKPOINT"
              :paginated="false"
              :striped="false"
              :row-class="() => clprRowClass(false)"
          >
            <o-table-column v-slot="props" field="service_endpoint" label="SERVICE ENDPOINT">
              {{ props.row.service_endpoint.ip_address }}:{{ props.row.service_endpoint.port }}
            </o-table-column>
          </o-table>
        </ClprTableFrame>
        <EmptyTable v-if="!manifest.endpoints.length"/>
      </template>
    </template>
    <template #footer>
      <div class="note">
        On Hiero every consensus node is a CLPR endpoint, so this manifest follows the consensus roster. The mirror node
        returns each endpoint's address and port only: there is no node ID, account or certificate. There is no list of
        past manifests: "View as of" shows the one in effect at a past time.
      </div>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, ref} from "vue";
import {OTable, OTableColumn} from "@oruga-ui/oruga-next";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import EmptyTable from "@/components/EmptyTable.vue";
import Property from "@/components/Property.vue";
import PlainAmount from "@/components/values/PlainAmount.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import ClprAsOfControl from "@/components/clpr/ClprAsOfControl.vue";
import ClprTableFrame from "@/components/clpr/ClprTableFrame.vue";
import {clprRowClass} from "@/components/clpr/ClprUtils.ts";
import {getClprMockEndpointManifest} from "@/components/clpr/ClprMockData.ts";
import {ORUGA_MOBILE_BREAKPOINT} from "@/BreakPoints";

// "View as of": timestamp of a past time, null for the latest manifest
const asOf = ref<string | null>(null)
const asOfLabel = computed(() => asOf.value !== null
    ? new Date(Number(asOf.value) * 1000).toISOString().slice(0, 16).replace("T", " ")
    : "")

// Static mockup data, to be replaced by GET /api/v1/clpr/endpoint-manifest, with the timestamp parameter if any
const manifest = computed(() => getClprMockEndpointManifest(asOf.value))

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.as-of-banner {
  border: 1px solid var(--text-secondary);
  border-radius: 4px;
  font-size: 12px;
  margin-bottom: 12px;
  padding: 8px 12px;
}

div.note {
  color: var(--text-secondary);
  font-size: 12px;
}

</style>
