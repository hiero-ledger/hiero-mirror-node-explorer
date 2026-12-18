// SPDX-License-Identifier: Apache-2.0

import axios from 'axios';
import {EntityCache, EntityLookup} from './base/EntityCache';
import {ClprMessage, ClprMessagesResponse} from '@/schemas/MirrorNodeSchemas.ts';
import {computed, Ref} from "vue";

export class ClprMessageByIdCache extends EntityCache<string, ClprMessage | null> {
    public static readonly instance = new ClprMessageByIdCache()

    //
    // Cache
    //

    public makeMessageLookup(
        channelId: Ref<string | null>,
        messageId: Ref<string | null>,
    ): EntityLookup<string, ClprMessage | null> {
        const key = computed(() => {
            let result: string | null
            if (channelId.value !== null && messageId.value !== null) {
                result = channelId.value + "---" + messageId.value
            } else {
                result = null
            }
            return result
        })
        return this.makeLookup(key)
    }

    protected async load(channelAndMessageId: string): Promise<ClprMessage | null> {
        let result: ClprMessage | null
        const [channelId, messageId, ...extra] = channelAndMessageId.split("---")
        if (extra.length !== 0) {
            result = null
        } else {
            const params = {
                'message.id': messageId,
            }
            try {
                const response = await axios.get<ClprMessagesResponse>(
                    `api/v1/clpr/channels/${channelId}/messages`,
                    {params}
                )
                const messages = response.data.messages
                const message = messages?.length === 1 ? messages[0] : null
                result = message && message.message_id === Number(messageId) ? message : null
            } catch (error) {
                if (axios.isAxiosError(error) && error.response?.status == 404) {
                    result = null
                } else {
                    throw error
                }
            }
        }
        return result
    }
}
