// SPDX-License-Identifier: Apache-2.0

// Long hex ids are abbreviated as in 0x1a2b…3c4d; the full value is expected to be available elsewhere (tooltip)
export function shortenHex(value: string): string {
    return value.length > 14 ? value.slice(0, 6) + "…" + value.slice(-4) : value
}

// Size in bytes of the payload of a message: the length of its 0x-prefixed hex message_data
export function getMessageSize(message: { message_data: string | null }): number | null {
    return message.message_data !== null ? Math.max(message.message_data.length - 2, 0) / 2 : null
}
