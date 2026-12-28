// SPDX-License-Identifier: Apache-2.0

import {Transaction, TransactionType} from "@/schemas/MirrorNodeSchemas";
import {ContractByIdCache} from "@/utils/cache/ContractByIdCache";
import {AccountByIdCache} from "@/utils/cache/AccountByIdCache";
import {TokenInfoCache} from "@/utils/cache/TokenInfoCache.ts";

export class EntityDescriptor {

    static DEFAULT_ENTITY_DESCRIPTOR = new EntityDescriptor("Entity ID", null)

    constructor(
        readonly label: string,
        readonly routeName: string | null
    ) {
    }

     
    static async makeEntityDescriptor(row: Transaction | null): Promise<EntityDescriptor> {
        let result: EntityDescriptor
        if (row !== null) {
            switch (row.name) {

                case TransactionType.CONSENSUSCREATETOPIC:
                case TransactionType.CONSENSUSUPDATETOPIC:
                case TransactionType.CONSENSUSDELETETOPIC:
                case TransactionType.CONSENSUSSUBMITMESSAGE:
                    result = new EntityDescriptor("Topic ID", "TopicDetails")
                    break;

                case TransactionType.ETHEREUMTRANSACTION:
                    if (row.entity_id && await ContractByIdCache.instance.lookup(row.entity_id)) {
                        result = new EntityDescriptor("Contract ID", "ContractDetails")
                    } else if (row.entity_id && await AccountByIdCache.instance.lookup(row.entity_id)) {
                        result = new EntityDescriptor("Account ID", "AccountDetails")
                    } else if (row.entity_id && await TokenInfoCache.instance.lookup(row.entity_id)) {
                        result = new EntityDescriptor("Token ID", "TokenDetails")
                    } else {
                        result = EntityDescriptor.DEFAULT_ENTITY_DESCRIPTOR
                    }
                    break;

                case TransactionType.CONTRACTCALL:
                    if (row.entity_id && await ContractByIdCache.instance.lookup(row.entity_id)) {
                        result = new EntityDescriptor("Contract ID", "ContractDetails")
                    } else if (row.entity_id && await TokenInfoCache.instance.lookup(row.entity_id)) {
                        result = new EntityDescriptor("Token ID", "TokenDetails")
                    } else {
                        result = new EntityDescriptor("Contract ID", null)
                    }
                    break;

                case TransactionType.CONTRACTDELETEINSTANCE:
                case TransactionType.CONTRACTCREATEINSTANCE:
                case TransactionType.CONTRACTUPDATEINSTANCE:
                    result = new EntityDescriptor("Contract ID", "ContractDetails")
                    break;

                case TransactionType.CRYPTOADDLIVEHASH:
                case TransactionType.CRYPTOCREATEACCOUNT:
                case TransactionType.CRYPTODELETE:
                case TransactionType.CRYPTOUPDATEACCOUNT:
                case TransactionType.CRYPTODELETELIVEHASH:
                case TransactionType.CRYPTOTRANSFER:
                case TransactionType.TOKENASSOCIATE:
                case TransactionType.TOKENDISSOCIATE:
                case TransactionType.CRYPTOAPPROVEALLOWANCE:
                case TransactionType.CRYPTODELETEALLOWANCE:
                case TransactionType.TOKENGRANTKYC:
                case TransactionType.TOKENREVOKEKYC:
                case TransactionType.TOKENFREEZE:
                case TransactionType.TOKENUNFREEZE:
                case TransactionType.TOKENREJECT:
                case TransactionType.NODECREATE:
                    result = new EntityDescriptor("Account ID", "AccountDetails")
                    break;

                case TransactionType.FILECREATE:
                case TransactionType.FILEDELETE:
                case TransactionType.FILEAPPEND:
                case TransactionType.FILEUPDATE:
                case TransactionType.FREEZE:
                    result = new EntityDescriptor("File ID", null);
                    break;

                case TransactionType.SCHEDULECREATE:
                case TransactionType.SCHEDULEDELETE:
                case TransactionType.SCHEDULESIGN:
                    result = new EntityDescriptor("Schedule ID", "ScheduleDetails");
                    break;

                case TransactionType.TOKENAIRDROP:
                case TransactionType.TOKENBURN:
                case TransactionType.TOKENCANCELAIRDROP:
                case TransactionType.TOKENCLAIMAIRDROP:
                case TransactionType.TOKENCREATION:
                case TransactionType.TOKENDELETION:
                case TransactionType.TOKENUPDATE:
                case TransactionType.TOKENUPDATENFTS:
                case TransactionType.TOKENFEESCHEDULEUPDATE:
                case TransactionType.TOKENMINT:
                case TransactionType.TOKENPAUSE:
                case TransactionType.TOKENUNPAUSE:
                case TransactionType.TOKENWIPE:
                    result = new EntityDescriptor("Token ID", "TokenDetails");
                    break;

                // Remaining transaction types not listed here (they all get the default descriptor)
                default:
                    result = EntityDescriptor.DEFAULT_ENTITY_DESCRIPTOR;
                    break;
            }
        } else {
            result = EntityDescriptor.DEFAULT_ENTITY_DESCRIPTOR;
        }
        return Promise.resolve(result)
    }
}
