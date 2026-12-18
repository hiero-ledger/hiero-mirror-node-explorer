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
import {ClprMessageReplyStatus} from "@/schemas/MirrorNodeSchemas.ts";

const props = defineProps({
  status: {
    type: String as PropType<ClprMessageReplyStatus>,
    required: true
  }
})

const chipClass = computed(() => {
  switch (props.status) {
    case ClprMessageReplyStatus.SUCCESS:
      return "h-chip-success"
    case ClprMessageReplyStatus.APPLICATION_ERROR:
    case ClprMessageReplyStatus.CONNECTOR_NOT_FOUND:
    case ClprMessageReplyStatus.CONNECTOR_UNDERFUNDED:
      return "h-chip-error"
    case ClprMessageReplyStatus.UNKNOWN:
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
