// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <ModalDialog v-model:show-dialog="visible" :width="340">

    <template #modalDialogTitle>WalletConnect</template>

    <template #modalDialogContent>
      <div v-if="pairingUri !== null" class="dialog-content">
        <QrcodeVue
            :value="pairingUri"
            :size="240"
            level="M"
            render-as="svg"/>
        <p class="dialog-text" >Scan this QR code with your wallet application.</p>
        <CopyButtonView
            label="Copy Link"
            :size="ButtonSize.small"
            :content-to-copy="pairingUri"/>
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

import {ref, watch} from "vue";
import QrcodeVue from "qrcode.vue";
import ModalDialog from "@/dialogs/core/ModalDialog.vue";
import ModalDialogButton from "@/dialogs/core/ModalDialogButton.vue";
import {ButtonSize} from "@/dialogs/core/DialogUtils.ts";
import CopyButtonView from "@/elements/CopyButtonView.vue";

const pairingUri = defineModel<string | null>("pairingUri",{required: true})

//
// visible
//
const visible = ref<boolean>(false)
watch(visible, () => {
  if (!visible.value && pairingUri.value !== null) {
    // User has closed dialog => we reset pairingURI to force WalletManagerV4 to abort session
    pairingUri.value = null
  }
})
watch(pairingUri, (newValue, oldValue) => {
  if (oldValue === null && newValue !== null) {
    // WalletManagerV4 needs user to validate pairing URI => we make dialog visible
    visible.value = true
  } else if (oldValue !== null && newValue === null) {
    // WalletManagerV4 has established WallectConnect session => we hide dialog
    visible.value = false
  }
})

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

.dialog-text {
  font-size: 1.2rem;
  text-align: center;
  color: var(--text-secondary);
}

</style>
