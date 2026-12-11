// SPDX-License-Identifier: Apache-2.0

import {ClprChannel, ClprChannelsResponse} from "@/schemas/MirrorNodeSchemas";
import {SingletonCache, SingletonLookup} from "@/utils/cache/base/SingletonCache";
import axios, {AxiosResponse} from "axios";
import {computed} from "vue";

// const mockCLPR = import.meta.env.VITE_APP_MOCK_CLPR === "true"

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

    constructor(cache: ClprChannelCache) {
        super(cache)
    }
}