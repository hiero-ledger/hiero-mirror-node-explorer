// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <PageFrameV2 page-title="CLPR">

    <template #left-toolbar>
      <Tabs
          :selected-tab="selectedTabId"
          :tab-ids="tabIds"
          :tab-labels="tabLabels"
          @update:selected-tab="onUpdate($event)"
      />
    </template>

    <router-view/>

  </PageFrameV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import PageFrameV2 from "@/components/page/PageFrameV2.vue";
import {routeManager} from "@/utils/RouteManager.ts";
import {watchEffect} from "vue";
import Tabs from "@/components/Tabs.vue";

defineProps({
  network: String
})

const tabIds = routeManager.clprOperator.tabIds
const tabLabels = routeManager.clprOperator.tabLabels
const selectedTabId = routeManager.clprOperator.selectedTabId

const onUpdate = (tabId: string | null) => {
  if (tabId !== null) {
    routeManager.routeToClpr(tabId, true)
  }
}

// CLPR is not available on the networks where it is not enabled
watchEffect(() => {
  if (!routeManager.enableClpr.value) {
    routeManager.router.replace(routeManager.makeRouteToPageNotFound())
  }
})


</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
