---
title: "Wallet CLI Command Reference"
sidebar_label: "Command Reference"
description: "Commands and payment options for wallet-cli."
---

# Wallet CLI Command Reference

This reference targets the published **4.16.0** package. Use schema discovery to inspect command parameters.

```bash
wallet-cli --json-schema -o json
wallet-cli x402 pay --json-schema -o json
wallet-cli bai recharge --json-schema -o json
```

## TRON transaction execution {#tron-transaction-execution}

- TRON transaction commands that support `--wait` wait for confirmation by default. With `--no-wait`, they return after submitting the main transaction. Repeating the same bare flag preserves its meaning. Combining the two flags or passing a boolean value such as `--wait=false` produces `invalid_option`. For `x402 pay`, the facilitator settles the payment. Passing either wait flag to this command returns `invalid_option`.
- `--timeout <ms>` sets one deadline for the command. Approval transactions, confirmation waits, and reading `*-stdin` input such as `--password-stdin` all count toward it. The timer pauses while the CLI waits for a reply to an interactive terminal prompt. The default is 90,000 ms, configurable through `timeoutMs`, and `0` disables the deadline. Use `--timeout` for integrations that previously used `--wait-timeout`.
- When a transaction command returns `data.stage`, check it even if the exit code is `0`. For on-chain transactions, `confirmed` means the transaction succeeded, `failed` means it failed on-chain, and `submitted` means the result is still pending. Query the original transaction ID with `tx status` on the same network. For `gasfree transfer`, query the original `traceId` with `gasfree trace`. On `error.details.outcome: "unknown"`, reconcile the existing operation before retrying.
- `tx status` reports `data.state`. Both `pending` (the node has seen the transaction) and `not_found` (the node cannot find it) can exit 0. Poll the original ID on the same network with a deadline. If the deadline expires, keep the outcome unknown and reconcile the transaction before resending. On TRON, `tx info` for an unknown ID can instead exit 1 with `rpc_error`.
- For a mined TRON contract call, `tx status` can already show `confirmed` while the receipt result is missing or `DEFAULT`. Run `wallet-cli tx info --txid <id> --network <network> -o json` and inspect `data.info` for failure or an explicit execution result. The summary `data.status` can say `success` from the transaction’s own `contractRet` even while the receipt is inconclusive.
- When a SunSwap or SunPump command sends approvals before the main transaction, it waits for them to confirm even with `--no-wait`. Check `data.approvalTxIds` on success and `error.details.approvalTxIds` on failure for the IDs of submitted approvals.
- For `sunswap swap`, `--min-out` sets the minimum received in the output token's smallest units. It cannot be combined with `--slippage` or `--quote`. Use `--dry-run` to preview this limit and any approvals before a mainnet swap.
- In SunSwap V3 pools that include TRX, wallet-cli uses WTRX for that side of the pair. Adding liquidity with `TRX` spends WTRX. Removing liquidity and collecting fees return that side in WTRX. Use `--dry-run` when a router swap spends a token or a V4 deposit needs a new Permit2 signature, since those calls reject `--build-only`.

Use `config <key> --api-key-stdin` with a secure input source to set service credentials such as a network's `apiKey`. Run one invocation at a time when the network has no TronGrid API key. Public TronGrid throttling can surface as `rpc_error`. See the [wallet-cli Skill machine interface](https://github.com/BofAI/skills/blob/v3.1.0/wallet-cli/references/machine-interface.md).

## Payment options

- `--network`: explicit payment network; use `tron:728126428` for TRON mainnet.
- `--account`: wallet-cli account selection.
- `--token` filters by a registered symbol and `--asset` by contract address. `--decimals` requires `--asset` and accepts an integer from 0 to 18. For a registered asset, it must match the recorded precision. To apply `--max-amount` to an unregistered asset, supply its address and decimals.
- `--scheme` accepts `exact` on TRON or EVM and `exact_gasfree` on TRON. If the server offers only another scheme, such as `upto`, this CLI version returns `no_matching_requirement`.
- `--max-amount` / `--max-raw-amount`: mutually exclusive payment caps. `--max-raw-amount` is in smallest units and requires `--token` or `--asset`, because a raw amount has no unit. The first route matching the network and asset/scheme filters is checked against your explicit cap; if it exceeds that cap, the command fails with `amount_exceeds_limit` before signing, including under `--dry-run`. It does not search later offers for a cheaper route. Without either explicit cap, actual payments use the SDK's known-stablecoin allowlist and $1 per-payment ceiling. A preview does not apply that built-in ceiling, so it can pass while the real payment still fails with `amount_exceeds_limit`.
- `--dry-run` sends the initial HTTP request with the chosen method, headers and body. On a matching 402 it returns the offer in `data.selected` without signing. A non-402 endpoint can process a POST normally, even in a preview. A later payment requests a fresh offer. Network, token, scheme and amount filters apply again. wallet-cli 4.16.0 has no `x402 pay` option to pin the previewed `payTo`.
- The default `--method GET` rejects `--body` and `--body-file` with `invalid_option` before sending a request. To send a file, select a method such as `POST`. `--body-file` accepts up to 1 MiB of raw bytes. Set the endpoint’s required media type with `--header`. Use `--body-file -` to read the body from stdin. When `--password-stdin` or another option needs stdin, pass a file path for the body.
- Use `--out <path>` for binary resources such as images, audio, video, PDFs and archives. An existing file is refused before the first request. A matching `402` preview leaves no file. If the endpoint returns a resource on the first request, even `--dry-run` can save it. The CLI writes the original bytes without parsing JSON. Validate the saved contents before reporting delivery. Responses over 10 MiB fail with `response_too_large`.
- `--password-stdin`: secure master-password input for signing.
- `-o json`: machine output.

An x402 v2 endpoint returns the Base64-encoded offer in the `PAYMENT-REQUIRED` response header. The 4.16.0 preview can read an offer from the JSON body alone, but an actual payment to that endpoint fails with `provider_error` and `error.details.paymentStatus: "not_sent"`. A preview can also return `data.selected` with `payTo` or `maxTimeoutSeconds` missing. Check the recipient and the authorization lifetime before approving the offer.

## GasFree payments {#gasfree-payments-tron}

To pay a TRON route through GasFree, pass `--scheme exact_gasfree` and cap the fee with `--max-gasfree-fee` (or `--max-gasfree-fee-raw` in smallest units). Without `--scheme`, the first matching route the server offers is used, which can be a GasFree route; pass `--scheme exact` to rule that out. The payment amount cap does not include the GasFree fee. For a registered token, use `--max-gasfree-fee 0` if the maximum fee must be zero. The raw form accepts only positive integers and rejects `0` with `invalid_amount`.

wallet-cli 4.16.0 checks the payment amount cap during `--dry-run`. It checks the separate fee cap on the real request, once the permit’s `maxFee` is known. If `maxFee` exceeds `--max-gasfree-fee`, the CLI returns `fee_cap_exceeded` before signing, even when the expected charge is lower.

`--gasfree-relay` selects where the CLI reads GasFree account and provider information before signing. The default, `official`, requires no GasFree credentials. To query the Open API directly with `gasfree`, configure `gasfreeApiKey` and `gasfreeApiSecret` in wallet-cli. A custom HTTPS endpoint is also accepted. The resource server’s configured facilitator still submits the payment for settlement.

## Result handling

Operations return `wallet-cli.result.v1` with `success`, `command`, and `data` or `error`. Exit `0` means the command named in the result succeeded. Exit `1` indicates an execution error and `2` a usage error. A usage error can occur after settlement when a binary response needs `--out`. Check `error.details.paymentStatus` and retain any settled transaction hash before considering a retry. Schema discovery returns a command catalog or input schema.

### Read an x402 payment result {#x402-payment-result}

For a completed HTTP request, `data.delivered` reflects an HTTP 2xx response. `data.settled` reflects a successful settlement receipt for the selected network with a transaction hash. The CLI reads that receipt from the endpoint. Use its network and hash for an independent on-chain check.

To attribute a payment to this invocation, check the CLI’s own `data.payer.address` and `data.payment`. Even without `--dry-run`, the first response can carry a successful receipt on a non-402 status. In that case `data.settled` can be `true` with both fields absent, and this invocation sent only an unsigned request. If reading that response body fails, `error.details.paymentStatus` can likewise be `"settled"` with no `error.details.payer`. Keep the hash and reconcile the receipt with the provider before recording a payment.

If the initial HTTP 402 includes both a matching offer and a `PAYMENT-RESPONSE` receipt, wallet-cli 4.16.0 processes the offer and ignores that receipt. The preview reports `settled: false`, and a real run can send a new signed payment. If a previous payment is unresolved, reconcile it with the provider before running the command again.

| Result | How to handle it |
| --- | --- |
| `settled: true`, `delivered: true` | Save `data.paymentResponse.transaction` and `data.paymentResponse.network`. Check the contents of `data.response` or the file at `data.output.path`. For the sample `/credit` route, expect `{"status":"success","credit":1000000}`. An HTTP 200 with an incorrect credit amount still sets `delivered: true`. |
| `settled: true`, `delivered: false` | The endpoint reported settlement and returned an HTTP error. The command can exit 0. With `--out`, the file at `data.output.path` can contain the error body, even for HTTP 503. Keep the file for diagnosis and give the provider the original transaction hash to recover the resource without paying again. |
| `settled: false`, `delivered: true` | A free endpoint can return this on the first request. A paid request can also return it when the receipt is missing. If present, `data.payment` describes the authorized asset and amount. Check the original payment with the provider before issuing another authorization. |

On failure, inspect `error.details`. With `paymentStatus: "settled"`, retain `txHash` even if the response body was unreadable. With `"unknown"`, verify `candidateTxHash` on `candidateNetwork` when supplied, or ask the provider to trace the original request. With `"not_sent"`, the paid request was not dispatched, but a separate approval may have been sent. Honor `retryPayment: false` in all three cases.

### TRON Permit2 approvals for `x402 pay`

On an `exact` route that uses Permit2, the CLI can broadcast `approve(Permit2, MaxUint256)` from the paying account if the allowance is zero and the endpoint does not sponsor the approval. The account pays the network cost and grants an unlimited allowance for that token. The CLI waits for confirmation and checks the new allowance before signing the payment.

| Outcome | Where to find the approval |
| --- | --- |
| Payment succeeded | `data.approval.txId`, when an approval was needed. The status in `data.approval.status` is `confirmed` for an approval the CLI confirmed on-chain, or `exported` for one signed for the sponsor to broadcast. |
| Payment failed after the approval was confirmed or exported | `error.details.approval.txId` and `error.details.approval.status` |
| The CLI submitted the approval and timed out waiting for confirmation | Query `error.details.txId` on the same network before retrying. The approval may still confirm even when `paymentStatus` is `not_sent`. |

### Common error codes

| Code | Exit | When |
| --- | --- | --- |
| `missing_wallet_address` | 1 | No account was selected. Select one with `wallet-cli use` or pass `--account`. For `x402 pay --dry-run`, a public address is enough. |
| `auth_required` | 1 | A software account needs to sign a payment and the master password is unavailable |
| `invalid_option` | 2 | `--max-raw-amount` without `--token` / `--asset`, a body with `GET`, a binary response without `--out`, or mutually exclusive flags |
| `output_exists` | 2 | The `--out` file already exists; nothing was sent |
| `no_matching_requirement` | 1 | No route matched `--network` / `--token` / `--asset` / `--scheme`, or, without `--max-amount` / `--max-raw-amount`, no route uses an asset the built-in spend control allows; `paymentStatus: "not_sent"` |
| `amount_exceeds_limit` | 1 | The route's price is above `--max-amount`, `--max-raw-amount` or the built-in $1 cap; `not_sent` |
| `permit2_allowance_required` | 1 | The payment requires more Permit2 allowance than is available |
| `approval_reset_required` | 1 | The token requires its existing nonzero Permit2 allowance to be reset to zero before a new approval |
| `gasfree_insufficient_balance` / `fee_cap_exceeded` | 1 | GasFree balance or `--max-gasfree-fee` too low |
| `provider_error` / `provider_rate_limited` | 1 | The endpoint or facilitator failed or returned 429 (`error.details.retryAfterSeconds` when sent) |
| `invalid_x402_response` | 1 | The initial 402 offer or the resource body could not be decoded. A body error after a valid settlement receipt can carry `paymentStatus: "settled"`. |
| `invalid_settlement` | 1 | The endpoint sent an unreadable or invalid settlement receipt. Check `error.details.paymentStatus` and any candidate transaction before retrying. |

Failures may include `paymentStatus` in `error.details`, including `not_sent` when an explicit amount limit rejects a `--dry-run` preview. Some earlier validation or request failures omit these details. A preview never signs or pays; the presence of payment-status details does not mean a payment was sent.

## B.AI recharge

```bash
wallet-cli bai recharge 1 --network tron:728126428 --token USDT --dry-run -o json
wallet-cli bai recharge-orders --limit 20 --offset 0 -o json
```

Set `baiApiKey` with `wallet-cli config baiApiKey --api-key-stdin` using a secure input source. For a valid recharge request, the first error depends on the account selection and stored key.

- With no active account or `--account`, `bai recharge` returns `missing_wallet_address` (exit 1).
- With a public payer address selected but no key, it returns `bai_credentials_missing` (exit 2). A valid `bai report-recharge` also returns this error when the key is missing.
- With the key configured, even `bai recharge --dry-run` requires a local account entry. An address supplied with `--account` that is absent from the local account list returns `account_not_found` (exit 2).

The supported mainnet pairs are TRON USDT or USDD, BSC USDT, and Base USDC. The default token is USDC on Base and USDT on the other two networks. For a new recharge, enter a positive amount with at most six fractional digits. The minimum for USDT and USDC is 1 token. With Base USDC or TRON USDT, even an extra trailing zero counts toward the token precision check. For example, `1.0000000` returns `invalid_amount`; enter `1` instead.

Omit `--to` or pass the payer’s own address on the selected chain to recharge the API-key account. The preview returns `data.rechargeTarget` as `{ type: "self", walletAddress }`. To recharge another account, pass its B.AI email or EVM, TRON or Solana address. In that case the preview returns `data.rechargeTarget.confirmedTarget.targetId`. Both previews check wallet binding without creating an order or paying. A real recharge may first require a binding signature. For another account, 4.16.0 resolves the recipient again and uses that ID for the order and credit report. Keep the recipient details from the actual recharge for any later report.

`bai recharge` defaults to `exact`. On TRON, `--scheme exact_gasfree` spends from the GasFree account. In both cases the preview’s `data.balance` shows the regular payer wallet’s balances in smallest units, or `null` if unavailable. For a GasFree recharge, check the GasFree account’s token balance separately and use `--max-gasfree-fee` to cap the fee. For `bai recharge`, both fee-cap options require a positive value. The preview returns `data.estimatedFee: null`.

`bai recharge-orders` lists orders for the account that owns `baiApiKey`. It requires no wallet or signing password. Read orders from `data.orders` and the effective limit from `meta.pagination.limit`. The default is 20. Requested limits from 101 to 200 return at most 100 orders and a warning in `meta.warnings`. To read the next page, add the effective limit to `--offset`.

### Report an existing recharge {#report-existing-recharge}

Check `data.creditStatus` even on exit 0. `credited` means B.AI confirmed the credit. For `unconfirmed`, retain `data.txHash` and the original recipient details. If the result warns of a payer or chain mismatch, verify the transaction before reporting it.

If the CLI loses the response to `order.createOrder`, `error.details.outcome` can be `"unknown"` with no `paymentStatus`. The CLI has not started the payment, but B.AI may have created an unpaid order. Check `bai recharge-orders`. If the payment itself has `paymentStatus: "unknown"`, verify any `candidateTxHash` on its `candidateNetwork` before using it for a report.

A recharge can also exit with `success: false` after settlement if processing the payment response fails. When `error.details.paymentStatus` is `"settled"`, the CLI preserves `txHash`, `chain`, `amount` and any `rechargeTarget` in `error.details`. It has not submitted the credit report on this path. Verify the original transaction and report that hash with the same B.AI API key.

For example, to report an existing **1 USDC Base recharge for another account**, use `data` for an `unconfirmed` result or `error.details` for the settled error above. From that object, set `TX_HASH` to `txHash`, `RECIPIENT` to `rechargeTarget.input.identifier`, and `TARGET_ID` to `rechargeTarget.confirmedTarget.targetId`.

```bash
wallet-cli bai report-recharge "$TX_HASH" --chain base --amount 1 \
  --to "$RECIPIENT" --target-id "$TARGET_ID" -o json
```

For a self-recharge omit both recipient flags. Pass `--chain tron` with the original 64-digit hexadecimal transaction ID. For BSC (`--chain bnb`) and Base (`--chain base`), include the `0x` prefix before the 64 digits. Include the original amount when available. Reporting uses the original API key and transaction details. It requires no local wallet or signing password and sends only the report to B.AI.

`bai report-recharge` can exit 0 with `data.creditStatus: "unconfirmed"` even when B.AI rejects the stored API key or rate-limits the report. Read `data.code`. For `bai_auth_failed`, check the original key and its permissions. For `provider_rate_limited`, wait before reporting the same hash again. If present, `data.error.details.retryAfterSeconds` gives the wait in seconds. For `RECHARGE_TX_TOO_OLD`, the reporting window has closed. Give the original hash to B.AI support.

[Quick start](/wallet-cli/quickstart/) · [FAQ](/wallet-cli/faq/)
