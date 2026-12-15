// SPDX-License-Identifier: Apache-2.0

import {ClprChannel, ClprChannelsResponse, ClprChannelStatus} from "@/schemas/MirrorNodeSchemas";
import {SingletonCache, SingletonLookup} from "@/utils/cache/base/SingletonCache";
import axios, {AxiosResponse} from "axios";
import {computed, ComputedRef} from "vue";

export class ClprChannelCache extends SingletonCache<ClprChannel[]> {

    public static readonly instance = new ClprChannelCache()

    public makeLookup(): ClprChannelLookup {
        return new ClprChannelLookup(this)
    }

    //
    // Cache
    //

    protected async load(): Promise<ClprChannel[]> {
        let result: ClprChannel[]

        result = []
        let nextURL: string | null = "api/v1/clpr/channels"
        const params = {
            limit: 100 as number | undefined,
        }
        while (nextURL !== null) {
            const response: AxiosResponse<ClprChannelsResponse>
                = await axios.get<ClprChannelsResponse>(nextURL, {params: params})
            result = result.concat(response.data.channels ?? [])
            nextURL = response.data.links?.next ?? null
            params.limit = undefined
        }

        return Promise.resolve(result)
    }
}

export class ClprChannelLookup extends SingletonLookup<ClprChannel[]> {

    //
    // Public
    //

    public readonly channels = computed(() => this.entity.value ?? [])

    // The sorted set of peer chains found among the channels
    public readonly chainIds = computed(() =>
        Array.from(new Set(this.channels.value.map(c => c.chain_id))).sort()
    )

    // The channels loaded by the cache filtered by chainId and/or status
    public filteredChannels(status: ClprChannelStatus | null, chainId: string | null): ComputedRef<ClprChannel[]> {
        return computed(() => this.channels.value.filter(
            c => (status === null || c.status === status) && (chainId === null || c.chain_id === chainId)))
    }

    constructor(cache: ClprChannelCache) {
        super(cache)
    }
}