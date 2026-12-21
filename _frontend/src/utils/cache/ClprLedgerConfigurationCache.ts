// SPDX-License-Identifier: Apache-2.0

import {ClprLedgerConfiguration} from "@/schemas/MirrorNodeSchemas";
import {SingletonCache} from "@/utils/cache/base/SingletonCache";
import axios from "axios";

export class ClprLedgerConfigurationCache extends SingletonCache<ClprLedgerConfiguration | null> {

    public static readonly instance = new ClprLedgerConfigurationCache()

    //
    // Cache
    //

    protected async load(): Promise<ClprLedgerConfiguration | null> {
        let result: ClprLedgerConfiguration | null
        try {
            const response = await axios.get<ClprLedgerConfiguration>(
                'api/v1/clpr/configuration'
            )
            result = response.data
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status == 404) {
                result = null
            } else {
                throw error
            }
        }

        return result
    }
}
