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
        <template #name>Channel ID</template>
        <template #value>
          <HexaValue :byte-string="channel.channel_id" :show-none="true"/>
        </template>
      </Property>
      <Property id="chainId" full-width>
        <template #name>Peer Chain ID</template>
        <template #value>
          <router-link v-if="channel.chain_id" :to="routeManager.makeRouteToClprPeerChain(channel.chain_id)">
            {{ channel.chain_id }}
          </router-link>
        </template>
      </Property>
      <Property id="status" full-width>
        <template #name>Status</template>
        <template #value>
          <ClprChannelStatusLabel :status="channel.status"/>
          <span class="h-is-secondary-text"> since </span>
          <TimestampValue :show-none="true" :timestamp="channel.timestamp?.from"/>
        </template>
      </Property>
      <Property id="verifier" full-width>
        <template #name>Verifier Contract</template>
        <template #value>
          <AccountLink v-if="channel.verifier_contract_id" :account-id="channel.verifier_contract_id"/>
          <span v-else class="h-is-low-contrast">None recorded</span>
        </template>
      </Property>
      <Property id="trustAnchor" full-width>
        <template #name>Trust Anchor</template>
        <template #value>
          <HexaValue :byte-string="channel.trust_anchor" :show-none="true"/>
        </template>
      </Property>
      <Property id="created" full-width>
        <template #name>Created</template>
        <template #value>
          <TimestampValue :show-none="true" :timestamp="channel.created_timestamp"/>
        </template>
      </Property>
    </template>
  </DashboardCardV2>

  <div class="h-side-by-side-content">
    <DashboardCardV2>
      <template #title>
        Queues
      </template>
      <template #content>
        <Property id="nextMessageId" :full-width="!sideBySide">
          <template #name>Next Message ID</template>
          <template #value>
            <PlainAmount :amount="channel.next_message_id ?? undefined"/>
          </template>
        </Property>
        <Property id="ackedMessageId" :full-width="!sideBySide">
          <template #name>Acknowledged Through</template>
          <template #value>
            <PlainAmount :amount="channel.acked_message_id ?? undefined"/>
          </template>
        </Property>
        <Property id="backlog" :full-width="!sideBySide">
          <template #name>Outbound Backlog</template>
          <template #value>
            <PlainAmount :amount="backlog ?? undefined"/>
          </template>
        </Property>
        <Property id="receivedMessageId" :full-width="!sideBySide">
          <template #name>Received Through</template>
          <template #value>
            <PlainAmount :amount="channel.received_message_id ?? undefined"/>
            <span v-if="channel.received_message_id !== null" class="h-is-secondary-text"> (peer message ID)</span>
          </template>
        </Property>
      </template>
      <template #footer>
        <div class="note">
          Outbound backlog = next message ID − 1 − acknowledged through. A backlog that keeps growing while the channel
          is ACTIVE suggests the peer has stopped acknowledging.
        </div>
      </template>
    </DashboardCardV2>

    <DashboardCardV2>
      <template #title>
        Peer
      </template>
      <template #content>
        <Property id="throttles" :full-width="!sideBySide">
          <template #name>Peer Throttles</template>
          <template #value>
            <template v-if="throttleLine">{{ throttleLine }}</template>
            <template v-else>
              <span class="h-is-low-contrast">Not yet received</span>
              <div class="h-is-secondary-text">the peer has not sent its first configuration update</div>
            </template>
          </template>
        </Property>
        <Property id="manifest" :full-width="!sideBySide">
          <template #name>Peer Endpoint Manifest</template>
          <template #value>
            <template v-if="channel.endpoint_manifest">
              <div>
                v{{ channel.endpoint_manifest.version }}
                <span class="h-is-secondary-text">({{ channel.endpoint_manifest.endpoints.length }} endpoint(s))</span>
              </div>
              <div v-for="(e, i) in channel.endpoint_manifest.endpoints" :key="i">
                {{ e.service_endpoint.ip_address }}:{{ e.service_endpoint.port }}
              </div>
            </template>
            <span v-else class="h-is-low-contrast">None</span>
          </template>
        </Property>
      </template>
      <template #footer>
        <div class="note">
          What this ledger knows about the other side: the limits the peer asked it to respect when sending, and the
          peer's endpoints.
        </div>
      </template>
    </DashboardCardV2>
  </div>

  <DashboardCardV2 v-if="isClosing">
    <template #title>
      Closing Progress
    </template>
    <template #content>
      <Property id="closingSince" full-width>
        <template #name>Status Since</template>
        <template #value>
          <TimestampValue :show-none="true" :timestamp="channel.timestamp?.from"/>
        </template>
      </Property>
      <Property id="outboundLeft" full-width>
        <template #name>Outbound Messages Left</template>
        <template #value>
          <PlainAmount :amount="backlog ?? undefined"/>
        </template>
      </Property>
    </template>
    <template #footer>
      <div class="note">
        A closing channel accepts no new messages and waits for every outstanding message and response to be
        delivered. It becomes DRAINED when both sides are empty, then CLOSED.
      </div>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, inject, PropType} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import Property from "@/components/Property.vue";
import HexaValue from "@/components/values/HexaValue.vue";
import PlainAmount from "@/components/values/PlainAmount.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import AccountLink from "@/components/values/link/AccountLink.vue";
import ClprChannelStatusLabel from "@/components/clpr/ClprChannelStatusLabel.vue";
import {getChannelBacklog} from "@/components/clpr/ClprDerived.ts";
import {formatBytes} from "@/components/clpr/ClprUtils.ts";
import {ClprChannel, ClprChannelStatus} from "@/schemas/MirrorNodeSchemas.ts";
import {routeManager} from "@/utils/RouteManager.ts";

const props = defineProps({
  channel: {
    type: Object as PropType<ClprChannel>,
    required: true
  }
})

// The Queues and Peer cards are displayed side by side on extra large screens: the label column is then wider
const sideBySide = inject('isXLargeScreen', false)

const backlog = computed(() => getChannelBacklog(props.channel))

const isClosing = computed(() =>
    props.channel.status === ClprChannelStatus.CLOSING || props.channel.status === ClprChannelStatus.DRAINED)

const throttleLine = computed(() => {
  const t = props.channel.peer_throttles
  let result: string | null = null
  if (t !== null) {
    const parts: string[] = []
    if (t.max_messages_per_bundle !== null) parts.push(t.max_messages_per_bundle.toLocaleString() + " msgs/bundle")
    if (t.max_message_payload_bytes !== null) parts.push(formatBytes(t.max_message_payload_bytes) + " payload")
    if (t.max_gas_per_message !== null) parts.push(t.max_gas_per_message.toLocaleString() + " gas")
    if (t.max_queue_depth !== null) parts.push("queue depth " + t.max_queue_depth.toLocaleString())
    if (t.max_sync_bytes !== null) parts.push(formatBytes(t.max_sync_bytes) + " sync")
    result = parts.length ? parts.join(" · ") : null
  }
  return result
})

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.note {
  color: var(--text-secondary);
  font-size: 12px;
}

</style>
