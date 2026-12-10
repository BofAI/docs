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

> Use decimal TRON IDs in route offers and scheme registrations. For legacy configuration, `normalizeTronNetwork()` from `@bankofai/x402-tron` maps `tron:0x2b6653dc`, `tron:0xcd8690dc`, and `tron:0x94a9059e` to their mainnet, Nile, and Shasta IDs. The TRON `registerExactTronScheme` client helper applies this conversion to its network list. Core 2.32.0 matches concrete IDs literally. A client registered for `TRON_NILE` rejects a `tron:0xcd8690dc` offer with `No network/scheme registered`. The official facilitator reports decimal IDs in `/supported`.

---

## BSC Network Identifiers

In the x402 protocol (on-the-wire), BSC uses the EIP-155 chain ID format:

| Network Name     | Protocol ID   | Description                    |
| :--------------- | :------------ | :----------------------------- |
| **BSC Mainnet**  | `eip155:56`   | BSC Mainnet (Production)      |
| **BSC Testnet**  | `eip155:97`   | BSC Testnet (Chapel)          |

> **Note**: Use canonical CAIP-2 identifiers in a self-hosted Facilitator’s YAML config — `eip155:56`, `eip155:97`, `eip155:8453`, `eip155:84532`, `tron:728126428`, `tron:3448148188`, `tron:2494104990`. Deprecated hexadecimal TRON IDs (`tron:0x…`) are still accepted and normalized to decimal. Friendly aliases such as `bsc:mainnet` or `tron:nile` are not resolved and are rejected at startup.

---

## Base Network Identifiers

Base uses canonical EIP-155 identifiers on the x402 wire:

| Network Name | Protocol ID | Description |
| :----------- | :---------- | :---------- |
| **Base Mainnet** | `eip155:8453` | Production network |
| **Base Sepolia** | `eip155:84532` | CLI/SDK test network |

The Base Mainnet example uses official USDC with the `exact` scheme and EIP-3009 authorization. The payer signs the EIP-712 message `TransferWithAuthorization` off-chain. The facilitator submits it to the token contract’s `transferWithAuthorization` method. This route needs no Permit2 approval. On November 30, 2026, the official Facilitator advertised `exact`, `upto`, and `batch-settlement` on this network. [Current supported schemes](https://facilitator.bankofai.io/supported)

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
| **USDD** (`exact`, Permit2) | `tron:3448148188`    | `TGjgvdTWWrybVLaVeFqSyVqJQWjxqRYbaK` |
| **USDD** (`exact_gasfree`) | `tron:3448148188` | `TYQF9cAeJ3Faq8QXpHxTcFco72DRCQbgFt` |
| **USDT** | `eip155:56`    | `0x55d398326f99059fF775485246999027B3197955` |
| **USDC** | `eip155:56`    | `0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d` (not in any shipped token registry — explicit asset only) |
| **USDT** | `eip155:97`    | `0x337610d27c682E347C9cD60BD4b3b107C9d34dDd` |
| **USDC** | `eip155:97`    | `0x64544969ed7EBf5f083679233325356EbE738930` |
| **USDC** | `eip155:8453`  | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` |
| **USDC** | `eip155:84532` | `0x036CbD53842c5426634e7929541eC2318f3dCF7e` |

On Nile, the TRON SDK v2.1.6 resolves `"1 USDD"` to the USDD token at `TGjgvdTWWrybVLaVeFqSyVqJQWjxqRYbaK`, which the `exact` scheme transfers via Permit2. To quote 1 USDD on `exact_gasfree`, set the route price to `{ asset: "TYQF9cAeJ3Faq8QXpHxTcFco72DRCQbgFt", amount: "1000000000000000000" }`. The buyer’s `allowedAssets` entry must use that same address. [Nile GasFree token list](https://facilitator.bankofai.io/nile/api/v1/config/token/all).

> **Default assets vs. opt-in assets (SDK 1.1.0+)**: the default-asset registries resolve **USDT** on TRON (`tron:728126428`, `tron:3448148188`, `tron:2494104990`, from `@bankofai/x402-tron`) and **USDC** on Base (`eip155:8453`, `eip155:84532`, from the official `@x402/evm` 2.32.0). `@x402/evm` also ships defaults for further EVM networks (Ethereum, Polygon, Arbitrum, Avalanche, Celo, Sei, MegaETH, Monad, XDC, Flare and others) that this page does not table, but **none for BSC**: a BSC route must be priced with an explicit `{ asset, amount, extra }` object. Everything else in the table above — TRON USDD, every BSC asset, and any custom token — is server-advertised only: with the 1.1.0 client spend controls on by default, a client refuses to pay it unless you allowlist it via `spendControls.allowedAssets`. To cap payments for an opt-in asset, set `maxAmountPerPayment` on its entry in atomic units. For CLI asset selection, follow the [wallet-cli command reference](/wallet-cli/command-reference/).

> For custom tokens, the seller configures the route price and the buyer configures which assets it will spend. [Custom token setup](#adding-custom-tokens).

For `exact`, official Base USDC uses EIP-3009. The listed BSC USDC/USDT and TRON USDT/USDD routes use Permit2. An existing allowance can cover the payment. [TRON transfer method selection](#tron-exact-transfer-method) · [Wallet approval paths](/x402/core-concepts/wallet/#token-approval)

The EVM client checks the advertised approval extensions in the following order for `exact` offers that specify `extra.assetTransferMethod: "permit2"` and for all `upto` offers.

1. **EIP-2612 permit.** If the token implements EIP-2612, supply its domain `name` and `version` in `extra` and advertise `eip2612GasSponsoring`. With a chain reader from the signer or its configured RPC, the client checks the allowance. A sufficient allowance skips the permit. An insufficient allowance or a failed allowance read leads to a nonce read and a permit signature for the quoted amount. A nonce-read or signing error stops payment creation.
2. **ERC-20 approval.** If the first path produces no permit, the client checks for `erc20ApprovalGasSponsoring`. It needs a chain reader, raw transaction signing and access to the payer’s transaction count. If the allowance is insufficient or its read fails, the client signs an `approve(Permit2, MaxUint256)` transaction for the facilitator to relay.
3. **Existing allowance.** If neither path attaches an extension, the signed payment relies on the on-chain allowance. The client skips both sponsoring paths for an EIP-3009 offer.

The EVM default-asset registry marks MegaETH MegaUSD (mainnet), Mezo mUSD and Radius SBC (mainnet and testnet) with `supportsEip2612`.

---

## Secure Signing

Buyers sign typed payment authorizations with their chosen wallet. A token approval such as `approve(Permit2)` is a separate transaction.

### Key Benefits

- **Off-chain Authorization**
  The wallet signs the authorization off-chain. With Agent Wallet, `wallet_cli` and `raw_secret` sign locally, while `privy` sends the signing request to the Privy API. With `batch-settlement`, vouchers draw on a funded channel. With the default EVM `auth-capture` escrow flow, authorization locks funds on-chain before the resource server runs the handler.

- **Trust-Minimized**
  A TRON Permit2 payment authorization binds the amount, recipient and deadline. A TRON batch voucher signs the channel ID and cumulative spending limit. Its signed fields contain no expiry.

- **On-chain Verifiability**
  All signatures can be cryptographically verified at the smart contract level, ensuring immutability and integrity.

---

## Token Configuration Parameters

To charge **1 USDT** on a Nile `exact` route, set `network: TRON_NILE` and use either form of `price`.

- `price: "1 USDT"` gives the price in USDT. The SDK looks up the token contract and converts the price to its smallest unit using six decimals.
- `price: { asset: "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf", amount: "1000000" }` specifies the contract and the integer amount in the token’s smallest unit.

Both produce a `PAYMENT-REQUIRED` offer with `network: "tron:3448148188"`, the Nile USDT contract in `asset`, and `amount: "1000000"`. A bare numeric `price: 1000000` would quote **1,000,000 USDT** on this route.

---

## Payment Schemes

x402 provides five named payment schemes. Each scheme has its own chain support and integration requirements.

### `exact` Scheme

The `exact` scheme pays the exact amount advertised. It covers two token transfer paths:

- **EIP-3009 `transferWithAuthorization`** — for tokens that natively support it (e.g. official Base USDC). Gasless: no `approve` needed; the client signs a typed-data authorization and the facilitator calls `transferWithAuthorization` on-chain.
- **Permit2.** For assets such as TRON USDT or BSC USDT, the client signs a Permit2 witness with the quoted token, amount and recipient. The facilitator submits it through the x402 exact Permit2 proxy, which can draw against the token allowance the payer has granted to Permit2. [Wallet approval paths](/x402/core-concepts/wallet/#token-approval)

The `exact` scheme conforms to the **v2 wire format** published by the **x402 Foundation**: a v2 client needs a registered `exact` implementation for the offered network and support for the token and transfer method. Transfer authorization data is carried in `payload.authorization` on the EIP-3009 path and in `payload.permit2Authorization` on the Permit2 path.

#### TRON `exact` transfer methods {#tron-exact-transfer-method}

Since SDK 2.1.4, the resource server resolves `extra.assetTransferMethod` in this order.

1. The server first parses and validates `accepts[].price`, including any `price.extra.assetTransferMethod`. It then merges `accepts[].extra` over the parsed price’s `extra` and validates the merged method against the token. If both specify a valid method, `accepts[].extra.assetTransferMethod` takes precedence. For `eip3009`, the token must implement `transferWithAuthorization`. Supply the token's TIP-712 domain `name` and `version`.
2. If neither field specifies a method, use the registered token's method when one is set. The TRON SDK’s built-in USDT and USDD contracts resolve to `permit2` for `exact`. Setting `eip3009` for those contracts fails validation.
3. If the configuration and the token registry both omit the method, use `permit2` when it is the only method advertised in the facilitator's `/supported` entry at `extra.supportedAssetTransferMethods`. When `eip3009` is advertised or the list is absent, use `eip3009`. The server rejects any resolved method excluded by the advertised list.

The resource server writes the resolved method into the quote's `extra.assetTransferMethod`. A client or facilitator receiving a quote that still omits it uses the registered method, with `eip3009` as the fallback. For an unregistered Permit2 token, ensure the requirements sent to the client and facilitator both specify `assetTransferMethod: "permit2"`.

Use a TRC-20 token contract address and a positive decimal integer string in atomic units for `amount`. The SDK rejects malformed addresses and infrastructure contracts such as Permit2, the settlement proxies, and batch contracts and collectors. Use Base58 addresses in route configuration. The wallet-backed facilitator also normalizes 20-byte `0x` asset addresses before its contract reads. [TRON Exact specification](https://github.com/BofAI/x402/blob/v2.1.6/specs/schemes/exact/scheme_exact_tron.md).

### `upto` Scheme

Usage-based billing. The client signs a Permit2 authorization for up to a **maximum** amount; the server decides the **real usage** per request and settles only that (≤ max). One signature shape, a different charge each request — ideal for **metered billing** (LLM token usage, compute time, bandwidth). Available on EVM and TRON (both Permit2).

With Express, import `setSettlementOverrides` from `@x402/express` and call it with the metered amount before sending the response. Omitting the override settles the quoted maximum.

### `batch-settlement` Scheme

On EVM and TRON, a payer funds a channel on-chain and signs cumulative vouchers off-chain for subsequent requests. A `claim` transaction can record amounts owed across multiple vouchers. A separate `settle` transaction pays the outstanding claimed balance for one receiver and token in a single transfer. The unused channel balance can be refunded.

### `auth-capture` Scheme

Base Commerce Payments supports authorization followed by capture, void, or refund. `@x402/evm@2.32.0` exports `@x402/evm/auth-capture/client`, `@x402/evm/auth-capture/server`, and `@x402/evm/auth-capture/facilitator`. EVM routes default to `escrow` and can explicitly select `authorization`. Check that your facilitator advertises this scheme for the target network in `/supported`. [Official EVM package](https://registry.npmjs.org/@x402/evm/2.32.0).

### `exact_gasfree` Scheme

On TRON, the payer signs a TIP-712 authorization to pay USDT or USDD from their GasFree account. The payer’s externally owned account (EOA) controls that account. The service provider submits the authorized transfer and pays the network fees, so the payer can pay without holding TRX or approving Permit2. [GasFree account and provider roles](https://docs.gasfree.io/).

The TRON SDK includes GasFree contract addresses for Mainnet, Nile and Shasta. Standalone Facilitator v2.3.6 can register `exact_gasfree` on Mainnet and Nile when `exact` is enabled and the network’s relayer credentials are configured. It has no `/shasta` proxy route, including in self-hosted deployments.

For Shasta, use a GasFree relayer or authenticated proxy that serves Shasta and a custom Facilitator built with the SDK. Register `exact_gasfree` for `TRON_SHASTA` on both sides. Set the `[TRON_SHASTA]` entry in the buyer’s `schemeOptions.apiBaseUrls` and the Facilitator’s `apiBaseUrls` to a base URL that serves the Shasta relayer API. The SDK appends `/api/v1/…` and sends no relayer credentials. If the upstream requires signed requests, point these settings at a proxy that adds the required authentication. The seller’s `HTTPFacilitatorClient.url` points to the x402 Facilitator. The buyer configures its relayer separately.

The relayer charges its own fee in the payment token, **on top of** the payment amount, so the GasFree account must hold enough to cover both.

:::info What the relayer fee is
The relayer pays the network’s energy and bandwidth costs and charges the GasFree account in the payment token. TRON SDK 2.1.6 uses the relayer’s `transferFee` to calculate the signed fee ceiling, `maxFee`. For a token listed on the account, a zero or missing `transferFee` gives a base ceiling of `10 ** decimals` atomic units. The SDK reads the precision from its local token registry and uses 6 for an unregistered contract. For Nile GasFree USDD (18 decimals), the unmodified SDK therefore uses 1,000,000 atomic units, or 0.000000000001 USDD, in this fallback. If the account is inactive and the relayer allows it to submit, the SDK adds any positive `activateFee`. For example, a zero USDT transfer fee and a 0.2 USDT activation fee give a first-payment ceiling of 1.2 USDT. The actual charge may be lower.

For `exact_gasfree`, SDK 2.1.6 sets the permit deadline independently of the quote’s `maxTimeoutSeconds`. By default it uses 595 seconds from the current time on Mainnet and 3,595 seconds on Nile. The extension field `paymentPermitContext.meta.validBefore` takes an absolute Unix timestamp in seconds. For a two-minute permit, use `Math.floor(Date.now() / 1000) + 120`. A valid timestamp less than 55 seconds away is rejected, and a timestamp beyond the network maximum is capped. An omitted, nonpositive or nonnumeric value selects the network’s default maximum.

The default balance check requires an entry for the token in the relayer’s account data and enough on-chain balance to cover the payment plus `maxFee`. A missing token entry stops payment creation before signing.
:::

#### Paying with GasFree from the CLI

In the shell running the example, set `X402_URL` to a resource that offers GasFree payments in USDT on TRON Mainnet. This command uses the active account. To preview with a public TRON address, append `--account` followed by that address.

```bash
wallet-cli x402 pay "${X402_URL:?Set X402_URL}" --dry-run \
  --network tron:728126428 --token USDT \
  --scheme exact_gasfree \
  --max-amount 0.01 \
  --max-gasfree-fee 0.5 \
  -o json
```

The preview selects the first offer matching the network, USDT and `exact_gasfree`. It checks the 0.01 USDT payment cap and returns the offer in `data.selected`. At this point the permit’s `maxFee` has yet to be calculated. On a real payment, the CLI checks `maxFee` before signing and returns `fee_cap_exceeded` if it exceeds 0.5 USDT. Use `--max-gasfree-fee-raw` to express the fee cap in atomic units. [CLI command reference](/wallet-cli/command-reference/#gasfree-payments-tron).

### How Payment Schemes Work

The diagram shows a successful `exact` payment using its default `authorization` flow. The server verifies the signed payment, runs the handler, then settles the quoted amount before returning the response.

<ThemedImage
  alt="Default exact payment flow from signing and verification through handler execution and settlement"
  sources={{
    light: '/img/diagrams/x402-payment-scheme-flow.light.svg',
    dark: '/img/diagrams/x402-payment-scheme-flow.svg',
  }}
/>

EVM `exact` also supports `upfront`, which settles before the handler runs. EVM `auth-capture` defaults to `escrow`, which locks funds before the handler and captures them after success or later with deferred capture. For TRON `batch-settlement`, the resource server can verify a voucher locally and record the charge off-chain. A successful voucher response can therefore have an empty `transaction` field.

---

## Deploying a Private Facilitator

For a self-hosted TRON mainnet deployment, run the standalone `BofAI/x402-facilitator` service. Restrict its API port to your resource server. If both processes run directly on the same host, set `server.host` to `127.0.0.1`. On separate hosts, use a private network and allow only the resource server through the firewall. [Mainnet deployment instructions](/x402/getting-started/quickstart-for-sellers/#3-self-hosted-switch-the-facilitator-to-mainnet)

### Core Responsibilities

1. **Verify** – Validate typed-data signatures and payload integrity
2. **Submit** – Construct and broadcast the on-chain settlement transaction
3. **Monitor** – Track on-chain confirmations to ensure final settlement

### Deployment Requirements

- **TRON mainnet.** Connect the standalone service to the mainnet RPC endpoint and configure a dedicated settlement wallet with Energy and Bandwidth or enough TRX to pay network fees. Check `/supported` for the network and scheme your resource server offers.
- **Local TRON testing.** The SDK example at `examples/typescript/facilitator/basic` accepts anonymous settlement requests and listens on all interfaces by default. For a local Nile test, bind `app.listen` to `127.0.0.1` before starting the example, then check that `/supported` lists `exact` for Nile. [Local setup instructions](/x402/getting-started/quickstart-for-sellers/#42-start-the-facilitator)
- **BSC or Base.** Use a hosted facilitator that advertises the network and scheme, or self-host an EVM facilitator using `@x402/evm`. For self-hosting, configure an EVM RPC endpoint and fund the settlement wallet with BNB on BSC or ETH on Base.

See the [Facilitator configuration and API reference](/x402/core-concepts/facilitator/).

---

## Quick Reference

| Core Component | TRON/BSC/Base Implementation |
| :------------- | :---------------------- |
| **Networks** | TRON Mainnet, Nile, Shasta, and registered EVM networks. The EVM `registerExactEvmScheme` client and server helpers register `eip155:*` when no network list is supplied. An offer names a concrete network and must match a scheme advertised by the facilitator. BSC requires an explicit asset. |
| **Token Standard** | TRC-20 (built-in USDT & USDD support), BEP-20, ERC-20 (Base official USDC) |
| **Signing Mechanism** | TIP-712 / EIP-712 typed data signing |
| **Payment Schemes** | `exact`, `upto`, `batch-settlement`, `exact_gasfree` (TRON only), and `auth-capture` (EVM only). |

---

## Adding Custom Tokens

**TRON resource server.** The seller’s process resolves token symbols when it builds a quote. In the Nile seller example, register the token before initializing the payment middleware. Set `NILE_MYT_ADDRESS` to the Base58 contract address of your six-decimal TRC-20 token and use `price: "0.001 MYT"` on the `exact` route.

```typescript
import { registerToken, TRON_NILE } from "@bankofai/x402-tron";

const address = process.env.NILE_MYT_ADDRESS;
if (!address) throw new Error("Set NILE_MYT_ADDRESS to the token contract address on Nile");

registerToken(TRON_NILE, {
  address,
  decimals: 6,
  name: "My Token",
  symbol: "MYT",
  assetTransferMethod: "permit2",
});
```

The offer specifies the contract address, `amount: "1000"`, and `extra.assetTransferMethod: "permit2"`. The facilitator must support Permit2 for `exact` on Nile. Each process has its own token registry.

**Buyer.** In the buyer process, run the registration above so the SDK’s default approval policy recognizes this Permit2 token. On a new x402 client, allow the same network and contract and cap each payment at `0.001 MYT`. If your client already has spend controls, add this entry to its existing configuration.

```typescript
client.setSpendControls({
  allowedAssets: [{ network: TRON_NILE, asset: address, maxAmountPerPayment: "1000" }],
});
```

The `"1000"` cap applies to MYT. Default assets such as Nile USDT remain eligible under Core’s spend controls. To run the buyer quickstart against this route, set its `expectedAsset` to `address` and its `expectedAmount` to `"1000"` so its quote policy selects MYT. With zero allowance and a wallet that can sign transactions, the SDK’s standard wallet adapter can submit a one-time Permit2 approval for the maximum `uint256` amount. If an existing allowance is positive but too small, the default policy returns `approval_reset_required`. Reset the allowance to zero before retrying. [Client spend controls](/x402/sdk-features/#client-features).

**EVM resource server.** For a custom BEP-20 or ERC-20 token, set the route’s `price` to `{ asset, amount, extra }`. Use the contract address, an amount in the token’s smallest units, and the transfer method supported by the token and facilitator.

---

## Summary

x402 is deeply tailored for blockchain-native architectures, providing seamless TRC-20/BEP-20/ERC-20 integration and secure signature support.

### Key Takeaways

- **Development Environment**: Use testnets for development and debugging.
- **Default Settlement Asset**: TRON/BSC routes use their configured stablecoins; Base uses official **USDC**.
- **Security Model**: TIP-712 / EIP-712 typed data signing ensures secure, trust-minimized payment authorization.
- **Custom tokens**: Register a TRON symbol in the seller process or configure an explicit route price. The buyer allowlists the contract on the same network.
