// SPDX-License-Identifier: Apache-2.0

import {ContractAnalyzer} from "@/utils/analyzer/ContractAnalyzer";
import {computed, ref, watch, WatchStopHandle} from "vue";
import {LogicContractCache} from "@/utils/cache/LogicContractCache";
import {ContractResponse} from "@/schemas/MirrorNodeSchemas";
import {AdminContractCache} from "@/utils/cache/AdminContractCache";

export class ABIAnalyzer {

    public readonly contractAnalyzer: ContractAnalyzer
    private readonly logicContractAnalyzer: ContractAnalyzer
    private readonly adminContractAnalyzer: ContractAnalyzer
    private readonly logicContractResponse = ref<ContractResponse | null>(null)
    private readonly adminContractResponse = ref<ContractResponse | null>(null)
    private watchHandle: WatchStopHandle | null = null
    private startSequence = 0

    //
    // Public
    //

    public constructor(contractAnalyzer: ContractAnalyzer) {
        this.contractAnalyzer = contractAnalyzer
        this.logicContractAnalyzer = new ContractAnalyzer(this.logicContractId)
        this.adminContractAnalyzer = new ContractAnalyzer(this.adminContractId)
    }

    public mount(): void {
        this.watchHandle = watch(this.contractAnalyzer.contractId, this.contractIdDidChange, {immediate: true})
        this.logicContractAnalyzer.mount()
        this.adminContractAnalyzer.mount()
    }

    public unmount(): void {
        this.logicContractAnalyzer.unmount()
        this.adminContractAnalyzer.unmount()
        if (this.watchHandle !== null) {
            this.watchHandle()
            this.watchHandle = null
        }
        this.logicContractResponse.value = null
        this.adminContractResponse.value = null
    }

    public readonly logicContractId
        = computed(() => this.logicContractResponse.value?.contract_id ?? null)

    public readonly adminContractId
        = computed(() => this.adminContractResponse.value?.contract_id ?? null)

    public readonly logicInterface
        = computed(() => this.logicContractAnalyzer.interface.value)

    public readonly logicContractName
        = computed(() => this.logicContractAnalyzer.contractName.value)

    //
    // Private
    //

    private contractIdDidChange = async () => {
        this.startSequence += 1
        const startSequenceSnapshot = this.startSequence

        let newLogicContractResponse: ContractResponse | null
        let newAdminContractResponse: ContractResponse | null
        const contractId = this.contractAnalyzer.contractId.value
        if (contractId !== null) {
            try {
                newLogicContractResponse = await LogicContractCache.instance.lookup(contractId)
                newAdminContractResponse = await AdminContractCache.instance.lookup(contractId)
            } catch {
                newLogicContractResponse = null
                newAdminContractResponse = null
            }
        } else {
            newLogicContractResponse = null
            newAdminContractResponse = null
        }

        if (this.startSequence === startSequenceSnapshot) {
            this.logicContractResponse.value = newLogicContractResponse
            this.adminContractResponse.value = newAdminContractResponse
        } else {
            // There is a concurrent contractIdDidChange() running
            // => we leave this.logicContractResponse and this.adminContractResponse unchanged
        }
    }
}
