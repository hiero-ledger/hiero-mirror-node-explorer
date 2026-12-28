// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <ModalDialog v-model:show-dialog="visible" :width="350">

    <template #modalDialogTitle>WalletConnect</template>

    <template #modalDialogContent>
      <div class="dialog-content" style="height: 272px; box-sizing: border-box">
        <template v-if="state === DialogState.initiating">

        </template>
        <template v-else-if="state === DialogState.pendingApproval">
          <QrcodeVue :value="pairingURI!"
                     :size="240"
                     level="M"
                     render-as="svg"/>
          <p class="dialog-primary-text" >Scan this QR code with your wallet application.</p>
        </template>
        <template v-else-if="state === DialogState.restoring">
          <p class="dialog-secondary-text" >Restoring…</p>
        </template>
        <template v-else-if="state === DialogState.failure">
          <p class="dialog-secondary-text" >{{ error }}</p>
        </template>
      </div>
    </template>

    <template #modalDialogButtons>
      <ModalDialogButton v-model:show-dialog="visible">CLOSE</ModalDialogButton>
    </template>

  </ModalDialog>
</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {ref, shallowRef, watch} from "vue";
import {SessionTypes} from "@walletconnect/types/dist/types/sign-client/session";
import type SignClient from "@walletconnect/sign-client";
import type {SignClientTypes} from "@walletconnect/types";
import {routeManager} from "@/utils/RouteManager.ts";
import {WalletConnectAgent} from "@/utils/wallet/WalletConnectAgent.ts";
import ModalDialog from "@/dialogs/core/ModalDialog.vue";
import ModalDialogButton from "@/dialogs/core/ModalDialogButton.vue";
import QrcodeVue from "qrcode.vue";

enum DialogState { initiating, restoring, pendingApproval, connected, failure }

const props = defineProps<{
  projectId: string
}>()

const visible = defineModel<boolean>("visible",{required: true})

const emit = defineEmits<{
  onSessionReady: [client: SignClient, session: SessionTypes.Struct]
}>()

//
// State
//
const state = ref<DialogState>(DialogState.initiating)
const signClient = shallowRef<SignClient | null>(null)
const pairingURI = ref<string|null>(null)
const error = ref<unknown>(null)

//
// connectAndWaitForApproval()
//
const connectAndWaitForApproval = async () => {
  const network = routeManager.currentNetwork.value

  const PRODUCT_NAME = import.meta.env.VITE_APP_PRODUCT_NAME ?? "Hedera Mirror Node Explorer"
  const METADATA: SignClientTypes.Metadata = {
    name: PRODUCT_NAME,
    description: "A ledger explorer for the Hedera network",
    url: window.location.origin,
    icons: [],
  }
  const options: SignClientTypes.Options = {
    projectId: props.projectId,
    metadata: METADATA,
    logger: 'error'
  }
  const params = {
    optionalNamespaces: WalletConnectAgent.makeNamespaces([network])
  }

  // state.value === DialogState.initiating
  try {
    const {SignClient} = await import("@walletconnect/sign-client")
    signClient.value = await SignClient.init(options)
    const {uri, approval} = await signClient.value.connect(params)
    pairingURI.value = uri ?? null
    if (pairingURI.value !== null) {
      state.value = DialogState.pendingApproval
    } else {
      state.value = DialogState.restoring
    }
    const session = await approval()
    state.value = DialogState.connected
    error.value = null
    emit('onSessionReady', signClient.value, session)
  } catch(e) {
    if (hasApprovalTimedOut(e)) {
      // user did not scan qr code => we silently hide the dialog
      visible.value = false // watch() will update state variables (see A)
    } else {
      state.value = DialogState.failure
      error.value = e
    }
  }

}
watch(visible, async () => {
  if (visible.value) {
    await connectAndWaitForApproval()
  } else {
    state.value = DialogState.initiating // (A)
    error.value = null
    signClient.value = null
    pairingURI.value = null
  }
})

const hasApprovalTimedOut = (e: unknown): boolean => {
  return typeof e == "object"
      && e !== null
      && "message" in e
      && typeof e.message === "string"
      && e.message.toLowerCase().indexOf("expired") != -1
}

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

.dialog-content {
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
  align-items: center;
}

.dialog-primary-text {
  font-size: 1.2rem;
  text-align: center;
  color: var(--text-primary);
}

.dialog-secondary-text {
  font-size: 1.2rem;
  text-align: center;
  color: var(--text-secondary);
}

</style>
