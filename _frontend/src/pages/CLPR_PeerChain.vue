// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <ClprBreadcrumb :items="crumbs"/>

  <div class="peer-header">
    <h2 class="peer-title">Peer chain {{ props.chainId }}</h2>
    <span v-if="chainName" class="h-is-secondary-text">{{ chainName }}</span>
  </div>
  <div class="header-blurb h-is-secondary-text">
    Anyone can create a channel and claim any chain ID. This page is not evidence that the peer is genuine.
  </div>

  <DashboardCardV2>
    <template #title>
      Channels
    </template>
    <template #right-control>
      <SelectView v-model="selectedStatus" :small="true" data-cy="select-status">
        <option value="">STATUS: ALL</option>
        <option v-for="st in STATUSES" :key="st" :value="st">{{ st }}</option>
      </SelectView>
    </template>
    <template #content>
      <ClprChannelTable :channels="channels" :hide-chain="true" :hide-commitment="true"/>
    </template>
    <template #footer>
      <div class="note">
        The channels list, filtered by the Explorer on the peer chain: the mirror node has no per-chain endpoint.
      </div>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, ref} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import SelectView from "@/elements/SelectView.vue";
import ClprBreadcrumb from "@/components/clpr/ClprBreadcrumb.vue";
import ClprChannelTable from "@/components/clpr/ClprChannelTable.vue";
import {CLPR_STATUS_ORDER} from "@/components/clpr/ClprDerived.ts";
import {getPeerChainName} from "@/components/clpr/ClprPeerExplorers.ts";
import {getClprMockCompletedChannels} from "@/components/clpr/ClprMockData.ts";
import {routeManager} from "@/utils/RouteManager.ts";

const props = defineProps({
  chainId: {
    type: String,
    required: true
  },
  network: String
})

const STATUSES = CLPR_STATUS_ORDER
const selectedStatus = ref<string>("")

const chainName = computed(() => getPeerChainName(props.chainId))

// Static mockup data, to be replaced by the channels list (GET /api/v1/clpr/channels, paged), filtered on the chain
const channels = computed(() => getClprMockCompletedChannels()
    .filter(c => c.chain_id === props.chainId && (selectedStatus.value === "" || c.status === selectedStatus.value)))

const crumbs = computed(() => [
  {label: "Channels", route: routeManager.makeRouteToClprChannels()},
  {label: props.chainId}
])

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.peer-header {
  align-items: baseline;
  display: flex;
  gap: 12px;
  margin: 8px 0 4px 0;
}

h2.peer-title {
  font-family: var(--font-family-heading), sans-serif;
  font-size: 20px;
  font-weight: 500;
  margin: 0;
}

div.header-blurb {
  margin: 4px 0 12px 0;
}

div.note {
  color: var(--text-secondary);
  font-size: 12px;
}

</style>
