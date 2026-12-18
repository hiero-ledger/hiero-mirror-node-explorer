// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Connectors
    </template>

    <template #content>
      <ClprConnectorTable :connectors="connectors"/>
    </template>

  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import {computed, onBeforeUnmount, onMounted} from "vue";
import {ClprConnectorByChannelIdCache} from "@/utils/cache/ClprConnectorByChannelIdCache.ts";
import ClprConnectorTable from "@/components/clpr/ClprConnectorTable.vue";

const props = defineProps({
  channelId: {
    type: String,
    required: true
  },
  network: String
})

const channelId = computed(() => props.channelId ?? null)
const connectorLookup = ClprConnectorByChannelIdCache.instance.makeLookup(channelId)
onMounted(() => connectorLookup.mount())
onBeforeUnmount(() => connectorLookup.unmount())
const connectors = computed(() => connectorLookup.entity.value || [])

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
