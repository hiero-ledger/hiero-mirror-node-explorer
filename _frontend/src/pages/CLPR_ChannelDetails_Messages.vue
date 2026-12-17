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
      <ClprMessageTable :controller="messageTableController"/>
    </template>

  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import {useRouter} from "vue-router";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import ClprMessageTable from "@/components/clpr/ClprMessageTable.vue";
import {computed, inject, onBeforeUnmount, onMounted, ref} from "vue";
import {ClprMessageTableController} from "@/components/clpr/ClprMessageTableController.ts";

const props = defineProps({
  channelId: {
    type: String,
    required: true
  },
  network: String
})

const isMediumScreen = inject('isMediumScreen', ref(true))
const channelId = computed(() => props.channelId ?? null)

//
// ClprMessageTableController
//
const defaultPageSize = isMediumScreen ? 15 : 5
const messageTableController = new ClprMessageTableController(useRouter(), defaultPageSize, channelId)
onMounted(() => messageTableController.mount())
onBeforeUnmount(() => messageTableController.unmount())

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
