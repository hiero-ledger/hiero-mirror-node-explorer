// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Overview
    </template>

    <template #left-content>
      <Property id="channelId">
        <template v-slot:name>Channel ID</template>
        <template v-slot:value>
          <HexaValue :byteString="props.channelId" :low-contrast="false" :show-none="true"/>
        </template>
      </Property>
      <Property id="status">
        <template v-slot:name>Status</template>
        <template v-if="statusDate" v-slot:value>
          <div style="display: flex; align-items: baseline; gap:12px">
            <ClprChannelStatusLabel v-if="channel" :status="channel.status"/>
            <span class="text-secondary h-is-low-contrast">since <DateTimeView :date="statusDate"/></span>
          </div>
        </template>
      </Property>
      <Property id="verifier">
        <template v-slot:name>Verifier Contract</template>
        <template v-slot:value>
          <div style="display: flex; align-items: center; gap:12px">
            <ContractLink :contract-id="channel?.verifier_contract_id"/>
            <ContractName :contract-id="channel?.verifier_contract_id" silent/>
          </div>
        </template>
      </Property>
    </template>

    <template #right-content>
      <Property id="chainId">
        <template v-slot:name>Peer Chain ID</template>
        <template v-slot:value>
          <Copyable v-if="channel !== null" :content-to-copy="channel.chain_id">
            {{ channel.chain_id }}
          </Copyable>
        </template>
      </Property>
      <Property id="created">
        <template v-slot:name>Created</template>
        <template v-slot:value>
          <TimestampValue :timestamp="channel?.created_timestamp ?? null"/>
        </template>
      </Property>
      <Property id="lastUpdated">
        <template v-slot:name>Last Updated</template>
        <template v-slot:value>
          <TimestampValue :timestamp="channel?.last_config_timestamp ?? null"/>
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

    <template #left-content>
      <Property id="nextMessageId">
        <template v-slot:name>Next Message ID</template>
        <template v-slot:value>
          {{ channel?.next_message_id }}
        </template>
      </Property>
      <Property id="outboundBacklog">
        <template v-slot:name>Outbound Backlog</template>
        <template v-if="channel" v-slot:value>
          {{ channel.next_message_id - 1 - channel.acked_message_id }}
        </template>
      </Property>
    </template>

    <template #right-content>
      <Property id="ackedMessageId">
        <template v-slot:name>Acknowledged Through</template>
        <template v-slot:value>
          {{ channel?.acked_message_id }}
        </template>
      </Property>
      <Property id="receivedMessageId">
        <template v-slot:name>Received Through</template>
        <template v-slot:value v-if="channel !== null">
          {{ channel?.received_message_id }}
          &nbsp;
          <span class="h-is-low-contrast">(peer message ID)</span>
        </template>
      </Property>
    </template>

    <template #footer>
      <div class="note" style="color: var(--text-secondary); font-size: 12px"> Backlog = next message ID − 1 − acknowledged through. A backlog that keeps growing while the channel is ACTIVE means the peer has stopped acknowledging. </div>
    </template>
  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Peer
    </template>

    <template #left-content>
      <Property id="peerEndpointManifest">
        <template v-slot:name>Peer Endpoint Manifest</template>
        <template v-slot:value v-if="channel">
          <ClprChannelEndpointManifestValue :manifest="channel.endpoint_manifest"/>
        </template>
      </Property>
      <Property id="lastPeerUpdate">
        <template v-slot:name>Last Updated</template>
        <template v-slot:value>
          <TimestampValue :timestamp="channel?.peer_config_timestamp ?? null"/>
        </template>
      </Property>
    </template>

    <template #right-content>
      <Property id="peerThrottles">
        <template v-slot:name>Peer Throttles</template>
        <template v-slot:value v-if="channel">
          <ClprPeerThrottlesValue :throttles="channel.peer_throttles"/>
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
import DateTimeView from "@/elements/DateTimeView.vue";
import {Timestamp} from "@/utils/Timestamp.ts";
import ContractName from "@/components/values/ContractName.vue";
import HexaValue from "@/components/values/HexaValue.vue";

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

const statusDate = computed(() => {
  const timestamp = channel.value?.timestamp?.from
  return timestamp ? Timestamp.parse(timestamp)?.toDate() : null
})

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
