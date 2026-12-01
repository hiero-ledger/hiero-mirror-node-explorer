// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <Tabs
      :selected-tab="props.subTab"
      :tab-ids="SUB_TAB_IDS"
      :tab-labels="SUB_TAB_LABELS"
      :sub-tabs="true"
      @update:selected-tab="onSubTab($event)"
  />

  <template v-if="props.subTab === 'all'">
    <div class="header-blurb h-is-secondary-text">
      Every channel registered on this ledger, including the registrations not completed yet. Peer chains are claimed,
      not verified.
    </div>
    <DashboardCardV2>
      <template #title>
        Channels
      </template>
      <template #right-control>
        <div class="filters">
          <SelectView v-model="selectedStatus" :small="true" data-cy="select-status">
            <option value="">STATUS: ALL</option>
            <option v-for="st in Object.values(ClprChannelStatus)" :key="st" :value="st">{{ st }}</option>
          </SelectView>
          <SelectView v-model="selectedChain" :small="true" data-cy="select-chain">
            <option value="">PEER CHAIN: ALL</option>
            <option v-for="c in chains" :key="c" :value="c">{{ c }}</option>
          </SelectView>
        </div>
      </template>
      <template #content>
        <ClprChannelTable :channels="channels"/>
      </template>
      <template #footer>
        <div class="note">
          <b>Backlog</b> is the messages sent from this ledger that the peer has not yet acknowledged. The status
          filter is applied by the API, the peer chain filter by the Explorer, which groups channels by peer chain
          since the API cannot filter on it. A pending registration has no channel ID yet: it is identified by its
          ownership commitment, and its row is not clickable.
        </div>
      </template>
    </DashboardCardV2>
  </template>

  <template v-else-if="props.subTab === 'by-chain'">
    <div class="header-blurb h-is-secondary-text">
      Channels grouped by the peer chain they claim to connect to (CAIP-2 chain IDs). Peer chains are claimed, not
      verified.
    </div>
    <DashboardCardV2>
      <template #title>
        Peer Chains
      </template>
      <template #content>
        <ClprChainsTable/>
      </template>
      <template #footer>
        <div class="note">
          Peer explorer links come from a list maintained by the Explorer: convenience, not protocol data. A chain
          with no entry has none.
        </div>
      </template>
    </DashboardCardV2>
  </template>

  <template v-else>
    <div class="header-blurb h-is-secondary-text">
      Registrations that are committed on this ledger but not yet complete.
    </div>
    <DashboardCardV2>
      <template #title>
        Pending Channel Registrations
      </template>
      <template #content>
        <ClprPendingChannelsTable/>
      </template>
      <template #footer>
        <div class="note">
          A channel's ID stays secret until its registration is completed, so each entry shows only the commitment and
          when it was committed. Rows are not clickable: there is no detail page. Pending connector registrations are
          shown per channel, on its Connectors sub-tab.
        </div>
      </template>
    </DashboardCardV2>
  </template>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, ref} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import SelectView from "@/elements/SelectView.vue";
import Tabs from "@/components/Tabs.vue";
import ClprChainsTable from "@/components/clpr/ClprChainsTable.vue";
import ClprChannelTable from "@/components/clpr/ClprChannelTable.vue";
import ClprPendingChannelsTable from "@/components/clpr/ClprPendingChannelsTable.vue";
import {getClprMockChannels, getClprMockCompletedChannels} from "@/components/clpr/ClprMockData.ts";
import {ClprChannelStatus} from "@/schemas/MirrorNodeSchemas.ts";
import {routeManager} from "@/utils/RouteManager.ts";

// The sub-tab (all, by-chain or pending) is given by the route
const props = defineProps({
  subTab: {
    type: String,
    default: "all"
  },
  network: String
})

const SUB_TAB_IDS = ["all", "by-chain", "pending"]
const SUB_TAB_LABELS = ["All", "By Chain", "Pending"]

const onSubTab = (tab: string | null) => {
  if (tab !== null && tab !== props.subTab) {
    routeManager.router.push(routeManager.makeRouteToClprChannels(tab))
  }
}

const selectedStatus = ref<string>("")
const selectedChain = ref<string>("")

// Static mockup data, to be replaced by GET /api/v1/clpr/channels (with the status filter, if any). Without status
// filter, the list includes the pending channels.
const chains = Array.from(new Set(getClprMockCompletedChannels().map(c => c.chain_id!))).sort()
const channels = computed(() => getClprMockChannels(
    selectedStatus.value === "" ? null : selectedStatus.value as ClprChannelStatus)
    .filter(c => selectedChain.value === "" || c.chain_id === selectedChain.value))

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.filters {
  align-items: center;
  display: flex;
  gap: 8px;
}

div.header-blurb {
  margin: 8px 0;
}

div.note {
  color: var(--text-secondary);
  font-size: 12px;
}

</style>
