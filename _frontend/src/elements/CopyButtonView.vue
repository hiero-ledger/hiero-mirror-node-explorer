// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <ButtonView :enabled="!copied" :size="props.size" @action="handleCopy">
    <span v-if="copied">
      <Check :size="14" :stroke-width="2"/>
      <span >Copied</span>
    </span>
    <span v-else>
      {{ props.label }}
    </span>
  </ButtonView>
</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {PropType, ref} from "vue";
import {ButtonSize} from "@/dialogs/core/DialogUtils.ts";
import ButtonView from "@/elements/ButtonView.vue";
import {Check} from "@lucide/vue";

const props = defineProps({
  contentToCopy: {
    type: String,
    required: true
  },
  label: {
    type: String,
    default: "Copy"
  },
  size: {
    type: String as PropType<ButtonSize>,
    default: ButtonSize.normal
  },
})

//
// handleCopy()
//

const copied = ref(false)

const handleCopy = async () => {
  console.log("handleCopy")
  try {
    await navigator.clipboard.writeText(props.contentToCopy)
  } catch {
    return
  }
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 800)
}

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped/>
