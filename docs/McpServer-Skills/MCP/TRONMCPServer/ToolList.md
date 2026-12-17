# Full Capability List

TRON MCP Server provides **97 tools**, **6 prompts**, and **1 resource** for interacting with the TRON blockchain. Tools are the core capability — they are the actual functions the AI calls on your behalf.

## Understand Two Key Concepts First

In the examples below, replace shortened addresses such as `TXyz...` and transaction IDs such as `abc123...` with complete values from the selected network. For a transaction ID, use all 64 hexadecimal characters.

:::info Read vs Write
Each tool is labeled with a **mode** — "read" or "write":

- **Read tools** query chain data, convert addresses, or inspect the server’s wallet configuration. Read-only mode registers these tools. Wallet information is available according to the server’s wallet configuration.
- **Write tools** include transfers, staking, and contract writes. Tools that sign transactions need a configured wallet at execution time. [Wallet setup](./LocalPrivatizedDeployment.md).

In **read-only mode** (the official cloud service or a local server started with `--readonly`), the client sees 68 read tools and 4 prompts. Write mode also registers 29 write tools and 2 additional prompts (`prepare_transfer` and `interact_with_contract`). If a transfer tool appears but reports a wallet error, check the signing wallet. [Wallet troubleshooting](./FAQ.md#write-tools-wallet-error).
:::

:::info Source v1.1.11 input limits
Across all tool arguments, array elements and object keys have a combined limit of **10,000**, checked before schema validation. Large ABI and multicall inputs count toward this limit. The HTTP transport also accepts only uncompressed JSON bodies up to **1 MiB**. These limits describe source v1.1.11; npm `latest` is still 1.1.7 as of 2026-12-17.
:::

:::tip `network` parameter
Most tools include an optional `network` parameter used to specify the target network (`mainnet`, `nile`, or `shasta`; `tron` / `trx` are aliases for `mainnet` and `testnet` for `nile`). If not specified, the default is `mainnet`.

During testing, it is recommended to explicitly set `nile` each time to avoid unintended operations on the mainnet.
:::
---

## Tools (97 total)

### Wallet & Address

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `get_wallet_address` | Get the address (Base58 & Hex) of the currently configured wallet. | - | Read |
| `list_wallets` | Reads each configured wallet’s address. If any wallet fails to load, the entire call can fail. A working environment-only wallet has ID `single`. | - | Read |
| `select_wallet` | Switch the active wallet for all clients of this process and save the selection in the wallet directory. The single-wallet environment provider cannot switch wallets. [Handle a failed switch](./FAQ.md#wallet-switch-error) | `walletId` | Write |
| `sign_message` | Sign the UTF-8 text of `message`. With Agent Wallet 2.4.0’s TRON adapter, the result is labeled `personal_sign` but lacks the prefix used by TronWeb `signMessageV2`. [TRON adapter](https://github.com/BofAI/agent-wallet/blob/v2.4.0/packages/typescript/src/core/adapters/tron.ts) | `message` | Write |
| `convert_address` | Convert between Base58 (`T...`) and TRON hex (`41...`). A 20-byte `0x...` input can produce a Base58 address while `hex` echoes the input and `isValid` is `false`. To get canonical TRON hex, pass the resulting Base58 address back to this tool. | `address` | Read |

**Example prompts:**
- "What is the address of my configured wallet?"
- "Convert address 41eca9bc828a3005b9a3b909f2cc5c2a54794de05f to Base58"
- "List all my available wallets"

---

### Network & Chain

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `get_chain_info` | Get the block height (a decimal string), RPC URL and server-mapped chain ID. | `network` | Read |
| `get_chain_parameters` | Read `energy_price_sun`, `bandwidth_price_sun` and `all_parameters`. If the node omits `chainParameter`, the tool returns an empty list and omits both prices. Treat those prices as unknown. | `network` | Read |
| `get_supported_networks` | List all supported TRON networks. | - | Read |

The `chainId` field in `get_chain_info` comes from a local mapping keyed by the exact network name. For example, `nile` returns `20191029`, while its alias `testnet` reaches Nile and returns `0` for this field. To configure an x402 payment, use the [x402 network identifiers](/x402/core-concepts/network-and-token-support/).

**Example prompts:**
- "What is the current TRON mainnet block height?"
- "How much does Energy and Bandwidth cost on TRON right now?"
- "Which networks does TRON MCP Server support?"

---

### Blocks

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `get_block` | Pass the decimal height as a string or the 64-character hexadecimal ID without `0x`. An all-digit ID can be interpreted as a height; check the returned `blockID`. | `blockIdentifier`, `network` | Read |
| `get_latest_block` | Get the latest block info. | `network` | Read |

**Example prompts:**
- "Show me the details of TRON block 3000000"
- "What's in the latest TRON block?"

---

### Transactions

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `get_transaction` | Get full transaction details by hash. | `txHash`, `network` | Read |
| `get_transaction_info` | Get receipt including resource usage (energy/bandwidth consumed). | `txHash`, `network` | Read |

**Example prompts:**
- "Look up transaction abc123... on TRON"
- "How much Energy did transaction xyz... consume?"

---

### Balances

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `get_balance` | Read the solidified TRX balance. If the tool returns zero, check the account record for the address and any node error. [Account lookup](./FAQ.md#account-not-found-or-account-not-activated) | `address`, `network` | Read |
| `get_token_balance` | Read a TRC20 balance. Use the integer string `balance.raw` and `balance.decimals` for exact amounts. The display field `balance.formatted` can round large values. | `address`, `tokenAddress`, `network` | Read |

`get_token_balance` calls `balanceOf`, `decimals` and `symbol`. If a metadata call fails, the tool returns an error even when `balanceOf` succeeded. To read the raw balance, use `read_contract` on the same network with the token’s `contractAddress`, `functionName: "balanceOf"` and the holder’s address as the only element of `args`. Supply the function ABI if the node lacks it. Read `result` for an unnamed `uint256` output or `result[0]` if the ABI names that output. Both give an integer string in the token’s smallest unit. Verify the decimals before converting it.

For TRX balances above 9,007,199,254,740,991 SUN, a numeric node response can lose precision before `get_balance` converts it to the string `balance.sun`. For exact reconciliation, read the raw `walletsolidity/getaccount` response with a JSON parser that preserves 64-bit integers. [TRON solidified account query](https://developers.tron.network/reference/walletsolidity-getaccount)

**Example prompts:**
- "Check the TRX balance of TXyz..."
- "How much USDT (TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t) does address TXyz... hold on TRON mainnet?"

---

### Transfers

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `transfer_trx` | Send TRX. For 1.5 TRX, pass `amount: "1.5"`. | `to`, `amount`, `network` | Write |
| `transfer_trc20` | Send TRC-20 tokens. For 1.5 tokens with 6 decimals, pass `amount: "1500000"`. | `tokenAddress`, `to`, `amount`, `network` | Write |

For `transfer_trc20`, the input `amount` is an integer string in the smallest unit. When metadata is available, the returned `amount` is a display string in token units and can be rounded. Keep the original input for exact comparisons.

**npm 1.1.7 and source v1.1.11.** `transfer_trc20` reads the token symbol and decimals after broadcasting. If that read fails after the node accepts the transaction, the tool can return `isError: true` with no `txHash`. Before sending again, check the sender’s history on the same network for a transfer matching the token, recipient and raw amount, then check its receipt.

**On `main`, pending npm release.** After a successful broadcast, `transfer_trc20` allows up to two seconds to fetch token display metadata. If that read fails or times out, the result still includes `txHash`, with `amount: null`, `rawAmount` in the token's smallest units, and a `warning`. Check the original `txHash` before considering another transfer. TRC20 metadata reads also validate `decimals` as an integer from 0 to 255. [Source deployment notes](./LocalPrivatizedDeployment.md#unreleased-http-write).

**Example prompts:**
- "Transfer 50 TRX to address TXyz..."
- "Send 100 USDT to TXyz... on Nile testnet"

:::warning
A direct call to `transfer_trx` or `transfer_trc20` can sign and broadcast immediately. To review each transfer before signing, enable per-call approval in your MCP client if available. The `prepare_transfer` prompt also instructs the assistant to show the transfer details and ask for confirmation before calling the tool.
:::

---

### Smart Contracts

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `read_contract` | Call read-only (`view`/`pure`) functions on a smart contract. | `contractAddress`, `functionName`, `args`, `abi`, `network` | Read |
| `write_contract` | Call a state-changing contract function. Specify any attached TRX in SUN using `value`. | `contractAddress`, `functionName`, `args`, `abi`, `value`, `network` | Write |
| `deploy_contract` | Deploy a contract. Pass a positive `feeLimit` in SUN. Omitting it or passing `0` sets the limit to 1,000,000,000 SUN (1,000 TRX). Success returns `txID` and `contractAddress`. | `abi`, `bytecode`, `args`, `name`, `network`, `feeLimit` | Write |
| `estimate_energy` | Simulate a contract call to estimate Energy for the specified caller. | `address`, `functionName`, `args`, `abi`, `ownerAddress`, `network` | Read |
| `multicall` | Read multiple contract functions and return a result for each. | `calls`, `multicallAddress`, `version`, `allowFailure`, `network` | Read |
| `get_contract` | Read the node’s contract metadata, including bytecode and any stored ABI. | `contractAddress`, `network` | Read |
| `get_contract_info` | Read contract metadata. The derived `abi` and `functions` lists can be empty. To retrieve the ABI separately, use `fetch_contract_abi`. | `contractAddress`, `network` | Read |
| `fetch_contract_abi` | Read the ABI entries when the full node has ABI metadata for the contract. | `contractAddress`, `network` | Read |
| `update_contract_setting` | The creator sets the caller’s share of Energy costs as an integer percentage (0–100). [Energy sharing](https://developers.tron.network/docs/set-feelimit) | `contractAddress`, `consumeUserResourcePercent`, `network` | Write |
| `update_energy_limit` | The creator sets the maximum Energy they contribute per call, measured in Energy units. | `contractAddress`, `originEnergyLimit`, `network` | Write |
| `clear_abi` | Clear the on-chain ABI metadata of a contract (creator only). | `contractAddress`, `network` | Write |

For `write_contract`, pass the bare function name and an `abi` array containing the intended function entry. The server selects the first matching name with lowercase `type: "function"`, even for overloads with different argument counts. If `fetch_contract_abi` returns `type: "Function"`, change that field to lowercase in the entry you pass. Keep the function name and input types unchanged.

`estimate_energy` uses `ownerAddress` as the caller for the simulation. When omitted, it uses the server’s fixed read-only address, `T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb`. Pass the actual sender’s public address when balances or permissions affect the call. For ABI overloads with the same name and argument count, supply only the intended ABI entry and use the bare function name in `functionName`.

Use `energyUsed` for the simulation’s total Energy. It already includes `energyPenalty`. The MCP field `totalEnergy` adds the penalty a second time. The tool simulates with zero attached TRX. If the call attaches TRX, simulate it on the same network with `wallet/triggerconstantcontract`, setting `call_value` in SUN. Also check the raw response’s `transaction.ret[0].ret` for `FAILED`. A failed simulation with no node error message can still produce an Energy estimate. [TRON contract simulation](https://developers.tron.network/reference/triggerconstantcontract)

For `deploy_contract` with constructor arguments, use the compiled ABI with lowercase `type: "constructor"` and its `inputs` and `stateMutability`. With TronWeb 6.5.2, an entry labeled `"Constructor"` can leave the arguments out of the deployment bytecode even when the result echoes them in `constructorArgs`.

After broadcasting, `deploy_contract` polls for a receipt up to 30 times. If it reports `Transaction <id> not confirmed after 60000ms`, pass that ID as `txHash` to `get_transaction_info` on the same network before considering another deployment.

Each `multicall` entry needs `address`, `functionName` and `abi`. Without `multicallAddress`, the server runs independent reads in parallel. They can observe different blocks. With a deployed Multicall address, the server tries an aggregate call. For each entry, supply the intended function’s ABI with lowercase `type: "function"`. The aggregate call uses the first matching name. A capitalized `"Function"` alone triggers a fallback to individual reads.

Version `"3"` (default) lets each call override the top-level `allowFailure` setting, which defaults to `true`. Version `"2"` uses only the top-level setting. If the aggregate call throws, the server retries as individual reads even with `allowFailure: false`. Check `success` on each entry in `results`, in input order. A failed entry includes `error`.

**Example prompts:**
- "Call the `balanceOf` function of contract TXyz... with my address"
- "Get the ABI of contract TXyz..."
- "Estimate how much Energy it would cost to call `transfer` on this contract"
- "Deploy this smart contract to Nile testnet"

---

### Account Management

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `get_account` | Get full account info (balance, resources, permissions). | `address`, `network` | Read |
| `get_account_balance` | Supply a Base58 address and both the hash and height of the same block. The returned `balance` is in SUN. A node error can appear as `Error` in the result without a tool-level `isError`; the balance is then unknown. | `address`, `blockHash`, `blockNumber`, `network` | Read |
| `get_account_net` | Read remaining Bandwidth. A node response containing only `Error` can produce `bandwidth: 0`. Check the limits and usage with `get_account_resource` before treating the allowance as exhausted. | `address`, `network` | Read |
| `get_account_resource` | Read account resource usage and limits, including Energy and Bandwidth. | `address`, `network` | Read |
| `get_delegated_resource` | Query delegated resources between two accounts. | `fromAddress`, `toAddress`, `network` | Read |
| `get_delegated_resource_index` | Query resource delegation index (who delegated to/from this account). | `address`, `network` | Read |
| `generate_account` | Generate a keypair offline. The result contains `address.base58` and the new `privateKey`. The server neither saves it nor activates the address. | - | Read |
| `validate_address` | Validate a TRON address and detect its format. | `address` | Read |
| `create_account` | Activate a new address. The signing account pays the account creation fee and covers the transaction’s Bandwidth cost. [TRON activation fees](https://developers.tron.network/docs/account#activating-an-account) | `address`, `network` | Write |
| `update_account` | Set the signing account’s name. Check `getAllowUpdateAccountName` in the target network’s chain parameters. With `0`, the name must be unique and can only be set once. With `1`, the account can be renamed. [TRON account update rules](https://tronprotocol.github.io/documentation-en/mechanism-algorithm/system-contracts/#accountupdatecontract) | `accountName`, `network` | Write |
| `account_permission_update` | Replace the signing account’s permissions. Include `ownerPermission` and all `activePermissions` to keep. Accounts marked as witnesses must also include `witnessPermission`. Other accounts must omit it. [Node validation](https://github.com/tronprotocol/java-tron/blob/develop/actuator/src/main/java/org/tron/core/actuator/AccountPermissionUpdateActuator.java) | `ownerPermission`, `activePermissions`, `witnessPermission`, `network` | Write |

**Example prompts:**
- "Show the full account details for address TXyz..."
- "How much Energy and Bandwidth does address TXyz... have?"
- "Generate a new TRON address"
- "Is this a valid TRON address: TXyz...?"

---

### Account Data (via TronGrid API)

These tools use TronGrid's indexed API for richer account data queries.

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `get_account_info` | Get comprehensive account info from TronGrid. | `address`, `onlyConfirmed`, `network` | Read |
| `get_account_transactions` | Get transaction history for an account. | `address`, `limit`, `fingerprint`, `onlyConfirmed`, `onlyUnconfirmed`, `orderBy`, `minTimestamp`, `maxTimestamp`, `network` | Read |
| `get_account_trc20_transactions` | Read indexed token transfers and approvals for an account. | `address`, `contractAddress`, `limit`, `fingerprint`, `onlyConfirmed`, `onlyUnconfirmed`, `orderBy`, `minTimestamp`, `maxTimestamp`, `network` | Read |
| `get_account_internal_transactions` | Get internal transactions for an account. | `address`, `limit`, `fingerprint`, `onlyConfirmed`, `onlyUnconfirmed`, `orderBy`, `minTimestamp`, `maxTimestamp`, `network` | Read |
| `get_account_trc20_balances` | List token contract addresses and balances returned by TronGrid. | `address`, `onlyConfirmed`, `network` | Read |

In `get_account_transactions` and `get_contract_transactions`, check `type` before adding up transfers. For direct TRX transfers, use `amount_trx` from `TransferContract` rows. For `TransferAssetContract` (TRC10), the tool also divides the raw amount by one million and labels it `amount_trx`. Read `raw_data.contract[0].parameter.value.amount` from `get_transaction` and apply the token’s `precision` to display the token amount. [TRON transaction types and units](https://developers.tron.network/docs/tron-contracttype)

For TRX attached to a smart contract call, read `raw_data.contract[0].parameter.value.call_value` in SUN from `get_transaction`. A reverted call can have `confirmed: true`, and missing cost data appears as zero in `fee_trx`. Use the same transaction ID with `get_transaction_info` to check `receipt.result` and the actual `fee` in SUN.

Both internal transaction tools call `/v1/accounts/{address}/internal-transactions`, even for a contract address. If IDs, addresses or `callValueInfo` are empty, check the raw [account response](https://developers.tron.network/reference/get-internal-transactions-by-address) for `tx_id` (parent transaction), `internal_tx_id`, `from_address`, `to_address` and `data.call_value`. TronGrid also offers a separate [contract endpoint](https://developers.tron.network/reference/get-internal-transactions-by-contract-address).

For a TRC20 transfer total, set `contractAddress` to the token contract and keep only rows whose `type` is `Transfer`. `Approval` rows record allowances. Sum `value_raw` as integers in the token’s smallest units. If the index omits the token precision, the tool sets `token_decimals` to `0` and returns the raw digits in `value`. In that case, check the contract’s `decimals()` before displaying the total in tokens. [TronGrid transaction history](https://developers.tron.network/docs/get-trc20-transaction-history)

**Example prompts:**
- "Show the recent transaction history for address TXyz..."
- "What TRC20 tokens does address TXyz... hold?"
- "Show the USDT transfer history for this address"

:::info Pagination
For transaction history, use `onlyConfirmed: true` or `onlyUnconfirmed: true`, or omit both to include both states. Pass timestamps in Unix milliseconds. For the next page, pass the returned `fingerprint` with the same filters and limit. The TRC20 balance list accepts `onlyConfirmed` and returns `balances` and `count` without a cursor.
:::

---

### Contract Data (via TronGrid API)

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `get_contract_transactions` | Get transaction history for a contract. | `address`, `limit`, `fingerprint`, `onlyConfirmed`, `onlyUnconfirmed`, `orderBy`, `minTimestamp`, `maxTimestamp`, `network` | Read |
| `get_contract_internal_transactions` | Query internal transactions for a contract address using the same account endpoint as `get_account_internal_transactions`. | `address`, `limit`, `fingerprint`, `onlyConfirmed`, `onlyUnconfirmed`, `orderBy`, `minTimestamp`, `maxTimestamp`, `network` | Read |
| `get_trc20_token_holders` | Return one page of holders. For the five largest balances, set `orderBy: "balance,desc"` and `limit: 5`. `count` is the number of rows on this page. To continue, pass the returned `fingerprint` with the same filters and limit. [TronGrid holder query](https://developers.tron.network/reference/get-trc20-token-holder-balances) | `address`, `limit`, `fingerprint`, `orderBy`, `network` | Read |

**Example prompts:**
- "Who are the top holders of this TRC20 token?"
- "Show the recent transactions on this contract"

---

### Resource Delegation (Stake 2.0)

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `delegate_resource` | Delegate `ENERGY` or `BANDWIDTH` to another activated, non-contract account. Supply at least 1 TRX of eligible stake in SUN, e.g. `amount: 500000000` for 500 TRX. | `receiverAddress`, `amount`, `resource`, `lock`, `lockPeriod`, `network` | Write |
| `undelegate_resource` | Revoke a delegation. Specify `ENERGY` or `BANDWIDTH` and pass `amount` as a number in SUN. | `receiverAddress`, `amount`, `resource`, `network` | Write |
| `get_can_delegated_max_size` | Get the maximum delegatable stake in SUN (`maxSizeSun`). | `address`, `resource`, `network` | Read |
| `get_delegated_resource_v2` | Get delegated resource details between two addresses. | `fromAddress`, `toAddress`, `network` | Read |
| `get_delegated_resource_account_index_v2` | Get delegated resource account index. | `address`, `network` | Read |

Delegations are unlocked by default. With `lock: true`, specify `lockPeriod` in blocks. Omitting it or setting it to `0` selects the network default of 86,400 blocks, even if the tool echoes `lockPeriod: 0`. [TRON delegation rules](https://developers.tron.network/docs/delegation)

The two `_v2` tools above that list delegations can turn a node response containing `Error` into empty arrays. To check a pair, use `get_delegated_resource` on the same network and inspect the response for `Error`. For an account’s index, `get_delegated_resource_account_index_v2` reads the latest node state, while `get_delegated_resource_index` returns the solidified index and preserves node errors. A recent delegation may take time to appear in the solidified index.

**Example prompts:**
- "Delegate 500 TRX worth of Energy to address TXyz..."
- "How much can I delegate to others?"
- "Show all my resource delegations"

---

### Staking (Stake 2.0)

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `freeze_balance_v2` | Stake TRX. For 1,000 TRX of Energy stake, use `amount: "1000000000"` in SUN and `resource: "ENERGY"`. Omitting `resource` selects `BANDWIDTH`. | `amount`, `resource`, `network` | Write |
| `unfreeze_balance_v2` | Unstake an amount in SUN. Set `resource: "ENERGY"` for Energy. The default is `BANDWIDTH`. If the remaining TRON Power cannot cover existing votes, the network reduces them proportionally. [Unstaking rules](https://developers.tron.network/docs/unstaking) | `amount`, `resource`, `network` | Write |
| `withdraw_expire_unfreeze` | Withdraw expired unfrozen balance back to available TRX. | `network` | Write |
| `cancel_all_unfreeze_v2` | Registered but fails before signing with TronWeb 6.5.2. See the [cancellation error](./FAQ.md#cancel-unfreeze-error). | `network` | Write |
| `get_available_unfreeze_count` | Get remaining unfreeze operations count (max 32 concurrent). | `address`, `network` | Read |
| `get_can_withdraw_unfreeze_amount` | Read the matured amount. Pass `timestampMs` as a decimal string in Unix milliseconds. Omitting it uses the MCP server’s clock. Passing `"0"` selects the node’s latest block time. | `address`, `timestampMs`, `network` | Read |

**Example prompts:**
- "Stake 1000 TRX for Energy"
- "Unstake 500 TRX from Bandwidth"
- "Do I have any expired unfreezes I can withdraw?"

:::info About Stake 2.0
For the unstaking delay, find `getUnfreezeDelayDays` in `get_chain_parameters`. The node can return `{}` for zero withdrawable SUN, zero remaining unstake slots or zero delegatable SUN. The tools report `Unexpected response` when the corresponding `amount`, `count` or `max_size` field is absent. Check the account and network, then inspect the raw response before interpreting the error. [Withdrawable amount](https://developers.tron.network/reference/getcanwithdrawunfreezeamount-1) · [Remaining slots](https://developers.tron.network/reference/getavailableunfreezecount-1) · [Delegatable stake](https://developers.tron.network/reference/getcandelegatedmaxsize)
:::

---

### Governance & Super Representatives

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `list_witnesses` | List all registered candidates. To find the active block producers, keep entries with `isJobs: true`. [TRON witness list](https://developers.tron.network/reference/listwitnesses) | `network` | Read |
| `get_paginated_witnesses` | Return a slice of the full witness list using `offset` and `limit`. The list includes candidates. | `offset`, `limit`, `network` | Read |
| `get_next_maintenance_time` | Read the scheduled maintenance time. See the timestamp units below. | `network` | Read |
| `get_reward` | Read the solidified account’s withdrawable `reward` in SUN. [Reward units](https://developers.tron.network/reference/wallet-getreward) | `address`, `network` | Read |
| `get_brokerage` | Read the percentage of rewards retained by the representative. Voters share the remainder. | `witnessAddress`, `network` | Read |
| `create_witness` | Register an SR candidate. Check `getAccountUpgradeCost` (SUN) in the target network’s chain parameters for the registration fee. | `url`, `network` | Write |
| `update_witness` | Update Super Representative website URL. | `url`, `network` | Write |
| `vote_witness` | Each successful vote **replaces the entire allocation**. Include every candidate you want to keep in `votes`, each with an `address` and positive integer `voteCount`. The server keeps only the last count for a repeated address. [TRON voting rules](https://developers.tron.network/docs/voting-for-srs) | `votes`, `network` | Write |
| `withdraw_balance` | Withdraw rewards to the signing account’s available balance. Allow at least 24 hours between withdrawals. [Reward withdrawal](https://tronprotocol.github.io/documentation-en/mechanism-algorithm/sr/) | `network` | Write |
| `update_brokerage` | Set the percentage retained by the representative. Pass `brokerage` as an integer from 0 to 100. | `brokerage`, `network` | Write |

In source v1.1.11 with TronWeb 6.5.2, `nextMaintenanceTime.secondsUntilNextMaintenance` contains the scheduled Unix time in **seconds**. The server treats those seconds as a duration and adds them to the current time when it computes `nextMaintenanceTimestamp` and `nextMaintenanceDate`, so both derived fields are incorrect. For the scheduled Unix time in **milliseconds**, read `num` from the node. [TRON maintenance time API](https://developers.tron.network/reference/getnextmaintenancetime)

**Example prompts:**
- "List the active Super Representatives on TRON mainnet using the `isJobs` field."
- "How much unclaimed voting reward does my address have?"
- "Check my current Nile votes. Show the full allocation with 1,000 votes for candidate TXyz... and wait for my confirmation."

---

### Proposals

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `list_proposals` | List governance proposals. An empty array can also mean that the node omitted `proposals`. Check the raw `wallet/listproposals` response for errors. | `network` | Read |
| `get_proposal` | Get proposal details by ID. | `proposalId`, `network` | Read |
| `create_proposal` | SRs, SR Partners and registered SR candidates can submit proposals. In `parameters`, use chain parameter IDs as string keys and proposed numbers as values. [TRON governance](https://tronprotocol.github.io/documentation-en/mechanism-algorithm/sr/) | `parameters`, `network` | Write |
| `approve_proposal` | Pass `approve: true` to add approval or `false` to withdraw an existing approval. Only approvals from the active 27 SRs count when the expired proposal is evaluated. [TRON approval rules](https://tronprotocol.github.io/documentation-en/mechanism-algorithm/sr/) | `proposalId`, `approve`, `network` | Write |
| `delete_proposal` | The proposer can cancel a pending proposal before it expires. After cancellation, `get_proposal` still returns the proposal with state `CANCELED`. [TRON cancellation rules](https://github.com/tronprotocol/java-tron/blob/develop/actuator/src/main/java/org/tron/core/actuator/ProposalDeleteActuator.java) | `proposalId`, `network` | Write |

**Example prompts:**
- "Show all active TRON governance proposals"
- "What are the details of proposal #42?"

---

### Events

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `get_events_by_transaction_id` | Get events emitted by a specific transaction. | `transactionId`, `onlyConfirmed`, `network` | Read |
| `get_events_by_contract_address` | Get events emitted by a specific contract. | `contractAddress`, `eventName`, `limit`, `fingerprint`, `onlyConfirmed`, `orderBy`, `network` | Read |
| `get_events_by_block_number` | Get events emitted in a specific block. | `blockNumber`, `limit`, `fingerprint`, `onlyConfirmed`, `network` | Read |
| `get_events_of_latest_block` | Query the latest block events available from the index. For a specific height, use `get_events_by_block_number`. | `onlyConfirmed`, `network` | Read |

`totalEvents` counts the events on the current page. To continue a contract or fixed-height block query, pass the returned `fingerprint` with the same filters. The latest-block and transaction-ID tools do not accept a cursor.

Several events can share a `transactionId`. The MCP result omits the event index and drops positional parameter keys, so an event with unnamed arguments can have empty `params`. For a confirmed transaction, use `get_transaction_info` on the same network and read its `log` array. Each log has a position within the transaction, and its `topics` and `data` can be decoded with the emitting contract’s ABI. [TRON event logs](https://developers.tron.network/docs/event)

**Example prompts:**
- "What events did transaction abc123... emit?"
- "Show the recent Transfer events from USDT contract"
- "What events happened in the latest block?"

---

### Mempool

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `get_pending_transactions` | Get pending transaction IDs in the mempool. | `network` | Read |
| `get_transaction_from_pending` | Look up a pending transaction. Pass the full 64 hexadecimal characters in `txId` without a `0x` prefix. | `txId`, `network` | Read |
| `get_pending_size` | npm 1.1.7, v1.1.11 and the reviewed `main` build read `pendingTransactionSize`, while the node returns `pendingSize`. A nonempty pool can therefore appear empty. For the node’s count, read `pendingSize` from `wallet/getpendingsize`. [TRON pending count](https://developers.tron.network/reference/getpendingsize) | `network` | Read |

`get_pending_transactions.pendingCount` counts the IDs in that list response. Each query describes one node’s pool at the time of the request. If `get_transaction_from_pending` returns `{}`, look up the same ID with `get_transaction` for inclusion and `get_transaction_info` for its solidified receipt. [TRON pending transaction lookup](https://developers.tron.network/reference/gettransactionfrompending)

**Example prompts:**
- "List the pending transaction IDs on this node and count the IDs returned."
- "Is transaction abc123... still pending?"

---

### Node

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `list_nodes` | List all connected node addresses. | `network` | Read |
| `get_node_info` | Get detailed node information (version, resources, etc.). | `network` | Read |

---

### Full-Node Query API

The batch block queries read from the full node. The receipt lookup `get_transaction_info_by_id` uses the same solidified transaction endpoint as `get_transaction_info`, with a different argument name.

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `get_block_by_num` | Query block by block height. | `num`, `network` | Read |
| `get_block_by_id` | Pass the 64-character hexadecimal block ID without `0x`. A prefixed or all-digit ID can be interpreted as a height. Check the returned `blockID` against the requested hash. | `value`, `network` | Read |
| `get_block_by_latest_num` | Request 1–99 recent blocks. MCP also accepts `num: 100`, but the [FullNode API](https://developers.tron.network/reference/wallet-getblockbylatestnum) returns `{}` for 100. The `block` array is in ascending height order and can include blocks awaiting solidification. | `num`, `network` | Read |
| `get_block_by_limit_next` | Read 1–100 blocks in `[startNum, endNum)`. For heights 500 through 599, pass `startNum: 500` and `endNum: 600`. | `startNum`, `endNum`, `network` | Read |
| `get_now_block` | Get the current latest block. | `network` | Read |
| `get_transaction_by_id` | Query transaction by hash. | `value`, `network` | Read |
| `get_transaction_info_by_id` | Pass the transaction ID in `value` to read the solidified receipt. | `value`, `network` | Read |
| `get_transaction_info_by_block_num` | Get receipts for all transactions in a block. | `num`, `network` | Read |
| `get_energy_prices` | Query historical energy unit prices over time. | `network` | Read |
| `get_bandwidth_prices` | Query historical bandwidth unit prices over time. | `network` | Read |
| `get_burn_trx` | Query total TRX burned from transaction fees. | `network` | Read |
| `get_approved_list` | Query signers. Pass the signed transaction as a JSON string in `transaction`. | `transaction`, `network` | Read |
| `get_block_balance` | Read the TRX balance changes recorded by the node, in SUN. Supply the hash and height of the same block. | `hash`, `number`, `network` | Read |

If `get_block_balance` returns `Error`, check the height and block ID with `get_block_by_num`. An existing block can lack a balance history record. To retrieve its changes, query a node that had `storage.balance.history.lookup` enabled when it processed that block. [TRON block balance history](https://developers.tron.network/reference/getblockbalance)

For a range scan, check the returned `block` array and its heights before advancing. An empty, reversed or oversized range can return `{}` as a normal MCP response. A node error can also appear in the response body as `Error`. Retry from the first missing height using a valid range. [java-tron range validation](https://github.com/tronprotocol/java-tron/blob/develop/framework/src/main/java/org/tron/core/services/http/GetBlockByLimitNextServlet.java) · [FullNode response format](https://developers.tron.network/reference/getblockbylimitnext)

---

### Broadcast & Transaction Building

| Tool Name | Description | Key Parameters | Mode |
| :--- | :--- | :--- | :--- |
| `broadcast_transaction` | Pass the signed transaction as a JSON string, e.g. `transaction: JSON.stringify(signedTx)` in JavaScript. | `transaction`, `network` | Write |
| `broadcast_hex` | Broadcast a signed transaction (hex-encoded protobuf). | `transaction`, `network` | Write |
| `create_transaction` | Build an unsigned TRX transfer. For 1.5 TRX, pass the integer `amount: 1500000` in SUN. | `ownerAddress`, `toAddress`, `amount`, `network` | Write |

For either broadcast tool, check `isError` first. A tool error can contain plain text, for example when `broadcast_transaction` receives malformed JSON. On a normal tool result, parse `content[0].text` as JSON and check the node’s `result` field. A rejection such as `{"result":false,"code":"SIGERROR"}` can arrive as a normal MCP tool result. `result: true` means the node accepted the broadcast. Check `get_transaction_info` for the solidified receipt and execution outcome.

**Example prompts:**
- "Create an unsigned transaction to transfer 10 TRX from my address to TXyz..."
- "Broadcast this signed transaction: `{...}`"

---

## Prompts (6 total)

Prompts return instructions for the assistant to follow. A server in write mode offers all six templates. A signing wallet is needed when the assistant calls a tool that signs a transaction.

| Prompt Name | Description | Key Parameters | Server Mode |
| :--- | :--- | :--- | :--- |
| `prepare_transfer` | Guide a transfer through balance checks, cost estimation, and user confirmation. | `tokenType`, `recipient`, `amount`, `network`, `tokenAddress` | Write mode only |
| `interact_with_contract` | Guide a contract call through parameter validation, cost estimation, and confirmation. | `contractAddress`, `functionName`, `args`, `value`, `network` | Write mode only |
| `diagnose_transaction` | Analyze transaction status, identify failure causes, and provide debugging insights. | `txHash`, `network` | Both modes |
| `explain_tron_concept` | Explain TRON and blockchain concepts (Energy, Bandwidth, Staking, etc.) with examples. | `concept` | Both modes |
| `analyze_wallet` | Review the TRX balance and balances of the TRC20 contracts supplied in `tokens` as a comma-separated string. For activity, query the account transaction history separately. | `address`, `network`, `tokens` | Both modes |
| `check_network_status` | Check current network health, block production, and resource costs. | `network` | Both modes |

`prepare_transfer` accepts the lowercase `tokenType` values `"trx"` and `"trc20"`. For a TRC20 transfer, supply `tokenAddress` when requesting `prepare_transfer`. The template accepts an omitted address and then displays `tokenAddress=undefined`. When calling `transfer_trc20`, pass the prompt’s `recipient` as `to`, keep the same `network`, and convert the displayed amount to the token’s smallest unit.

`interact_with_contract` splits its `args` string at every comma. For example, `[1,2]` becomes two strings. For a single array argument, supply a structured tool argument such as `args: [[1, 2]]` for a `uint256[]` parameter. Keep a string containing a comma in one array element. For payable calls, convert the prompt’s TRX amount to SUN before setting `write_contract.value` (1 TRX = 1,000,000 SUN).

Select a template in a client that supports MCP prompts. For example, select `explain_tron_concept` and enter `Energy` for `concept`. A protocol client can discover templates with `prompts/list` and retrieve this one with the following request.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "prompts/get",
  "params": { "name": "explain_tron_concept", "arguments": { "concept": "Energy" } }
}
```

`result.messages` contains instructions for the assistant. The client decides how to handle ordinary chat messages and calls any tools separately. [MCP prompt specification](https://modelcontextprotocol.io/specification/2025-11-25/server/prompts)

---

## Resources (1 total)

Resources provide static reference data that the AI can query for context.

| Resource Name | URI | Description |
| :--- | :--- | :--- |
| `supported_networks` | `tron://networks` | Returns the identifiers of the supported TRON networks as JSON: `{"supportedNetworks": ["mainnet", "nile", "shasta"]}`. RPC URLs and explorer links are not included. |
