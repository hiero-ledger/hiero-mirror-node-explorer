// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Connected Networks
    </template>

    <template #content>
      <ClprPeerNetworkTable :peer-networks="peerNetworks"/>
    </template>
  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Network Health
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import {onBeforeUnmount, onMounted} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import {ClprNetworkAnalyzer} from "@/utils/analyzer/ClprNetworkAnalyzer.ts";
import ClprPeerNetworkTable from "@/components/clpr/ClprPeerNetworkTable.vue";

defineProps<{
  network: string
}>()

//
// clprNetworkAnalyzer
//
const clprNetworkAnalyzer = new ClprNetworkAnalyzer()
onMounted(() => clprNetworkAnalyzer.mount())
onBeforeUnmount(() => clprNetworkAnalyzer.unmount())
const peerNetworks = clprNetworkAnalyzer.peerNetworks

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
