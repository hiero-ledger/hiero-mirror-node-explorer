// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <ClprBreadcrumb :items="crumbs"/>

  <NotificationBanner v-if="notification" :message="notification"/>

  <template v-if="message">
    <div class="message-header">
      <h2 class="message-title">Message {{ message.message_id }}</h2>
      <ClprPill :label="message.type" level="network"/>
      <ClprPill
          :label="message.acknowledged ? 'Acknowledged' : 'Not acknowledged'"
          :level="message.acknowledged ? 'success' : 'default'"
      />
    </div>

    <div class="outcome" data-cy="outcome-banner">
      <b>{{ outcome.title }}</b> {{ outcome.text }}
    </div>

    <div class="top-cards">
      <DashboardCardV2>
        <template #title>
          Overview
        </template>
        <template #content>
          <Property id="channelId" full-width>
            <template #name>Channel</template>
            <template #value>
              <ClprChannelLink :channel-id="message.channel_id"/>
            </template>
          </Property>
          <Property id="messageId" full-width>
            <template #name>Message ID</template>
            <template #value>
              <PlainAmount :amount="message.message_id"/>
            </template>
          </Property>
          <Property id="type" full-width>
            <template #name>Type</template>
            <template #value>
              <ClprPill :label="message.type" level="network"/>
            </template>
          </Property>
          <template v-if="message.type === ClprMessageType.DATA">
            <Property id="sender" full-width>
              <template #name>Sender</template>
              <template #value>
                <HexaValue :byte-string="message.sender" :show-none="true"/>
              </template>
            </Property>
            <Property id="targetApplication" full-width>
              <template #name>Target Application</template>
              <template #value>
                <HexaValue :byte-string="message.target_application" :show-none="true"/>
              </template>
            </Property>
            <Property id="connectorId" full-width>
              <template #name>Connector</template>
              <template #value>
                <ClprConnectorLink :channel-id="message.channel_id" :connector-id="message.connector_id"/>
              </template>
            </Property>
            <Property id="sentBy" full-width>
              <template #name>Sent By Transaction</template>
              <template #value>
                <router-link v-if="sendingTransaction" :to="routeManager.makeRouteToTransaction(message.timestamp)">
                  {{ sendingTransaction }}
                </router-link>
                <span v-else class="h-is-low-contrast">None</span>
              </template>
            </Property>
          </template>
          <template v-if="message.type === ClprMessageType.RESPONSE">
            <Property id="replyStatus" full-width>
              <template #name>Reply Status</template>
              <template #value>
                <ClprPill
                    v-if="message.reply_status"
                    :label="message.reply_status"
                    :level="getReplyStatusLevel(message.reply_status)"
                />
                <span v-else class="h-is-low-contrast">None</span>
              </template>
            </Property>
            <Property id="replyTo" full-width>
              <template #name>Replies To</template>
              <template #value>
                <span>peer message {{ message.reply_to_message_id }}</span>
              </template>
            </Property>
          </template>
          <Property id="acknowledged" full-width>
            <template #name>Acknowledged</template>
            <template #value>
              <ClprPill
                  :label="message.acknowledged ? 'Yes' : 'No'"
                  :level="message.acknowledged ? 'success' : 'default'"
              />
            </template>
          </Property>
          <Property id="size" full-width>
            <template #name>Size</template>
            <template #value>
              <StringValue :string-value="size !== null ? size + ' bytes' : null"/>
            </template>
          </Property>
          <Property id="timestamp" full-width>
            <template #name>Recorded On This Ledger</template>
            <template #value>
              <TimestampValue :show-none="true" :timestamp="message.timestamp"/>
            </template>
          </Property>
          <Property id="peerTransaction" full-width>
            <template #name>Peer Transaction</template>
            <template #value>
              <a v-if="peerExplorerURL" :href="peerExplorerURL" target="_blank" rel="noopener">
                open on {{ peerExplorerLabel }}
              </a>
              <span v-else class="h-is-low-contrast">no peer explorer listed for {{ channel?.chain_id }}</span>
            </template>
          </Property>
        </template>
      </DashboardCardV2>

      <DashboardCardV2>
        <template #title>
          Lifecycle
        </template>
        <template #content>
          <ol class="timeline">
            <li v-for="(step, i) in steps" :key="i" :class="{pending: step.pending}">
              <div class="t-title">{{ step.title }}</div>
              <div class="t-meta">
                <TimestampValue v-if="step.timestamp" :timestamp="step.timestamp"/>
                <span v-else>{{ step.meta }}</span>
              </div>
            </li>
          </ol>
        </template>
        <template #footer>
          <div class="note">
            States only what the mirror node records. The acknowledgement time is not recorded. This ledger does not
            record the reply to its own outbound message, so no "response received" step is shown for a Data message.
          </div>
        </template>
      </DashboardCardV2>
    </div>

    <DashboardCardV2>
      <template #title>
        Payload
      </template>
      <template #right-control>
        <span class="h-is-secondary-text">{{ size !== null ? size + ' bytes' : 'control message' }}</span>
      </template>
      <template #content>
        <template v-if="message.control_message">
          <Property v-for="(value, key) in message.control_message" :id="'control-' + key" :key="key" full-width>
            <template #name>{{ key }}</template>
            <template #value>{{ value }}</template>
          </Property>
        </template>
        <HexaDumpValue
            v-else
            :byte-string="message.message_data"
            :show-none="true"
            :word-wrap-medium="64"
            :word-wrap-small="32"
        />
        <Property id="runningHash" full-width>
          <template #name>Running Hash After</template>
          <template #value>
            <HexaValue :byte-string="message.running_hash" :show-none="true"/>
          </template>
        </Property>
      </template>
      <template #footer>
        <div class="note">
          The payload is shown as raw bytes. Decoding a Data message needs the ABI of its target application, which the
          Explorer can offer when that contract is verified. For a Control message, the stored control message is shown
          as key/value pairs. The running hash is SHA-256 of the previous hash and this message.
        </div>
      </template>
    </DashboardCardV2>
  </template>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import NotificationBanner from "@/components/NotificationBanner.vue";
import Property from "@/components/Property.vue";
import HexaDumpValue from "@/components/values/HexaDumpValue.vue";
import HexaValue from "@/components/values/HexaValue.vue";
import PlainAmount from "@/components/values/PlainAmount.vue";
import StringValue from "@/components/values/StringValue.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import ClprBreadcrumb from "@/components/clpr/ClprBreadcrumb.vue";
import ClprChannelLink from "@/components/clpr/ClprChannelLink.vue";
import ClprConnectorLink from "@/components/clpr/ClprConnectorLink.vue";
import ClprPill from "@/components/clpr/ClprPill.vue";
import {getPeerExplorerLabel, getPeerExplorerURL} from "@/components/clpr/ClprPeerExplorers.ts";
import {
  getClprMockChannel,
  getClprMockMessage,
  getClprMockOldestUnackedHours,
  getClprMockSendingTransaction
} from "@/components/clpr/ClprMockData.ts";
import {getMessageSize, getReplyStatusLevel, shortenHex} from "@/components/clpr/ClprUtils.ts";
import {ClprChannelStatus, ClprMessageReplyStatus, ClprMessageType} from "@/schemas/MirrorNodeSchemas.ts";
import {routeManager} from "@/utils/RouteManager.ts";

const props = defineProps({
  channelId: {
    type: String,
    required: true
  },
  timestamp: {
    type: String,
    required: true
  },
  messageId: {
    type: String,
    required: true
  },
  network: String
})

// A message is identified by its channel and its message id, and found with the channel's timestamp-based query.
// Static mockup data, to be replaced by a call to
// GET /api/v1/clpr/channels/{channelId}/messages?timestamp=eq:{timestamp}, selecting the message with the id.
const message = computed(() => getClprMockMessage(props.channelId, Number(props.messageId), props.timestamp))
const notification = computed(() =>
    message.value === null
        ? "CLPR message " + props.messageId + " not found in channel " + props.channelId + " at " + props.timestamp
        : null)

const channel = computed(() => getClprMockChannel(props.channelId))
const size = computed(() => message.value !== null ? getMessageSize(message.value) : null)

// Existing transactions API: the transaction which sent a Data message has the consensus timestamp of the message
const sendingTransaction = computed(() => message.value !== null ? getClprMockSendingTransaction(message.value) : null)

const peerExplorerURL = computed(() => getPeerExplorerURL(channel.value?.chain_id ?? null))
const peerExplorerLabel = computed(() => getPeerExplorerLabel(channel.value?.chain_id ?? null))

const crumbs = computed(() => [
  {label: "Channels", route: routeManager.makeRouteToClprChannels()},
  {label: shortenHex(props.channelId), route: routeManager.makeRouteToClprChannel(props.channelId)},
  {label: "Message"}
])

// One plain-language line on where the message stands and who acts next, derived from the message, the channel
// status and the age of the oldest unacknowledged message of the channel (one query of the channel's messages)
const REPLY_ADVICE: Record<ClprMessageReplyStatus, string> = {
  [ClprMessageReplyStatus.SUCCESS]: "",
  [ClprMessageReplyStatus.APPLICATION_ERROR]: "The target application reverted. The peer-side sender should check the application, not the channel.",
  [ClprMessageReplyStatus.CONNECTOR_UNDERFUNDED]: "The connector's balance could not cover the delivery. The connector operator needs to top up. The response carries no connector ID, so find the connector from the peer's message.",
  [ClprMessageReplyStatus.CONNECTOR_NOT_FOUND]: "No connector was registered here for that message. The peer-side sender needs a registered connector on this channel."
}

const outcome = computed(() => {
  const m = message.value
  const c = channel.value
  let result = {title: "", text: ""}
  if (m !== null && c !== null) {
    const oldest = getClprMockOldestUnackedHours(m.channel_id)
    if (m.type === ClprMessageType.CONTROL) {
      result = {
        title: "Control message.",
        text: "Peer-to-peer configuration traffic, no application action needed. "
            + (m.acknowledged ? "The peer has acknowledged it." : "Not yet acknowledged by the peer.")
      }
    } else if (m.type === ClprMessageType.RESPONSE) {
      result = m.reply_status === ClprMessageReplyStatus.SUCCESS
          ? {title: "Delivered.", text: "Peer message " + m.reply_to_message_id + " was handed to its target application here and succeeded."}
          : {
            title: "Peer message " + m.reply_to_message_id + " failed here: " + m.reply_status + ".",
            text: m.reply_status ? REPLY_ADVICE[m.reply_status] : ""
          }
    } else if (m.acknowledged) {
      result = {
        title: "Acknowledged.",
        text: "The peer confirmed receipt of this message. This ledger does not record a reply to its own outbound message, so the application result is seen on the peer ledger."
      }
    } else if (c.status === ClprChannelStatus.PAUSED) {
      result = {
        title: "Waiting: channel PAUSED.",
        text: "Nothing moves on this channel until it resumes. Next step: the channel operator or the peer."
      }
    } else if (c.status === ClprChannelStatus.CLOSING || c.status === ClprChannelStatus.DRAINED) {
      result = {
        title: "Waiting: channel is " + c.status + ".",
        text: "The channel is draining and will deliver this message before it closes."
      }
    } else {
      result = {
        title: "Queued, waiting for the peer to acknowledge.",
        text: (oldest !== null ? "The oldest unacknowledged message on this channel is "
            + (oldest < 24 ? Math.round(oldest) + " h" : Math.round(oldest / 24) + " d") + " old. " : "")
            + "If this keeps growing while the channel is ACTIVE, the peer's relay has likely stopped: escalate to the peer-side operator."
      }
    }
  }
  return result
})

interface Step {
  title: string
  timestamp?: string
  meta?: string
  pending?: boolean
}

// Lifecycle limited to what the API tells (no bundle or transaction evidence)
const steps = computed<Step[]>(() => {
  const m = message.value
  const result: Step[] = []
  if (m !== null) {
    if (m.type === ClprMessageType.RESPONSE) {
      result.push({
        title: "In reply to peer message " + m.reply_to_message_id,
        meta: "dispatched to the target application here with result " + (m.reply_status ?? "unknown")
      })
    }
    result.push({title: "Recorded on this ledger", timestamp: m.timestamp})
    result.push(m.acknowledged
        ? {title: "Acknowledged by the peer", meta: "yes · the acknowledgement time is not recorded"}
        : {title: "Acknowledged by the peer", meta: "not yet: the peer's next bundle will carry the acknowledgement", pending: true})
  }
  return result
})

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.message-header {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin: 8px 0 12px 0;
}

h2.message-title {
  font-family: var(--font-family-heading), sans-serif;
  font-size: 20px;
  font-weight: 500;
  margin: 0;
}

div.outcome {
  border: 1px solid var(--text-secondary);
  border-radius: 4px;
  font-size: 14px;
  margin-bottom: 12px;
  padding: 10px 14px;
}

/* The first two cards are displayed side by side on extra large screens, with a 2/3 - 1/3 split */
div.top-cards {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 16px;
}

@media (min-width: 1600px) {
  div.top-cards {
    display: grid;
    gap: 16px;
    grid-template-columns: 2fr 1fr;
  }
}

ol.timeline {
  list-style: none;
  margin: 0;
  padding: 0;
}

ol.timeline li {
  border-left: 2px solid var(--text-secondary);
  padding: 0 0 16px 16px;
}

ol.timeline li.pending {
  border-left-style: dashed;
  opacity: 0.7;
}

ol.timeline li:last-child {
  padding-bottom: 0;
}

div.t-title {
  font-weight: 600;
}

div.t-meta {
  color: var(--text-secondary);
  font-size: 12px;
}

div.note {
  color: var(--text-secondary);
  font-size: 12px;
}

</style>
