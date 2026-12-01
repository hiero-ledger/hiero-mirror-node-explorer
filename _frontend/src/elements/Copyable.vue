// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <div class="copyable">
    <div v-if="enableCopy && contentToCopy"
         class="shy-scope hoverable copy-on-click"
         role="button"
         tabindex="0"
         title="Copy"
         aria-label="Copy"
         v-on:click.stop="copyToClipboard"
         v-on:keydown.enter.self.stop.prevent="copyToClipboard"
         v-on:keydown.space.self.stop.prevent="copyToClipboard"
    >
      <slot/>
      <div id="shyCopyButton" class="shy" :class="{'copy-confirmed': copied}">
        <div class="copy-button-container">
          <span class="copy-button" :class="{'copy-button-confirmed': copied}" aria-hidden="true">
            <Check v-if="copied" :size="14" :stroke-width="2"/>
            <Copy v-else :size="14" :stroke-width="2"/>
            <span v-if="copied">Copied</span>
          </span>
        </div>
      </div>
    </div>
    <div v-else class="shy-scope" :class="{'hoverable':enableCopy}">
      <slot/>
    </div>
    <span class="copy-status" role="status">{{ copied ? 'Copied to clipboard' : '' }}</span>
  </div>
</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {Check, Copy} from "@lucide/vue";
import {onBeforeUnmount, ref} from "vue";

const props = defineProps({
  contentToCopy: String,
  enableCopy: {
    type: Boolean,
    default: true
  },
})

const emit = defineEmits<{ copyMade: [] }>()

const copied = ref(false)
let confirmationTimeout: ReturnType<typeof setTimeout> | undefined
let unmounted = false

onBeforeUnmount(() => {
  unmounted = true
  clearTimeout(confirmationTimeout)
})

const copyToClipboard = async (): Promise<void> => {
  if (!props.enableCopy || !props.contentToCopy) {
    return
  }

  try {
    await navigator.clipboard.writeText(props.contentToCopy)
  } catch {
    return
  }

  if (unmounted) {
    return
  }

  copied.value = true
  clearTimeout(confirmationTimeout)
  confirmationTimeout = setTimeout(() => {
    copied.value = false
  }, 1500)
  emit('copyMade')
}

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      STYLE                                                      -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

.copyable {
  display: inline-block;
}

.copy-status {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

div.shy-scope {
  display: inline-block;
  position: relative;
  border-width: 0;
  border-radius: 4px;
}

div.shy-scope.hoverable:hover {
  background-color: var(--background-secondary);
}

div.shy-scope.copy-on-click:active {
  background-color: color-mix(in srgb, var(--background-secondary), currentColor var(--copy-pressed-tint));
}

div.shy {
  display: none;
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

div.shy-scope:hover > div.shy,
div.shy.copy-confirmed {
  display: block;
}

div.shy-scope.copy-on-click {
  cursor: pointer;
}

div.shy-scope.copy-on-click:focus-visible > div.shy,
div.shy-scope.copy-on-click:active > div.shy {
  display: block;
}

div.copy-button-container {
  position: absolute;
  display: inline-block;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}

.copy-button {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--copy-button-background);
  border: none;
  border-radius: 4px;
  color: var(--copy-button-text);
  cursor: pointer;
  height: 20px;
  padding: 0;
  width: 20px;
  opacity: 80%;
}

.copy-button.copy-button-confirmed {
  width: max-content;
  gap: 4px;
  padding: 0 6px;
  font-size: 0.75rem;
  opacity: 100%;
}

div.shy-scope.copy-on-click:active .copy-button {
  opacity: 95%;
}

</style>
