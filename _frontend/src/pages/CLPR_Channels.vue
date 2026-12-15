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
      <div class="filters">
        <ClprChainFilterSelect v-model:selected-filter="selectedChain" :chain-ids="chainIds"/>
        <ClprChannelFilterSelect v-model:selected-filter="selectedStatus"/>
      </div>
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

import {computed, onBeforeUnmount, onMounted, ref} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import ClprChannelTable from "@/components/clpr/ClprChannelTable.vue";
import ClprChainFilterSelect from "@/components/clpr/ClprChainFilterSelect.vue";
import ClprChannelFilterSelect from "@/components/clpr/ClprChannelFilterSelect.vue";
import {ClprChannelStatus} from "@/schemas/MirrorNodeSchemas.ts";
import {ClprChannelCache} from "@/utils/cache/ClprChannelCache.ts";

defineProps({
  network: String
})

const subTitle = "Every channel registered on this ledger. Peer chains are claimed, not verified."

const clprChannelLookup = ClprChannelCache.instance.makeLookup()
onMounted(() => clprChannelLookup.mount())
onBeforeUnmount(() => clprChannelLookup.unmount())

// The empty string selects all the statuses / all the chains
const selectedStatus = ref("")
const selectedChain = ref("")
const chainIds = clprChannelLookup.chainIds
const channels = computed(() => clprChannelLookup.filteredChannels(
    selectedStatus.value === "" ? null : selectedStatus.value as ClprChannelStatus,
    selectedChain.value === "" ? null : selectedChain.value).value)

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.filters {
  display: flex;
  gap: 8px;
}

</style>
