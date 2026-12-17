// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <PageFrameV2 :page-title="pageTitle">

    <template #page-title>
      CLPR Message
      <span style="white-space: nowrap; font-size: smaller">
        {{ messageId }}
      </span>
    </template>

    <DashboardCardV2>
      <template #title>
        Overview
      </template>

      <template v-if="notification" #banner>
        <NotificationBanner :message="notification"/>
      </template>

      <template #content>
        <Property id="channelId" full-width>
          <template v-slot:name>Channel ID</template>
          <template v-slot:value>
            {{ props.channelId }}
          </template>
        </Property>

        <Property id="messageId" full-width>
          <template v-slot:name>Message ID</template>
          <template v-slot:value>
            {{ props.messageId }}
          </template>
        </Property>
      </template>

      <template #footer>
        <MirrorLink
            :entityUrl="'clpr/channels/' + props.channelId + '/messages'"
            :network="props.network"
            :query="'message.id=' + props.messageId"
        />
      </template>

    </DashboardCardV2>

  </PageFrameV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import PageFrameV2 from "@/components/page/PageFrameV2.vue";
import {computed} from "vue";
import NotificationBanner from "@/components/NotificationBanner.vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import MirrorLink from "@/components/MirrorLink.vue";
import Property from "@/components/Property.vue";

const props = defineProps({
  messageId: {
    type: Number,
    required: true
  },
  channelId: {
    type: String,
    required: true
  },
  network: String
})

const pageTitle = computed(() => "CLPR Message " + props.messageId)

//
// notification
//
const notification = computed(() => {
  return null
})


</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

</style>
