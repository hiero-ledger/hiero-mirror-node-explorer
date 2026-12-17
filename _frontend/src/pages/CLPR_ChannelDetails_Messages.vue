// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Messages
    </template>

    <template #content>
      <ClprMessageTable :messages="messages"/>
    </template>

  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import ClprMessageTable from "@/components/clpr/ClprMessageTable.vue";
import {ref} from "vue";

const props = defineProps({
  channelId: {
    type: String,
    required: true
  },
  network: String
})

// const channelId = computed(() => props.channelId ?? null)
// const messageLookup = ClprMessagesByChannelIdCache.instance.makeLookup(channelId)
// onMounted(() => messageLookup.mount())
// onBeforeUnmount(() => messageLookup.unmount())
// const messages = computed(() => messageLookup.entity.value || [])
const messages = ref([])

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
