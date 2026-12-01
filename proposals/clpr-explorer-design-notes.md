# **CLPR Support in Mirror Node Explorer: Design Notes**

# 1.0 Objective

Enhance the Hiero Mirror Node Explorer to support HIP-1535 CLPR (Cross Ledger Protocol), including:

- Channels
- Connectors
- Messages
- Ledger configuration and endpoint manifest

The implementation is based on the CLPR REST API of the mirror node (`/api/v1/clpr/...`, see the mirror node CLPR
design doc on `main`), and follows the existing explorer UX patterns:

- Top-level tab with sub-tabs
- Table views
- Detail pages, with sub-tabs where needed

It is aligned with the marketing proposal ([clpr-explorer-proposal.md](clpr-explorer-proposal.md) and its mockup), apart
from the points listed in 12.0.

Design principles:

- **No fan-out.** The API only allows querying messages and connectors within one channel. No view or search issues
  one request per channel to aggregate or look up across channels: every view works from the channels list (paged), or
  from a single channel.
- **Only what the API provides.** Nothing is shown that the API cannot supply or the Explorer cannot derive from it. In
  particular, no threshold of the CLPR protocol is assumed (minimum stake, ban threshold, in-flight quota): the mirror
  node does not publish any.
- **Deterministic routing.** The Explorer only routes where the destination can be resolved from the API.

Every displayed value has one of three sources, used as a legend in this document:

| Tag | Source |
| --- | --- |
| **[API]** | A field of a REST API response, shown as is |
| **[CONST]** | A constant held in the Explorer (code or configuration) |
| **[DERIVED]** | A computation on [API] data, or on [API] and [CONST] data |

# 2.0 New Transaction Types

CLPR introduces new transaction types which the explorer has to recognize so they can be properly labeled and added as filtering options.

There is **no specific rendering** of the content of these transactions:
- The transaction details show the generic transaction information (identifier, result, timestamps, payer, fees,
  transfers), as for any type without a dedicated rendering.
- The content summary of transaction tables stays empty for these types.
- The only addition is a **cross-link** in the transaction details of `ClprCompleteChannel` transactions, to **the
  channel**. It is shown when the channel can be resolved:
  - found through `/clpr/channels?timestamp=eq:{timestamp}` which returns at most one channel
  - not shown for a failed transaction, nor once a closed channel has been reactivated
- No other cross-navigation is available from transactions to CLPR entities.

| Type | Label                     | Purpose |
| --- |---------------------------| --- |
| `ClprUpdateLedgerConfiguration` | CLPR UPDATE CONFIGURATION | Updates the ledger configuration |
| `ClprRegisterChannel` | CLPR REGISTER CHANNEL     | First phase of a channel registration (commitment) |
| `ClprCompleteChannel` | CLPR COMPLETE CHANNEL     | Completes a channel registration: the channel becomes active |
| `ClprCloseChannel` | CLPR CLOSE CHANNEL        | Closes a channel |
| `ClprSubmitBundle` | CLPR SUBMIT BUNDLE        | Carries the peer's messages and acknowledgements into this ledger |
| `ClprRegisterConnector` | CLPR REGISTER CONNECTOR   | First phase of a connector registration (commitment) |
| `ClprCompleteConnector` | CLPR COMPLETE CONNECTOR   | Completes a connector registration |
| `ClprDeregisterConnector` | CLPR DEREGISTER CONNECTOR | Deregisters a connector |
| `ClprMaintenance` | CLPR MAINTENANCE          | System-initiated: ledger configuration and endpoint manifest updates |

# 3.0 Explorer Structure & Routes

## 3.1 Top-Level Navigation

A new top-level tab **CLPR**, placed after Topics, with the following sub-tabs. Only Channels has sub-tabs of its own:

CLPR

├── **Overview** (default)

├── **Channels**

│   ├── All (default)

│   ├── By Chain

│   └── Pending

└── **Configuration**

Messages and Connectors live under their channel, since the API only queries them within one channel: there is no
ledger-wide Messages or Connectors tab.

The tab and every CLPR route are enabled per network by a new setting `enableClpr` of the network configuration (next
to `enableStaking`, `enableWallet`...), which defaults to `false`. When it is off, the tab is hidden and the CLPR routes
lead to the page not found.

## 3.2 Routes

| Route | Content |
| --- | --- |
| `/{network}/clpr` | Overview (default sub-tab) |
| `/{network}/clpr/channels` | Channels, All sub-tab |
| `/{network}/clpr/channels/by-chain` | Channels, By Chain sub-tab |
| `/{network}/clpr/channels/pending` | Channels, Pending sub-tab |
| `/{network}/clpr/chain/{chainId}` | Peer Chain page |
| `/{network}/clpr/channel/{channelId}` | Channel details |
| `/{network}/clpr/channel/{channelId}/connector/{connectorId}` | Connector details |
| `/{network}/clpr/channel/{channelId}/message/{timestamp}/{messageId}` | Message details |
| `/{network}/clpr/configuration` | Configuration |

Entity identity, driven by the API:

- **Channel:** `channelId` (`channel.id=eq:`).
- **Connector:** `channelId` + `connectorId`, since connectors are only queryable per channel. The route is nested under
  its channel.
- **Message:** `channelId` + `messageId`, with the **timestamp** carried in the route. The messages API requires a
  `timestamp`, has no `message.id` filter, and several messages dispatched by one bundle share a timestamp. The page
  queries `timestamp=eq:{timestamp}` and selects the row with the message id.
- **Peer chain:** the chain id (CAIP-2), percent-encoded in the route.

Note:

- Detail pages, the Peer Chain page and the Channels sub-tabs replace the content of the Channels tab, which stays
  highlighted: a click on it returns to the channels. Their breadcrumb reads `Channels › {peer chain} › Channel`,
  `Channels › {channel} › Connector`...
- Sub-tabs inside detail pages are local to the page (not routes).

## 3.3 Table Conventions

- Remain consistent with the existing Explorer convention for tables:
  - A click everywhere in a row routes to the entity details
  - (Hence) there is **no link inside table cells**.
- Rows without a destination are not clickable, and look different from the clickable ones (arrow cursor, no hover
  highlight, muted text): pending channels and pending connectors, which have no channel id or connector id yet.
- The page pagination buttons are hidden when everything fits in one page, and the page size selector is
  hidden when there are fewer rows than its smallest option.
- Status-like values (channel status, connector state, message type, reply status) are shown as colored pills. The
  message type uses the network pill style, as the transaction type does.
- Long hexa ids are abbreviated (`0x1a2b…3c4d`), with the full value available on hover or copy.

## 3.4 Untrusted Values

Chain ids, message data, senders and target applications originate outside this ledger, and the creator of a channel
chooses its chain id. They are displayed as plain text or hexa, never as markup or links, and chain ids are
percent-encoded in routes and API paths.

# 4.0 Sub-tab Views

## 4.1 Overview

**Header Content:**

Cross Ledger Protocol on this network: which networks it is connected to, how healthy those connections are, and how much
traffic they carry.

The page has four blocks.

### Search

A box to search a channel (see 6.0).

### Ecosystem at a Glance

| Tile | Value | Source |
| --- | --- | --- |
| Connected networks | Distinct peer chains with at least one ACTIVE channel (claimed, not verified) | [DERIVED] from channels |
| Channels | Active / total (channels with an id) | [DERIVED] from channels |
| Messages sent | Sum over the channels of `next_message_id − 1`: every message this ledger queued (Data, Responses, Control) | [DERIVED] |
| Messages received | Sum of `received_message_id`: the peer's messages this ledger processed | [DERIVED] |

All-time totals from the channel counters, not rates: the mirror node has no endpoint for the activity over time.

### Connected Networks

| Network | Channels (active / total) | Status mix | Messages sent / received |
| --- | --- | --- | --- |

One row per peer chain, busiest first, with its name from a curated list [CONST] (the raw chain id when absent). A click on
a row routes to the Peer Chain page. Networks are shown as claimed, not verified. The connector counts and the last
message time per network are not shown: they would need a query per channel.

### Network Health

- A stacked bar of the channels by status.
- **Needs attention**: the channels which are paused, closing or drained, or whose backlog reaches 80% of this ledger's
  max queue depth (a display choice [CONST], not a protocol value). At most 10, worst first (by status, then by backlog).
  Rows route to the channel.

  | Channel | Peer Chain | Status | Backlog | Status Since |
  | --- | --- | --- | --- | --- |

  **Status Since** is the start of the current record of the channel (`timestamp.from`): counter-only updates do not start
  a new one, so for a paused or closing channel it is when it entered that status.
- Two lines linking to the Configuration tab: the configuration in effect (since when, max queue depth), and the endpoint
  manifest (version, endpoint count, last update).

Cost: one pass over the channels list (`limit=100` per page, capped to a number of pages, with the totals labeled
"partial" beyond), plus one read of the configuration and one of the manifest. Nothing is queried channel by channel.

## 4.2 Channels

### All (default)

Header controls: status selector (`STATUS: ALL`, PENDING, ACTIVE, PAUSED, CLOSING, DRAINED, CLOSED), applied by the API,
and peer chain selector (`PEER CHAIN: ALL`), applied by the Explorer.

| Channel ID | Peer Chain | Status | Verifier Contract | Backlog | Ownership Commitment | Created |
| --- | --- | --- | --- | --- | --- | --- |

- **Channel ID / Peer Chain** – `channel_id`, `chain_id` (CAIP-2)
- **Status** – `status`
- **Verifier Contract** – `verifier_contract_id` (none for a built-in verifier)
- **Backlog** – [DERIVED] `next_message_id − 1 − acked_message_id`
- **Ownership Commitment** – `ownership_commitment`, the only identifier of a pending channel
- **Created** – `created_timestamp`

Without a status filter, the API returns both completed and pending channels: with `STATUS: ALL`, pending channels are
listed along with the others, in creation order. A pending channel (`status=PENDING`) has no channel id, peer chain,
verifier or backlog, and its row is not clickable. Other rows route to the channel details. The views which need a channel
only consider the channels which have an id.

API: `/clpr/channels` (`status`, `timestamp`, `limit`, `order`). The peer chain is not filterable.

### By Chain

| Peer Chain ID | Channels | Active | Peer Explorer |
| --- | --- | --- | --- |

Channels grouped by the peer chain they claim to connect to, by the Explorer, over the channels list. The peer explorer
(name, from a curated list [CONST]) is plain text. A click on a row routes to the Peer Chain page.

### Pending

| Ownership Commitment | Committed | Age |
| --- | --- | --- |

The pending channel registrations (`status=PENDING`), newest first. Rows are not clickable: there is no detail page.
Pending connector registrations are shown on their channel (5.1).

### Peer Chain Page

Route `/{network}/clpr/chain/{chainId}`. The channels of that peer chain, with a status filter, filtered by the Explorer over
the channels list (the mirror node has no per-chain endpoint), with the caveat that the chain is claimed, not verified.

## 4.3 Configuration

### Ledger Configuration (API: `/clpr/configuration`)

Chain ID, CLPR service address, protocol version, throttles (max messages per bundle, max message payload, max gas per
message, max queue depth, max sync size, max local endpoints, max peer endpoints), initial trust anchor (and its id), and
last update. All [API].

### Endpoint Manifest (API: `/clpr/endpoint-manifest`)

Version, last update, and the list of service endpoints (`ip:port`). On Hiero the manifest follows the consensus roster.
No node, account or certificate is returned, so the rows are not clickable.

Both cards have a **View as of** control: the API returns the latest one, or, with `timestamp`, the one in effect at a past
time. There is no list of past versions.

# 5.0 Detail Pages

## 5.1 Channel Details

Route: `/{network}/clpr/channel/{channelId}`

**Header:** `Channel {id}` with the status pill, and a **View as of** control: the API returns the record of the channel
with `channel.id`, and, with `timestamp`, the one in effect at that time. A banner reminds that a past record is shown (status,
queue counters and trust anchor), not affecting the messages and connectors below. The counters of a past record are those
stored with it: counter-only updates do not start a new record.

**Sub-tabs:** Summary, Messages, Connectors, Verifier & Trust.

### Summary

| Card | Content |
| --- | --- |
| Overview | Channel ID, Peer Chain ID (link to the Peer Chain page), Status (since `timestamp.from`), Verifier Contract (link), Trust Anchor, Created |
| Queues | Next Message ID, Acknowledged Through, Outbound Backlog [DERIVED], Received Through (peer message id) |
| Peer | Peer Throttles (one line), Peer Endpoint Manifest (version, endpoints), or "not yet received" |
| Closing Progress | CLOSING or DRAINED channels only: Status Since, Outbound Messages Left [DERIVED] |

Queues and Peer are displayed side by side on extra large screens. The peer throttles and manifest are the channel's
`peer_throttles` and `endpoint_manifest`: what this ledger knows about the other side, distinct from this ledger's own
configuration and manifest (4.3).

### Messages

This ledger's outbound queue for the channel, newest first: the Data messages its applications sent, the Responses it
generated for the inbound Data messages, and Control messages. Inbound Data messages are not stored, but the Response for
each one is.

Header controls: `TYPES: ALL`, `CONNECTORS: ALL` (applied by the API), `ACKNOWLEDGED: ALL` (applied by the Explorer, on the
loaded window).

| ID | Type | Sender | Target | Connector | Reply Status | Replies To | Acknowledged | Size | Time |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

- **ID** – `message_id`, unique within the channel
- **Type** – DATA, RESPONSE or CONTROL
- **Sender / Target / Connector** – `sender`, `target_application`, `connector_id` (Data messages only)
- **Reply Status** – `reply_status`, set on Response messages
- **Replies To** – `reply_to_message_id`: the peer message a Response answers (a peer message: not linked)
- **Acknowledged** – tick if the peer has acknowledged the message (`acknowledged`, computed by the API)
- **Size** – [DERIVED] length of `message_data`
- **Time** – `timestamp`

The API requires a timestamp window on every messages query, with a maximum width. The tab shows the most recent window
and offers **Load older** to extend it. Clicking a row routes to the message details.

### Connectors

Header control: status selector (ACTIVE by default, PENDING, DELETED), applied by the API.

| Connector ID | Contract | Locked Stake | Balance | In-flight | Slashes | State | Created |
| --- | --- | --- | --- | --- | --- | --- | --- |

- **Connector ID / Contract** – `connector_id`, `connector_contract_id`
- **Locked Stake / In-flight / Slashes** – `locked_stake` (tinybars, in ℏ), `in_flight_message_count`, `slash_count`: current
  values, not shown against a limit, since the mirror node does not publish one
- **Balance** – the balance of the connector contract, from the existing accounts API (one lookup per displayed row)
- **State** – [DERIVED] from `status` and `stake_recipient_id`: Pending, Active, Banned (deleted, without stake recipient) or
  Deregistered (deleted, with one)
- **Created** – `created_timestamp`

The pending list (`status=PENDING`) shows the commitment and the registration time only: a pending connector has no
connector id nor contract yet, and its rows are not clickable. Other rows route to the connector details.

### Verifier & Trust

| Card | Content |
| --- | --- |
| Verifier on this ledger | Verifier Contract (link), Contract Name (Sourcify, if verified), Code Fingerprint, Upgradeability (proxy detection), Admin Key; or "None recorded" and the fingerprint for a built-in verifier |
| Paired Network | The peer chain (link), Peer Explorer [CONST], Peer Verifier Contract (not recorded on this ledger) |
| Trust Anchor | Trust Anchor, Trust Anchor ID |
| Running Hashes | Outbound (after message N) and inbound (after peer message N) running hashes |

The contract name, upgradeability and admin key come from the existing contract APIs (contract lookup, Sourcify, proxy
detection of the Explorer). The verifier is fixed for the life of the channel: facts for vetting it, not a verdict.

## 5.2 Connector Details

Route: `/{network}/clpr/channel/{channelId}/connector/{connectorId}`

**Header:** `Connector {id}` with the state pill, and a **View as of** control (`connector.id` with `timestamp`).

**Sub-tabs:** Summary, Messages (the channel messages of 5.1 filtered on this connector, with the acknowledged filter).

### Summary

| Card | Content |
| --- | --- |
| Overview | Connector ID, Channel (link), Connector Contract (link), Admin Key, State [DERIVED] (and the stake recipient, if deleted), Created, Last Changed (`timestamp.from`) |
| Limits | Locked Stake, Spendable Balance (balance of the connector contract), Slashes, In-flight Messages (with a link to the unacknowledged messages of the Messages sub-tab), Messages last 7 days [DERIVED] |

The two cards are displayed side by side (2/3, 1/3) on extra large screens. For a deleted connector, a note explains
that the page shows the record kept by the mirror node, and how a ban differs from a deregistration. The 7-day count is
computed by the Explorer from the channel messages filtered on the connector.

## 5.3 Message Details

Route: `/{network}/clpr/channel/{channelId}/message/{timestamp}/{messageId}`

**Header:** `Message {id}`, with the type pill and the acknowledged pill.

**Outcome banner:** one plain-language line on where the message stands and who acts next [DERIVED] from the message, the
status of the channel and the age of its oldest unacknowledged message (one query of the channel messages): queued and
waiting for the peer, waiting on a paused/closing channel, acknowledged, or, for a Response, delivered or failed with the
reply status and who has to act.

| Card | Content |
| --- | --- |
| Overview | Channel (link), Message ID, Type; Data messages: Sender, Target Application, Connector (link), Sent By Transaction (link); Response messages: Reply Status, Replies To (peer message); Acknowledged, Size [DERIVED], Recorded On This Ledger, Peer Transaction (link to the peer explorer [CONST]) |
| Lifecycle | In reply to peer message N (Responses only), Recorded on this ledger, Acknowledged by the peer (or pending) |
| Payload | `message_data` as a hexa dump (Control message: its stored control message as key/value pairs), and Running Hash After |

Overview and Lifecycle are displayed side by side (2/3, 1/3) on extra large screens. **Sent By Transaction** is the transaction
of the existing transactions API with the consensus timestamp of the message: a Data message is written in the transaction
which sent it. The Lifecycle states only what the mirror node records: the acknowledgement time is not recorded, and the
reply to a Data message sent by this ledger is not persisted, so no "response received" step exists.

# 6.0 Search Bar

The Overview has a search box. It is limited to the searches which map onto the channels list or onto **one query**, with
no request per channel.

## 6.1 Supported Searches

| Input | How | Result | Destination |
| --- | --- | --- | --- |
| 32-byte hexa value (`0x` prefix optional) | `/clpr/channels?channel.id=eq:{value}` | 0 or 1 channel | Channel details |
| 32-byte hexa value | Over the pending channels list (`status=PENDING`) | 0 or 1 pending channel | Pending sub-tab |
| Peer chain ID (CAIP-2) | Over the channels list | 0 or 1 peer chain | Peer Chain page |

When there is a single result, the search goes to it. Otherwise it lists the results, or says what was checked.

Integrating these lookups in the global search bar of the Explorer (as additional search agents next to the existing ones:
a 32-byte hexa value is already tried as an EVM transaction hash and as a public key) is a further step.

## 6.2 Searches Not Supported

The REST API cannot support them with a single query:

- **Connector from a single value:** connectors can only be queried within a channel. Trying a value against every
  channel would be a fan-out, which we exclude.
- **A transaction ID or a timestamp to messages:** messages can only be queried within a channel (and the API has no
  transaction ID filter).
- **Messages from a message id:** there is no message id filter, and ids are per channel.
- **Reverse lookups** (channels using a verifier contract, messages sent by an address, etc.): no matching API filter.

## 6.3 Possible Evolution: Combined Searches

Searches combining **two values** typed together (syntax to be defined) can also map onto a single query, and would make
connectors and messages searchable:

| Input | Query | Result | Destination                             |
| --- | --- | --- |-----------------------------------------|
| Channel ID + connector ID | `/clpr/channels/{channelId}/connectors?connector.id=eq:{connectorId}` | 0 or 1 connector | Connector details                       |
| Channel ID + timestamp | `/clpr/channels/{channelId}/connectors?timestamp=eq:{timestamp}` | 0 or 1 connector (the one created at that timestamp) | Connector details                       |
| Channel ID + timestamp | `/clpr/channels/{channelId}/messages?timestamp=eq:{timestamp}` | 0 to N messages | Specific result page with message table |

# 7.0 API Calls

| Endpoint | Used by |
| --- | --- |
| `/clpr/channels` (`status` incl. `PENDING`, `timestamp`, `limit`, `order`) | Channels, Overview, Peer Chain, search |
| `/clpr/channels?channel.id=eq:{id}` (and `timestamp` for "View as of") | Channel details, search |
| `/clpr/channels?timestamp=eq:{timestamp}` | Transaction details cross-link (`ClprCompleteChannel`) |
| `/clpr/channels/{id}/messages` (`timestamp` required; `type`, `connector.id`) | Messages tabs, message details, outcome banner, 7-day count |
| `/clpr/channels/{id}/connectors` (`status`, `connector.id`, `timestamp`) | Connectors tabs, connector details |
| `/clpr/configuration` (`timestamp` for "View as of") | Configuration, Overview |
| `/clpr/endpoint-manifest` (`timestamp` for "View as of") | Configuration, Overview |
| Accounts API (balance), Transactions API (by timestamp) | Connector balance, "Sent By Transaction" |
| Contract lookup, Sourcify, proxy detection (existing) | Verifier contract name, upgradeability, admin key |

Without a `status` filter, the channels list and the connectors list of a channel return the pending items as well as the
completed ones (confirmed by the mirror node team).

# 8.0 Static Data [CONST]

| Constant | Value | Used for |
| --- | --- | --- |
| Chain names | Chain id to name (e.g. `eip155:1` → Ethereum) | Connected networks, Peer Chain page |
| Peer explorers | Chain id to explorer URL (e.g. `eip155:1` → Etherscan) | By Chain, Paired Network, Peer Transaction |
| Attention backlog ratio | 80 % of the max queue depth | Overview, Needs attention (a display choice) |
| Needs attention size | 10 rows | Overview |
| Messages window | 30 days per step (the API limits its width) | Messages tabs, "Load older" |
| Presentation | Pill colors, page sizes, extra large screen breakpoint | UI |

The economic parameters of CLPR (minimum stake, penalties, ban threshold, in-flight quota) are **not** held by the
Explorer: the mirror node does not publish them, so the Explorer shows current values only, and no connector state depends
on them.

# 9.0 Derived Data [DERIVED]

| Item | Rule | Shown in |
| --- | --- | --- |
| Outbound backlog | `next_message_id − 1 − acked_message_id` | Channels, Channel details, Overview |
| Connector state | `status` PENDING: Pending; ACTIVE: Active; DELETED: Deregistered if `stake_recipient_id` is set, else Banned | Connectors, Connector header, Connector details |
| Needs attention | Paused, closing or drained channels, or backlog ≥ 80 % of the max queue depth; worst first, at most 10 | Overview |
| Ecosystem totals | Active / total channels, connected networks, sums of `next_message_id − 1` and `received_message_id` | Overview |
| Connected networks, By Chain, Peer Chain | Channels grouped / filtered by `chain_id` over the channels list | Overview, Channels |
| Pending age | Now − `created_timestamp` | Pending |
| Message size | Byte length of `message_data` | Messages, Message details |
| Outcome banner | From the message, the channel status and the age of the oldest unacknowledged message (channel messages newest first, limited to the backlog size) | Message details |
| Messages last 7 days | Count of the connector's messages over a 7-day window | Connector details |
| Peer throttles line | The `peer_throttles` fields formatted on one line | Channel details |
| Stake in ℏ | `locked_stake` ÷ 10⁸ | Connector views |

# 10.0 Out of Scope

Not shown, because the API cannot supply or derive it:

- Bundles, and any history: channel status history, connector history, trust anchor rotation, configuration or manifest
  history (only the "View as of" point-in-time lookups)
- Verifier name, kind and version of a built-in verifier
- Peer service address, awaiting-response counts, last bundle and last acknowledgement times
- Message direction, wire size, gas and delivery state
- The reply to a Data message sent by this ledger, and inbound Data messages (not persisted)
- Endpoint node, account and TLS certificate details
- Minimum stake, ban threshold, in-flight quota and any state or bar depending on them
- A "since" date for connector states (connector `timestamp.from` ignores counter updates)
- Anything aggregated across channels, which would need one request per channel: connectors at risk, stale channels, the
  health of every channel, a connector or message lookup without a channel id

# 11.0 Open Points

To settle with the CLPR service and mirror node teams:

1. Connector balance: the balance of the connector contract is assumed to be the spendable balance of the connector.
2. Whether a null `verifier_contract_id` means a built-in verifier, and whether an explicit verifier kind, name or version
   can be exposed.
3. The counters of a past record ("View as of"): counter-only updates do not start a new record, so the counters shown for
   a past channel or connector are those stored with that record.
4. Whether the messages API returns the stored control message of Control messages (the design doc stores it, but its
   response example does not show it), which the Payload card displays as key/value pairs.
5. Deep links to a message on the peer explorers: only the home page of the peer explorer is linked for now.
6. A way to look up a message by id (or to get its timestamp), which would allow message-id links.
7. A cross-channel connector listing or lookup (the preliminary OpenAPI had `/clpr/connectors` with an optional channel),
   and a ledger-wide message lookup by timestamp. They would enable the searches and aggregates listed in 10.0 without
   fan-out.
8. Whether the Hiero-internal ClprEndpointPublication can surface in the REST API, and the REST names of the new
   transaction types (`CLPRMAINTENANCE` is not in the REST type list yet).
9. The scope of the proxy detection used for the upgradeability of a verifier contract (ERC-1967 proxies).

# 12.0 Alignment with the Marketing Proposal

The implementation follows [clpr-explorer-proposal.md](clpr-explorer-proposal.md) and its mockup, with these exceptions.

**Not aligned, because of our rules:**

- The fan-out features: connector search by id, `sendMessage` transaction id or consensus timestamp to messages across
  channels, the "CLPR messages" column of the Transactions page and the card on the details of a `sendMessage` call. They
  need one request per channel, and would be removed by the asks to the mirror node of that proposal (see 11.0, point 7).
- Links inside table cells (the verifier contract, the connector and the peer explorer in rows): a click anywhere in a row
  routes to the entity details. The links are in the detail pages.
- "Replies To" is not a link: the message answered is a peer message, which is not stored on this ledger.
- "Peer Transaction" is a link to the home page of the peer explorer: there is no known deep link for a message.
- The searches of the Overview are limited to the channel id, the peer chain id and the commitment of a pending channel.
- Channels > All lists the pending channels with the others, as the API returns them without status filter.

**Where we go further:**

- The cross-link from the details of a `ClprCompleteChannel` transaction to the channel (2.0). The proposal states that no
  channel link is possible from a transaction, but the creation timestamp of a channel is the consensus timestamp of its
  completion transaction, so `/clpr/channels?timestamp=eq:{timestamp}` finds it, without any fan-out.
