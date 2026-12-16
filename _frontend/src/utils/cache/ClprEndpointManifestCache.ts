// SPDX-License-Identifier: Apache-2.0

import {ClprEndpointManifest} from "@/schemas/MirrorNodeSchemas";
import {SingletonCache} from "@/utils/cache/base/SingletonCache";
import axios from "axios";

export class ClprEndpointManifestCache extends SingletonCache<ClprEndpointManifest> {

    public static readonly instance = new ClprEndpointManifestCache()

    //
    // Cache
    //

    protected async load(): Promise<ClprEndpointManifest> {
        const result = await axios.get<ClprEndpointManifest>(
            'api/v1/clpr/endpoint-manifest'
        )
        return result.data
    }
}
