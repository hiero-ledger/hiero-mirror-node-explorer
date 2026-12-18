// SPDX-License-Identifier: Apache-2.0

import axios, {AxiosResponse} from 'axios';
import {EntityCache} from './base/EntityCache';
import {ClprConnector, ClprConnectorsResponse} from '@/schemas/MirrorNodeSchemas.ts';

export class ClprConnectorByChannelIdCache extends EntityCache<string, ClprConnector[] | null> {

    public static readonly instance = new ClprConnectorByChannelIdCache()

    //
    // Cache
    //
    protected async load(channelId: string): Promise<ClprConnector[] | null> {
        let result: ClprConnector[]

        result = []
        let nextURL: string | null = `api/v1/clpr/channels/${channelId}/connectors`
        const params = {
            limit: 100 as number | undefined,
        }
        while (nextURL !== null) {
            const response: AxiosResponse<ClprConnectorsResponse>
                = await axios.get<ClprConnectorsResponse>(nextURL, {params: params})
            result = result.concat(response.data.connectors ?? [])
            nextURL = response.data.links?.next ?? null
            params.limit = undefined
        }

        return Promise.resolve(result)
    }
}

