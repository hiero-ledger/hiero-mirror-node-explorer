// SPDX-License-Identifier: Apache-2.0

import {ClprMessage, ClprMessagesResponse} from "@/schemas/MirrorNodeSchemas";
import axios from "axios";
import {KeyOperator, SortOrder, TableController} from "@/utils/table/TableController";
import {Router} from "vue-router";
import {AppStorage} from "@/AppStorage.ts";
import {Ref, ref} from "vue";

export class ClprMessageTableController extends TableController<ClprMessage, number> {

    //
    // Public
    //

    public readonly channelId: Ref<string | null>
    public readonly connectorId: Ref<string | null>

    public constructor(
        router: Router,
        defaultPageSize: number,
        channelId: Ref<string | null>,
        connectorId: Ref<string | null> = ref(null)
    ) {
        super(
            router,
            defaultPageSize,
            TableController.SLOW_REFRESH_PERIOD,
            TableController.SLOW_REFRESH_COUNT,
            100,
            AppStorage.CLPR_MESSAGE_TABLE_PAGE_SIZE_KEY
        );
        this.channelId = channelId
        this.connectorId = connectorId
        this.watchAndReload([this.channelId, this.connectorId, this.pageSize])
    }

    //
    // TableController
    //

    public async load(
        messageId: number | null,
        operator: KeyOperator,
        order: SortOrder,
        limit: number
    ): Promise<ClprMessage[] | null> {
        let result: ClprMessage[] | null

        if (this.channelId.value !== null) {
            const params = {} as {
                limit: number
                "connector.id": string | undefined
                "message.id": string | undefined
                order: string
            }
            params.limit = limit
            params.order = order
            if (this.connectorId.value !== null) {
                params["connector.id"] = this.connectorId.value
            }
            if (messageId !== null) {
                params["message.id"] = operator + ":" + messageId
            }
            const response = await axios.get<ClprMessagesResponse>(
                "api/v1/clpr/channels/" + this.channelId.value + "/messages", {params: params})
            result = response.data.messages ?? []
        } else {
            result = null
        }
        return result
    }

    public keyFor(row: ClprMessage): number {
        return row.message_id ?? -1
    }

    public stringFromKey(key: number): string {
        return key.toString()
    }

    public keyFromString(s: string): number | null {
        return Number(s)
    }
}
