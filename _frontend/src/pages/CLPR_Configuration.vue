// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <div class="header-blurb h-is-secondary-text">
    This ledger's CLPR configuration as peers see it, and the endpoints peers deliver bundles through.
  </div>

  <ClprLedgerConfigurationCard/>

  <ClprEndpointManifestCard/>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import ClprLedgerConfigurationCard from "@/components/clpr/ClprLedgerConfigurationCard.vue";
import ClprEndpointManifestCard from "@/components/clpr/ClprEndpointManifestCard.vue";

defineProps({
  network: String
})

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
