// SPDX-License-Identifier: Apache-2.0

import AccountDetails from "@/pages/AccountDetails.vue";
import AccountDetails_Allowances from "@/pages/AccountDetails_Allowances.vue";
import AccountDetails_Assets from "@/pages/AccountDetails_Assets.vue";
import AccountDetails_Hooks from "@/pages/AccountDetails_Hooks.vue";
import AccountDetails_Operations from "@/pages/AccountDetails_Operations.vue";
import AccountDetails_Summary from "@/pages/AccountDetails_Summary.vue";
import Accounts from "@/pages/Accounts.vue";
import AccountsWithKey from "@/pages/AccountsWithKey.vue";
import AddressDetails from "@/pages/AddressDetails.vue";
import AdminKeyDetails from "@/pages/AdminKeyDetails.vue";
import BlockDetails from "@/pages/BlockDetails.vue";
import BlockDetails_Summary from "@/pages/BlockDetails_Summary.vue";
import BlockDetails_Transactions from "@/pages/BlockDetails_Transactions.vue";
import Blocks from "@/pages/Blocks.vue";
import ContractDetails from "@/pages/ContractDetails.vue";
import ContractDetails_ABI from "@/pages/ContractDetails_ABI.vue";
import ContractDetails_ByteCode from "@/pages/ContractDetails_ByteCode.vue";
import ContractDetails_Events from "@/pages/ContractDetails_Events.vue";
import ContractDetailsCalls from "@/pages/ContractDetails_Calls.vue";
import ContractDetails_SourceCode from "@/pages/ContractDetails_SourceCode.vue";
import ContractDetails_Summary from "@/pages/ContractDetails_Summary.vue";
import Contracts from "@/pages/Contracts.vue";
import ERC20ByName from "@/pages/ERC20ByName.vue";
import ERC721ByName from "@/pages/ERC721ByName.vue";
import Home from "@/pages/Home.vue";
import Metrics from "@/pages/Metrics.vue";
import CLPR from "@/pages/CLPR.vue";
import CLPR_Overview from "@/pages/CLPR_Overview.vue";
import CLPR_Channels from "@/pages/CLPR_Channels.vue";
import CLPR_Configuration from "@/pages/CLPR_Configuration.vue";
import NftDetails from "@/pages/NftDetails.vue";
import NftDetails_Summary from "@/pages/NftDetails_Summary.vue";
import NftDetails_Transactions from "@/pages/NftDetails_Transactions.vue";
import NftDetails_Metadata from "@/pages/NftDetails_Metadata.vue";
import NodeAdminKeyDetails from "@/pages/NodeAdminKeyDetails.vue";
import NodeDetails from "@/pages/NodeDetails.vue";
import Network from "@/pages/Network.vue";
import Network_Overview from "@/pages/Network_Overview.vue";
import PageNotFound from "@/pages/PageNotFound.vue";
import RoutingSpec from "@/pages/RoutingSpec.vue";
import ScheduleDetails from "@/pages/ScheduleDetails.vue";
import SearchHelp from "@/pages/SearchHelp.vue";
import Staking from "@/pages/Staking.vue";
import TokenDetails from "@/pages/TokenDetails.vue";
import TokenDetails_Holders from "@/pages/TokenDetails_Holders.vue";
import TokenDetails_Metadata from "@/pages/TokenDetails_Metadata.vue";
import TokenDetails_Summary from "@/pages/TokenDetails_Summary.vue";
import Tokens from "@/pages/Tokens.vue";
import TokensByName from "@/pages/TokensByName.vue";
import TokensByPopularity from "@/pages/TokensByPopularity.vue";
import TopicDetails from "@/pages/TopicDetails.vue";
import TopicDetails_Messages from "@/pages/TopicDetails_Messages.vue";
import TopicDetails_Others from "@/pages/TopicDetails_Others.vue";
import TopicDetails_Summary from "@/pages/TopicDetails_Summary.vue";
import Topics from "@/pages/Topics.vue";
import TransactionDetails from "@/pages/TransactionDetails.vue";
import TransactionDetails_Events from "@/pages/TransactionDetails_Events.vue";
import TransactionDetails_Message from "@/pages/TransactionDetails_Message.vue";
import TransactionDetails_Result from "@/pages/TransactionDetails_Result.vue";
import TransactionDetails_States from "@/pages/TransactionDetails_States.vue";
import TransactionDetails_Summary from "@/pages/TransactionDetails_Summary.vue";
import TransactionDetails_Trace from "@/pages/TransactionDetails_Trace.vue";
import Transactions from "@/pages/Transactions.vue";
import TransactionsById from "@/pages/TransactionsById.vue";
import {AppStorage} from "@/AppStorage.ts";
import {RouteRecordRaw} from "vue-router";
import Tokens_Fungible from "@/pages/Tokens_Fungible.vue";
import Tokens_Nfts from "@/pages/Tokens_Nfts.vue";
import Metrics_Network from "@/pages/Metrics_Network.vue";
import Metrics_Transactions from "@/pages/Metrics_Transactions.vue";
import Metrics_Accounts from "@/pages/Metrics_Accounts.vue";
import Metrics_Nodes from "@/pages/Metrics_Nodes.vue";
import Network_BlockNodes from "@/pages/Network_BlockNodes.vue";
import Network_ConsensusNodes from "@/pages/Network_ConsensusNodes.vue";
import Network_MirrorNodes from "@/pages/Network_MirrorNodes.vue";
import Network_RpcRelays from "@/pages/Network_RpcRelays.vue";
import RegisteredNodeDetails from "@/pages/RegisteredNodeDetails.vue";
import Network_GeneralServices from "@/pages/Network_GeneralServices.vue";
import RegisteredNodeAdminKeyDetails from "@/pages/RegisteredNodeAdminKeyDetails.vue";
import CLPR_ChannelDetails from "@/pages/CLPR_ChannelDetails.vue";
import CLPR_ChannelDetails_Summary from "@/pages/CLPR_ChannelDetails_Summary.vue";
import CLPR_ChannelDetails_Messages from "@/pages/CLPR_ChannelDetails_Messages.vue";
import CLPR_ChannelDetails_Connectors from "@/pages/CLPR_ChannelDetails_Connectors.vue";
import CLPR_ConnectorDetails from "@/pages/CLPR_ConnectorDetails.vue";
import CLPR_ConnectorDetails_Summary from "@/pages/CLPR_ConnectorDetails_Summary.vue";
import CLPR_ConnectorDetails_Messages from "@/pages/CLPR_ConnectorDetails_Messages.vue";
import CLPR_MessageDetails from "@/pages/CLPR_MessageDetails.vue";
import CLPR_ChannelDetails_VerifierTrust from "@/pages/CLPR_ChannelDetails_VerifierTrust.vue";

export enum TabId {
    Home = "Home",
    Transactions = "Transactions",
    Tokens = "Tokens",
    Topics = "Topics",
    CLPR = "CLPR",
    Contracts = "Contracts",
    Accounts = "Accounts",
    Network = "Network",
    Staking = "Staking",
    Blocks = "Blocks",
    Metrics = "Metrics",
}

export const TRANSACTION_DETAILS_ROUTE: RouteRecordRaw = {
    path: '/:network/transaction/:transactionLoc',
    name: 'TransactionDetails',
    component: TransactionDetails,
    props: true,
    meta: {
        tabId: TabId.Transactions
    },
    children: [
        {
            path: '',
            name: 'TransactionDetails_Summary',
            component: TransactionDetails_Summary,
            props: true,
            meta: {
                tabLabel: "Summary"
            }
        },
        {
            path: 'message',
            name: 'TransactionDetails_Message',
            component: TransactionDetails_Message,
            props: true,
            meta: {
                tabLabel: "Message"
            }
        },
        {
            path: 'result',
            name: 'TransactionDetails_Result',
            component: TransactionDetails_Result,
            props: true,
            meta: {
                tabLabel: "Result"
            }
        },
        {
            path: 'trace',
            name: 'TransactionDetails_Trace',
            component: TransactionDetails_Trace,
            props: true,
            meta: {
                tabLabel: "Trace"
            }
        },
        {
            path: 'states',
            name: 'TransactionDetails_States',
            component: TransactionDetails_States,
            props: true,
            meta: {
                tabLabel: "States"
            }
        },
        {
            path: 'events',
            name: 'TransactionDetails_Events',
            component: TransactionDetails_Events,
            props: true,
            meta: {
                tabLabel: "Events"
            }
        },
    ],
}

export const CONTRACT_DETAILS_ROUTE: RouteRecordRaw = {
    path: '/:network/contract/:contractId',
    name: 'ContractDetails',
    component: ContractDetails,
    props: true,
    meta: {
        tabId: TabId.Contracts
    },
    children: [
        {
            path: '',
            name: 'ContractDetails_Summary',
            component: ContractDetails_Summary,
            props: true,
            meta: {
                tabLabel: "Summary"
            }
        },
        // {
        //     path:'assets',
        //     name: 'ContractDetails_Assets',
        //     component: ContractDetails_Assets,
        //     props: true,
        //     meta: {
        //         tabLabel: "Assets"
        //     }
        // },
        {
            path: 'abi',
            name: 'ContractDetails_ABI',
            component: ContractDetails_ABI,
            props: true,
            meta: {
                tabLabel: "ABI"
            }
        },
        {
            path: 'source',
            name: 'ContractDetails_SourceCode',
            component: ContractDetails_SourceCode,
            props: true,
            meta: {
                tabLabel: "Source"
            }
        },
        {
            path: 'bytecode',
            name: 'ContractDetails_ByteCode',
            component: ContractDetails_ByteCode,
            props: true,
            meta: {
                tabLabel: "Bytecode"
            }
        },
        {
            path: 'events',
            name: 'ContractDetails_Events',
            component: ContractDetails_Events,
            props: true,
            meta: {
                tabLabel: "Events"
            }
        },
        {
            path: 'calls',
            name: 'ContractDetailsCalls',
            component: ContractDetailsCalls,
            props: true,
            meta: {
                tabLabel: "Calls"
            }
        },
    ],
}

export const TOKENS_ROUTE: RouteRecordRaw = {

    path: '/:network/tokens',
    name: 'Tokens',
    component: Tokens,
    children: [
        {
            path: '',
            name: 'Tokens_Fungible',
            component: Tokens_Fungible,
            props: true,
            meta: {
                tabLabel: "Fungible"
            }
        },
        {
            path: 'nfts',
            name: 'Tokens_Nfts',
            component: Tokens_Nfts,
            props: true,
            meta: {
                tabLabel: "NFTs"
            }
        },
    ],
    props: true,
    meta: {
        tabId: TabId.Tokens
    }
}

export const TOKEN_DETAILS_ROUTE: RouteRecordRaw = {

    path: '/:network/token/:tokenId',
    name: 'TokenDetails',
    component: TokenDetails,
    children: [
        {
            path: '',
            name: 'TokenDetails_Summary',
            component: TokenDetails_Summary,
            props: true,
            meta: {
                tabLabel: "Summary"
            }
        },
        {
            path: 'holders',
            name: 'TokenDetails_Holders',
            component: TokenDetails_Holders,
            props: true,
            meta: {
                tabLabel: "Holders"
            }
        },
        {
            path: 'metadata',
            name: 'TokenDetails_Metadata',
            props: true,
            component: TokenDetails_Metadata,
            meta: {
                tabLabel: "Metadata"
            }
        },
    ],
    props: true,
    meta: {
        tabId: TabId.Tokens
    }
}

export const NFT_DETAILS_ROUTE: RouteRecordRaw = {

    path: '/:network/token/:tokenId/:serialNumber',
    name: 'NftDetails',
    component: NftDetails,
    children: [
        {
            path: '',
            name: 'NftDetails_Summary',
            component: NftDetails_Summary,
            props: true,
            meta: {
                tabLabel: "Summary"
            }
        },
        {
            path: 'metadata',
            name: 'NftDetails_Metadata',
            component: NftDetails_Metadata,
            props: true,
            meta: {
                tabLabel: "Metadata"
            }
        },
        {
            path: 'transactions',
            name: 'NftDetails_Transactions',
            component: NftDetails_Transactions,
            props: true,
            meta: {
                tabLabel: "Transactions"
            }
        },
        // {
        //     path: 'results',
        //     name: 'NftDetails_Results',
        //     component: NftDetails_Results,
        //     props: true,
        //     meta: {
        //         tabLabel: "Results"
        //     }
        // },
    ],
    props: true,
    meta: {
        tabId: TabId.Tokens
    }
}

export const TOPIC_DETAILS_ROUTE: RouteRecordRaw = {

    path: '/:network/topic/:topicId',
    name: 'TopicDetails',
    component: TopicDetails,
    children: [
        {
            path: '',
            name: 'TopicDetails_Summary',
            component: TopicDetails_Summary,
            props: true,
            meta: {
                tabLabel: "Summary"
            }
        },
        {
            path: 'messages',
            name: 'TopicDetails_Messages',
            component: TopicDetails_Messages,
            props: true,
            meta: {
                tabLabel: "Messages"
            }
        },
        {
            path: 'others',
            name: 'TopicDetails_Others',
            props: true,
            component: TopicDetails_Others,
            meta: {
                tabLabel: "Others"
            }
        },
    ],
    props: true,
    meta: {
        tabId: TabId.Topics
    }
}

export const ACCOUNT_DETAILS_ROUTE: RouteRecordRaw = {

    path: '/:network/account/:accountId',
    name: 'AccountDetails',
    component: AccountDetails,
    children: [
        {
            path: '',
            name: 'AccountDetails_Summary',
            component: AccountDetails_Summary,
            props: true,
            meta: {
                tabLabel: "Summary"
            }
        },
        {
            path: 'assets',
            name: 'AccountDetails_Assets',
            component: AccountDetails_Assets,
            props: true,
            meta: {
                tabLabel: "Assets"
            }
        },
        {
            path: 'operations',
            name: 'AccountDetails_Operations',
            component: AccountDetails_Operations,
            props: true,
            meta: {
                tabLabel: "Transactions"
            }
        },
        {
            path: 'allowances',
            name: 'AccountDetails_Allowances',
            props: true,
            component: AccountDetails_Allowances,
            meta: {
                tabLabel: "Allowances"
            }
        },
        {
            path: 'hooks',
            name: 'AccountDetails_Hooks',
            props: true,
            component: AccountDetails_Hooks,
            meta: {
                tabLabel: "Hooks"
            }
        },
    ],
    props: true,
    meta: {
        tabId: TabId.Accounts
    }
}

export const BLOCK_DETAILS_ROUTE: RouteRecordRaw = {
    path: '/:network/block/:blockHon',
    name: 'BlockDetails',
    component: BlockDetails,
    props: true,
    meta: {
        tabId: TabId.Blocks
    },
    children: [
        {
            path: '',
            name: 'BlockDetails_Summary',
            component: BlockDetails_Summary,
            props: true,
            meta: {
                tabLabel: "Summary"
            }
        },
        {
            path: 'transactions',
            name: 'BlockDetails_Transactions',
            component: BlockDetails_Transactions,
            props: true,
            meta: {
                tabLabel: "Transactions"
            }
        },
    ]
}

export const NETWORK_ROUTE: RouteRecordRaw = {
    path: '/:network/network',
    name: 'Network',
    component: Network,
    props: true,
    meta: {
        tabId: TabId.Network
    },
    children: [
        {
            path: '',
            name: 'Network_Overview',
            component: Network_Overview,
            props: true,
            meta: {
                tabLabel: "Overview"
            }
        },
        {
            path: 'consensus-nodes',
            name: 'Network_ConsensusNodes',
            component: Network_ConsensusNodes,
            props: true,
            meta: {
                tabLabel: "Consensus nodes"
            }
        },
        {
            path: 'block-nodes',
            name: 'Network_BlockNodes',
            component: Network_BlockNodes,
            props: true,
            meta: {
                tabLabel: "Block nodes"
            }
        },
        {
            path: 'mirror-nodes',
            name: 'Network_MirrorNodes',
            component: Network_MirrorNodes,
            props: true,
            meta: {
                tabLabel: "Mirror nodes"
            }
        },
        {
            path: 'rpc-relays',
            name: 'Network_RpcRelays',
            component: Network_RpcRelays,
            props: true,
            meta: {
                tabLabel: "JSON-RPC relays"
            }
        },
        {
            path: 'general-services',
            name: 'Network_GeneralServices',
            component: Network_GeneralServices,
            props: true,
            meta: {
                tabLabel: "General services"
            }
        },
    ],
}

export const METRICS_ROUTE: RouteRecordRaw = {
    path: '/:network/metrics',
    name: 'Metrics',
    component: Metrics,
    props: true,
    meta: {
        tabId: TabId.Metrics
    },
    children: [
        {
            path: '',
            name: 'Metrics_Network',
            component: Metrics_Network,
            props: true,
            meta: {
                tabLabel: "Network"
            }
        },
        {
            path: 'transactions',
            name: 'Metrics_Transactions',
            component: Metrics_Transactions,
            props: true,
            meta: {
                tabLabel: "Transactions"
            }
        },
        {
            path: 'accounts',
            name: 'Metrics_Accounts',
            component: Metrics_Accounts,
            props: true,
            meta: {
                tabLabel: "Accounts"
            }
        },
        {
            path: 'nodes',
            name: 'Metrics_Nodes',
            component: Metrics_Nodes,
            props: true,
            meta: {
                tabLabel: "Nodes"
            }
        },
    ]
}

export const CLPR_ROUTE: RouteRecordRaw = {
    path: '/:network/clpr',
    name: 'CLPR',
    component: CLPR,
    props: true,
    meta: {
        tabId: TabId.CLPR
    },
    children: [
        {
            path: '',
            name: 'CLPR_Overview',
            component: CLPR_Overview,
            props: true,
            meta: {
                tabLabel: "Overview"
            }
        },
        {
            path: 'channels',
            name: 'CLPR_Channels',
            component: CLPR_Channels,
            props: true,
            meta: {
                tabLabel: "Channels"
            }
        },
        {
            path: 'configuration',
            name: 'CLPR_Configuration',
            component: CLPR_Configuration,
            props: true,
            meta: {
                tabLabel: "Configuration"
            }
        },
    ]
}

export const CLPR_CHANNEL_DETAILS_ROUTE: RouteRecordRaw = {
    path: '/:network/clpr/channel/:channelId',
    name: 'CLPR_ChannelDetails',
    component: CLPR_ChannelDetails,
    props: true,
    meta: {
        tabId: TabId.CLPR
    },
    children: [
        {
            path: '',
            name: 'CLPR_ChannelDetails_Summary',
            component: CLPR_ChannelDetails_Summary,
            props: true,
            meta: {
                tabLabel: "Summary"
            }
        },
        {
            path: 'messages',
            name: 'CLPR_ChannelDetails_Messages',
            component: CLPR_ChannelDetails_Messages,
            props: true,
            meta: {
                tabLabel: "Messages"
            }
        },
        {
            path: 'connectors',
            name: 'CLPR_ChannelDetails_Connectors',
            component: CLPR_ChannelDetails_Connectors,
            props: true,
            meta: {
                tabLabel: "Connectors"
            }
        },
        {
            path: 'verifier',
            name: 'CLPR_ChannelDetails_VerifierTrust',
            component: CLPR_ChannelDetails_VerifierTrust,
            props: true,
            meta: {
                tabLabel: "Verifier & Trust"
            }
        }
    ]
}

export const CLPR_CONNECTOR_DETAILS_ROUTE: RouteRecordRaw = {
    path: '/:network/clpr/channel/:channelId/connector/:connectorId',
    name: 'CLPR_ConnectorDetails',
    component: CLPR_ConnectorDetails,
    props: true,
    meta: {
        tabId: TabId.CLPR
    },
    children: [
        {
            path: '',
            name: 'CLPR_ConnectorDetails_Summary',
            component: CLPR_ConnectorDetails_Summary,
            props: true,
            meta: {
                tabLabel: "Summary"
            }
        },
        {
            path: 'messages',
            name: 'CLPR_ConnectorDetails_Messages',
            component: CLPR_ConnectorDetails_Messages,
            props: true,
            meta: {
                tabLabel: "Messages"
            }
        }
    ]
}

export const routes: Array<RouteRecordRaw> = [
    {
        path: '/',
        redirect: '/' + AppStorage.getLastNetwork() + '/home'
    },
    {
        path: '/page-not-found',
        redirect: '/' + AppStorage.getLastNetwork() + '/page-not-found'
    },
    {
        path: '/:network/page-not-found',
        name: 'PageNotFound',
        component: PageNotFound,
        meta: {
            tabId: null
        }
    },
    {
        path: '/:network',
        redirect: {name: 'Home'}
    },
    {
        path: '/:network/home',
        name: 'Home',
        component: Home,
        props: true,
        meta: {
            tabId: TabId.Home
        }
    },
    // {
    //     path: '/:network/dashboard',
    //     redirect: to => {
    //         // receives the target route as the argument
    //         return to.path.replace(/dashboard$/, 'home')
    //     },
    // },
    {
        path: '/:network/spec',
        name: 'RoutingSpec',
        component: RoutingSpec,
        meta: {
            tabId: null
        },
    },
    {
        path: '/:network/transactions',
        name: 'Transactions',
        component: Transactions,
        props: true,
        meta: {
            tabId: TabId.Transactions
        }
    },
    {
        path: '/:network/transactionsById/:transactionId',
        name: 'TransactionsById',
        component: TransactionsById,
        props: true,
        meta: {
            tabId: TabId.Transactions
        }
    },
    TRANSACTION_DETAILS_ROUTE,
    {
        path: '/:network/schedule/:scheduleId',
        name: 'ScheduleDetails',
        component: ScheduleDetails,
        props: true,
        meta: {
            tabId: TabId.Transactions
        }
    },
    {
        path: '/:network/accounts',
        name: 'Accounts',
        component: Accounts,
        props: true,
        meta: {
            tabId: TabId.Accounts
        }
    },
    {
        path: '/:network/accountsWithKey/:pubKey',
        name: 'AccountsWithKey',
        component: AccountsWithKey,
        props: true,
        meta: {
            tabId: TabId.Accounts
        }
    },
    ACCOUNT_DETAILS_ROUTE,
    {
        path: '/:network/adminKey/:accountId',
        name: 'AdminKeyDetails',
        component: AdminKeyDetails,
        props: true,
        meta: {
            tabId: TabId.Accounts
        }
    },
    {
        path: '/:network/nodeAdminKey/:nodeId',
        name: 'NodeAdminKeyDetails',
        component: NodeAdminKeyDetails,
        props: true,
        meta: {
            tabId: TabId.Network
        }
    },
    {
        path: '/:network/registeredNodeAdminKey/:nodeId',
        name: 'RegisteredNodeAdminKeyDetails',
        component: RegisteredNodeAdminKeyDetails,
        props: true,
        meta: {
            tabId: TabId.Network
        }
    },
    {
        // EIP 3091 Support
        path: '/:network/address/:accountAddress',
        name: 'AddressDetails',
        component: AddressDetails,
        props: true,
        meta: {
            tabId: TabId.Accounts
        }
    },
    TOKENS_ROUTE,
    TOKEN_DETAILS_ROUTE,
    NFT_DETAILS_ROUTE,
    {
        path: '/:network/tokensByName/:name',
        name: 'TokensByName',
        component: TokensByName,
        props: true,
        meta: {
            tabId: TabId.Tokens
        }
    },
    {
        path: '/:network/tokensByPopularity/:name',
        name: 'TokensByPopularity',
        component: TokensByPopularity,
        props: true,
        meta: {
            tabId: TabId.Tokens
        }
    },
    {
        path: '/:network/contracts',
        name: 'Contracts',
        component: Contracts,
        props: true,
        meta: {
            tabId: TabId.Contracts
        }
    },
    {
        path: '/:network/erc20ByName/:name',
        name: 'ERC20ByName',
        component: ERC20ByName,
        props: true,
        meta: {
            tabId: TabId.Contracts
        }
    },
    {
        path: '/:network/erc721ByName/:name',
        name: 'ERC721ByName',
        component: ERC721ByName,
        props: true,
        meta: {
            tabId: TabId.Contracts
        }
    },
    CONTRACT_DETAILS_ROUTE,
    {
        path: '/:network/topics',
        name: 'Topics',
        component: Topics,
        props: true,
        meta: {
            tabId: TabId.Topics
        }
    },
    TOPIC_DETAILS_ROUTE,
    {
        path: '/:network/nodes',
        redirect: {name: 'Network'}
    },
    {
        path: '/:network/nodes/table',
        redirect: {name: 'Network_ConsensusNodes'}
    },
    NETWORK_ROUTE,
    {
        path: '/:network/node/:nodeId',
        name: 'NodeDetails',
        component: NodeDetails,
        props: true,
        meta: {
            tabId: TabId.Network
        }
    },
    {
        path: '/:network/registered-node/:nodeId',
        name: 'RegisteredNodeDetails',
        component: RegisteredNodeDetails,
        props: true,
        meta: {
            tabId: TabId.Network
        }
    },
    {
        path: '/:network/staking',
        name: 'Staking',
        component: Staking,
        props: true,
        meta: {
            tabId: TabId.Staking
        }
    },
    {
        path: '/:network/blocks',
        name: 'Blocks',
        component: Blocks,
        props: true,
        meta: {
            tabId: TabId.Blocks
        }
    },
    BLOCK_DETAILS_ROUTE,
    METRICS_ROUTE,
    CLPR_ROUTE,
    CLPR_CONNECTOR_DETAILS_ROUTE,
    CLPR_CHANNEL_DETAILS_ROUTE,
    {
        path: '/:network/clpr/channel/:channelId/message/:messageId',
        name: 'CLPR_MessageDetails',
        component: CLPR_MessageDetails,
        props: true,
        meta: {
            tabId: TabId.CLPR
        }
    },
    {
        // EIP 3091 Support
        path: '/:network/tx/:transactionLoc',
        name: 'TransactionDetails3091',
        component: TransactionDetails,
        props: true,
        meta: {
            tabId: TabId.Transactions
        }
    },
    {
        path: '/:network/search-help',
        name: 'SearchHelp',
        component: SearchHelp,
        props: true,
        meta: {
            tabId: null
        }
    },
    {
        path: "/:catchAll(.*)",
        redirect: '/page-not-found'
    },
]
