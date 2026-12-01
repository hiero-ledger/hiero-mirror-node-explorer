// SPDX-License-Identifier: Apache-2.0

// Values the Explorer derives from the CLPR API data. No threshold of the CLPR protocol is assumed: the mirror node
// does not publish any (minimum stake, ban threshold, in-flight quota).

import {ClprChannel, ClprChannelStatus, ClprConnectorRow, ClprConnectorStatus} from "@/schemas/MirrorNodeSchemas.ts";

// Messages sent from this ledger and not yet acknowledged by the peer
export function getChannelBacklog(channel: ClprChannel): number | null {
    return channel.next_message_id !== null && channel.acked_message_id !== null
        ? channel.next_message_id - 1 - channel.acked_message_id
        : null
}

// A channel whose backlog reaches this share of the max queue depth of this ledger is flagged as needing attention.
// This is a display choice, not a protocol value.
export const CLPR_ATTENTION_BACKLOG_RATIO = 0.8

// Order of the channel statuses where the worst come first
export const CLPR_STATUS_ORDER = [
    ClprChannelStatus.PAUSED,
    ClprChannelStatus.CLOSING,
    ClprChannelStatus.DRAINED,
    ClprChannelStatus.ACTIVE,
    ClprChannelStatus.CLOSED
]

export function channelNeedsAttention(channel: ClprChannel, maxQueueDepth: number | null): boolean {
    const backlog = getChannelBacklog(channel)
    return channel.status === ClprChannelStatus.PAUSED
        || channel.status === ClprChannelStatus.CLOSING
        || channel.status === ClprChannelStatus.DRAINED
        || (maxQueueDepth !== null && backlog !== null && backlog >= CLPR_ATTENTION_BACKLOG_RATIO * maxQueueDepth)
}

export enum ClprConnectorState {
    PENDING = "Pending",           // registered, not completed yet
    ACTIVE = "Active",
    BANNED = "Banned",             // deleted, without stake recipient
    DEREGISTERED = "Deregistered", // deleted, with a stake recipient
}

// Read directly from the connector record: a ban deletes the connector without any stake recipient, whereas a
// voluntary deregistration records one.
export function getConnectorState(row: ClprConnectorRow): ClprConnectorState {
    let result: ClprConnectorState
    switch (row.status) {
        case ClprConnectorStatus.PENDING:
            result = ClprConnectorState.PENDING
            break
        case ClprConnectorStatus.ACTIVE:
            result = ClprConnectorState.ACTIVE
            break
        default:
            result = "stake_recipient_id" in row && row.stake_recipient_id !== null
                ? ClprConnectorState.DEREGISTERED
                : ClprConnectorState.BANNED
            break
    }
    return result
}
