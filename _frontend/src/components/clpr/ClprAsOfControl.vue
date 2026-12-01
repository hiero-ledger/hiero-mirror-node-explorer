// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <div class="as-of">
    <span class="as-of-label">VIEW AS OF</span>
    <input
        type="datetime-local"
        class="as-of-input"
        :max="maxLocal"
        :value="localValue"
        data-cy="as-of-input"
        @change="onChange($event)"
    />
    <button v-if="timestamp !== null" type="button" class="as-of-reset" data-cy="as-of-reset" @click="timestamp = null">
      NOW
    </button>
  </div>
</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {computed} from "vue";
import {CLPR_MOCK_NOW_SECONDS} from "@/components/clpr/ClprMockData.ts";

// Selection of a past time (UTC) for the point-in-time lookups of the API (timestamp parameter combined with a
// channel id or a connector id, or alone for the configuration and the endpoint manifest). The value is a timestamp
// "seconds.nanoseconds", null for the latest version.
const timestamp = defineModel<string | null>({default: null})

// "YYYY-MM-DDTHH:MM", UTC
const toLocal = (seconds: number): string => new Date(seconds * 1000).toISOString().slice(0, 16)
const localValue = computed(() => timestamp.value !== null ? toLocal(Number(timestamp.value)) : "")
// To be replaced by the current time
const maxLocal = toLocal(CLPR_MOCK_NOW_SECONDS)

const onChange = (event: Event) => {
  const value = (event.target as HTMLInputElement).value
  timestamp.value = value !== "" ? (Date.parse(value + ":00Z") / 1000) + ".000000000" : null
}

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.as-of {
  align-items: center;
  display: flex;
  gap: 8px;
}

span.as-of-label {
  color: var(--text-secondary);
  font-size: 10px;
}

input.as-of-input {
  background-color: transparent;
  border: 1px solid var(--text-secondary);
  border-radius: 2px;
  color: var(--text-primary);
  font-size: 12px;
  height: 28px;
  padding: 0 6px;
}

button.as-of-reset {
  background: none;
  border: 1px solid var(--text-secondary);
  border-radius: 2px;
  color: var(--text-primary);
  cursor: pointer;
  font-size: 10px;
  height: 28px;
  padding: 0 8px;
}

</style>
