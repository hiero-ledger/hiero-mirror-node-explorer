// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <span>{{ hostPort }}</span>
</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, PropType} from "vue";
import {ClprChannelEndpoint} from "@/schemas/MirrorNodeSchemas.ts";

const props = defineProps({
  endpoint: {
    type: Object as PropType<ClprChannelEndpoint>,
    required: true
  }
})

const hostPort = computed(() => {
  let result: string
  const serviceEndpoint = props.endpoint.service_endpoint
  if (serviceEndpoint !== null) {
    result = serviceEndpoint.ip_address + ":" + serviceEndpoint.port
  } else {
    result = "no ip address"
  }
  return result
})

</script>
