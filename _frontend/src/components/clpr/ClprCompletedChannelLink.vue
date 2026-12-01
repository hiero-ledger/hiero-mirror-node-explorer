// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <ClprChannelLink v-if="channel" :channel-id="channel.channel_id"/>
  <span v-else class="h-is-low-contrast">None</span>
</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed} from "vue";
import ClprChannelLink from "@/components/clpr/ClprChannelLink.vue";
import {getClprMockChannelByCreatedTimestamp} from "@/components/clpr/ClprMockData.ts";

// Cross-link from the details of a successful ClprCompleteChannel transaction to the channel it created. The
// creation timestamp of a channel is the consensus timestamp of its completion transaction, so the channel is found
// with GET /api/v1/clpr/channels?timestamp=eq:{consensusTimestamp} (at most one channel). There is none after a
// reactivation of the channel, which replaces its creation timestamp. Mock data for now.
const props = defineProps({
  consensusTimestamp: {
    type: String,
    required: true
  }
})

const channel = computed(() => getClprMockChannelByCreatedTimestamp(props.consensusTimestamp))

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
