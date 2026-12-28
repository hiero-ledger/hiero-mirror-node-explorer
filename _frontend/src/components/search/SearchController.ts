// SPDX-License-Identifier: Apache-2.0

import {computed, Ref, watch} from "vue";
import {EntityID} from "@/utils/EntityID";
import {TransactionID} from "@/utils/TransactionID";
import {AccountAlias} from "@/utils/AccountAlias";
import {hexToByte} from "@/utils/B64Utils";
import {Timestamp} from "@/utils/Timestamp";
import {
    AccountSearchAgent,
    BlockSearchAgent,
    ClprChannelSearchAgent,
    ClprConnectorSearchAgent,
    ContractSearchAgent,
    DomainNameSearchAgent,
    ERC20SearchAgent,
    ERC721SearchAgent,
    FullTokenNameSearchAgent,
    NarrowTokenNameSearchAgent,
    ScheduleSearchAgent,
    SearchAgent,
    TokenSearchAgent,
    TopicSearchAgent,
    TransactionSearchAgent
} from "@/components/search/SearchAgent";
import {nameServiceProviders} from "@/utils/name_service/provider/AllProviders";
import {InputChangeController} from "@/components/utils/InputChangeController.ts";
import {PublicLabelsCache} from "@/utils/cache/PublicLabelsCache.ts";
import {routeManager} from "@/utils/RouteManager.ts";
import {Bytes32} from "@/utils/Bytes32.ts";

export class SearchController {

    /*

    inputText syntax                      | Description      | Tentative searches
    =====================================+==================+======================================================
    shard.realm.num[-checksum]           | Entity ID        | api/v1/accounts/{shard.realm.num}
                                         |                  | api/v1/contracts/{shard.realm.num}
                                         |                  | api/v1/tokens/{shard.realm.num}
                                         |                  | api/v1/topics/{shard.realm.num}
                                         |                  | api/v1/schedules/{shard.realm.num}
    -------------------------------------+------------------+------------------------------------------------------
    integer[-checksum]                   | Incomplete       | api/v1/accounts/0.0.{integer}
                                         | Entity ID        | api/v1/contracts/0.0.{integer}
                                         |                  | api/v1/tokens/0.0.{integer}
                                         |                  | api/v1/topics/0.0.{integer}
                                         |                  | api/v1/schedules/0.0.{integer}
                                         |                  | api/v1/blocks/{integer}
    -------------------------------------+------------------+------------------------------------------------------
    shard.realm.num@seconds.nanoseconds  | Transaction ID   | api/v1/transactions/normalize({inputText})
    -------------------------------------+------------------+------------------------------------------------------
    shard.realm.num@seconds              | Incomplete       | api/v1/transactions/normalize({inputText}.000000000)
                                         | Transaction ID   |
    -------------------------------------+------------------+------------------------------------------------------
    shard.realm.num-seconds-nanoseconds  | Transaction ID   | api/v1/transactions/{inputText}
                                         | (normalized)     |
    -------------------------------------+------------------+------------------------------------------------------
    hexadecimal 48 bytes                 | Hedera Hash      | api/v1/transactions/{inputText}
                                         |                  | api/v1/blocks/{inputText}
    -------------------------------------+------------------+------------------------------------------------------
    hexadecimal 32 bytes                 | EVM Hash         | api/v1/contracts/results/{inputText}
                                         |                  |  + api/v1/transactions/{result.timestamp}
                                         | CLPR Channel ID  | api/v1/clpr/channels?channel.id={inputText}
                                         | CLPR Connect. ID | api/v1/clpr/channels/{all}/connectors?connector.id={inputText}
    -------------------------------------+------------------+------------------------------------------------------
    hexadecimal 20 bytes                 | Ethereum Address | api/v1/accounts/{inputText}
                                         |                  | api/v1/contracts/{inputText}
                                         |                  | api/v1/token/ethereumToEntityID({inputText})
    -------------------------------------+------------------+------------------------------------------------------
    hexadecimal < 20 bytes               | Incomplete       | api/v1/accounts/padded({inputText})
                                         | Ethereum Address | api/v1/contracts/padded({inputText})
                                         |                  | api/v1/token/ethereumToEntityID(padded({inputText}))
    -------------------------------------+------------------+------------------------------------------------------
    hexadecimal 32/33 bytes              | Public Key       | api/v1/accounts/?account.publickey={inputText}
    -------------------------------------+------------------+------------------------------------------------------
    hexadecimal n bytes                  | Account Alias    | api/v1/accounts/base32({inputText})
                                         | in hex form      |
    -------------------------------------+------------------+------------------------------------------------------
    base32                               | Account Alias    | api/v1/accounts/{inputText}
    -------------------------------------+------------------+------------------------------------------------------
    /\.[a-z|ℏ]+$/                        | Kabuto domain    | Kabuto API
                                         | HNS domain       | HNS API
    -------------------------------------+------------------+------------------------------------------------------

     */

    private readonly inputChangeController: InputChangeController
    private readonly accountSearchAgent = new AccountSearchAgent()
    private readonly contractSearchAgent = new ContractSearchAgent()
    private readonly tokenSearchAgent = new TokenSearchAgent()
    private readonly topicSearchAgent = new TopicSearchAgent()
    private readonly scheduleSearchAgent = new ScheduleSearchAgent()
    private readonly transactionSearchAgent = new TransactionSearchAgent()
    private readonly blockSearchAgent = new BlockSearchAgent()
    private readonly clprChannelSearchAgent = new ClprChannelSearchAgent()
    private readonly clprConnectorSearchAgent = new ClprConnectorSearchAgent()
    private readonly narrowTokenNameSearchAgent = new NarrowTokenNameSearchAgent()
    public readonly fullTokenNameSearchAgent = new FullTokenNameSearchAgent()
    public readonly erc20SearchAgent = new ERC20SearchAgent()
    public readonly erc721SearchAgent = new ERC721SearchAgent()
    public readonly domainNameSearchAgents: DomainNameSearchAgent[] = []

    private readonly allAgents: SearchAgent<unknown, unknown>[] = []

    //
    // Public
    //

    public constructor(public readonly inputText: Ref<string>) {
        this.inputChangeController = new InputChangeController(inputText)
        this.allAgents.push(
            this.narrowTokenNameSearchAgent,
            this.fullTokenNameSearchAgent,
            this.contractSearchAgent,
            this.accountSearchAgent,
            this.tokenSearchAgent,
            this.topicSearchAgent,
            this.scheduleSearchAgent,
            this.transactionSearchAgent,
            this.blockSearchAgent,
            this.clprChannelSearchAgent,
            this.clprConnectorSearchAgent,
            this.erc20SearchAgent,
            this.erc721SearchAgent,
        )
        for (const p of nameServiceProviders) {
            const a = new DomainNameSearchAgent(p)
            this.domainNameSearchAgents.push(a)
            this.allAgents.push(a)
        }
        watch(this.actualInputText, this.actualInputTextDidChange)
    }

    public readonly visible = computed(
        () => this.actualInputText.value !== "")

    public readonly actualInputText = computed(
        () => this.inputChangeController.outputText.value)

    public readonly loading = computed(() => {
        let result = false
        for (const a of this.allAgents) {
            if (a.loading.value) {
                result = true
                break
            }
        }
        return result
    })

    public readonly visibleAgents = computed(() => {
        const result: SearchAgent<unknown, unknown>[] = []
        for (const a of this.allAgents) {
            if (a.candidates.value.length >= 1) {
                result.push(a)
            }
        }
        return result
    })

    public readonly loadingDomainNameSearchAgents = computed(() => {
        const result: DomainNameSearchAgent[] = []
        for (const a of this.domainNameSearchAgents) {
            if (a.loading.value) {
                result.push(a)
            }
        }
        return result
    })

    public readonly candidateCount = computed(() => {
        let result = 0
        for (const a of this.allAgents) {
            result += a.candidates.value.length
        }
        return result
    })

    public findAgentById(id: string): SearchAgent<unknown, unknown> | null {
        let result: SearchAgent<unknown, unknown> | null = null
        for (const a of this.allAgents) {
            if (id == a.id) {
                result = a
                break
            }
        }
        return result
    }

    //
    // Private
    //

    private actualInputTextDidChange = async (): Promise<void> => {

        const baseRealm = routeManager.currentNetworkEntry.value.baseRealm
        const baseShard = routeManager.currentNetworkEntry.value.baseShard
        const searchedText = this.actualInputText.value
        const transactionID = TransactionID.parse(searchedText)
        const hexBytes = hexToByte(searchedText)
        const alias = AccountAlias.parse(searchedText) != null ? searchedText : null
        const bytes32 = Bytes32.parse(searchedText)
        const timestamp = Timestamp.parse(searchedText)
        const domainName = /\.[a-zA-Z|ℏ]+$/.test(searchedText) ? searchedText : null
        const positiveInt = EntityID.parsePositiveInt(searchedText)
        const entityID = EntityID.parseWithChecksum(searchedText)
            ?? (positiveInt != null ? new EntityID(baseShard, baseRealm, positiveInt, null) : null)
        const blockNb = positiveInt
        const isSymbol = searchedText.length >= 3
            && isASCII(searchedText)
            && entityID === null
            && transactionID === null
            && timestamp === null
            && hexBytes === null
            && alias === null
            && bytes32 === null
            && domainName === null
        const tokenName = isSymbol ? searchedText : null
        const label = isSymbol ? searchedText : null

        const resolvedIds: Array<EntityID> = []
        if (label) {
            const index = await PublicLabelsCache.instance.lookup()
            const labels = index.search(label)
            for (const l of labels) {
                const entityId = EntityID.parse(l.entityId)
                if (entityId) {
                    resolvedIds.push(entityId)
                }
            }
            resolvedIds.sort((i1, i2) => i1.compareAccountID(i2))
        }

        const accounts = entityID ? [entityID] : hexBytes ? [hexBytes] : alias ? [alias] : []
        this.accountSearchAgent.loc.value = (resolvedIds as Array<EntityID | Uint8Array | string>).concat(accounts)

        const contracts = entityID ? [entityID] : hexBytes ? [hexBytes] : []
        this.contractSearchAgent.loc.value = (resolvedIds as Array<EntityID | Uint8Array>).concat(contracts)

        const tokens = entityID ? [entityID] : hexBytes ? [hexBytes] : []
        this.tokenSearchAgent.loc.value = (resolvedIds as Array<EntityID | Uint8Array>).concat(tokens)

        this.topicSearchAgent.loc.value = entityID ? [entityID] : resolvedIds

        this.scheduleSearchAgent.loc.value = entityID ? [entityID] : []
        this.transactionSearchAgent.loc.value = transactionID ? [transactionID] : timestamp ? [timestamp] : hexBytes ? [hexBytes] : []
        this.blockSearchAgent.loc.value = blockNb ? [blockNb] : hexBytes ? [hexBytes] : []
        this.clprChannelSearchAgent.loc.value = bytes32 && routeManager.enableClpr ? [bytes32] : []
        this.clprConnectorSearchAgent.loc.value = bytes32 && routeManager.enableClpr ? [bytes32] : []

        this.narrowTokenNameSearchAgent.loc.value = tokenName ? [tokenName] : []
        this.fullTokenNameSearchAgent.loc.value = tokenName ? [tokenName] : []
        this.erc20SearchAgent.loc.value = tokenName ? [tokenName] : []
        this.erc721SearchAgent.loc.value = tokenName ? [tokenName] : []

        for (const a of this.domainNameSearchAgents) {
            a.loc.value = domainName ? [domainName] : []
        }
    }
}

function isASCII(s: string): boolean {
    let result = true
    for (let i = 0; i < s.length; i += 1) {
        if (s.charCodeAt(i) > 255) { // 255 … or 127 ?
            result = false
            break
        }
    }
    return result
}
