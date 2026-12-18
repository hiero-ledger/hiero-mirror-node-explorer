// SPDX-License-Identifier: Apache-2.0

import {computed} from "vue";
import {ClprChannelCache} from "@/utils/cache/ClprChannelCache.ts";
import {ClprChannel, ClprChannelStatus} from "@/schemas/MirrorNodeSchemas.ts";

export class ClprNetworkAnalyzer {

    private readonly channelCacheLookup = ClprChannelCache.instance.makeLookup()

    //
    // Public
    //

    public mount(): void {
        this.channelCacheLookup.mount()
    }

    public unmount(): void {
        this.channelCacheLookup.unmount()
    }

    public readonly channels = computed(() => this.channelCacheLookup.entity.value)

    public readonly peerNetworks = computed(() => {
        const networks = new Map<string, ClprPeerNetworkReport>()
        for (const c of this.channels.value ?? []) {
            let report = networks.get(c.chain_id) ?? null
            if (report === null) {
                report = {
                    chainId:
                    c.chain_id,
                    channels: [],
                    activeChannelCount: 0,
                    pausedChannelCount: 0,
                    closingChannelCount: 0,
                    drainedChannelCount: 0,
                    closedChannelCount: 0,
                    sentMessagesCount: 0,
                    receivedMessagesCount: 0
                }
                networks.set(c.chain_id, report)
            }
            report.channels.push(c)
        }
        for (const pn of networks.values()) {
            for (const c of pn.channels) {
                switch(c.status) {
                    case ClprChannelStatus.ACTIVE:
                        pn.activeChannelCount += 1
                        break
                    case ClprChannelStatus.PAUSED:
                        pn.pausedChannelCount += 1
                        break
                    case ClprChannelStatus.CLOSING:
                        pn.closingChannelCount += 1
                        break
                    case ClprChannelStatus.DRAINED:
                        pn.drainedChannelCount += 1
                        break
                    case ClprChannelStatus.CLOSED:
                        pn.closedChannelCount += 1
                        break
                }
                pn.sentMessagesCount += c.next_message_id-1
                pn.receivedMessagesCount += c.received_message_id
            }
        }
        const result: ClprPeerNetworkReport[] = []
        networks.forEach(pn => result.push(pn))
        result.sort((pn1, pn2) => pn1.chainId.localeCompare(pn2.chainId))
        return result
    })

    public readonly activePeerNetworks = computed(() => {
        let result: ClprPeerNetworkReport[] = []
        for (const pn of this.peerNetworks.value) {
            const activeChannels = pn.channels.filter(c => c.status == ClprChannelStatus.ACTIVE)
            if (activeChannels.length > 0) {
                result.push(pn)
            }
        }
        return result
    })

    public readonly activeChannels = computed(() => {
        let result: ClprChannel[] | null
        if (this.channels.value !== null) {
            result = []
            for (const c of this.channels.value ?? []) {
                if (c.status === ClprChannelStatus.ACTIVE) {
                    result.push(c)
                }
            }
        } else {
            result = null
        }
       return result
    })

    public readonly flaggedChannels = computed(() => {
        let result: ClprChannel[] | null
        if (this.channels.value !== null) {
            result = []
            for (const c of this.channels.value ?? []) {
                if (c.status !== ClprChannelStatus.ACTIVE && c.status !== ClprChannelStatus.CLOSED) {
                    result.push(c)
                }
            }
        } else {
            result = null
        }
        return result
    })

    public readonly sentMessageCount = computed(() => {
        let result = 0
        for (const pn of this.peerNetworks.value) {
            result += pn.sentMessagesCount
        }
        return result
    })

    public readonly receivedMessageCount = computed(() => {
        let result = 0
        for (const pn of this.peerNetworks.value) {
            result += pn.receivedMessagesCount
        }
        return result
    })
}

export interface ClprPeerNetworkReport {
    chainId: string
    channels: ClprChannel[]
    activeChannelCount: number
    pausedChannelCount: number
    closingChannelCount: number
    drainedChannelCount: number
    closedChannelCount: number
    sentMessagesCount: number
    receivedMessagesCount: number
}
