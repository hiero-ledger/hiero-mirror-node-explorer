// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Search a channel
    </template>
    <template #content>
      <form class="search" @submit.prevent="onSearch">
        <input
            v-model="query"
            class="search-input"
            data-cy="clpr-search-input"
            placeholder="Channel ID, peer chain ID, or ownership commitment of a pending channel"
            autocomplete="off"
        />
        <button type="submit" class="search-button" data-cy="clpr-search-button">SEARCH</button>
      </form>
      <div v-if="message" class="result" data-cy="clpr-search-result">{{ message }}</div>
      <div v-if="hits.length > 1" class="result">
        <span v-for="h in hits" :key="h.label">
          <router-link :to="h.route">{{ h.label }}</router-link>{{ " " }}
        </span>
      </div>
    </template>
    <template #footer>
      <div class="note">
        A channel ID is one lookup. A peer chain ID and the commitment of a pending channel are looked up in the list of
        channels. Not searchable: a connector or a message, which the API only lets one find within a channel.
      </div>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {ref} from "vue";
import {RouteLocationRaw} from "vue-router";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import {getClprMockChannel, getClprMockChannels} from "@/components/clpr/ClprMockData.ts";
import {ClprChannelStatus} from "@/schemas/MirrorNodeSchemas.ts";
import {routeManager} from "@/utils/RouteManager.ts";

interface Hit {
  label: string
  route: RouteLocationRaw
}

const query = ref("")
const message = ref<string | null>(null)
const hits = ref<Hit[]>([])

// Only lookups which need no request per channel
const search = (text: string): Hit[] => {
  const result: Hit[] = []
  const t = text.trim().toLowerCase()
  if (/^(0x)?[0-9a-f]{64}$/.test(t)) {
    const hex = t.startsWith("0x") ? t : "0x" + t
    // GET /clpr/channels?channel.id=eq:{hex}
    if (getClprMockChannel(hex) !== null) {
      result.push({label: "Channel " + hex, route: routeManager.makeRouteToClprChannel(hex)})
    }
    // The commitment of a pending channel is looked up in the pending channels list
    if (getClprMockChannels(ClprChannelStatus.PENDING).some(c => c.ownership_commitment === hex)) {
      result.push({label: "Pending channel " + hex, route: routeManager.makeRouteToClprChannels("pending")})
    }
  } else if (/^[-a-z0-9]{3,8}:[-_a-zA-Z0-9]{1,32}$/.test(text.trim())) {
    // The chain id is not filterable by the API: the channels list is searched
    const chainId = text.trim()
    if (getClprMockChannels().some(c => c.chain_id === chainId)) {
      result.push({label: "Peer chain " + chainId, route: routeManager.makeRouteToClprPeerChain(chainId)})
    }
  }
  return result
}

const onSearch = () => {
  hits.value = search(query.value)
  message.value = null
  if (query.value.trim() === "") {
    message.value = null
  } else if (hits.value.length === 1) {
    routeManager.router.push(hits.value[0].route)
  } else if (hits.value.length === 0) {
    message.value = "Nothing found. Checked the channels, the pending channels and the peer chains of this network."
  }
}

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

form.search {
  display: flex;
  gap: 8px;
}

input.search-input {
  background-color: transparent;
  border: 1px solid var(--text-secondary);
  border-radius: 4px;
  color: var(--text-primary);
  flex: 1;
  font-size: 14px;
  height: 40px;
  min-width: 0;
  padding: 0 12px;
}

button.search-button {
  background: none;
  border: 1px solid var(--text-secondary);
  border-radius: 4px;
  color: var(--text-primary);
  cursor: pointer;
  font-size: 12px;
  padding: 0 16px;
}

div.result {
  font-size: 14px;
  margin-top: 8px;
}

div.note {
  color: var(--text-secondary);
  font-size: 12px;
}

</style>
