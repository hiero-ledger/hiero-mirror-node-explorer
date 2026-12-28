// SPDX-License-Identifier: Apache-2.0

import {afterEach, beforeEach, describe, expect, test} from "vitest";
import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import {Transaction, TransactionType} from "@/schemas/MirrorNodeSchemas";
import {EntityDescriptor} from "@/utils/EntityDescriptor";
import {AccountByIdCache} from "@/utils/cache/AccountByIdCache";
import {ContractByIdCache} from "@/utils/cache/ContractByIdCache";
import {TokenInfoCache} from "@/utils/cache/TokenInfoCache";

describe("EntityDescriptor", () => {
    const entityId = "0.0.359"
    let mock: MockAdapter

    beforeEach(() => {
        mock = new MockAdapter(axios as any)
        mock.onGet("api/v1/contracts/" + entityId).reply(404)
        mock.onGet("api/v1/accounts/" + entityId).reply(404)
    })

    afterEach(() => {
        mock.restore()
        AccountByIdCache.instance.forget(entityId)
        ContractByIdCache.instance.forget(entityId)
        TokenInfoCache.instance.forget(entityId)
    })

    test("Ethereum transaction uses an unlinked descriptor when the token is missing", async () => {
        mock.onGet("api/v1/tokens/" + entityId).reply(404)

        const transaction = {name: TransactionType.ETHEREUMTRANSACTION, entity_id: entityId} as Transaction
        expect(await EntityDescriptor.makeEntityDescriptor(transaction)).toEqual({
            label: "Entity ID",
            routeName: null,
        })
    })

    test("Contract call uses an unlinked descriptor when the token is missing", async () => {
        mock.onGet("api/v1/tokens/" + entityId).reply(404)

        const transaction = {name: TransactionType.CONTRACTCALL, entity_id: entityId} as Transaction
        expect(await EntityDescriptor.makeEntityDescriptor(transaction)).toEqual({
            label: "Contract ID",
            routeName: null,
        })
    })

    test("Ethereum transaction links to token details when the token exists", async () => {
        mock.onGet("api/v1/tokens/" + entityId).reply(200, {token_id: entityId})

        const transaction = {name: TransactionType.ETHEREUMTRANSACTION, entity_id: entityId} as Transaction
        expect(await EntityDescriptor.makeEntityDescriptor(transaction)).toEqual({
            label: "Token ID",
            routeName: "TokenDetails",
        })
    })

    test("Contract call links to token details when the token exists", async () => {
        mock.onGet("api/v1/tokens/" + entityId).reply(200, {token_id: entityId})

        const transaction = {name: TransactionType.CONTRACTCALL, entity_id: entityId} as Transaction
        expect(await EntityDescriptor.makeEntityDescriptor(transaction)).toEqual({
            label: "Token ID",
            routeName: "TokenDetails",
        })
    })
})
