// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <template v-if="props.throttles.max_gas_per_message !== null">
    <span>{{ props.throttles.max_gas_per_message }} gas per messages</span><br/>
  </template>
  <template v-if="props.throttles.max_local_endpoints !== null">
    <span>{{ props.throttles.max_local_endpoints }} max endpoints</span><br/>
  </template>
  <template v-if="props.throttles.max_message_payload_bytes !== null">
    <span>{{ props.throttles.max_message_payload_bytes }} bytes per payload</span><br/>
  </template>
  <template v-if="props.throttles.max_messages_per_bundle !== null">
    <span>{{ props.throttles.max_messages_per_bundle }} messages per bundle</span><br/>
  </template>
  <template v-if="props.throttles.max_peer_endpoints !== null">
    <span>{{ props.throttles.max_peer_endpoints }} peer per endpoint</span><br/>
  </template>
  <template v-if="props.throttles.max_queue_depth !== null">
    <span>{{ props.throttles.max_queue_depth }} elements per queue</span><br/>
  </template>
  <template v-if="props.throttles.max_sync_bytes !== null">
    <span>{{ props.throttles.max_sync_bytes }} bytes per sync</span><br/>
  </template>
</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {PropType} from "vue";
import {ClprPeerThrottles} from "@/schemas/MirrorNodeSchemas.ts";

const props = defineProps({
  throttles: {
    type: Object as PropType<ClprPeerThrottles>,
    required: true
  }
})

</script>
