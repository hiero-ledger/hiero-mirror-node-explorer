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
import {ClprChannel} from "@/schemas/MirrorNodeSchemas.ts";
import {ref} from "vue";

defineProps({
  network: String
})

const channels = ref<ClprChannel[]>([])

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.header-blurb {
  margin: 8px 0;
}

</style>
