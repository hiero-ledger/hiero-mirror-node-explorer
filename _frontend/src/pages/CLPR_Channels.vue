// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Channels
    </template>
    <template #right-control>
    </template>
    <template #content>
      <p class="mb-4 h-is-low-contrast"> {{ subTitle }}</p>
      <ClprChannelTable :channels="channels"/>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import {onBeforeUnmount, onMounted} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import ClprChannelTable from "@/components/clpr/ClprChannelTable.vue";
import {ClprChannelCache} from "@/utils/cache/ClprChannelCache.ts";

defineProps({
  network: String
})

const subTitle = "Every channel registered on this ledger. Peer chains are claimed, not verified."

const clprChannelLookup = ClprChannelCache.instance.makeLookup()
onMounted(() => clprChannelLookup.mount())
onBeforeUnmount(() => clprChannelLookup.unmount())
const channels = clprChannelLookup.channels

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
