---
title: "Wallet CLI FAQ"
sidebar_label: "FAQ"
description: "Installation, wallet, and payment questions for wallet-cli."
---

# Wallet CLI FAQ

## Does a preview need a wallet?

`x402 pay --dry-run` reads the quote. It can use the active account or a public address for the target chain passed with `--account`. Previewing requires no key import or wallet unlock. Without either selection, the CLI returns `missing_wallet_address` before requesting the quote. A real payment requires a signing account. For a local encrypted wallet, supply its master password through a secure input source.

## Should I retry a failed payment?

If `command` is `"migration"`, finish the wallet upgrade and run the preview again. For a result with `command: "x402.pay"`, check `success`. On success, read `data.settled` and `data.delivered` and verify the resource body. If a successful receipt has neither `data.payer` nor `data.payment`, reconcile it with the provider before attributing the transaction to this invocation. On failure, a confirmed settlement can appear in `error.details.paymentStatus` as `"settled"` with the hash in `error.details.txHash`. Give that hash to the provider if the resource is missing. For an unknown outcome, check the candidate transaction on its network when available or ask the provider to trace the request before paying again. [Payment result fields](./command-reference.md#x402-payment-result).

For a B.AI recharge, first see which step failed. If the response to order creation was lost, check `bai recharge-orders` for an unpaid order. If `data.creditStatus` is `unconfirmed`, check `data.code` and verify the original transaction. If the reporting window has closed (`RECHARGE_TX_TOO_OLD`), contact B.AI support with the hash. For a temporary reporting failure, retry the report with the original hash and recipient details. If processing the payment response failed with `error.details.paymentStatus: "settled"`, use the original hash and recipient in `error.details` for the report. [Report an existing recharge](./command-reference.md#report-existing-recharge).

## Does the Skill installer install the CLI?

`npx skills add` installs the Skill definition. Install the matching CLI separately when using that command. The dedicated `wallet-cli/install.sh` script in Skills 3.1.0 can install both the Skill and wallet-cli 4.16.0. Its `--dry-run` option shows what it would install. [Skills quick start](/McpServer-Skills/SKILLS/QuickStart/).
