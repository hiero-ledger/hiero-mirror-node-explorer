// SPDX-License-Identifier: Apache-2.0

export function parseNftSerialNumber(serial: string | null): number | null {
    const value = Number(serial)
    return Number.isSafeInteger(value) && value > 0 && String(value) === serial ? value : null
}
