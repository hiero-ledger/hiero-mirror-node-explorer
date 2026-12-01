// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Messages
    </template>
    <template #right-control>
      <div class="filters">
        <SelectView v-model="selectedType" :small="true" data-cy="select-type">
          <option value="">TYPES: ALL</option>
          <option v-for="t in Object.values(ClprMessageType)" :key="t" :value="t">{{ t }}</option>
        </SelectView>
        <SelectView
            v-if="!props.connectorId"
            v-model="selectedConnectorId"
            :small="true"
            data-cy="select-connector"
        >
          <option value="">CONNECTORS: ALL</option>
          <option v-for="c in connectors" :key="c.connector_id" :value="c.connector_id">
            {{ shortenHex(c.connector_id) }}
          </option>
        </SelectView>
        <SelectView v-model="ackFilter" :small="true" data-cy="select-ack">
          <option value="">ACKNOWLEDGED: ALL</option>
          <option value="no">NOT ACKNOWLEDGED</option>
          <option value="yes">ACKNOWLEDGED</option>
        </SelectView>
      </div>
    </template>
    <template #content>
      <ClprMessageTable :messages="messages"/>
      <div class="window">
        <span class="h-is-secondary-text">{{ messages.length }} in the last {{ windowDays }} days</span>
        <button type="button" class="load-older" data-cy="load-older" @click="windowDays += WINDOW_STEP_DAYS">
          LOAD OLDER
        </button>
      </div>
    </template>
    <template #footer>
      <div class="note">
        This ledger's outbound queue for the channel, newest first: the Data messages its applications sent, the
        Responses it generated for the inbound Data messages, and Control messages. Inbound Data messages are not
        stored, but the Response for each one is. The mirror node requires a time window on every messages query, so
        the most recent window is shown, and older messages are loaded on demand. Messages which arrived in the same
        bundle share one timestamp. The acknowledged filter runs in the browser, on the loaded window.
      </div>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, ref} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import SelectView from "@/elements/SelectView.vue";
import {shortenHex} from "@/components/clpr/ClprUtils.ts";
import ClprMessageTable from "@/components/clpr/ClprMessageTable.vue";
import {CLPR_MOCK_NOW_SECONDS, getClprMockConnectors, getClprMockMessages} from "@/components/clpr/ClprMockData.ts";
import {ClprConnector, ClprConnectorStatus, ClprMessageType} from "@/schemas/MirrorNodeSchemas.ts";

// Messages of one channel, with the filters of the API (type, connector) and the acknowledged filter, applied by the
// Explorer. When a connector is imposed by the context (connectorId), its selector is not displayed.
const props = defineProps({
  channelId: {
    type: String,
    required: true
  },
  connectorId: {
    type: String,
    default: null
  }
})

// "" (all), "no" (not acknowledged) or "yes" (acknowledged): can be set by the parent
const ackFilter = defineModel<string>("ack", {default: ""})

const WINDOW_STEP_DAYS = 30 // the API limits the width of the timestamp window
const windowDays = ref(WINDOW_STEP_DAYS)

const selectedType = ref<string>("")
const selectedConnectorId = ref<string>("")
// Only the completed connectors can be filtered on: a pending one has no connector id yet
const connectors = computed(() => getClprMockConnectors(props.channelId)
    .filter(c => c.status !== ClprConnectorStatus.PENDING) as ClprConnector[])

// Static mockup data, to be replaced by a call to GET /api/v1/clpr/channels/{channelId}/messages with the timestamp
// window, and the type and connector.id filters
const messages = computed(() => getClprMockMessages(
    props.channelId,
    String(CLPR_MOCK_NOW_SECONDS - windowDays.value * 86400))
    .filter(m => selectedType.value === "" || m.type === selectedType.value)
    .filter(m => (props.connectorId ?? (selectedConnectorId.value || null)) === null
        || m.connector_id === (props.connectorId ?? selectedConnectorId.value))
    .filter(m => ackFilter.value === "" || (ackFilter.value === "yes") === m.acknowledged))

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.filters {
  align-items: center;
  display: flex;
  gap: 8px;
}

div.window {
  align-items: center;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  margin-top: 8px;
}

button.load-older {
  background: none;
  border: 1px solid var(--text-secondary);
  border-radius: 2px;
  color: var(--text-primary);
  cursor: pointer;
  font-size: 10px;
  height: 28px;
  padding: 0 8px;
}

div.note {
  color: var(--text-secondary);
  font-size: 12px;
}

</style>
