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

    <template v-if="notification" #banner>
      <NotificationBanner :message="notification"/>
    </template>

    <DashboardCardV2>
      <template #title>
        Overview
      </template>

      <template #left-content>
        <Property id="channelId">
          <template v-slot:name>Channel ID</template>
          <template v-slot:value>
            <Copyable :content-to-copy="props.channelId">
              <HexaValue :byteString="props.channelId" :show-none="true"/>
            </Copyable>
          </template>
        </Property>
        <Property id="type">
          <template v-slot:name>Type</template>
          <template v-slot:value>
            <div class="h-has-pill h-is-bold">
              {{ message?.type }}
            </div>
          </template>
        </Property>
        <Property id="targetApplication">
          <template v-slot:name>Target Application</template>
          <template v-slot:value>
            <HexaValue :byteString="message?.target_application" :show-none="true"/>
          </template>
        </Property>
        <!--
          (SENT BY TRANSACTION if applicable)
        -->
        <Property id="size">
          <template v-slot:name>Size</template>
          <template v-slot:value>
            <span v-if="dataSize !== null">peer msg {{ dataSize + " bytes" }}</span>
            <span v-else class="h-is-low-contrast">None</span>
          </template>
        </Property>
        <Property id="repliesTo">
          <template v-slot:name>Replies To</template>
          <template v-slot:value>
            <span v-if="message?.reply_to_message_id">peer msg {{ message?.reply_to_message_id }}</span>
            <span v-else class="h-is-low-contrast">None</span>
          </template>
        </Property>
      </template>

      <template #right-content>
        <Property id="messageId">
          <template v-slot:name>Message ID</template>
          <template v-slot:value>
            {{ props.messageId }}
          </template>
        </Property>
        <Property id="sender">
          <template v-slot:name>Sender</template>
          <template v-slot:value>
            <HexaValue :byteString="message?.sender" :show-none="true"/>
          </template>
        </Property>
        <Property id="connector">
          <template v-slot:name>Connector</template>
          <template v-slot:value>
            <HexaValue :byteString="message?.connector_id" :show-none="true"/>
          </template>
        </Property>
        <Property v-if="message?.reply_status" id="replyStatus">
          <template v-slot:name>Reply Status</template>
          <template v-slot:value>
            <ClprReplyStatusLabel :status="message.reply_status"/>
          </template>
        </Property>
        <Property id="timestamp">
          <template v-slot:name>Time</template>
          <template v-slot:value>
            <TimestampValue :timestamp="message?.timestamp"/>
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

<!--
    <DashboardCardV2>
      <template #title>
        Lifecycle
      </template>

      <template #content>

      </template>
    </DashboardCardV2>
-->

    <DashboardCardV2>
      <template #title>
        Payload
      </template>

      <template #content>
        <Property id="messageData" full-width>
          <template v-slot:name>Message Data</template>
          <template v-slot:value>
            <HexaDumpValue :byteString="message?.message_data" :show-none="true"/>
          </template>
        </Property>
        <Property id="runningHash" full-width>
          <template v-slot:name>Running Hash After</template>
          <template v-slot:value>
            <HexaValue :byteString="message?.running_hash" :show-none="true"/>
          </template>
        </Property>
      </template>
    </DashboardCardV2>

  </PageFrameV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script lang="ts" setup>

import PageFrameV2 from "@/components/page/PageFrameV2.vue";
import {computed, onBeforeUnmount, onMounted} from "vue";
import NotificationBanner from "@/components/NotificationBanner.vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import MirrorLink from "@/components/MirrorLink.vue";
import Property from "@/components/Property.vue";
import HexaValue from "@/components/values/HexaValue.vue";
import {getMessageSize} from "@/components/clpr/ClprUtils.ts";
import TimestampValue from "@/components/values/TimestampValue.vue";
import HexaDumpValue from "@/components/values/HexaDumpValue.vue";
import Copyable from "@/elements/Copyable.vue";
import {ClprMessageByIdCache} from "@/utils/cache/ClprMessageByIdCache.ts";
import ClprReplyStatusLabel from "@/components/clpr/ClprReplyStatusLabel.vue";

const props = defineProps({
  messageId: {
    type: String,
    required: true
  },
  channelId: {
    type: String,
    required: true
  },
  network: String
})

const messageId = computed(() => props.messageId)
const channelId = computed(() => props.channelId)

const pageTitle = computed(() => "CLPR Message " + props.messageId)
const dataSize = computed<number | null>(() =>
    message.value !== null ? getMessageSize(message.value) : null
)

const messageLookup = ClprMessageByIdCache.instance.makeMessageLookup(channelId, messageId)
onMounted(() => messageLookup.mount())
onBeforeUnmount(() => messageLookup.unmount())
const message = messageLookup.entity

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
