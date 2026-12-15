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
          {{ props.channelId }}
        </template>
      </Property>
      <Property id="chainId" full-width>
        <template v-slot:name>Peer Chain ID</template>
        <template v-slot:value>
          {{ channel?.chain_id }}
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
          {{ channel?.verifier_fingerprint }}
        </template>
      </Property>
      <Property id="trustAnchor" full-width>
        <template v-slot:name>Trust Anchor</template>
        <template v-slot:value>
          {{ channel?.trust_anchor }}
        </template>
      </Property>
      <Property id="created" full-width>
        <template v-slot:name>Created</template>
        <template v-slot:value>
          <TimestampValue :timestamp="channel?.created_timestamp ?? null"/>
        </template>
      </Property>
    </template>

  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Queues
    </template>
  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Peer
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
import ContractLink from "@/components/values/link/ContractLink.vue";
import TimestampValue from "@/components/values/TimestampValue.vue";
import {ClprChannelCache} from "@/utils/cache/ClprChannelCache.ts";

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
