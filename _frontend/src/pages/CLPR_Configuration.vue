// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Ledger Configuration
    </template>

    <template #content>
      <Property id="chainId" full-width>
        <template v-slot:name>Chain ID</template>
        <template v-slot:value>
          <span v-if="configuration">
            {{ configuration.chain_id }}
          </span>
        </template>
      </Property>

      <Property id="serviceAddress" full-width>
        <template v-slot:name>CLPR Service Address</template>
        <template v-slot:value>
          <Copyable v-if="configuration" :content-to-copy="configuration.service_address">
            {{ configuration.service_address }}
          </Copyable>
        </template>
      </Property>

      <Property id="protocolVersion" full-width>
        <template v-slot:name>Protocol Version</template>
        <template v-slot:value>
          <span v-if="configuration">
            {{ configuration.protocol_version }}
          </span>
        </template>
      </Property>

      <Property id="maxMessagesPerBundle" full-width>
        <template v-slot:name>MAX MESSAGES PER BUNDLE</template>
        <template v-slot:value>
          <span v-if="configuration">
            {{ configuration.throttles.max_messages_per_bundle }}
          </span>
        </template>
      </Property>

      <Property id="maxMessagePayloadBytes" full-width>
        <template v-slot:name>MAX MESSAGE PAYLOAD</template>
        <template v-slot:value>
          <ByteCountValue
              v-if="configuration?.throttles.max_message_payload_bytes"
              :count="configuration.throttles.max_message_payload_bytes"/>
        </template>
      </Property>

      <Property id="maxGasPerMessage" full-width>
        <template v-slot:name>MAX GAS PER MESSAGE</template>
        <template v-slot:value>
          <span v-if="configuration?.throttles.max_gas_per_message">
            {{ configuration.throttles.max_gas_per_message.toLocaleString() }}
          </span>
        </template>
      </Property>

      <Property id="maxQueueDepth" full-width>
        <template v-slot:name>MAX QUEUE DEPTH</template>
        <template v-slot:value>
          <span v-if="configuration?.throttles.max_queue_depth">
            {{ configuration.throttles.max_queue_depth.toLocaleString() }}
          </span>
        </template>
      </Property>

      <Property id="maxSyncBytes" full-width>
        <template v-slot:name>MAX SYNC SIZE</template>
        <template v-slot:value>
          <ByteCountValue
              v-if="configuration?.throttles.max_sync_bytes"
              :count="configuration.throttles.max_sync_bytes"/>
        </template>
      </Property>

      <Property id="maxLocalEndpoints" full-width>
        <template v-slot:name>MAX LOCAL ENDPOINTS</template>
        <template v-slot:value>
          <span v-if="configuration?.throttles.max_local_endpoints">
            {{ configuration.throttles.max_local_endpoints.toLocaleString() }}
          </span>
        </template>
      </Property>

      <Property id="maxPeerEndpoints" full-width>
        <template v-slot:name>MAX PEER ENDPOINTS</template>
        <template v-slot:value>
          <span v-if="configuration?.throttles.max_peer_endpoints">
            {{ configuration.throttles.max_peer_endpoints.toLocaleString() }}
          </span>
        </template>
      </Property>

      <Property id="initialTrustAnchor" full-width>
        <template v-slot:name>INITIAL TRUST ANCHOR</template>
        <template v-slot:value>
          <Copyable v-if="configuration !== null" :content-to-copy="configuration.initial_trust_anchor">
            {{ configuration.initial_trust_anchor }}
          </Copyable>
        </template>
      </Property>

      <Property id="initialTrustAnchor" full-width>
        <template v-slot:name>IN EFFECT SINCE</template>
        <template v-slot:value>
          <TimestampValue :timestamp="configuration?.consensus_timestamp ?? null"/>
        </template>
      </Property>

      <div class="note" style="color: var(--text-secondary); font-size: 12px">Peers learn this configuration in-band through control messages.</div>

    </template>

    <template #footer>
      <MirrorLink :network="props.network" entityUrl="clpr/configuration"/>
    </template>

  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Endpoint Manifest
    </template>

    <template #right-control v-if="manifest">version {{ manifest.version }}</template>

    <template #content>

      <Property id="consensusTimestamp" full-width>
        <template v-slot:name>In Effect Since</template>
        <template v-slot:value>
          <TimestampValue :timestamp="manifest?.consensus_timestamp ?? null"/>
        </template>
      </Property>


      <Property id="serviceAddress" full-width>
        <template v-slot:name>CLPR Service Address</template>
        <template v-slot:value>
          <Copyable v-if="manifest" :content-to-copy="manifest.service_address">
            {{ manifest.service_address }}
          </Copyable>
        </template>
      </Property>

      <ClprChannelEndpointTable :endpoints="manifest?.endpoints ?? []"/>

      <div class="note" style="color: var(--text-secondary); font-size: 12px">The endpoints peers deliver bundles through. On Hiero every consensus node is a CLPR endpoint.</div>

    </template>

    <template #footer>
      <MirrorLink :network="props.network" entityUrl="clpr/endpoint-manifest"/>
    </template>

  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import {ClprLedgerConfigurationCache} from "@/utils/cache/ClprLedgerConfigurationCache.ts";
import {onBeforeUnmount, onMounted} from "vue";
import {ClprEndpointManifestCache} from "@/utils/cache/ClprEndpointManifestCache.ts";
import Copyable from "@/elements/Copyable.vue";
import Property from "@/components/Property.vue";
import MirrorLink from "@/components/MirrorLink.vue";
import ByteCountValue from "@/components/values/ByteCountValue.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import ClprChannelEndpointTable from "@/components/clpr/ClprChannelEndpointTable.vue";

const props = defineProps({
  network: String
})

//
// configuration
//
const configurationLookup = ClprLedgerConfigurationCache.instance.makeLookup()
onMounted(() => configurationLookup.mount())
onBeforeUnmount(() => configurationLookup.unmount())
const configuration = configurationLookup.entity

//
// endpointManifest
//
const manifestLookup = ClprEndpointManifestCache.instance.makeLookup()
onMounted(() => manifestLookup.mount())
onBeforeUnmount(() => manifestLookup.unmount())
const manifest = manifestLookup.entity


</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
