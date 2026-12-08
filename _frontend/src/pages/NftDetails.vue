// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <PageFrameV2 :page-title="pageTitle">

    <template #page-title>NFT Details</template>

    <template v-if="notification" #banner>
      <NotificationBanner :message="notification"/>
    </template>

    <template v-if="nftInfo" #left-toolbar>
      <Tabs
          :tab-ids="tabIds"
          :tab-labels="tabLabels"
          :selected-tab="selectedTabId"
          @update:selected-tab="onUpdate($event)"
      />
    </template>

    <router-view v-if="nftInfo" :key="pageTitle ?? undefined"/>

  </PageFrameV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">
import {computed, onBeforeUnmount, onMounted} from "vue"
import PageFrameV2 from "@/components/page/PageFrameV2.vue";
import {EntityID} from "@/utils/EntityID"
import NotificationBanner from "@/components/NotificationBanner.vue"
import {NftBySerialCache} from "@/utils/cache/NftBySerialCache"
import {parseNftSerialNumber} from "@/utils/NftSerialNumber"
import {routeManager} from "@/utils/RouteManager.ts";
import Tabs from "@/components/Tabs.vue";

const props = defineProps({
  tokenId: {
    type: String,
    required: true,
  },
  serialNumber: {
    type: String,
    required: true,
  },
  network: String,
})

const tabIds = routeManager.nftDetailsOperator.tabIds
const tabLabels = routeManager.nftDetailsOperator.tabLabels
const selectedTabId = routeManager.nftDetailsOperator.selectedTabId

const onUpdate = (tabId: string | null) => {
  if (tabId !== null && serialNumber.value !== null) {
    routeManager.routeToSerial(props.tokenId, serialNumber.value, null, tabId, true)
  }
}

const normalizedTokenId = computed(() => {
  const network = routeManager.currentNetworkEntry.value
  const result =
      EntityID.parse(props.tokenId) ??
      EntityID.fromAddress(props.tokenId, network.baseShard, network.baseRealm)
  return result !== null ? result.toString() : null
})
const serialNumber = computed(() => parseNftSerialNumber(props.serialNumber))
const nftLookup = NftBySerialCache.instance.makeNftLookup(
    normalizedTokenId,
    computed(() => serialNumber.value !== null ? props.serialNumber : null),
)
onMounted(() => nftLookup.mount())
onBeforeUnmount(() => nftLookup.unmount())

const nftInfo = computed(() => {
  const nft = nftLookup.entity.value
  return nft?.token_id === normalizedTokenId.value && nft.serial_number === serialNumber.value ? nft : null
})

const notification = computed(() => {
  let result
  if (normalizedTokenId.value === null) {
    result = "Invalid token ID"
  } else if (serialNumber.value === null) {
    result = "Invalid NFT serial number"
  } else if (nftInfo.value === null) {
    if (nftLookup.isLoaded.value) {
      result =
          "NFT " + normalizedTokenId.value + "/" + serialNumber.value + " was not found"
    } else {
      result = null
    }
  } else if (nftInfo.value.deleted) {
    result = "Token is deleted"
  } else {
    result = null
  }
  return result
})

const pageTitle = computed(() =>
    normalizedTokenId.value !== null && serialNumber.value !== null
        ? "NFT " + normalizedTokenId.value + "/" + serialNumber.value
        : null
)

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
