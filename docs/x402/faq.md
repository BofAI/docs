---
title: 'FAQ'
description: 'Answers to common questions about x402 payments, SDK installation, and integration.'
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# FAQ

### General

#### What is x402 in one sentence?

x402 revives the long-unused HTTP `402 Payment Required` status code and transforms it into a fully functional on-chain payment layer designed for APIs, websites, and autonomous AI agents. This guide covers TRON, BSC, and Base.

#### Is x402 a commercial product?

**No.** x402 is an open-source blockchain implementation of the x402 protocol. The [repository](https://github.com/BofAI/x402) is MIT-licensed, while the published npm packages `@bankofai/x402-tron` and `@bankofai/x402-tron-extensions` declare `Apache-2.0` in their `package.json` (as do the official `@x402/*` packages). You are free to use it without purchasing any commercial product.

#### Why replace traditional payment channels or API keys?

Traditional payment systems rely on credit card networks, user accounts, and complex UI flows. x402 removes these dependencies and leverages the speed and low cost of blockchain networks to enable programmatic, HTTP-native payments—particularly well-suited for AI agents.

#### Is x402 only for crypto-native projects?

Not at all. Any Web API or content provider—whether Web3-native or traditional Web2—can integrate x402 to enable low-cost, frictionless blockchain-based payments.

---

### Language & Framework Support

#### What languages and frameworks are supported?

BANK OF AI’s TRON SDK is written in TypeScript: the TRON packages are published as `@bankofai/x402-tron` and `@bankofai/x402-tron-extensions`, and Core, EVM and the framework integrations are the official `@x402/*` packages:

- **Server middleware**: Express, Fastify, Hono, Next.js
- **Client**: wrapped `fetch` (`@x402/fetch`), Axios, MCP transport
- **Facilitator**: chain-agnostic engine with per-scheme verify + settle

The x402 Foundation also maintains Python and Go implementations of the protocol. [Foundation SDKs](https://github.com/x402-foundation/x402#installation)

BANK OF AI’s retired Python SDK and the old root `legacy/` archive were removed in x402 v2.0.0, and the compatibility npm packages under `typescript/packages/legacy/` in v2.1.0.

---

### Facilitator

#### Who runs the Facilitator?

Sellers can use the officially hosted Facilitator. To self-host on TRON mainnet, deploy the standalone `BofAI/x402-facilitator` service and restrict its API port to your resource server. [Hosted service setup](/x402/core-concepts/OfficialFacilitator/) · [Mainnet deployment instructions](/x402/getting-started/quickstart-for-sellers/#3-self-hosted-switch-the-facilitator-to-mainnet)

Use the SDK’s `examples/typescript/facilitator/basic` for local testing. It accepts anonymous settlement requests, so bind it to `127.0.0.1` before starting it. [Local setup instructions](/x402/getting-started/quickstart-for-sellers/#42-start-the-facilitator)

#### How do you prevent a malicious Facilitator from stealing funds or forging settlements?

Changing a signed field invalidates the signature. What the buyer authorizes and when funds move depend on the scheme.

- **`exact`.** The buyer authorizes the quoted amount for the specified recipient. Settlement transfers that amount on-chain.
- **`upto`.** The buyer signs a maximum. The resource server supplies the actual charge, and settlement enforces the signed cap. On TRON, a zero charge succeeds with an empty `transaction` field.
- **`batch-settlement`.** The buyer signs a cumulative limit for a funded channel. On TRON the resource server can record a voucher charge off-chain and return success with an empty `transaction`. A later on-chain claim records the amount owed, and a separate settlement transaction pays the recipient.
- **`exact_gasfree` (TRON).** The buyer signs the recipient, the payment amount, and a separate maximum relayer fee. The relayer submits the transfer.
- **`auth-capture` (EVM).** In the default escrow flow, authorization locks the funds. Capture transfers the authorized funds, up to the amount still held.

For an on-chain payment, check the confirmed transaction or contract state when you need independent proof of payment. For a TRON voucher charged locally, the decoded `PAYMENT-RESPONSE` contains the charge in `extra.chargedAmount` and the running total in `extra.channelState.chargedCumulativeAmount`, both in atomic units. The top-level `amount` and `transaction` are empty strings. Reconcile the later on-chain payout by its settlement transaction.

---

### Pricing Strategies & Plans

#### How should I price an endpoint?

Common pricing models include:

- **Flat rate per call**: e.g., `1 USDT` per request
- **Tiered pricing**: Different prices for endpoints like `/basic` and `/pro`
- **`exact` scheme**: Pay the exact amount advertised per call

#### What payment schemes does x402 support?

The five payment schemes covered here support different chains and payment flows.

- **`exact`**: Pay the exact advertised amount. EIP-3009 tokens (e.g. official Base USDC) settle gaslessly via `transferWithAuthorization`; plain ERC-20/TRC-20 tokens (e.g. BSC USDC/USDT, TRON USDT/USDD) settle via Permit2 and require an allowance that covers the quoted amount. The `exact` wire payload conforms to the **x402 Foundation** v2 spec.
- **`upto`**: The buyer authorizes a maximum via Permit2. For metered billing with Express, call `setSettlementOverrides(res, { amount })` with the actual charge before sending the response. Without the override, the server submits the full quote for settlement.
- **`batch-settlement`** uses a funded channel and off-chain vouchers for repeated requests. A batch claim records the amounts owed, and a separate settlement transaction transfers the funds. Unused balances can be refunded.
- **`exact_gasfree`** (TRON only): Allows buyers to pay with USDT/USDD without holding TRX for gas. The relayer covers on-chain Energy. On Mainnet and Nile, the SDK’s default proxy authenticates to the relayer for the buyer. The relayer deducts its own fee from the payment token, on top of the payment amount.
- **`auth-capture`** (EVM) supports Base Commerce Payments authorization, capture, void, and refund. `@x402/evm@2.32.0` includes the client, resource server, and facilitator implementations.

#### Can this SDK interoperate with the x402 Foundation (formerly Coinbase) v2 reference implementation?

**Yes.** The `exact` payment scheme (EVM and TRON) conforms to the v2 specification published by the **x402 Foundation**:

- A v2 client can pay an `exact` offer when it has registered the scheme for that network and supports the quoted token and transfer method.
- In the V2 structure, transfer authorization data is a structured object: `payload.authorization` on the EIP-3009 path, `payload.permit2Authorization` on the Permit2 path.
- BSC USDT/USDC are plain ERC-20s (no ERC-3009). Under `exact`, Permit2 needs enough allowance for the current quote. If the existing allowance is too low, the buyer can approve on-chain before paying. On a route that advertises `erc20ApprovalGasSponsoring`, a compatible wallet can sign the approval for the facilitator to relay. Verification fails with `permit2_allowance_required` if the allowance remains insufficient and no usable approval is attached.
- Base Mainnet official USDC uses EIP-3009 under `exact`: the payer signs the EIP-712 message `TransferWithAuthorization`, so no Permit2 approval is required.
- The former `legacy/examples/bsc-testnet-smoke/` interoperability smoke tests were removed together with the root `legacy/` archive in x402 v2.0.0. Use the runnable [`examples/typescript`](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript) workspace as the client → server → facilitator reference for SDK 2.1.6; since v2.1.0 it covers TRON only, so for EVM use the [upstream examples](https://github.com/x402-foundation/x402/tree/main/examples/typescript).

---

### Assets, Networks & Fees

#### What assets and networks are supported?

| Network                     | Token         | Status      |
| --------------------------- | ------------- | ----------- |
| TRON Mainnet (`tron:728126428`) | USDT (TRC-20) | **Mainnet** |
| TRON Nile (`tron:3448148188`)       | USDT (TRC-20) | **Testnet** |
| TRON Shasta (`tron:2494104990`)   | USDT (TRC-20) | **Testnet** (SDK/CLI only — the official facilitator does not settle Shasta; use Nile or self-host) |
| TRON Mainnet (`tron:728126428`) | USDD (TRC-20) | **Mainnet** |
| TRON Nile (`tron:3448148188`)       | USDD (TRC-20) | **Testnet** |
| BSC Mainnet (`eip155:56`)     | USDT (BEP-20) | **Mainnet** |
| BSC Mainnet (`eip155:56`)     | USDC (BEP-20; `0x8AC76a…`, not in any shipped token registry — explicit asset only) | **Mainnet** |
| BSC Testnet (`eip155:97`)     | USDT (BEP-20) | **Testnet** |
| BSC Testnet (`eip155:97`)     | USDC (BEP-20) | **Testnet** |
| Base Mainnet (`eip155:8453`) | Official USDC (ERC-20, EIP-3009) | **Mainnet** |
| Base Sepolia (`eip155:84532`) | USDC (ERC-20, EIP-3009) | **Testnet** |

Core 2.32.0 matches concrete network IDs literally. For example, a client registered for `tron:3448148188` cannot select a Nile offer advertising `tron:0xcd8690dc`. Convert legacy settings with `normalizeTronNetwork()` from `@bankofai/x402-tron` and use decimal IDs on both sides.

Only some of these are **default assets** (USDT on the three TRON networks, USDC on Base and Base Sepolia). Since SDK 1.1.0 a client's spend controls reject any other asset — including TRON USDD and every BSC asset — unless it is allowlisted via `spendControls.allowedAssets`. To cap payments for an allowlisted non-default token, set `maxAmountPerPayment` on its entry in the token’s smallest units.

To price a custom TRC-20 by symbol, call `registerToken` in the seller process before initializing the route. For a plain TRC-20, specify `assetTransferMethod: "permit2"`. Advertise a custom BEP-20 with an explicit `{ asset, amount, extra }` route price. [Custom token configuration](/x402/core-concepts/network-and-token-support/#adding-custom-tokens).

#### What fees are involved?

- **Network Fees**:
  - On TRON, the Facilitator uses its own Energy and Bandwidth for settlement transactions it broadcasts and spends TRX if resources are insufficient. Since SDK 1.2.0, a Facilitator that enables `trc20ApprovalResourceSponsoring` can also cover the payer's first Permit2 `approve` by temporarily delegating its own staked Energy — and, when needed, Bandwidth — to the payer and reclaiming it after the approve is broadcast.
  - On BSC, standalone Facilitator v2.3.6 pays BNB for the settlement transaction. It registers `erc20ApprovalGasSponsoring` for configured EVM networks. If the seller declares it on the Permit2 route, the Facilitator can relay the buyer’s pre-signed ERC-20 approval. The buyer needs BNB for that approval, or test BNB on BSC Testnet. An existing allowance that covers the payment skips the approval.
  - On Base, the Facilitator pays ETH for settlement. Official Base USDC uses EIP-3009 for `exact` and needs no approval transaction. On a Permit2 route that relays a buyer-signed ERC-20 approval, the buyer pays ETH for that approval.
- **Facilitator service fees** depend on the scheme. The schemes served by standalone Facilitator 2.3.3 through 2.3.6 carry no service fee. SDK 1.0.1 removed `base_fee` and `/fee/quote`. EVM `auth-capture` can configure a fee recipient and fee bounds.
- **TRON GasFree relayer fees** are charged in the payment token. With `wallet-cli x402 pay`, use `--max-gasfree-fee` (or `--max-gasfree-fee-raw` in atomic units) to cap the fee separately. The TypeScript SDK 2.1.6 checks the payment amount plus the maximum relayer fee against the applicable `maxAmountPerPayment` before signing. For a 1 USDT payment with a maximum fee of 0.1 USDT, the cap must allow at least 1.1 USDT.

---

### Security

#### Do I need to expose my private key to the backend?

**No.** Recommended security model:

1. **Buyer (client/agent)** signs payment authorizations with the selected wallet. With Agent Wallet, `wallet_cli` and `raw_secret` sign locally. The `privy` provider sends signing requests to the Privy API.
2. **Seller.** For an `exact` route, the resource server sends the signed payload and the route’s payment requirements to the facilitator for verification. The buyer’s private key stays with the signer.
3. **Facilitator** submits transactions with its own settlement wallet, resolved through `@bankofai/agent-wallet` — with the `privy` or `wallet_cli` provider the key stays outside the facilitator process (`raw_secret` keeps a plaintext key in config and is for development only).

#### How do refunds work? {#how-does-refunds-work}

- **`exact`.** Once the payment settles on-chain, the seller can refund the buyer by sending a new transfer.
- **`upto`.** Settle only the amount used. The unused portion of the signed limit stays with the buyer.
- **`batch-settlement`.** A cooperative TRON refund requires the signature of the receiver authorizer bound to the channel. The 2.1.6 example server runs claims and settlements by default. For automatic refunds, configure `receiverAuthorizerSigner` on the server scheme, then pass both `refundIntervalSecs` and `selectRefundChannels` when starting the channel manager. With only a timer, the manager skips the refund job. The payer can also initiate a unilateral withdrawal and finalize it after the channel’s `withdrawDelay`. [TRON batch refund requirements](/x402/core-concepts/facilitator/#facilitator-235).
- **`auth-capture` (EVM).** Check `/supported` for the target network. For a stored payment with a delegated operator, the resource server can use `AuthCaptureLifecycleManager` from `@x402/evm@2.32.0`. A custom operator handles voids and refunds directly.
  - **Release a hold.** Call `voidPayment(paymentInfoHash)` to release the amount still held in escrow. The funds are already in the escrow contract.
  - **Refund a captured payment.** Call `refund(paymentInfoHash, { amount })` before the refund deadline. Pass a positive integer string in token base units, up to the remaining refundable balance. For this operation the facilitator must enable `refundFunding`, and the operator must hold enough tokens and approve the refund collector to spend them.

---

### AI Agent Integration

#### How does an agent know how much to pay?

The flow mirrors a human user:

1. Send initial request.
2. Parse `PAYMENT-REQUIRED` header in the response.
3. Sign the payment payload using the x402 client SDK.
4. Retry request with `PAYMENT-SIGNATURE` header attached.

#### Does an agent need a wallet?

**Yes.** A programmatic wallet (via x402 signer classes) enables signing payment payloads without exposing mnemonic phrases.

---

### Development Guide

#### How do I develop with x402 locally?

Install the published packages in your TypeScript app and build against npm, for example:

```bash
pnpm add --save-exact @x402/core@2.32.0 @x402/fetch@2.32.0 @bankofai/x402-tron@2.1.6 @x402/evm@2.32.0 @bankofai/agent-wallet
pnpm add --save-exact @x402/express@2.32.0
```

Use the framework package that matches your server (`@x402/express`, `@x402/hono`, `@x402/fastify`, or `@x402/next`), at the same `2.32.0` as `@x402/core` — `@bankofai/x402-tron` 2.1.6 requires exactly `@x402/core@2.32.0`. Add `@bankofai/x402-tron-extensions@2.1.6` only if you use TRON resource sponsoring. The [`examples/typescript`](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript) workspace is a runnable reference for client → server → facilitator flows, not a prerequisite for application development.

For TronWeb HTTP dependency overrides in your own application, see [Dependency security](/x402/sdk-features/#dependency-security).

When upgrading an existing application, align all official `@x402/*` transports too. If you use `@x402/core/schemas`, migrate to Zod 4 and replace `error.errors` with `error.issues`; see the [SDK Feature Matrix](/x402/sdk-features/).

#### Which testnet is recommended?

**TRON Nile** is recommended for TRON testing:

- Faucet: https://nileex.io/join/getJoinPage
- Explorer: https://nile.tronscan.org

**BSC Testnet** is recommended for BSC testing:

- Faucet: https://www.bnbchain.org/en/testnet-faucet
- Explorer: https://testnet.bscscan.com

---

### Troubleshooting

#### Why do I still receive `402 Payment Required` even after sending `PAYMENT-SIGNATURE`?

Inspect the response headers from the resource server. Both decoders below are exported by `@x402/core/http`.

- **Read `PAYMENT-RESPONSE` first when present.** Use `decodePaymentResponseHeader` to read `errorReason`, `network`, and `transaction`. When settlement fails, Core 2.32.0 returns HTTP `402` with an empty JSON object (`{}`) by default. A TRON `exact` receipt with `settlement_pending` and a transaction ID means the transaction was broadcast. Check that transaction on the network in the receipt and wait for its outcome before paying again.
- **If only `PAYMENT-REQUIRED` is present, read the payment requirements.** Use `decodePaymentRequiredHeader` to read `error` and `accepts`. An initial unpaid request has the default JSON body `{"error":"Payment required"}`. For a signed request, check `error` for the verification reason, such as an invalid signature, amount mismatch, or insufficient balance. Browser requests can receive an HTML paywall, and routes can customize the body.

When `exact` or `upto` verification returns `permit2_allowance_required`, the resource server returns HTTP `412` with that reason in the `error` field of `PAYMENT-REQUIRED`. Insufficient Permit2 allowance during TRON `batch-settlement` deposit verification returns HTTP `402` with `invalid_batch_settlement_tron_permit2_allowance_required`.

#### It works on Nile but fails on Mainnet — why?

- Network configuration not updated
- Using testnet tokens instead of real mainnet tokens
- A self-hosted Facilitator needs Energy and Bandwidth or enough TRX in its mainnet settlement wallet. On TRON, the official service sponsors approvals only for Nile USDT. A mainnet buyer with insufficient Permit2 allowance needs resources for the approval transaction.
- Token contract address differs between networks

### Still Have Questions?

• Submit a GitHub Issue in the [x402 repository](https://github.com/BofAI/x402)
• Refer to the [reference examples](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript) in the x402 repository for a complete client → server → facilitator loop
