// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <DashboardCardV2>
    <template #title>
      Verifier on this ledger
    </template>
    <template #content>
      <template v-if="channel.verifier_contract_id">
        <Property id="verifierContract" full-width>
          <template #name>Verifier Contract</template>
          <template #value>
            <AccountLink :account-id="channel.verifier_contract_id"/>
          </template>
        </Property>
        <Property id="verifierName" full-width>
          <template #name>Contract Name</template>
          <template #value>
            <StringValue :string-value="contractName"/>
          </template>
        </Property>
        <Property id="verifierFingerprint" full-width>
          <template #name>Code Fingerprint</template>
          <template #value>
            <HexaValue :byte-string="channel.verifier_fingerprint" :show-none="true"/>
          </template>
        </Property>
        <Property id="verifierUpgradeability" full-width>
          <template #name>Upgradeability</template>
          <template #value>
            <StringValue :string-value="upgradeability"/>
          </template>
        </Property>
        <Property id="verifierAdminKey" full-width>
          <template #name>Admin Key</template>
          <template #value>
            <KeyValue :key-bytes="adminKey?.key" :key-type="adminKey?._type" :show-none="true"/>
          </template>
        </Property>
      </template>
      <template v-else>
        <Property id="verifierContract" full-width>
          <template #name>Verifier Contract</template>
          <template #value>
            <span class="h-is-low-contrast">None recorded</span>
            <div class="h-is-secondary-text">the mirror node stores no name or version for a built-in verifier</div>
          </template>
        </Property>
        <Property id="verifierFingerprint" full-width>
          <template #name>Code Fingerprint</template>
          <template #value>
            <HexaValue :byte-string="channel.verifier_fingerprint" :show-none="true"/>
          </template>
        </Property>
      </template>
    </template>
    <template #footer>
      <div class="note">
        A verifier is fixed for the life of a channel. The mirror node stores its contract, fingerprint and the current
        trust anchor; the contract name (when verified on Sourcify), its upgradeability and its admin key come from the
        existing contract APIs. They are facts for vetting the channel, not a verdict.
      </div>
    </template>
  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Paired Network
    </template>
    <template #content>
      <Property id="pairedNetwork" full-width>
        <template #name>Paired Network</template>
        <template #value>
          <router-link v-if="channel.chain_id" :to="routeManager.makeRouteToClprPeerChain(channel.chain_id)">
            {{ channel.chain_id }}
          </router-link>
          <span class="h-is-secondary-text"> peer of {{ ledgerChainId }}</span>
        </template>
      </Property>
      <Property id="peerExplorer" full-width>
        <template #name>Peer Explorer</template>
        <template #value>
          <a v-if="peerExplorerURL" :href="peerExplorerURL" target="_blank" rel="noopener">{{ peerExplorerLabel }}</a>
          <span v-else class="h-is-low-contrast">None listed</span>
        </template>
      </Property>
      <Property id="peerVerifier" full-width>
        <template #name>Peer Verifier Contract</template>
        <template #value>
          <span class="h-is-low-contrast">Not recorded on this ledger</span>
          <div class="h-is-secondary-text">
            the verifier that checks this ledger's bundles on the peer chain is not stored here
          </div>
        </template>
      </Property>
    </template>
    <template #footer>
      <div class="note">
        The other end of the channel. The chain ID is chosen by the creator of the channel, so it is not evidence that
        the peer is genuine. Peer explorer links come from a list maintained by the Explorer.
      </div>
    </template>
  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Trust Anchor
    </template>
    <template #content>
      <Property id="trustAnchor" full-width>
        <template #name>Trust Anchor</template>
        <template #value>
          <HexaValue :byte-string="channel.trust_anchor" :show-none="true"/>
        </template>
      </Property>
      <Property id="trustAnchorId" full-width>
        <template #name>Trust Anchor ID</template>
        <template #value>
          <HexaValue :byte-string="channel.trust_anchor_id" :show-none="true"/>
        </template>
      </Property>
    </template>
    <template #footer>
      <div class="note">
        The trust anchor is the verifier's current reference point on the peer (a validator set, a sync-committee period,
        a block header). Only the current value is shown here; to see an earlier one, use "View as of" at the top of the
        channel page.
      </div>
    </template>
  </DashboardCardV2>

  <DashboardCardV2>
    <template #title>
      Running Hashes
    </template>
    <template #content>
      <Property id="sentRunningHash" full-width>
        <template #name>Outbound Running Hash</template>
        <template #value>
          <HexaValue :byte-string="channel.sent_running_hash" :show-none="true"/>
          <div v-if="channel.next_message_id !== null" class="h-is-secondary-text">
            after message {{ channel.next_message_id - 1 }}
          </div>
        </template>
      </Property>
      <Property id="receivedRunningHash" full-width>
        <template #name>Inbound Running Hash</template>
        <template #value>
          <HexaValue :byte-string="channel.received_running_hash" :show-none="true"/>
          <div v-if="channel.received_message_id !== null" class="h-is-secondary-text">
            after peer message {{ channel.received_message_id }}
          </div>
        </template>
      </Property>
    </template>
    <template #footer>
      <div class="note">
        Each queue keeps a running hash: SHA-256 of the previous hash and the newest message. Both sides must agree on
        these for a bundle to be accepted.
      </div>
    </template>
  </DashboardCardV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed, onBeforeUnmount, onMounted, PropType, ref, watch} from "vue";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import Property from "@/components/Property.vue";
import HexaValue from "@/components/values/HexaValue.vue";
import KeyValue from "@/components/values/KeyValue.vue";
import StringValue from "@/components/values/StringValue.vue";
import AccountLink from "@/components/values/link/AccountLink.vue";
import {getPeerExplorerLabel, getPeerExplorerURL} from "@/components/clpr/ClprPeerExplorers.ts";
import {getClprMockConfiguration} from "@/components/clpr/ClprMockData.ts";
import {ClprChannel} from "@/schemas/MirrorNodeSchemas.ts";
import {ContractAnalyzer} from "@/utils/analyzer/ContractAnalyzer.ts";
import {LogicContractCache} from "@/utils/cache/LogicContractCache.ts";
import {routeManager} from "@/utils/RouteManager.ts";

const props = defineProps({
  channel: {
    type: Object as PropType<ClprChannel>,
    required: true
  }
})

// The verifier contract is looked up through the existing contract APIs: mirror node contract endpoint (admin key),
// Sourcify (name, if verified there) and the proxy detection of the Explorer (upgradeability)
const contractAnalyzer = new ContractAnalyzer(computed(() => props.channel.verifier_contract_id))
onMounted(() => contractAnalyzer.mount())
onBeforeUnmount(() => contractAnalyzer.unmount())

const contractName = contractAnalyzer.contractName
const contractInfo = computed(() => contractAnalyzer.report.value?.contractInfo ?? null)
const adminKey = computed(() => contractInfo.value?.admin_key ?? null)

const logicContractId = ref<string | null>(null)
watch(() => props.channel.verifier_contract_id, async (id) => {
  logicContractId.value = null
  if (id) {
    try {
      logicContractId.value = (await LogicContractCache.instance.lookup(id))?.contract_id ?? null
    } catch {
      logicContractId.value = null
    }
  }
}, {immediate: true})

const upgradeability = computed(() => {
  let result: string | null
  if (contractInfo.value === null) {
    result = null
  } else if (logicContractId.value !== null) {
    result = "Proxy: upgradeable (logic contract " + logicContractId.value + ")"
  } else {
    result = "Not a proxy"
  }
  return result
})

const peerExplorerURL = computed(() => getPeerExplorerURL(props.channel.chain_id))
const peerExplorerLabel = computed(() => getPeerExplorerLabel(props.channel.chain_id))
const ledgerChainId = getClprMockConfiguration()?.chain_id ?? ""

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.note {
  color: var(--text-secondary);
  font-size: 12px;
}

</style>
