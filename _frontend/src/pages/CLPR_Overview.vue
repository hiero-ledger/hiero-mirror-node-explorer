// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <div class="header-blurb h-is-secondary-text">
    Cross Ledger Protocol on this network: which networks it is connected to, how healthy those connections are, and
    how much traffic they carry.
  </div>

  <ClprSearchCard/>

  <ClprEcosystemCard/>

  <ClprConnectedNetworksCard/>

  <ClprNetworkHealthCard/>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import ClprSearchCard from "@/components/clpr/ClprSearchCard.vue";
import ClprEcosystemCard from "@/components/clpr/ClprEcosystemCard.vue";
import ClprConnectedNetworksCard from "@/components/clpr/ClprConnectedNetworksCard.vue";
import ClprNetworkHealthCard from "@/components/clpr/ClprNetworkHealthCard.vue";

defineProps({
  network: String
})

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
