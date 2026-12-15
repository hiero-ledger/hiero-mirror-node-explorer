// SPDX-License-Identifier: Apache-2.0

import {aliasToBase32, base32ToAlias, byteToHex, hexToByte} from "@/utils/B64Utils";

export class ChannelID {

    public readonly bytes: Uint8Array

    //
    // Public
    //

    public static parse(a: string): ChannelID | null {
        const bytes = hexToByte(a)
        return bytes !== null && bytes.length == 32 ? new ChannelID(bytes) : null
    }

    public toString(): string {
        return byteToHex(this.bytes)
    }

    //
    // Private
    //

    private constructor(bytes: Uint8Array) {
        this.bytes = bytes
    }

}
