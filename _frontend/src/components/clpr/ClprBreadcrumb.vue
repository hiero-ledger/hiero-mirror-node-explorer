// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>
  <div class="crumbs">
    <template v-for="(item, i) in props.items" :key="i">
      <span v-if="i > 0" class="separator">›</span>
      <router-link v-if="item.route" :to="item.route">{{ item.label }}</router-link>
      <span v-else>{{ item.label }}</span>
    </template>
  </div>
</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {PropType} from "vue";
import {RouteLocationRaw} from "vue-router";

export interface ClprCrumb {
  label: string
  route?: RouteLocationRaw // the current page has none
}

const props = defineProps({
  items: {
    type: Array as PropType<ClprCrumb[]>,
    required: true
  }
})

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style scoped>

div.crumbs {
  color: var(--text-secondary);
  font-size: 12px;
  margin: 8px 0;
}

span.separator {
  margin: 0 6px;
}

</style>
