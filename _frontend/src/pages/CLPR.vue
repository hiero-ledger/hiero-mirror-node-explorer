// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <PageFrameV2 page-title="CLPR">

    <template #left-toolbar>
      <Tabs v-if="clprConfigState == ClprConfigState.configured"
          :selected-tab="selectedTabId"
          :tab-ids="tabIds"
          :tab-labels="tabLabels"
          @update:selected-tab="onUpdate($event)"
      />
    </template>

    <template v-if="clprConfigState === ClprConfigState.configured">
      <router-view/>
    </template>

    <template v-else-if="clprConfigState === ClprConfigState.unconfigured">
      <DashboardCardV2>

        <template #title>
          Summary
        </template>

        <template #content>
          <DocSnippet>
            <p>CLPR is not configured on this network.</p>
          </DocSnippet>
        </template>

      </DashboardCardV2>
    </template>

    <!-- else we leave page content empty until configuration is loaded -->

  </PageFrameV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import PageFrameV2 from "@/components/page/PageFrameV2.vue";
import {routeManager} from "@/utils/RouteManager.ts";
import {computed, onBeforeUnmount, onMounted, watchEffect} from "vue";
import Tabs from "@/components/Tabs.vue";
import {ClprLedgerConfigurationCache} from "@/utils/cache/ClprLedgerConfigurationCache.ts";
import DocSnippet from "@/components/DocSnippet.vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";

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

//
// clprConfigState
//
const configurationLookup = ClprLedgerConfigurationCache.instance.makeLookup()
onMounted(() => configurationLookup.mount())
onBeforeUnmount(() => configurationLookup.unmount())
enum ClprConfigState { unknown, configured, unconfigured }
const clprConfigState = computed(() => {
  let result: ClprConfigState
  if (configurationLookup.isRunning.value) {
    result = ClprConfigState.unknown
  } else {
    result = configurationLookup.entity.value !== null ? ClprConfigState.configured : ClprConfigState.unconfigured
  }
  return result
})


</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
