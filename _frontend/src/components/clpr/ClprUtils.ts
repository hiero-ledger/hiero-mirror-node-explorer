// SPDX-License-Identifier: Apache-2.0

// Long hex ids are abbreviated as in 0x1a2b…3c4d; the full value is expected to be available elsewhere (tooltip)
export function shortenHex(value: string): string {
    return value.length > 14 ? value.slice(0, 6) + "…" + value.slice(-4) : value
}

// Pill color of the reply status of a message: only SUCCESS is a success
export function getReplyStatusLevel(replyStatus: string): "success" | "error" {
    return replyStatus === "SUCCESS" ? "success" : "error"
}

// Class of the table rows which do not route anywhere (no entity details to navigate to): see ClprTableFrame.vue.
// To be used with the row-class property of o-table, e.g. :row-class="row => rowClass(isClickable(row))"
export const CLPR_STATIC_ROW_CLASS = "clpr-static-row"

export function clprRowClass(clickable: boolean): string {
    return clickable ? "" : CLPR_STATIC_ROW_CLASS
}

// Size in bytes of the payload of a message: the length of its 0x-prefixed hex message_data
export function getMessageSize(message: { message_data: string | null }): number | null {
    return message.message_data !== null ? Math.max(message.message_data.length - 2, 0) / 2 : null
}

// "32 KB", "4 MB"...
export function formatBytes(bytes: number): string {
    let result: string
    if (bytes >= 1024 * 1024) {
        result = (bytes / (1024 * 1024)).toLocaleString() + " MB"
    } else if (bytes >= 1024) {
        result = (bytes / 1024).toLocaleString() + " KB"
    } else {
        result = bytes.toLocaleString() + " B"
    }
    return result
}
