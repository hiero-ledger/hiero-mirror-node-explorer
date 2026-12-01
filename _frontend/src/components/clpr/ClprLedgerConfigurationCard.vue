// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Ledger Configuration
    </template>
    <template #right-control>
      <ClprAsOfControl v-model="asOf"/>
    </template>
    <template #content>
      <div v-if="asOf !== null" class="as-of-banner" data-cy="as-of-banner">
        <template v-if="configuration">
          The configuration in effect at <b>{{ asOfLabel }} UTC</b>.
        </template>
        <template v-else>No configuration was in effect at {{ asOfLabel }} UTC.</template>
      </div>
      <template v-if="configuration">
        <Property id="chainId" full-width>
          <template #name>Chain ID</template>
          <template #value>
            <StringValue :string-value="configuration.chain_id"/>
          </template>
        </Property>
        <Property id="serviceAddress" full-width>
          <template #name>CLPR Service Address</template>
          <template #value>
            <HexaValue :byte-string="configuration.service_address" :show-none="true"/>
          </template>
        </Property>
        <Property id="protocolVersion" full-width>
          <template #name>Protocol Version</template>
          <template #value>
            <PlainAmount :amount="configuration.protocol_version"/>
          </template>
        </Property>
        <Property id="maxMessagesPerBundle" full-width>
          <template #name>Max Messages per Bundle</template>
          <template #value>
            <PlainAmount :amount="throttles.max_messages_per_bundle ?? undefined"/>
          </template>
        </Property>
        <Property id="maxPayload" full-width>
          <template #name>Max Message Payload</template>
          <template #value>
            <StringValue :string-value="formatLimit(throttles.max_message_payload_bytes)"/>
          </template>
        </Property>
        <Property id="maxGas" full-width>
          <template #name>Max Gas per Message</template>
          <template #value>
            <PlainAmount :amount="throttles.max_gas_per_message ?? undefined"/>
          </template>
        </Property>
        <Property id="maxQueueDepth" full-width>
          <template #name>Max Queue Depth</template>
          <template #value>
            <PlainAmount :amount="throttles.max_queue_depth ?? undefined"/>
          </template>
        </Property>
        <Property id="maxSync" full-width>
          <template #name>Max Sync Size</template>
          <template #value>
            <StringValue :string-value="formatLimit(throttles.max_sync_bytes)"/>
          </template>
        </Property>
        <Property id="maxLocalEndpoints" full-width>
          <template #name>Max Local Endpoints</template>
          <template #value>
            <PlainAmount :amount="throttles.max_local_endpoints ?? undefined"/>
          </template>
        </Property>
        <Property id="maxPeerEndpoints" full-width>
          <template #name>Max Peer Endpoints</template>
          <template #value>
            <PlainAmount :amount="throttles.max_peer_endpoints ?? undefined"/>
          </template>
        </Property>
        <Property id="initialTrustAnchor" full-width>
          <template #name>Initial Trust Anchor</template>
          <template #value>
            <HexaValue :byte-string="configuration.initial_trust_anchor" :show-none="true"/>
            <div class="h-is-secondary-text">ID {{ configuration.initial_trust_anchor_id }}</div>
          </template>
        </Property>
        <Property id="lastUpdated" full-width>
          <template #name>Last Updated</template>
          <template #value>
            <TimestampValue :show-none="true" :timestamp="configuration.consensus_timestamp"/>
          </template>
        </Property>
      </template>
    </template>
    <template #footer>
      <div class="note">
        The latest configuration of this ledger. Peers learn it in-band through control messages. There is no list of
        past configurations: "View as of" shows the one in effect at a past time.
      </div>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, ref} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import Property from "@/components/Property.vue";
import HexaValue from "@/components/values/HexaValue.vue";
import PlainAmount from "@/components/values/PlainAmount.vue";
import StringValue from "@/components/values/StringValue.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import ClprAsOfControl from "@/components/clpr/ClprAsOfControl.vue";
import {getClprMockConfiguration} from "@/components/clpr/ClprMockData.ts";
import {formatBytes} from "@/components/clpr/ClprUtils.ts";
import {ClprPeerThrottles} from "@/schemas/MirrorNodeSchemas.ts";

// "View as of": timestamp of a past time, null for the latest configuration
const asOf = ref<string | null>(null)
const asOfLabel = computed(() => asOf.value !== null
    ? new Date(Number(asOf.value) * 1000).toISOString().slice(0, 16).replace("T", " ")
    : "")

// Static mockup data, to be replaced by GET /api/v1/clpr/configuration, with the timestamp parameter if any
const configuration = computed(() => getClprMockConfiguration(asOf.value))
const throttles = computed<ClprPeerThrottles>(() => configuration.value!.throttles)

const formatLimit = (bytes: number | null): string | null => bytes !== null ? formatBytes(bytes) : null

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
