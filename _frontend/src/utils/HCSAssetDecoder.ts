// SPDX-License-Identifier: Apache-2.0

import {decompress, init} from "@bokuweb/zstd-wasm"

export const MAX_HCS_ASSET_BYTES = 1024 * 1024

let zstdReady: Promise<void> | undefined

export async function decodeHCSAsset(compressed: Uint8Array, algo: string): Promise<Uint8Array | null> {
    if (algo === 'brotli') {
        const {BrotliStreamResultCode, createDecompressStream} = await import("brotli-compress")
        const stream = await createDecompressStream()
        try {
            // The stream reports NeedsMoreOutput when the destination capacity is insufficient.
            const result = stream.decompress(compressed, MAX_HCS_ASSET_BYTES)
            try {
                if (result.code !== BrotliStreamResultCode.ResultSuccess
                    || result.input_offset !== compressed.length) {
                    return null
                }
                return result.buf
            } finally {
                result.free()
            }
        } finally {
            stream.free()
        }
    }

    // zstd-wasm reads the first frame's declared size (which may be omitted) as the destination capacity,
    // and uses it to allocate its output buffer.
    // Check that the size, if present, is within acceptable bounds before calling the decoder.
    if (algo !== 'zstd' || !hasBoundedZstdFrameSize(compressed)) {
        return null
    }

    // When that size is absent, we instead bound the size of the output buffer using defaultHeapSize argument.
    if (zstdReady === undefined) {
        zstdReady = init()
    }
    await zstdReady
    return decompress(compressed, {defaultHeapSize: MAX_HCS_ASSET_BYTES})
}

// Parse the header of the first frame to decode the content size, if present, and check whether
// is it within acceptable bounds.
//
// Frame format: https://www.rfc-editor.org/rfc/rfc8878.html#section-3.1.1
//
// +--------------+-------------------+-------------------+---------------+------------------+
// | Magic number | Header descriptor | Window descriptor | Dictionary ID | Content size     |
// | 4 bytes      | 1 byte            | 0 or 1 byte       | 0/1/2/4 bytes | 0/1/2/4/8 bytes  |
// +--------------+-------------------+-------------------+---------------+------------------+
//
// The header descriptor sets the widths of the three following fields.
// A width of 0 means the field is omitted. Multi-byte fields are little-endian.

function hasBoundedZstdFrameSize(compressed: Uint8Array): boolean {
    const header = new DataView(compressed.buffer, compressed.byteOffset, compressed.byteLength)
    const zstdMagicNumber = 0xfd2fb528
    // At minimum: four magic bytes, one descriptor byte, and one more header byte.
    if (header.byteLength < 6 || header.getUint32(0, true) !== zstdMagicNumber) {
        return false
    }

    const frameHeaderDescriptor = header.getUint8(4)
    if ((frameHeaderDescriptor & 0x08) !== 0) { // Reserved bit 3 must be zero.
        return false
    }

    // After the descriptor come the window descriptor, dictionary ID, and content size.
    const singleSegment = (frameHeaderDescriptor & 0x20) !== 0 // Bit 5.
    const windowDescriptorBytes = singleSegment ? 0 : 1
    const dictionaryIdFlag = frameHeaderDescriptor & 0x03 // Bits 1–0.
    const dictionaryIdBytes = [0, 1, 2, 4][dictionaryIdFlag]
    const contentSizeOffset = 5 + windowDescriptorBytes + dictionaryIdBytes

    const contentSizeFlag = frameHeaderDescriptor >>> 6 // Bits 7–6.
    // Flag 0 means the content size is omitted, except in a single-segment frame.
    const contentSizeBytes = [singleSegment ? 1 : 0, 2, 4, 8][contentSizeFlag]
    if (header.byteLength < contentSizeOffset + contentSizeBytes) {
        return false
    }

    //  Content size is little-endian when it is multi-byte
    switch (contentSizeBytes) {
        case 0:
            return true // No declared size. The decoder uses defaultHeapSize.
        case 1:
            return header.getUint8(contentSizeOffset) <= MAX_HCS_ASSET_BYTES
        case 2:
            // The one-byte field covers sizes 0–255. The two-byte field stores
            // size minus 256, so its values 0–65535 represent sizes 256–65791.
            return header.getUint16(contentSizeOffset, true) + 256 <= MAX_HCS_ASSET_BYTES
        case 4:
            return header.getUint32(contentSizeOffset, true) <= MAX_HCS_ASSET_BYTES
        case 8:
            return header.getBigUint64(contentSizeOffset, true) <= BigInt(MAX_HCS_ASSET_BYTES)
        default:
            return false
    }
}
