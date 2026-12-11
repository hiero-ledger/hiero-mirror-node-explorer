// SPDX-License-Identifier: Apache-2.0

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                     TEMPLATE                                                    -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<template>

  <PageFrameV2 page-title="Contracts">

    <DashboardCardV2>
      <template #title>
        <span>Recent Contracts</span>
      </template>
      <template #left-control>
        <PlayPauseButton :controller="contractTableController"/>
      </template>
      <template #content>
        <ContractTable
            :controller="contractTableController"
        />
      </template>
    </DashboardCardV2>

  </PageFrameV2>

</template>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                      SCRIPT                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<script setup lang="ts">

import {inject} from 'vue';
import ContractTable from "@/components/contract/ContractTable.vue";
import PageFrameV2 from "@/components/page/PageFrameV2.vue";
import {ContractTableController} from "@/components/contract/ContractTableController";
import {useRouter} from "vue-router";
import DashboardCardV2 from "@/components/DashboardCardV2.vue";
import PlayPauseButton from "@/components/PlayPauseButton.vue";

defineProps({
  network: String
})

const isMediumScreen = inject('isMediumScreen', true)


//
// ContractTableController
//
const defaultPageSize = isMediumScreen ? 15 : 10
const contractTableController = new ContractTableController(useRouter(), defaultPageSize)

</script>

<!-- --------------------------------------------------------------------------------------------------------------- -->
<!--                                                       STYLE                                                     -->
<!-- --------------------------------------------------------------------------------------------------------------- -->

<style />
