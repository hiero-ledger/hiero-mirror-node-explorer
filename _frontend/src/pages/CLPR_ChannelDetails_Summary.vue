// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Overview
    </template>

    <template #content>
      <Property id="channelId" full-width>
        <template v-slot:name>Channel ID</template>
        <template v-slot:value>
          <Copyable :content-to-copy="props.channelId">
            {{ props.channelId }}
          </Copyable>
        </template>
      </Property>
      <Property id="chainId" full-width>
        <template v-slot:name>Peer Chain ID</template>
        <template v-slot:value>
          <Copyable v-if="channel !== null" :content-to-copy="channel.chain_id">
            {{ channel.chain_id }}
          </Copyable>
        </template>
      </Property>
      <Property id="status" full-width>
        <template v-slot:name>Status</template>
        <template v-slot:value>
          <ClprChannelStatusLabel v-if="channel" :status="channel.status"/>
        </template>
      </Property>
      <Property id="lastConfigTimestamp" full-width>
        <template v-slot:name>Last Status or Anchor Change</template>
        <template v-slot:value>
          <TimestampValue :timestamp="channel?.last_config_timestamp ?? null"/>
        </template>
      </Property>
      <Property id="verifier" full-width>
        <template v-slot:name>Verifier</template>
        <template v-slot:value>
          <ContractLink :contract-id="channel?.verifier_contract_id"/>
        </template>
      </Property>
      <Property id="verifierFingerprint" full-width>
        <template v-slot:name>Verifier Fingerprint</template>
        <template v-slot:value>
          <Copyable v-if="channel !== null" :content-to-copy="channel.verifier_fingerprint">
            {{ channel.verifier_fingerprint }}
          </Copyable>
        </template>
      </Property>
      <Property id="trustAnchor" full-width>
        <template v-slot:name>Trust Anchor</template>
        <template v-slot:value>
          <Copyable v-if="channel !== null" :content-to-copy="channel.trust_anchor">
            {{ channel.trust_anchor }}
          </Copyable>
        </template>
      </Property>
      <Property id="ownershipCommitment" full-width>
        <template v-slot:name>Ownership Commitment</template>
        <template v-slot:value>?
        </template>
      </Property>
      <Property id="created" full-width>
        <template v-slot:name>Created</template>
        <template v-slot:value>
          <TimestampValue :timestamp="channel?.created_timestamp ?? null"/>
        </template>
      </Property>
    </template>

    <template #footer>
      <MirrorLink :network="props.network" entityUrl="clpr/channels" :query="'channel.id=' + props.channelId"/>
    </template>

  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Queues
    </template>

    <template #content>
      <Property id="nextMessageId" full-width>
        <template v-slot:name>Next Message ID</template>
        <template v-slot:value>
          {{ channel?.next_message_id }}
        </template>
      </Property>
      <Property id="ackedMessageId" full-width>
        <template v-slot:name>Acknowledged Through</template>
        <template v-slot:value>
          {{ channel?.acked_message_id }}
        </template>
      </Property>
      <Property id="outboundBacklog" full-width>
        <template v-slot:name>Outbound Backlog</template>
        <template v-slot:value v-if="channel">
          {{ channel.next_message_id - 1 - channel.acked_message_id}}
        </template>
      </Property>
      <Property id="" full-width>
        <template v-slot:name>Received Through</template>
        <template v-slot:value v-if="channel !== null">
          {{ channel?.received_message_id }} (peer message ID)
        </template>
      </Property>
      <div class="note" style="color: var(--text-secondary); font-size: 12px"> Backlog = next message ID − 1 − acknowledged through. A backlog that keeps growing while the channel is ACTIVE means the peer has stopped acknowledging. </div>
    </template>
  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Peer
    </template>

    <template #content>
      <Property id="peerExplorer" full-width>
        <template v-slot:name>Peer Explorer</template>
        <template v-slot:value>?
        </template>
      </Property>

      <Property id="peerEndpointManifest" full-width>
        <template v-slot:name>Peer Endpoint Manifest</template>
        <template v-slot:value v-if="channel">
          <ClprChannelEndpointManifestValue :manifest="channel.endpoint_manifest"/>
        </template>
      </Property>

      <Property id="peerThrottles" full-width>
        <template v-slot:name>Peer Throttles</template>
        <template v-slot:value v-if="channel">
          <ClprPeerThrottlesValue :throttles="channel.peer_throttles"/>
        </template>
      </Property>

      <Property id="lastConfigTimestamp" full-width>
        <template v-slot:name>Last Config Update</template>
        <template v-slot:value>
          <TimestampValue :timestamp="channel?.last_config_timestamp ?? null"/>
        </template>
      </Property>

      <Property id="peerConfigTimestamp" full-width>
        <template v-slot:name>CONFIG ACKNOWLEDGED BY PEER</template>
        <template v-slot:value>
          <TimestampValue :timestamp="channel?.peer_config_timestamp ?? null"/>
        </template>
      </Property>

    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import {computed, onBeforeUnmount, onMounted} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import Property from "@/components/Property.vue";
import ClprChannelStatusLabel from "@/components/clpr/ClprChannelStatusLabel.vue";
import ClprPeerThrottlesValue from "@/components/clpr/ClprPeerThrottlesValue.vue";
import ClprChannelEndpointManifestValue from "@/components/clpr/ClprChannelEndpointManifestValue.vue";
import ContractLink from "@/components/values/link/ContractLink.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import {ClprChannelCache} from "@/utils/cache/ClprChannelCache.ts";
import Copyable from "@/elements/Copyable.vue";
import MirrorLink from "@/components/MirrorLink.vue";

const props = defineProps({
  channelId: {
    type: String,
    required: true
  },
  network: String
})

const channelsLookup = ClprChannelCache.instance.makeLookup()
onMounted(() => channelsLookup.mount())
onBeforeUnmount(() => channelsLookup.unmount())
const allChannels = channelsLookup.entity

const channel = computed(() => {
  return allChannels.value?.find(c => c.channel_id === props.channelId) ?? null
})

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
