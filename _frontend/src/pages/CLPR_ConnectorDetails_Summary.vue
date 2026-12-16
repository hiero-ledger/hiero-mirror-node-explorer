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
      <Property id="connectorId" full-width>
        <template v-slot:name>Connector ID</template>
        <template v-slot:value>
          <Copyable :content-to-copy="props.connectorId">
            {{ props.connectorId }}
          </Copyable>
        </template>
      </Property>
      <Property id="channelId" full-width>
        <template v-slot:name>Channel ID</template>
        <template v-slot:value>
          <Copyable :content-to-copy="props.channelId">
            {{ props.channelId }}
          </Copyable>
        </template>
      </Property>
      <Property id="connectorContractId" full-width>
        <template v-slot:name>Connector Contract</template>
        <template v-slot:value>
          <ContractLink :contract-id="connector?.connector_contract_id ?? null"/>
        </template>
      </Property>
      <Property id="connectorAdminKey" full-width>
        <template v-slot:name>Admin Key</template>
        <template v-slot:value v-if="connector">
          <KeyValue :key-bytes="connector.admin_key?.key"
                    :key-type="connector.admin_key?._type"
                    :show-none="true"/>
        </template>
      </Property>
      <Property id="connectorState" full-width>
        <template v-slot:name>State</template>
        <template v-slot:value>
          ?
        </template>
      </Property>
      <Property id="created" full-width>
        <template v-slot:name>Created</template>
        <template v-slot:value>
          <TimestampValue :timestamp="connector?.created_timestamp ?? null"/>
        </template>
      </Property>
      <Property id="stakeRecipientId" full-width>
        <template v-slot:name>Stake Recipient</template>
        <template v-slot:value>
          <AccountLink :account-id="connector?.stake_recipient_id ?? null"/>
        </template>
      </Property>
    </template>

    <template #footer>
      <MirrorLink :network="props.network" :entityUrl="'clpr/channels/' + props.channelId + '/connectors'" :query="'connector.id=' + props.connectorId"/>
    </template>


  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Limits
    </template>

    <template #content>
      <Property id="lockedStake" full-width>
        <template v-slot:name>Locked Staked</template>
        <template v-slot:value>
          <HbarAmount :amount="lockedStake" :decimals="2"/>
        </template>
      </Property>

      <Property id="slash" full-width>
        <template v-slot:name>Slashes</template>
        <template v-slot:value>
          {{ connector?.slash_count}}
        </template>
      </Property>

      <Property id="slash" full-width>
        <template v-slot:name>In-Flight Messages</template>
        <template v-slot:value>
          {{ connector?.in_flight_message_count}}
        </template>
      </Property>

      <div class="note" style="color: var(--text-secondary); font-size: 12px">Each bar compares this connector with the economic configuration in force. In-flight messages are what blocks a clean deregistration. A connector that reaches the slash ban threshold is deleted.</div>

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
import AccountLink from "@/components/values/link/AccountLink.vue";
import ContractLink from "@/components/values/link/ContractLink.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import {ClprConnectorByChannelIdCache} from "@/utils/cache/ClprConnectorByChannelICache.ts";
import Copyable from "@/elements/Copyable.vue";
import MirrorLink from "@/components/MirrorLink.vue";
import KeyValue from "@/components/values/KeyValue.vue";
import HbarAmount from "@/components/values/HbarAmount.vue";

const props = defineProps({
  connectorId: {
    type: String,
    required: true
  },
  channelId: {
    type: String,
    required: true
  },
  network: String
})

const connectorsLookup = ClprConnectorByChannelIdCache.instance.makeLookup(computed(() => props.channelId))
onMounted(() => connectorsLookup.mount())
onBeforeUnmount(() => connectorsLookup.unmount())
const allConnectors = connectorsLookup.entity

const connector = computed(() => {
  return allConnectors.value?.find(c => c.connector_id === props.connectorId) ?? null
})

const lockedStake = computed(() => {
  let result: number | null
  if (connector.value !== null) {
    const n = Number(connector.value.locked_stake)
    result = isNaN(n) ? null : n
  } else {
    result = null
  }
  return result
})

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
