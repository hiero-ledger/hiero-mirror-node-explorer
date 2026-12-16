// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Messages
    </template>

    <template #content>
      Table of messages of connector {{ props.connectorId }} in channel {{ props.channelId }}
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
