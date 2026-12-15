// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <span :class="['h-has-pill', 'h-is-bold', chipClass]">{{ props.status }}</span>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import {computed, PropType} from "vue";
import {ClprChannelStatus} from "@/schemas/MirrorNodeSchemas.ts";

const props = defineProps({
  status: {
    type: String as PropType<ClprChannelStatus>,
    required: true
  }
})

const chipClass = computed(() => {
  switch (props.status) {
    case ClprChannelStatus.ACTIVE:
      return "h-chip-success"
    case ClprChannelStatus.PAUSED:
      return "h-chip-error"
    case ClprChannelStatus.CLOSING:
      return "h-chip-warning"
    default:
      return "h-chip-default"
  }
})

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
