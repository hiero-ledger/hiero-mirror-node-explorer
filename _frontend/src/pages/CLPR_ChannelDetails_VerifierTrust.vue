// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Verifier on this ledger
    </template>

    <template #content>
      <Property id="verifier" full-width>
        <template v-slot:name>Verifier Contract</template>
        <template v-slot:value>
          <div style="display: flex; align-items: center; gap:12px">
            <ContractLink :contract-id="channel?.verifier_contract_id"/>
            <ContractName :contract-id="channel?.verifier_contract_id" silent/>
          </div>
        </template>
      </Property>
      <Property id="fingerprint" full-width>
        <template v-slot:name>Code Fingerprint</template>
        <template v-slot:value>
          <HexaValue :byteString="channel?.verifier_fingerprint" :low-contrast="false" :show-none="true"/>
        </template>
      </Property>
      <Property id="adminKey" full-width>
        <template v-slot:name>Admin Key</template>
        <template v-slot:value>
          <KeyValue :account-id="contractId"
                    :key-bytes="adminKey?.key"
                    :key-type="adminKey?._type"
                    :show-none="true"/>
        </template>
      </Property>
    </template>
  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Trust Anchor
    </template>

    <template #content>
      <Property id="trustAnchor" full-width>
        <template v-slot:name>Trust Anchor</template>
        <template v-slot:value>
          <HexaValue :byteString="channel?.trust_anchor" :low-contrast="false" :show-none="true"/>
        </template>
      </Property>
      <Property id="trustAnchorId" full-width>
        <template v-slot:name>Trust Anchor ID</template>
        <template v-slot:value>
          <HexaValue :byteString="channel?.trust_anchor_id" :low-contrast="false" :show-none="true"/>
        </template>
      </Property>
    </template>
  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Running Hashes
    </template>

    <template #content>
      <Property id="outboundRunningHash" full-width>
        <template v-slot:name>Outbound Running Hash</template>
        <template v-slot:value>
          <HexaValue :byteString="channel?.sent_running_hash" :low-contrast="false" :show-none="true"/>
          <div class="text-secondary h-is-low-contrast">after message {{ lastSentMessageId }}</div>
        </template>
      </Property>
      <Property id="inboundRunningHash" full-width>
        <template v-slot:name>Inbound Running Hash</template>
        <template v-slot:value>
          <HexaValue :byteString="channel?.received_running_hash" :low-contrast="false" :show-none="true"/>
          <div class="text-secondary h-is-low-contrast">after peer message {{ lastReceivedMessageId }}</div>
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
import ContractLink from "@/components/values/link/ContractLink.vue";
import {ClprChannelCache} from "@/utils/cache/ClprChannelCache.ts";
import KeyValue from "@/components/values/KeyValue.vue";
import {ContractByIdCache} from "@/utils/cache/ContractByIdCache.ts";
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

const lastSentMessageId = computed(() => {
  return channel.value?.next_message_id ? channel.value?.next_message_id - 1 : null
})

const lastReceivedMessageId = computed(() => {
  return channel.value?.received_message_id ?? null
})

// get the admin key of the verifier contract associated to the channel
const contractId = computed(() => channel.value?.verifier_contract_id ?? null)
const contractLookup = ContractByIdCache.instance.makeLookup(contractId)
onMounted(() => contractLookup.mount())
onBeforeUnmount(() => contractLookup.unmount())
const adminKey = computed(() => contractLookup.entity.value?.admin_key ?? null)

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
