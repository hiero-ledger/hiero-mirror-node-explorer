// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <PageFrameV2 :page-title="pageTitle">

    <template #page-title>
      CLPR Channel
      <span style="white-space: nowrap; font-size: smaller">
        {{ props.channelId }}
      </span>
    </template>

    <router-view/>

  </PageFrameV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import PageFrameV2 from "@/components/page/PageFrameV2.vue";
import {computed} from "vue";

const props = defineProps({
  channelId: {
    type: String,
    required: true
  },
  network: String
})

const pageTitle = computed(() => "CLPR Channel " + props.channelId)

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
