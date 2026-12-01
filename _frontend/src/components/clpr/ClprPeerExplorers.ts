// SPDX-License-Identifier: Apache-2.0

// Curated lists of the Explorer about the peer chains, keyed by CAIP-2 chain id: convenience, not protocol data.
// Chains absent from the lists simply have no name nor explorer link.
// Values are the ones of the v3 HTML mockup.

const CLPR_PEER_EXPLORERS: Record<string, string> = {
    "eip155:1": "https://etherscan.io",
    "eip155:137": "https://polygonscan.com",
    "hedera:testnet": "https://hashscan.io/testnet",
}

const CLPR_CHAIN_NAMES: Record<string, string> = {
    "eip155:1": "Ethereum",
    "eip155:137": "Polygon",
    "hedera:testnet": "Hedera Testnet",
}

export function getPeerExplorerURL(chainId: string | null): string | null {
    return chainId !== null ? CLPR_PEER_EXPLORERS[chainId] ?? null : null
}

// Display form of a peer explorer URL
export function getPeerExplorerLabel(chainId: string | null): string | null {
    return getPeerExplorerURL(chainId)?.replace("https://", "") ?? null
}

export function getPeerChainName(chainId: string): string | null {
    return CLPR_CHAIN_NAMES[chainId] ?? null
}
