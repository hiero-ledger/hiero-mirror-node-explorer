// SPDX-License-Identifier: Apache-2.0

import {TopicMessage} from "@/schemas/MirrorNodeSchemas";
import {base64Decode, base64Encode, byteToHex} from "@/utils/B64Utils.ts";
import {decodeHCSAsset, MAX_HCS_ASSET_BYTES} from "@/utils/HCSAssetDecoder.ts";
import {HCSAssetFragment} from "@/utils/HCSAssetFragment.ts";
import {getDataURLType} from "@/utils/URLUtils.ts";

export class HCSAsset {
    private dataURL: string | null = null

    protected constructor(
        public readonly type: string | null,            // MIME type
        public readonly content: Uint8Array | null,
        public readonly hash: string | null,            // SHA-256 in hexa
    ) {
    }

    public getDataURL(): string | null {
        if (this.dataURL === null && this.type !== null && this.content !== null
            && this.content.length <= MAX_HCS_ASSET_BYTES) {
            this.dataURL = `data:${this.type};base64,${base64Encode(this.content)}`
        }
        return this.dataURL
    }

    public static isCompressionAlgoSupported(algo: string): boolean {
        return algo === 'zstd' || algo === 'brotli'
    }

    public static async reassemble(messages: TopicMessage[], assetComplete: boolean, algo: string = 'zstd'): Promise<HCSAsset | null> {
        let result: HCSAsset | null

        const fragments: HCSAssetFragment[] = []
        for (const m of messages) {
            const fragment = HCSAssetFragment.parse(m)
            if (fragment !== null) {
                fragments.push(fragment)
            }
        }
        if (fragments.length >= 1 && this.isCompressionAlgoSupported(algo)) {
            fragments.sort((a, b) => a.index - b.index)
            let assembledContent = ""
            for (const f of fragments) {
                assembledContent += f.content
            }
            if (fragments[0].index === 0) {
                // Extract the mime type
                const assetType = getDataURLType(assembledContent)
                if (assetComplete) {
                    // Skip the data prefix
                    assembledContent = assembledContent.substring(assembledContent.indexOf(',') + 1)
                    try {
                        const content = await decodeHCSAsset(base64Decode(assembledContent), algo)
                        if (content === null) {
                            return null
                        }
                        const assetHash = await window.crypto.subtle.digest("SHA-256", content as BufferSource)
                        result = new HCSAsset(assetType, content, byteToHex(new Uint8Array(assetHash)))
                    } catch {
                        return null
                    }
                } else { // asset is incomplete
                    result = new HCSAsset(assetType, null, null)
                }
            } else { // asset is incomplete, and we do not hold its first fragment -- it is unusable
                result = null
            }
        } else {
            result = null
        }
        return Promise.resolve(result)
    }
}
