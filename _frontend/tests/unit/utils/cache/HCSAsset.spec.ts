// SPDX-License-Identifier: Apache-2.0

import {brotliCompressSync, constants, zstdCompressSync, zstdDecompressSync} from "node:zlib"
import {decompress} from "@bokuweb/zstd-wasm"
import {beforeEach, describe, expect, it, vi} from "vitest"
import type {TopicMessage} from "@/schemas/MirrorNodeSchemas"
import {MAX_HCS_ASSET_BYTES} from "@/utils/HCSAssetDecoder"
import {HCSAsset} from "@/utils/cache/HCSAsset"

// The global setup imports the asset cache before this spec installs its mock.
vi.hoisted(() => vi.resetModules())

// Exercise the real frame header with Node's zstd codec in place of the WASM decoder.
vi.mock("@bokuweb/zstd-wasm", () => ({
    init: vi.fn().mockResolvedValue(undefined),
    decompress: vi.fn<typeof decompress>((compressed, options) =>
        new Uint8Array(zstdDecompressSync(compressed, {maxOutputLength: options?.defaultHeapSize}))),
}))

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
    beforeEach(() => {
        vi.mocked(decompress).mockClear()
    })

    it.each([
        {name: 'Brotli', algo: 'brotli', compress: brotliCompressSync, rejectsBeforeZstdDecode: false},
        {name: 'zstd with a declared size', algo: 'zstd', compress: zstdCompressSync, rejectsBeforeZstdDecode: true},
        {
            name: 'zstd without a declared size',
            algo: 'zstd',
            compress: (content: Buffer) => zstdCompressSync(content, {
                params: {[constants.ZSTD_c_contentSizeFlag]: 0},
            }),
            rejectsBeforeZstdDecode: false,
        },
    ])('enforces the output limit for $name', async ({algo, compress, rejectsBeforeZstdDecode}) => {
        const oversizedContent = compress(Buffer.alloc(MAX_HCS_ASSET_BYTES + 1))
        const tooLarge = assetMessages(oversizedContent)
        expect(await HCSAsset.reassemble(tooLarge, true, algo)).toBeNull()
        if (rejectsBeforeZstdDecode) {
            expect(decompress).not.toHaveBeenCalled()
        } else if (algo === 'zstd') {
            expect(decompress).toHaveBeenCalledWith(
                new Uint8Array(oversizedContent), {defaultHeapSize: MAX_HCS_ASSET_BYTES},
            )
        }

        const atLimit = Buffer.alloc(MAX_HCS_ASSET_BYTES)
        const asset = await HCSAsset.reassemble(assetMessages(compress(atLimit)), true, algo)
        expect(asset?.content?.byteLength).toBe(MAX_HCS_ASSET_BYTES)
        const url = 'data:application/octet-stream;base64,' + atLimit.toString('base64')
        expect(asset?.getDataURL()).toBe(url)
        expect(asset?.getDataURL()).toBe(url)
    })

    it('returns unavailable when the Brotli payload is truncated', async () => {
        const compressed = brotliCompressSync(Buffer.from('HCS asset content'))
        const truncated = compressed.subarray(0, -1)
        expect(await HCSAsset.reassemble(assetMessages(truncated), true, 'brotli')).toBeNull()
    })

    it('returns unavailable when the zstd decoder rejects a truncated payload', async () => {
        const compressed = zstdCompressSync(Buffer.from('HCS asset content'))
        const truncated = compressed.subarray(0, -1)
        // Node's zstd decoder can return partial output for truncated input.
        vi.mocked(decompress).mockImplementationOnce(() => {
            throw new Error('Truncated zstd payload')
        })
        expect(await HCSAsset.reassemble(assetMessages(truncated), true, 'zstd')).toBeNull()
        expect(decompress).toHaveBeenCalledOnce()
    })

    it('returns unavailable when a valid Brotli stream has trailing bytes', async () => {
        const compressed = brotliCompressSync(Buffer.from('HCS asset content'))
        const withTrailingBytes = Buffer.concat([compressed, Buffer.from([0x00, 0x01])])
        expect(await HCSAsset.reassemble(assetMessages(withTrailingBytes), true, 'brotli')).toBeNull()
    })
})
