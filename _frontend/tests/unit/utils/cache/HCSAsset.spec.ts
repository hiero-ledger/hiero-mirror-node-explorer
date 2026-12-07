// SPDX-License-Identifier: Apache-2.0

import {brotliCompressSync, constants, zstdCompressSync} from "node:zlib"
import {describe, expect, it} from "vitest"
import type {TopicMessage} from "@/schemas/MirrorNodeSchemas"
import {MAX_HCS_ASSET_BYTES} from "@/utils/HCSAssetDecoder"
import {HCSAsset} from "@/utils/cache/HCSAsset"

function assetMessages(compressed: Buffer): TopicMessage[] {
    const data = 'data:application/octet-stream;base64,' + compressed.toString('base64')
    const messages: TopicMessage[] = []
    for (let offset = 0; offset < data.length; offset += 700) {
        const content = data.slice(offset, offset + 700)
        const message = btoa(JSON.stringify({o: messages.length, c: content}))
        messages.push({message} as TopicMessage)
    }
    return messages
}

describe('HCS asset decoding', () => {
    it.each([
        {algo: 'brotli', compress: brotliCompressSync},
        {algo: 'zstd', compress: zstdCompressSync},
        {
            algo: 'zstd',
            compress: (content: Buffer) => zstdCompressSync(content, {
                params: {[constants.ZSTD_c_contentSizeFlag]: 0},
            }),
        },
    ])('enforces the output limit for $algo', async ({algo, compress}) => {
        const tooLarge = assetMessages(compress(Buffer.alloc(MAX_HCS_ASSET_BYTES + 1)))
        expect(await HCSAsset.reassemble(tooLarge, true, algo)).toBeNull()

        const atLimit = Buffer.alloc(MAX_HCS_ASSET_BYTES)
        const asset = await HCSAsset.reassemble(assetMessages(compress(atLimit)), true, algo)
        expect(asset?.content?.byteLength).toBe(MAX_HCS_ASSET_BYTES)
        const url = 'data:application/octet-stream;base64,' + atLimit.toString('base64')
        expect(asset?.getDataURL()).toBe(url)
        expect(asset?.getDataURL()).toBe(url)
    })

    it.each(['brotli', 'zstd'])('returns unavailable for truncated %s data', async (algo) => {
        expect(await HCSAsset.reassemble(assetMessages(Buffer.from([0x28, 0xb5])), true, algo)).toBeNull()
    })
})
