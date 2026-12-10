// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <div class="header-blurb h-is-low-contrast">
    Every channel registered on this ledger. Peer chains are claimed, not verified.
  </div>

  <DashboardCardV2>
    <template #title>
      Channels
    </template>
    <template #right-control>
    </template>
    <template #content>
      <ClprChannelTable :channels="channels"/>
    </template>
    <template #footer>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import ClprChannelTable from "@/components/clpr/ClprChannelTable.vue";
import {onBeforeUnmount, onMounted} from "vue";
import {ClprChannelCache} from "@/utils/cache/ClprChannelCache.ts";

defineProps({
  network: String
})

const clprChannelLookup = ClprChannelCache.instance.makeLookup()
onMounted(() => clprChannelLookup.mount())
onBeforeUnmount(() => clprChannelLookup.unmount())
const channels = clprChannelLookup.channels

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.header-blurb {
  margin: 8px 0;
}

</style>
