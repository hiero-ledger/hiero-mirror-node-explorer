// SPDX-License-Identifier: Apache-2.0

import {NameServiceProvider} from "@/utils/name_service/provider/NameServiceProvider";
import axios from "axios";

export class HNSProvider extends NameServiceProvider {

    private static readonly DOMAIN_EP_MAIN = `https://mainnet.resolver.hashgraph.name`;
    private static readonly DOMAIN_EP_TEST = `https://testnet.resolver.hashgraph.name`;

    //
    // Public
    //

    public constructor() {
        super("HNS", "Hashgraph Name Service", "https://www.hashgraph.name");
    }

    //
    // NameServiceProvider
    //

    public async resolve(name: string, network: string): Promise<string | null> {
        let result: string | null

        let hnsURL: string | null
        switch(network) {
            case "mainnet":
                hnsURL = HNSProvider.DOMAIN_EP_MAIN
                break
            case "testnet":
                hnsURL = HNSProvider.DOMAIN_EP_TEST
                break
            default:
                hnsURL = null
                break
        }
        if (hnsURL !== null) {
            const url = hnsURL + "/slds/domains?domain=" + name
            const r = await axios.get<{ account_id?: string }>(url)
            result = r.data.account_id ?? null
        } else {
            result = null
        }
        return result
    }
}
