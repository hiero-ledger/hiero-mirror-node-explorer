// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <div class="top-cards">
    <DashboardCardV2>
      <template #title>
        Overview
      </template>
      <template #content>
        <Property id="connectorId" full-width>
          <template #name>Connector ID</template>
          <template #value>
            <HexaValue :byte-string="connector.connector_id" :show-none="true"/>
          </template>
        </Property>
        <Property id="channel" full-width>
          <template #name>Channel</template>
          <template #value>
            <ClprChannelLink :channel-id="connector.channel_id"/>
          </template>
        </Property>
        <Property id="contract" full-width>
          <template #name>Connector Contract</template>
          <template #value>
            <AccountLink :account-id="connector.connector_contract_id"/>
          </template>
        </Property>
        <Property id="adminKey" full-width>
          <template #name>Admin Key</template>
          <template #value>
            <KeyValue :key-bytes="connector.admin_key?.key" :key-type="connector.admin_key?._type" :show-none="true"/>
          </template>
        </Property>
        <Property id="state" full-width>
          <template #name>State</template>
          <template #value>
            <ClprConnectorStateLabel :connector="connector"/>
            <span v-if="connector.status === ClprConnectorStatus.DELETED" class="h-is-secondary-text">
              {{ connector.stake_recipient_id ? " stake returned to " + connector.stake_recipient_id : " no stake recipient recorded" }}
            </span>
          </template>
        </Property>
        <Property id="created" full-width>
          <template #name>Created</template>
          <template #value>
            <TimestampValue :show-none="true" :timestamp="connector.created_timestamp"/>
          </template>
        </Property>
        <Property id="lastChanged" full-width>
          <template #name>Last Changed</template>
          <template #value>
            <TimestampValue :show-none="true" :timestamp="connector.timestamp.from"/>
          </template>
        </Property>
      </template>
      <template v-if="connector.status === ClprConnectorStatus.DELETED" #footer>
        <div class="note">
          This connector was deleted: the page shows the record kept by the mirror node. A ban deletes the connector
          without any stake recipient, whereas a voluntary deregistration records one. The ban time is the time of
          the last change, and the bundle which caused it is the CLPR Submit Bundle transaction at that timestamp.
        </div>
      </template>
    </DashboardCardV2>

    <DashboardCardV2>
      <template #title>
        Limits
      </template>
      <template #content>
        <Property id="lockedStake" full-width>
          <template #name>Locked Stake</template>
          <template #value>
            <HbarAmount :amount="Number(connector.locked_stake)" :decimals="2"/>
          </template>
        </Property>
        <Property id="spendableBalance" full-width>
          <template #name>Spendable Balance</template>
          <template #value>
            <ClprContractBalance :contract-id="connector.connector_contract_id"/>
            <div class="h-is-secondary-text">connector contract balance</div>
          </template>
        </Property>
        <Property id="slashCount" full-width>
          <template #name>Slashes</template>
          <template #value>
            <PlainAmount :amount="connector.slash_count"/>
          </template>
        </Property>
        <Property id="inFlight" full-width>
          <template #name>In-flight Messages</template>
          <template #value>
            <PlainAmount :amount="connector.in_flight_message_count"/>
            <a
                v-if="connector.status === ClprConnectorStatus.ACTIVE && connector.in_flight_message_count"
                class="show-unacknowledged"
                href="#"
                @click.prevent="emit('showUnacknowledged')"
            >
              show the unacknowledged messages
            </a>
          </template>
        </Property>
        <Property id="recentMessages" full-width>
          <template #name>Messages, last 7 days</template>
          <template #value>
            <PlainAmount :amount="recentMessageCount"/>
            <div class="h-is-secondary-text">data messages sent through this connector</div>
          </template>
        </Property>
      </template>
      <template #footer>
        <div class="note">
          Spendable balance is the leading indicator of CONNECTOR_UNDERFUNDED, and in-flight messages block a clean
          deregistration. These are current values only: the mirror node does not publish the thresholds they would
          be compared with. The 7-day message count is computed by the Explorer from the channel's messages.
        </div>
      </template>
    </DashboardCardV2>
  </div>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, PropType} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import Property from "@/components/Property.vue";
import HbarAmount from "@/components/values/HbarAmount.vue";
import HexaValue from "@/components/values/HexaValue.vue";
import KeyValue from "@/components/values/KeyValue.vue";
import PlainAmount from "@/components/values/PlainAmount.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import AccountLink from "@/components/values/link/AccountLink.vue";
import ClprChannelLink from "@/components/clpr/ClprChannelLink.vue";
import ClprConnectorStateLabel from "@/components/clpr/ClprConnectorStateLabel.vue";
import ClprContractBalance from "@/components/clpr/ClprContractBalance.vue";
import {CLPR_MOCK_NOW_SECONDS, getClprMockMessages} from "@/components/clpr/ClprMockData.ts";
import {ClprConnector, ClprConnectorStatus} from "@/schemas/MirrorNodeSchemas.ts";

const props = defineProps({
  connector: {
    type: Object as PropType<ClprConnector>,
    required: true
  }
})

const emit = defineEmits<{ showUnacknowledged: [] }>()

// Static mockup data, to be replaced by a query of the channel's messages (connector.id filter, 7-day window)
const recentMessageCount = computed(() => getClprMockMessages(
    props.connector.channel_id,
    String(CLPR_MOCK_NOW_SECONDS - 7 * 86400)).filter(m => m.connector_id === props.connector.connector_id).length)

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

/* The two cards are displayed side by side on extra large screens, with a 2/3 - 1/3 split */
div.top-cards {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

@media (min-width: 1600px) {
  div.top-cards {
    display: grid;
    gap: 16px;
    grid-template-columns: 2fr 1fr;
  }
}

a.show-unacknowledged {
  display: block;
  font-size: 12px;
}

div.note {
  color: var(--text-secondary);
  font-size: 12px;
}

</style>
