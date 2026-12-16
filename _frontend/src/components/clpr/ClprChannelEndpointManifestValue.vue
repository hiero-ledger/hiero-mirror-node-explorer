// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <span>v{{ props.manifest.version }} ({{ formattedEndpointCount }})</span><br/>
  <template v-for="ep of props.manifest.endpoints">
    <ClprChannelEndpointValue :endpoint="ep"/><br/>
  </template>
</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, PropType} from "vue";
import {ClprChannelEndpointManifest} from "@/schemas/MirrorNodeSchemas.ts";
import ClprChannelEndpointValue from "@/components/clpr/ClprChannelEndpointValue.vue";

const props = defineProps({
  manifest: {
    type: Object as PropType<ClprChannelEndpointManifest>,
    required: true
  }
})

const formattedEndpointCount = computed(() => {
  let result: string
  switch(props.manifest.endpoints.length) {
    case 0:
      result = "no endpoints"
      break
    case 1:
      result = "1 endpoint"
      break
    default:
      result = props.manifest.endpoints.length + " endpoints"
      break
  }
  return result
})

</script>
