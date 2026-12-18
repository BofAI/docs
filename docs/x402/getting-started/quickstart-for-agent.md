---
title: "Quickstart for AI Agents"
description: "Set up agent payments through wallet-cli."
---

# Quickstart for AI Agents

This quickstart uses the built-in `x402 pay` command in **wallet-cli 4.16.0**. wallet-cli manages the account and signing, while the agent selects commands, previews payments, and interprets results. With **wallet-cli 5.0.0**, install `@bankofai/wallet-cli-x402-plugin@1.0.0` first and check that `wallet-cli plugin list -o json` reports `state: "ok"` for `x402`. [Wallet CLI versions](/wallet-cli/#wallet-cli-5-plugins).

1. Follow the [Wallet CLI quick start](/wallet-cli/quickstart/), configure an account locally, and verify its address.
2. If using a Skill, follow the [Skills quick start](/McpServer-Skills/SKILLS/QuickStart/) and match its dependency version to the CLI.
3. Obtain the endpoint URL from the provider and preview its offer with `--dry-run -o json`. The command below uses the local Nile `/credit` endpoint. Check `command` in the result. If it is `"migration"` and `data.originalCommandExecuted` is `false`, no request reached the endpoint. Rerun the preview once migration is complete. The preview itself returns `command: "x402.pay"`.
4. When the preview returns `data.paymentRequired: true`, show the network, recipient, token contract, amount in smallest units, and, for this Nile `exact` route, the authorization duration (`maxTimeoutSeconds`) from `data.selected`. Ask the provider to correct the offer if it omits the recipient or the duration is not a positive integer within the buyer’s approved range. The Nile `exact` preview omits any network fee for a separate token approval. A real payment fetches a fresh offer. To enforce the approved recipient and duration, use a client that checks both before signing. Use an approved secure password source for signing. [Buyer example with a 30–300 second window](/x402/getting-started/quickstart-for-human/)
5. Check that the result names `command: "x402.pay"`. If `success` is `true`, read `data.settled` and `data.delivered` separately and save `data.paymentResponse.transaction` for a successful receipt. A receipt on an initial non-402 response has no `data.payer` or `data.payment` and should not be booked as a payment by this invocation. On failure with `error.details.paymentStatus: "settled"`, retain `error.details.txHash`. Ask the provider to trace the original hash if the resource is missing or the receipt cannot be attributed. [Payment result fields](/wallet-cli/command-reference/#x402-payment-result).

```bash
wallet-cli x402 pay http://localhost:4021/credit \
  --network tron:3448148188 --scheme exact --token USDT --max-amount 1 --dry-run -o json
```

A matching HTTP 402 preview returns `data.dryRun: true` and `data.selected`. Even if that 402 also carries a `PAYMENT-RESPONSE` header, the preview only shows the offer. If the provider has already returned a payment receipt, reconcile the original transaction before paying. If the first request returns HTTP 200, the CLI returns that resource response instead. Even if the endpoint attached a settlement receipt, the preview did not submit a payment.

Example agent request:

> Use wallet-cli to inspect the local test endpoint `http://localhost:4021/credit`. Preview the TRON Nile (`tron:3448148188`) USDT payment using `--dry-run`, with a cap of 1 USDT. Do not sign or pay.

Never print private keys or master passwords into chat, logs, or command arguments. Do not use `echo` to reveal a private key as a setup check. Use a testnet endpoint you control for test payments; production services may support mainnet only.

Honor `error.details.retryPayment: false`. If a preview returns `no_matching_requirement` and `paymentStatus: "not_sent"`, check the offer against the selected network, token and scheme. If an actual payment returns `paymentStatus: "unknown"`, check any candidate transaction on its network or ask the provider to trace the original request.

If an actual Nile payment stops with `paymentStatus: "not_sent"`, a separate Permit2 approval may already have been broadcast. On an approval confirmation timeout, use `error.details.txId` to check the approval on Nile and read the wallet’s USDT allowance before retrying.

- [Command reference](/wallet-cli/command-reference/)
- [Build an x402 service](/x402/getting-started/quickstart-for-sellers/)
- [x402 SDK](/x402/sdk-features/)
