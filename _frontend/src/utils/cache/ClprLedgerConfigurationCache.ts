// SPDX-License-Identifier: Apache-2.0

import {ClprLedgerConfiguration} from "@/schemas/MirrorNodeSchemas";
import {SingletonCache} from "@/utils/cache/base/SingletonCache";
import axios from "axios";

export class ClprLedgerConfigurationCache extends SingletonCache<ClprLedgerConfiguration> {

    public static readonly instance = new ClprLedgerConfigurationCache()

    //
    // Cache
    //

    protected async load(): Promise<ClprLedgerConfiguration> {
        const result = await axios.get<ClprLedgerConfiguration>(
            'api/v1/clpr/configuration'
        )
        return result.data
    }
}
