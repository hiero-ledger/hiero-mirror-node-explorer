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

import {ref} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import ClprChannelTable from "@/components/clpr/ClprChannelTable.vue";
import {ClprChannel} from "@/schemas/MirrorNodeSchemas.ts";

defineProps({
  network: String
})

const subTitle = "Every channel registered on this ledger. Peer chains are claimed, not verified."

const channels = ref<ClprChannel[]>([])

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
