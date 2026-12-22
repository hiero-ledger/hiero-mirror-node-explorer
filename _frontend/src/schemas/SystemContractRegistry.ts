// SPDX-License-Identifier: Apache-2.0

import {EntityID} from "@/utils/EntityID";
import {ethers} from "ethers";
import {routeManager} from "@/utils/RouteManager.ts";

export class SystemContractRegistry {

    private readonly entries = new Map<string, SystemContractEntry>()
    private readonly reservedDescriptions = new Set<string>()

    constructor() {
        this.addEntry("0.0.359", "Hedera Token Service System Contract", "IHederaTokenService", "https://github.com/hashgraph/hedera-smart-contracts/blob/main/contracts/system-contracts/hedera-token-service/HederaTokenService.sol")
        this.addEntry("0.0.360", "Hedera Exchange Rate System Contract", "IExchangeRate", "https://github.com/hashgraph/hedera-smart-contracts/blob/main/contracts/system-contracts/exchange-rate/ExchangeRateSystemContract.sol")
        this.addEntry("0.0.366", "CLPR System Contract", "ClprSystemContract", "https://github.com/hiero-ledger/hiero-consensus-node/blob/main/hedera-node/test-clients/src/main/resources/contract/contracts/ClprSystemContract/IClprSystemContract.sol")
        this.entries.forEach(e => this.reservedDescriptions.add(e.description.toLowerCase()))
    }

    public lookup(contractId: string): SystemContractEntry | null {
        return this.entries.get(contractId) ?? null
    }

    public lookupByAddress(contractAddress: string): SystemContractEntry | null {
        const network = routeManager.currentNetworkEntry.value
        const entityID = EntityID.fromAddress(contractAddress, network.baseShard, network.baseRealm)
        return entityID != null ? this.lookup(entityID.toString()) : null
    }

    public matchReservedDescriptions(s: string): boolean {
        return this.reservedDescriptions.has(s.toLowerCase())
    }

    private addEntry(contractId: string, description: string, abiFileName: string, sourceURL: string) {
        if (!this.entries.get(contractId)) {
            this.entries.set(contractId, new SystemContractEntry(contractId, description, abiFileName, sourceURL))
        }
    }
}

export class SystemContractEntry {

    public readonly contractId: string
    public readonly description: string
    public readonly abiFileName: string
    public readonly sourceURL: string

    constructor(contractId: string, description: string, abiFileName: string, sourceURL: string) {
        this.contractId = contractId
        this.description = description
        this.abiFileName = abiFileName
        this.sourceURL = sourceURL
    }

    async loadABI(): Promise<ethers.Fragment[] | null> {
        const m = await import(`@/assets/abi/${this.abiFileName}.json`)
        return m.default.abi
    }
}

export const systemContractRegistry = new SystemContractRegistry()

