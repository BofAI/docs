---
title: 'Network & Token Support'
description: 'Supported x402 networks, token contracts, default assets, and approval requirements.'
---

import ThemedImage from '@theme/ThemedImage';

# Network & Token Support

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## TRON Network Identifiers

x402 adopts the CAIP-2 network identifier format `tron:<decimal_chain_id>`.
Use the exported constants from `@bankofai/x402-tron` (`TRON_MAINNET`, `TRON_NILE`, `TRON_SHASTA`) in application code instead of copying identifier strings.

### Identifier Reference

| Network Name | CAIP-2 ID | SDK Constant | Description |
| :----------- | :-------- | :----------- | :---------- |
| **TRON Mainnet** | `tron:728126428` | `TRON_MAINNET` | TRON Mainnet (Production) |
| **TRON Shasta**  | `tron:2494104990`  | `TRON_SHASTA`  | TRON Shasta Testnet |
| **TRON Nile**    | `tron:3448148188`  | `TRON_NILE`    | TRON Nile Testnet |

> **TRON ID format**: since `@bankofai/x402-tron` 2.0.0 the SDK constants use decimal CAIP-2 references. The older hexadecimal forms (`tron:0x2b6653dc`, `tron:0xcd8690dc`, `tron:0x94a9059e`) are still accepted as input aliases and are normalized to the decimal form. The official facilitator reports the decimal identifiers in `/supported`.

---

## BSC Network Identifiers

In the x402 protocol (on-the-wire), BSC uses the EIP-155 chain ID format:

| Network Name     | Protocol ID   | Description                    |
| :--------------- | :------------ | :----------------------------- |
| **BSC Mainnet**  | `eip155:56`   | BSC Mainnet (Production)      |
| **BSC Testnet**  | `eip155:97`   | BSC Testnet (Chapel)          |

> **Note**: A self-hosted Facilitator's YAML config takes **canonical CAIP-2 identifiers only** — `eip155:56`, `eip155:97`, `eip155:8453`, `eip155:84532`, `tron:728126428`, `tron:3448148188`, `tron:2494104990`. Deprecated hexadecimal TRON IDs (`tron:0x…`) are still accepted and normalized to decimal. Friendly aliases such as `bsc:mainnet` or `tron:nile` are not resolved and are rejected at startup.

---

## Base Network Identifiers

Base uses canonical EIP-155 identifiers on the x402 wire:

| Network Name | Protocol ID | Description |
| :----------- | :---------- | :---------- |
| **Base Mainnet** | `eip155:8453` | Production network |
| **Base Sepolia** | `eip155:84532` | CLI/SDK test network |

Base Mainnet uses official USDC and the `exact` scheme with EIP-3009 authorization. The payer signs a `transferWithAuthorization` message off-chain; no Permit2 approval is required.

---

## Overview

x402 is purpose-built for blockchain ecosystems, enabling native on-chain payment verification and settlement.
The protocol uses secure signing mechanisms to ensure tamper-resistant message authorization.

### Supported Networks

| Network Environment | Status     | Notes |
| :------------------ | :--------- | :---- |
| **TRON Mainnet**    | **Mainnet** | **Production network** for real-value assets |
| **TRON Nile**       | **Testnet** | **Recommended testnet** for development and debugging |
| **TRON Shasta**     | **Testnet** | Alternative testnet — SDK/CLI only; the official facilitator does not settle Shasta, so use Nile or self-host |
| **BSC Mainnet**     | **Mainnet** | **Production network** for real-value assets |
| **BSC Testnet**     | **Testnet** | **Recommended testnet** for BSC development |
| **Base Mainnet**    | **Mainnet** | **Production network** using official USDC |
| **Base Sepolia**    | **Testnet** | CLI/SDK testing |

---

## Supported Tokens

x402 supports **TRC-20, BEP-20, and ERC-20** tokens. TRON/BSC routes use their configured stablecoins; Base uses official USDC.

### Supported Token List

| Symbol | Network        | Contract Address |
| :------ | :------------- | :--------------- |
| **USDT** | `tron:728126428` | `TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t` |
| **USDT** | `tron:3448148188`    | `TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf` |
| **USDT** | `tron:2494104990` | `TG3XXyExBkPp9nzdajDZsozEu4BkaSJozs` |
| **USDD** | `tron:728126428` | `TXDk8mbtRbXeYuMNS83CfKPaYYT8XWv9Hz` |
| **USDD** | `tron:3448148188`    | `TGjgvdTWWrybVLaVeFqSyVqJQWjxqRYbaK` |
| **USDT** | `eip155:56`    | `0x55d398326f99059fF775485246999027B3197955` |
| **USDC** | `eip155:56`    | `0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d` (not in any shipped token registry — explicit asset only) |
| **USDT** | `eip155:97`    | `0x337610d27c682E347C9cD60BD4b3b107C9d34dDd` |
| **USDC** | `eip155:97`    | `0x64544969ed7EBf5f083679233325356EbE738930` |
| **USDC** | `eip155:8453`  | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` |
| **USDC** | `eip155:84532` | `0x036CbD53842c5426634e7929541eC2318f3dCF7e` |

> **Default assets vs. opt-in assets (SDK 1.1.0+)**: the default-asset registries resolve **USDT** on TRON (`tron:728126428`, `tron:3448148188`, `tron:2494104990`, from `@bankofai/x402-tron`) and **USDC** on Base (`eip155:8453`, `eip155:84532`, from the official `@x402/evm` 2.29.0). `@x402/evm` also ships defaults for further EVM networks (Ethereum, Polygon, Arbitrum, Avalanche, Celo, Sei, MegaETH, Monad, XDC, Flare and others) that this page does not table, but **none for BSC**: a BSC route must be priced with an explicit `{ asset, amount, extra }` object. Everything else in the table above — TRON USDD, every BSC asset, and any custom token — is server-advertised only: with the 1.1.0 client spend controls on by default, a client refuses to pay it unless you allowlist it via `spendControls.allowedAssets`. For CLI asset selection, follow the [wallet-cli command reference](/wallet-cli/command-reference/).

> **Extensibility**: The protocol is highly extensible. By registering tokens through the TRON token registry (`registerToken` from `@bankofai/x402-tron`) or an explicit `{ asset, amount, extra }` price on the server route, you can support any custom TRC-20 or BEP-20 token.

> **Token selection for the `exact` scheme**: EIP-3009 tokens (for example official Base USDC) settle gaslessly via `transferWithAuthorization`. Plain ERC-20 tokens (for example BSC USDC/USDT and TRON USDT/USDD) settle via the Permit2 path and need a one-time `approve(Permit2)` — on TRON the client auto-broadcasts it on first payment (on EVM it never does; see the sponsoring paths below), or, on TRON when the server advertises `trc20ApprovalResourceSponsoring` (SDK 1.2.0+), signs it and lets the facilitator sponsor and broadcast it (since 2.1.0 only with the client extension from `@bankofai/x402-tron-extensions` registered). See [TRON transfer methods](#tron-exact-transfer-method) for the TRON selection rules. On EVM, Permit2 assets carry `extra.assetTransferMethod: "permit2"`. An EVM Permit2 asset that also implements EIP-2612 carries `{ name, version }` alongside `assetTransferMethod`; omitting that pair is precisely how a server tells clients to skip EIP-2612. Both sponsoring paths live inside the permit2 branch, so neither applies to an EIP-3009 asset. On a permit2 asset the client signs a gasless EIP-2612 permit when a `readContract` capability is available (from the signer or a configured RPC), the server advertises the `eip2612GasSponsoring` extension, `extra` carries both `name` and `version`, and the current Permit2 allowance does not already cover the payment. Note the asymmetry: a *missing* read capability skips the permit entirely, whereas a read that *throws* is caught and signing proceeds. Otherwise the client *tries* ERC-20 approval gas sponsoring, which needs `readContract`, the separate `erc20ApprovalGasSponsoring` extension from the server, a signer that can sign raw transactions, and a transaction count (from the signer or a configured RPC), and again an allowance that does not already cover the payment; there the client signs an `approve` for `MaxUint256` — always the max, regardless of the payment amount — that the facilitator broadcasts. When neither path qualifies the payload carries no sponsoring extension at all. Among the shipped default assets the `supportsEip2612` flag is set on MegaETH MegaUSD (mainnet) and on Mezo mUSD and Radius SBC (mainnet and testnet).

---

## Secure Signing

x402 uses typed data signing for all payment-related signatures.

### Key Benefits

- **Off-chain Authorization**
  Buyers sign transfer intent locally (off-chain) without locking funds in advance.

- **Trust-Minimized**
  Signatures include strict constraints (amount, recipient, expiration), preventing the Facilitator from moving funds beyond the explicitly authorized scope.

- **On-chain Verifiability**
  All signatures can be cryptographically verified at the smart contract level, ensuring immutability and integrity.

---

## Token Configuration Parameters

When configuring an `HTTP 402` payment request on the server side, you must explicitly define:

1. **Network** – The unique network identifier (e.g., `tron:3448148188` or `eip155:8453`)
2. **Asset** – The TRC-20/BEP-20/ERC-20 token **contract address**
3. **Amount** – The integer value in the token’s **smallest unit (raw amount)**

> **Precision Example**
> USDT on TRON uses **6 decimals**.
> To charge **1.0 USDT**, you must configure the amount as:
> `1000000`

---

## Payment Schemes

x402 defines five named payment schemes. Four have complete client + server + facilitator implementations per chain family; `auth-capture` currently ships an EVM client only.

### `exact` Scheme

The `exact` scheme pays the exact amount advertised. It covers two token transfer paths:

- **EIP-3009 `transferWithAuthorization`** — for tokens that natively support it (e.g. official Base USDC). Gasless: no `approve` needed; the client signs a typed-data authorization and the facilitator calls `transferWithAuthorization` on-chain.
- **Permit2** — for plain ERC-20 / TRC-20 tokens that do not implement ERC-3009 (e.g. BSC USDC/USDT, TRON USDT/USDD). The client signs a Permit2 witness and the facilitator settles via the `x402ExactPermit2Proxy` contract. A one-time `approve(Permit2)` is required; on TRON the client auto-broadcasts it on first payment, while on EVM it must already be in place or be relayed through a gas-sponsoring extension. On TRON, SDK 1.2.0 adds the `trc20ApprovalResourceSponsoring` extension — when the server advertises it, the client signs that approve without broadcasting it and the facilitator delegates the Energy/Bandwidth and broadcasts it, so the payer needs no TRX for the approve. Since 2.1.0 the client must register `createTrc20ApprovalResourceSponsoringClientExtension(signer)` from `@bankofai/x402-tron-extensions`; otherwise the payment fails with `trc20_approval_client_extension_not_registered`.

The `exact` scheme conforms to the **v2 wire format** published by the **x402 Foundation**: a stock v2 client can pay a protected endpoint on this SDK's server directly, and this SDK's client can pay any v2-compliant server — no project-specific translation required. Transfer authorization data is carried in `payload.authorization` on the EIP-3009 path and in `payload.permit2Authorization` on the Permit2 path.

#### TRON `exact` transfer methods {#tron-exact-transfer-method}

In SDK 2.1.4, the resource server resolves `extra.assetTransferMethod` in this order.

1. Use the explicit method in `accepts[].price.extra.assetTransferMethod` if it is valid for the token. For `eip3009`, the token must implement `transferWithAuthorization`. Supply the token's TIP-712 domain `name` and `version`.
2. If the method is omitted, use the registered token's method when one is set. The USDT and USDD contracts listed above resolve to `permit2`. Setting `eip3009` for those contracts fails validation.
3. If neither specifies a method, use `permit2` when it is the only method advertised in the facilitator's `/supported` entry at `extra.supportedAssetTransferMethods`. When `eip3009` is advertised or the list is absent, use `eip3009`. The server rejects any resolved method excluded by the advertised list.

The resource server writes the resolved method into the quote's `extra.assetTransferMethod`. A client or facilitator receiving a quote that still omits it uses the registered method, with `eip3009` as the fallback. For an unregistered Permit2 token, ensure the requirements sent to the client and facilitator both specify `assetTransferMethod: "permit2"`.

Use a TRC-20 token contract address and a positive decimal integer string in atomic units for `amount`. The SDK rejects malformed addresses and infrastructure contracts such as Permit2, the settlement proxies, and batch contracts and collectors. Use Base58 addresses in route configuration. The wallet-backed facilitator also normalizes 20-byte `0x` asset addresses before its contract reads. [TRON Exact specification](https://github.com/BofAI/x402/blob/v2.1.4/specs/schemes/exact/scheme_exact_tron.md).

### `upto` Scheme

Usage-based billing. The client signs a Permit2 authorization for up to a **maximum** amount; the server decides the **real usage** per request and settles only that (≤ max). One signature shape, a different charge each request — ideal for **metered billing** (LLM token usage, compute time, bandwidth). Available on EVM and TRON (both Permit2).

### `batch-settlement` Scheme

A payment-channel scheme for high-frequency micro-payments (e.g. AI agent per-token billing). The payer **deposits once** on-chain, then pays many requests with off-chain **vouchers**; the facilitator **claims** a batch and **settles** to `payTo` in a single tx — so N requests cost ~one deposit's worth of gas. Includes a **refund** path for the unused balance. Available on EVM and TRON.

### `auth-capture` Scheme

An EVM client implementation for refundable Base Commerce Payments: authorize funds first, then capture, void, or refund them later. The official `@x402/evm` package (which the SDK uses for EVM since 2.1.0) currently exposes `@x402/evm/auth-capture/client`; its server and facilitator implementations are not shipped yet, so it cannot currently be deployed end to end using only the published package.

### `exact_gasfree` Scheme

TRON-specific. Allows buyers to pay with USDT/USDD **without holding TRX for gas fees**. The payer signs a TIP-712 GasFree permit and a relayer pays the on-chain energy via the official GasFree Proxy — no TRX for the payer, no one-time `approve`. Funds come from the payer's GasFree custodial wallet (not the main wallet). The SDK registers GasFree on `tron:728126428`, `tron:3448148188`, and `tron:2494104990`, but the official facilitator only proxies the relayer for TRON Mainnet and Nile — the built-in Shasta relayer URL has no upstream behind it, so Shasta GasFree needs your own relayer.

The relayer charges its own fee in the payment token, **on top of** the payment amount, so the GasFree account must hold enough to cover both.

:::info What the relayer fee is
**The relayer fee is the service charge of the GasFree relayer**: instead of burning your own TRX, the relayer fronts the on-chain energy/bandwidth, and in exchange deducts a fee from your GasFree account, denominated in the payment token (e.g. USDT). It is composed of a fixed **transfer fee** per payment, plus a one-time **activation fee** on the first payment if the GasFree account is not yet activated. The rates are quoted per token by the relayer's API; the client queries and estimates them before signing (when the relayer reports no rate for the token, the client signs a default ceiling of one whole token instead), and the signed permit carries a `maxFee` ceiling the relayer cannot exceed. It is counted **separately** from the payment amount (the money the seller receives) — `--max-amount` does not cover it, so cap it with `--max-gasfree-fee`.
:::

#### Paying with GasFree from the CLI

```bash
wallet-cli x402 pay --dry-run <url> --network tron:728126428 \
  --scheme exact_gasfree \
  --max-amount 0.01 \
  --max-gasfree-fee 0.5 \
  -o json
```

The CLI takes the first requirement in the server's `accepts` list that matches your filters — it does not prefer GasFree — so pass `--scheme exact_gasfree` whenever the endpoint also advertises plain `exact`. `--max-amount` does not cover the relayer fee — cap that separately with `--max-gasfree-fee` (or `--max-gasfree-fee-raw`). See the [CLI command reference](/wallet-cli/command-reference/#gasfree-payments-tron).

### How Payment Schemes Work

1. **Authorize**
   The client signs a typed-data message authorizing the payment (exact amount, or a maximum for `upto`/`batch-settlement`).

2. **Execute**
   The server performs the requested task and (for usage-based schemes) calculates the **actual cost**.

3. **Settle**
   The Facilitator submits the on-chain transaction — `transferWithAuthorization`, Permit2 `permitTransferFrom`, a batch claim, or a GasFree relay — based on the scheme.

<ThemedImage
  alt="How payment schemes work: authorize, execute, settle"
  sources={{
    light: '/img/diagrams/x402-payment-scheme-flow.light.svg',
    dark: '/img/diagrams/x402-payment-scheme-flow.svg',
  }}
/>

---

## Deploying a Private Facilitator

You may deploy your own Facilitator to gain full control over payment verification and settlement. The self-hosted example (`examples/typescript/facilitator/basic`) is an Express service exposing `/verify`, `/settle`, `/supported` — no database required.

### Core Responsibilities

1. **Verify** – Validate typed-data signatures and payload integrity
2. **Submit** – Construct and broadcast the on-chain settlement transaction
3. **Monitor** – Track on-chain confirmations to ensure final settlement

### Deployment Requirements

- **Node Access** – Reliable RPC access (e.g. TronGrid or an EVM JSON-RPC endpoint for BSC/Base)
- **Gas Funding** – A wallet with sufficient **TRX/BNB/ETH** to cover settlement gas fees
- **Service Deployment** – Run the example facilitator from `examples/typescript/facilitator/basic`

> For detailed configuration and API references, see the [Facilitator](./facilitator.md) documentation and the [Quickstart for Sellers](../getting-started/quickstart-for-sellers.md).

---

## Quick Reference

| Core Component | TRON/BSC/Base Implementation |
| :------------- | :---------------------- |
| **Networks**   | The three TRON IDs (`tron:728126428`, `tron:2494104990`, `tron:3448148188`) plus any `eip155:<chainId>` — client and resource server both default to `eip155:*`, and the official `@x402/evm` ships default assets for Base, Base Sepolia and many other EVM networks, but not BSC (`eip155:56` / `97` need an explicit asset). What can actually settle is bounded by the networks the facilitator has configured, which it must enumerate explicitly |
| **Token Standard** | TRC-20 (built-in USDT & USDD support), BEP-20, ERC-20 (Base official USDC) |
| **Signing Mechanism** | TIP-712 / EIP-712 typed data signing |
| **Payment Schemes** | `exact`, `upto`, `batch-settlement`, `exact_gasfree` (TRON) |

---

## Adding Custom Tokens

On the **client / facilitator** side, register a custom TRC-20 token via the TRON token registry (`@bankofai/x402-tron`):

```typescript
import { registerToken, TRON_NILE } from "@bankofai/x402-tron";

registerToken(TRON_NILE, {
  address: "<YOUR_TOKEN_CONTRACT_ADDRESS>",
  decimals: 6,
  name: "My Token",
  symbol: "MYT",
});
```

On the **resource server** side, custom EVM tokens are advertised with an explicit `{ asset, amount, extra }` price object in the route's `accepts`; no SDK changes are needed. (The `EVM_TOKENS` table of the earlier example server was removed with the EVM examples in x402 v2.1.0; see the [upstream EVM examples](https://github.com/x402-foundation/x402/tree/main/examples/typescript).)

Once registered, you can use the custom token symbol in TRON prices (e.g., `"0.001 MYT"`).

---

## Summary

x402 is deeply tailored for blockchain-native architectures, providing seamless TRC-20/BEP-20/ERC-20 integration and secure signature support.

### Key Takeaways

- **Development Environment**: Use testnets for development and debugging.
- **Default Settlement Asset**: TRON/BSC routes use their configured stablecoins; Base uses official **USDC**.
- **Security Model**: TIP-712 / EIP-712 typed data signing ensures secure, trust-minimized payment authorization.
- **Extensibility**: Expand support for any custom TRC-20/BEP-20 token via the TRON token registry (`registerToken`) or an explicit `{ asset, amount, extra }` route price.
