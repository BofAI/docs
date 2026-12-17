---
title: 'SDK Feature Matrix'
description: 'Feature support matrix for the x402 TypeScript SDK: the @bankofai/x402-tron and @bankofai/x402-tron-extensions packages on official @x402/* Core.'
---

# SDK Feature Matrix

This page tracks the feature support of the x402 SDK.

> **SDK (TypeScript-only)**: BANK OF AI publishes the TRON mechanism and the TRON resource-sponsoring extension as the `@bankofai/x402-tron` and `@bankofai/x402-tron-extensions` npm packages and builds on the official x402 Foundation `@x402/*` packages for Core, EVM, the HTTP/MCP integrations and the generic extensions. The source is maintained in a pnpm/turbo monorepo, but applications should depend on the published packages. The previous-generation Python + TypeScript SDK archive (`legacy/`) was removed from the repository in 2.0.0, and the `typescript/packages/legacy/` compatibility packages in 2.1.0.
>
> **Stable release 2.1.6** (2026-12-02). The TRON mechanism uses official `@x402/core@2.32.0`. Choose the matching HTTP or MCP adapter for your application. EVM uses `@x402/evm@2.32.0` and generic extensions use `@x402/extensions@2.32.0`. When upgrading from 2.0, migrate the legacy Core and adapter imports to the official packages. The SDK requires Node.js **24.22.1+ (24.x) or 26.12.1+**. The wallet examples in the release checkout use `@bankofai/agent-wallet@3.1.0-beta.1`. [TRON 2.1 migration guide](https://github.com/BofAI/x402/blob/v2.1.6/docs/migrations/tron-2.1.md).

> **2.1.1 schema migration:** official Core now uses native **Zod 4.6.6+**. If your application composes schemas from `@x402/core/schemas`, use Zod 4 and read validation details from `error.issues`; the Zod 3 `error.errors` alias is removed. Payment-option arrays (`accepts`) are limited to **1,024 entries**, with oversized collections rejected before element validation. Upgrade the exact Core peer and matching transports together with both TRON packages.

<span id="unreleased-tron-sdk" />

## TRON SDK 2.1.6 {#tron-sdk-2-1-6}

Both TRON packages are published at 2.1.6. The mechanism requires an exact official Core version, and the resource sponsorship extension pins the matching mechanism. [2.1.6 release notes](https://github.com/BofAI/x402/blob/v2.1.6/RELEASE_NOTES.md).

| TRON release | `@bankofai/x402-tron` and `@bankofai/x402-tron-extensions` | Required `@x402/core` version |
| --- | --- | --- |
| npm stable (`latest`) | `2.1.6` | `2.32.0` |
| npm prerelease (`beta`) | `2.1.6-beta.0` | `2.32.0` |
| Previous stable release | `2.1.5` | `2.32.0` |

Standalone Facilitator `v2.3.5` through `v2.3.7` use TRON SDK `2.1.6`. Facilitator `v2.3.4` uses `2.1.5`. The standalone service limits pending records and concurrent attempts per TRON network starting in `v2.3.7`. [Settlement recovery and capacity limits](/x402/core-concepts/facilitator/#facilitator-237)

Install the stable mechanism with the first command. Run the second only if you use TRON resource sponsorship. [Mechanism package](https://registry.npmjs.org/@bankofai/x402-tron/2.1.6) · [Resource extension](https://registry.npmjs.org/@bankofai/x402-tron-extensions/2.1.6).

```bash
npm install --save-exact @bankofai/x402-tron@2.1.6 @x402/core@2.32.0
npm install --save-exact @bankofai/x402-tron-extensions@2.1.6
```

- **Reconcile payment responses.** Core client hooks supply the original payment payload automatically. For manual handling, the TRON helper `processPaymentResponse(storage, getHeader, paymentPayload)` reads only `PAYMENT-RESPONSE`. To support legacy services, read `headers.get("PAYMENT-RESPONSE") || headers.get("X-PAYMENT-RESPONSE")`. If both are empty, check the original request. Otherwise decode the header with `decodePaymentResponseHeader` from `@x402/core/http` and call `await scheme.processSettleResponse(settle, paymentPayload)`. Updating local channel state requires the original request’s payment payload.
- **Recover channel state.** The client checks a successful response against the original payment network and channel. For deposits and vouchers, the cumulative charge must be at least the previous charge and within both the request voucher and the local authorization ceiling. If an older cache lacks a trusted ceiling, the client recovers on-chain state before signing again. For storage shared across processes, implement atomic `updateChannel` in the backend. The fallback lock coordinates callers sharing one storage instance within one process.
- **Authorize cooperative refunds.** The resource server must obtain a refund signature from the channel’s receiver authorizer. A refund that includes claims also needs the claim signature. On the buyer side, `await scheme.refund(url, options)` can return a failed receipt on HTTP `200`. If `success` is false, read `errorReason`. For a successful refund, match the network and `extra.channelState.channelId` to the funded channel before recording the receipt’s top-level `amount` in token atomic units. For example, if the buyer requests 2 Nile USDT and only 1.84 USDT remains refundable after claims, the receipt reports `amount: "1840000"`. [Refund signatures and migration](/x402/core-concepts/facilitator/#facilitator-235).
- **Choose the channel before requesting a refund.** `scheme.refund(url, options)` makes a fresh unpaid GET and selects the first TRON `batch-settlement` offer in the new quote. If the server then sends a corrective `402` for a cumulative amount mismatch, SDK 2.1.6 uses the first `batch-settlement` offer in that response, even if it is for another network. In the corrective response, put the original channel first among all batch offers. Keep its network, token, recipient, receiver authorizer and `withdrawDelay` the same. Reuse the buyer wallet, payer authorizer and salt that created the channel. [SDK refund implementation](https://github.com/BofAI/x402/blob/v2.1.6/typescript/packages/mechanisms/tron/src/batch-settlement/client/refund.ts).
- **Refund after a sponsored deposit.** Use a refund route that shares the original server scheme and channel store. Omit `trc20ApprovalResourceSponsoring` from its quote. SDK 2.1.6 copies this key into the signed refund even when no approval transaction is attached. The hosted Facilitator can reject an anonymous request with `sponsor_auth_required`. If the request passes the sponsorship access checks, the TRON batch scheme rejects it with `approval_extension_invalid`.

**Trace a pending refund in Node.js.** On HTTP `402` with a failed `PAYMENT-RESPONSE`, `scheme.refund` throws and the error can omit the transaction ID. Create a fresh `const trace = createRefundTrace()` for each refund and pass `await scheme.refund(url, { amount, fetch: trace.fetch })`. The wrapper saves receipt headers from signed requests before the SDK handles the response. Manual redirects preserve the first response. If the unsigned probe redirects, use the provider’s final protected URL.

```typescript
export function createRefundTrace() {
  const receipts: string[] = [];
  const fetchRefund: typeof fetch = async (input, init) => {
    const request = new Request(input, { ...init, redirect: "manual" });
    const response = await fetch(request);
    if (request.headers.has("PAYMENT-SIGNATURE")) {
      const header = response.headers.get("PAYMENT-RESPONSE") || response.headers.get("X-PAYMENT-RESPONSE");
      if (header) receipts.push(header);
    }
    return response;
  };
  return { fetch: fetchRefund, receipts };
}
```

If the call throws, check `trace.receipts.at(-1)`. Decode a nonempty header with `decodePaymentResponseHeader` from `@x402/core/http`. Check any reported `transaction` on the original network before retrying. If the receipt is missing or unreadable, reconcile the original request with the seller.

### Payment validation introduced in 2.1.5 {#tron-sdk-2-1-5}

- TRON `exact`, `upto`, `exact_gasfree`, and `batch-settlement` return structured verification or settlement failures for missing or malformed payment fields. Exact uses `invalid_exact_tron_pay_to` for an invalid recipient in the payment requirements.
- GasFree returns `missing_gasfree_payload` if the inner payment payload is missing or is not an object. The diagnostic reads `Missing or invalid GasFree payload`. If a required field such as `gasfree.receiver` is missing, the same code is returned and the diagnostic names the field. Verification puts the diagnostic in `invalidMessage` and settlement puts it in `errorMessage`. Once the payload passes these checks, an invalid `requirements.amount` or a signed value below that amount yields `gasfree_amount_mismatch` during amount validation.
- The GasFree relayer receives the signed permit’s `deadline`, `version`, and `nonce` as JSON numbers. Each field must be an unsigned integer string whose value is at most `Number.MAX_SAFE_INTEGER`. A larger value yields `missing_gasfree_payload` with a diagnostic naming the field.
- Batch settlement checks voucher signatures against the contract’s ECDSA rules. The resource server releases the request’s channel reservation when a verified payment is canceled after verification, the handler fails, or settlement preflight fails. When a corrective HTTP 402 reports a cumulative amount mismatch or an amount below the on-chain claim, the client checks the supplied amounts and voucher signature. If `chargedCumulativeAmount`, `signedMaxClaimable`, or `signature` is missing, it reads the channel on-chain and sets the local cumulative charge to `totalClaimed`. If all proof fields are present but validation fails, it keeps the previous local state.

The 2.1.5 release also raised dependency minimums for the legacy `@bankofai` HTTP adapters. The `@bankofai/x402-axios` adapter version is `1.1.2`. The `@bankofai` Express, Fastify, Hono, and Next.js adapters are at `1.1.4`, and the Next.js adapter requires Next.js **16.4.1+**. Use the workspace lockfile when testing from source. [Adapter source](https://github.com/BofAI/x402/tree/v2.1.6/typescript/packages/http).

## Dependency security {#dependency-security}

The SDK **2.1.6** repository lockfiles resolve both TRON packages and the TypeScript examples to **TronWeb 6.5.2**, which applies stricter validation to node transaction responses and broadcast acknowledgments. The mechanism declares `tronweb: ^6.5.2`, and the resource extension pins `6.5.2`. Check your application lockfile for the resolved versions. [2.1.6 release notes](https://github.com/BofAI/x402/blob/v2.1.6/RELEASE_NOTES.md).

The 2.1.6 source workspace pins TronWeb’s Axios to **1.21.0** and follow-redirects to **1.16.2**. These pins describe the release checkout. For an application that consumes the npm packages, inspect its own lockfile and apply any required dependency overrides at the application root. [2.1.6 workspace lockfile and overrides](https://github.com/BofAI/x402/tree/v2.1.6/typescript).

---

## Packages

| Package | Purpose |
|---------|---------|
| `@bankofai/x402-tron` | TRON mechanism: `exact`, `upto`, `batch-settlement`, `exact_gasfree`; TRON signer factories, `/rpc` and `/transactions` utilities, TRON logger |
| `@bankofai/x402-tron-extensions` | TRON approval resource sponsoring (`trc20ApprovalResourceSponsoring`): declaration, client pre-signing extension, facilitator runtime and coordinator — moved here in 2.1.0 |
| `@x402/core` (official) | Protocol types, client/facilitator/server engines, `HTTPFacilitatorClient` |
| `@x402/evm` (official) | EVM schemes include `exact`, `upto`, `batch-settlement`, and `auth-capture` |
| `@x402/fetch` (official) | Wrapped-`fetch` client (`wrapFetchWithPayment`) |
| `@x402/express` (official) | Express server middleware |
| `@x402/hono` (official) | Hono server middleware |
| `@x402/fastify` (official) | Fastify server middleware |
| `@x402/next` (official) | Next.js server middleware |
| `@x402/axios` (official) | Axios client wrapper |
| `@x402/mcp` (official) | MCP transport (client + server) for AI agents |
| `@x402/extensions` (official) | Generic extensions: EVM gas-sponsoring (`eip2612GasSponsoring`, `erc20ApprovalGasSponsoring`), payment-identifier, bazaar, sign-in-with-x, offer-receipt, builder-code |

---

## Core Components

| Component | Status |
|------------|--------|
| Resource Server | ✅ |
| Client | ✅ |
| Facilitator | ✅ |

### HTTP Framework Integration

| Role | Frameworks |
|------|------------|
| Server | Express, Fastify, Hono, Next.js |
| Client | `fetch` (wrapped), Axios, MCP |

---

## Networks

| Network | SDK Constant | Status |
|-----------|--------------|--------|
| `tron:728126428` | `TRON_MAINNET` | ✅ |
| `tron:3448148188` | `TRON_NILE` | ✅ |
| `tron:2494104990` | `TRON_SHASTA` | ✅ |
| `eip155:56` (BSC Mainnet) | - | ✅ (explicit asset only) |
| `eip155:97` (BSC Testnet) | - | ✅ (explicit asset only) |
| `eip155:8453` (Base Mainnet) | - | ✅ |
| `eip155:84532` (Base Sepolia) | - | ✅ (CLI/SDK testing) |

> Use the decimal IDs above in offers and registrations. For legacy TRON configuration, call `normalizeTronNetwork()` before direct Core registration. [TRON network identifiers](/x402/core-concepts/network-and-token-support/#tron-network-identifiers).

> EVM support comes from the official `@x402/evm` 2.32.0. Its default-asset registry covers Base, Base Sepolia, Ethereum, Polygon, Arbitrum One/Sepolia, Avalanche, Celo, Sei, MegaETH, Monad, Stable, XDC, Flare, Mezo, Radius, ADI, HPP, Igra and others — but **not BSC**. On BSC, price a route with an explicit `{ asset, amount, extra }` object (a `$` price fails with `No default asset configured for network eip155:56`), and clients must allowlist the asset in `spendControls.allowedAssets`. Set `maxAmountPerPayment` on that entry to cap the payment in atomic units. Base Sepolia remains available for CLI/SDK testing.

---

## Payment Schemes

The table compares the schemes available in the TRON and EVM packages covered here.

| Scheme | EVM | TRON | Description |
|--------|-----|------|-------------|
| `exact` | ✅ | ✅ | Pay the exact amount. ERC-3009 `transferWithAuthorization` (gasless) or Permit2 with sufficient token allowance for plain ERC-20s. |
| `upto` | ✅ | ✅ | The buyer signs a Permit2 spending cap. An Express handler sets the actual charge with `setSettlementOverrides`. Omitting the override settles the quoted maximum. |
| `batch-settlement` | ✅ | ✅ | The payer funds a channel and signs cumulative vouchers off-chain. A `claim` transaction records the amount owed. A separate `settle` transaction pays the receiver. Supports refunds. |
| `exact_gasfree` | ❌ | ✅ | TRON-only. Pay with USDT/USDD **without holding TRX for gas** — a relayer pays the on-chain energy via the GasFree API. |
| `auth-capture` | ✅ | ❌ | Base Commerce Payments. The official EVM package provides client, resource server, and facilitator implementations for capture, void, and refund operations. |

TRON `exact` in SDK 2.1.6 validates the token address, positive atomic amount, and transfer method before the client signs. The facilitator also checks that the authorization matches the method and requires successful reads of the payer's balance and any required Permit2 allowance before settlement. [TRON transfer methods](/x402/core-concepts/network-and-token-support/#tron-exact-transfer-method) · [Facilitator errors](/x402/core-concepts/facilitator/#tron-exact-errors)

### Payment flows (new in 1.1.0)

Each scheme declares the payment flows it supports for each asset transfer method. A route can select a flow with `extra.paymentFlow`. If the field is absent, the scheme’s default for that transfer method applies.

| Flow | What it means |
|------|---------------|
| `authorization` | For a paid resource request, the server verifies the authorization before running the handler and settles the charge before returning a successful response. |
| `upfront` | The client signs the payment. The resource server requests settlement from the facilitator before running the protected handler. |
| `escrow` | Funds are locked before the handler runs. EVM `auth-capture` captures the payment after the handler succeeds in the default `sync` mode. With `deferred` capture, the hold can be captured later. |

For a TRON `batch-settlement` voucher, the resource server can verify the signature locally when it has a fresh channel snapshot and the channel specifies a nonzero `payerAuthorizer`. Otherwise it can ask the facilitator to verify. Once the handler succeeds, the server records the voucher charge locally. This settlement returns `success: true` with `transaction: ""`. Collection happens on-chain later.

When migrating a custom `SchemeNetworkServer` to Core 2.32.0, declare `defaultAssetTransferMethod` and a `paymentFlows` entry for each supported transfer method. For a method that uses only authorization, set its entry to `{ supported: ["authorization"], default: "authorization" }`. Without the flow table, the server fails while building the payment offer.

All four TRON schemes and EVM `upto` and `batch-settlement` support only `authorization`. EVM `exact` defaults to `authorization` and also supports an explicit `upfront` flow for both `eip3009` and `permit2`. EVM `auth-capture` defaults to `escrow` for both transfer methods and also accepts an explicit `authorization` flow.

> **x402 Foundation v2 compatibility**: The `exact` scheme (EVM and TRON) conforms to the v2 wire format published by the **x402 Foundation**. A v2 client must register the scheme for the offered network and support the quoted token and transfer method. See [Network & Token Support → `exact` Scheme](./core-concepts/network-and-token-support.md#exact-scheme) for details.

---

## Extensions {#extensions}

The generic protocol extensions — `bazaar`, `sign-in-with-x`, `offer-receipt`, `payment-identifier`, `eip2612-gas-sponsoring`, `erc20-approval-gas-sponsoring`, and `builder-code` — come from official `@x402/extensions` `2.32.0`: most through subpaths such as `@x402/extensions/bazaar`, the two EVM gas-sponsoring extensions from the package root. TRON `trc20-approval-resource-sponsoring` ships separately in `@bankofai/x402-tron-extensions`, exported from its root and from `/trc20-approval-resource-sponsoring` (with `/client`, `/facilitator` and `/resourceService` beneath it). The sponsoring extensions and `payment-identifier` act when the resource server declares them in `PaymentRequired.extensions`.

For `builder-code`, put `declareBuilderCodeExtension(appCode)` under the route’s `extensions["builder-code"]` to publish the application code in the 402 offer. With only `builderCodeResourceServerExtension` registered, the offer omits the application code. A client can independently attach its own service code by registering `BuilderCodeClientExtension`. A facilitator can add its configured code when it builds the settlement transaction.

### TRON approval resource sponsoring (new in 1.2.0, separate package since 2.1.0)

`trc20ApprovalResourceSponsoring` (wire-schema version `1`) lets a payer make their **first** TRON Permit2 payment or channel deposit without holding TRX. Instead of broadcasting the one-time `approve(Permit2, MaxUint256)` itself, the client signs that transaction and attaches the signed bytes to the payment payload; the facilitator strictly decodes and validates them against the selected payment, temporarily delegates the Stake 2.0 Energy — and, when needed, Bandwidth — that the payer lacks, broadcasts the transaction unchanged, and reclaims the delegation afterwards through a recoverable state machine.

| Party | What it does |
|-------|--------------|
| Resource server | **Opts in** — spread `declareTrc20ApprovalResourceSponsoringExtension()` into the route's `extensions`. The selected offer must use Permit2. |
| Client | Register `client.registerExtension(createTrc20ApprovalResourceSponsoringClientExtension(signer))` after the payment schemes. When the route declares version `1` and a Permit2 approval is needed, a signer with `signPermit2Approval` can attach the signed transaction. If the client omits the extension registration, it raises `trc20_approval_client_extension_not_registered`. |
| Facilitator | **Opts in** — register `createTrc20ApprovalResourceSponsoringExtension(runtime)` with a runtime built by `createTrc20ResourceSponsoringRuntime({ ... })`, both from `@bankofai/x402-tron-extensions`. The SDK mechanism returns `sponsor_runtime_unavailable` for an attached approval when it lacks the runtime. The standalone HTTP service first checks access. An authenticated sponsorship request for a disabled network receives HTTP `403 sponsor_network_disabled`. |

The extension declaration applies to the whole route. Its client hook checks the selected network against the signer before signing. If the same URL also offers another network, a client with the Nile extension registered can receive `approval_signer_network_mismatch` when it selects that offer. Use a separate URL for the sponsored Nile route.

For a custom signer without `signPermit2Approval`, the registered extension calls `ensureAllowance` if an approval is needed. If that method returns `true`, the payment proceeds without an attached approval transaction. A `false` result raises `approval_allowance_insufficient`. If neither method exists, the client raises `approval_signing_capability_missing`.

It applies to TRON `exact` (with `assetTransferMethod: "permit2"`), TRON `upto`, and the Permit2 **deposit/top-up** path of `batch-settlement`. It is not used for EIP-3009 transfers, nor for batch vouchers, claims, settles, or refunds. It sponsors only that one `approve` transaction — the scheme payload still remains the sole authority over amount, recipient, nonce, and deadline, and no fee is charged inside the approval. There is no new endpoint: the flow stays `402 Payment Required` → `PAYMENT-SIGNATURE` → `/verify` → `/settle`.

For the Nile seller quickstart, reuse its `TRON_NILE` import and validated `payTo`. Pass the following route map to `new x402HTTPResourceServer(server, routes)` and keep the existing `GET /credit` handler. The TRON scheme resolves `1 USDT` to the Nile USDT contract and selects Permit2.

```typescript
import type { RoutesConfig } from "@x402/core/http";
import { declareTrc20ApprovalResourceSponsoringExtension } from "@bankofai/x402-tron-extensions";

const routes: RoutesConfig = {
  "GET /credit": {
    accepts: [
      {
        scheme: "exact",
        network: TRON_NILE,
        payTo,
        price: "1 USDT",
      },
    ],
    extensions: declareTrc20ApprovalResourceSponsoringExtension(),
  },
};
```

With the high-level `createTrc20ResourceSponsoringRuntime` factory, the default sponsorship check requires at least 285 seconds left on the payment authorization. A 300-second quote leaves about 15 seconds for signing, forwarding and running the handler. The quickstart’s 120-second HTTP timeout can also expire before on-chain confirmation. Size the authorization window, HTTP client timeout and gateway timeout separately for the deployment. [Self-hosted sponsoring setup](/devnotes/trc20-approval-resource-sponsoring/)

:::caution Requirements and limits
- The payer must be an **activated, single-signature TRON EOA** using the default owner permission. Multisig and custom-permission accounts are not supported.
- Under the default `zero-first` approval strategy a **non-zero but insufficient** allowance is rejected with `approval_reset_required` — the SDK never inserts an implicit `approve(0)`. When the existing allowance covers the payment or channel deposit, the SDK reuses it. If an approval is needed for an unregistered token, configure it in `createTrc20ApprovalPolicy` or register it as a Permit2 token. Otherwise the client raises `approval_asset_unsupported`.
- A production facilitator must back the runtime with a durable operation coordinator and run reconciliation at startup and on a schedule. The exported `InMemoryTrc20SponsoringCoordinator` is for tests and single-process development only.
- The [official facilitator](./core-concepts/OfficialFacilitator.md) advertises this extension in `/supported`, but its production configuration sponsors **TRON Nile USDT only** and requires an API Key. Sponsoring on TRON Mainnet, or for other tokens, requires a self-hosted facilitator with a resource-owner wallet that has Stake 2.0 capacity.
:::

---

## Signers

The TRON signer factories in `@bankofai/x402-tron` adapt a wallet — such as one resolved by [`@bankofai/agent-wallet`](https://github.com/BofAI/agent-wallet) — so the SDK never sees a raw private key, and build TronWeb internally.

| Signer factory | Role |
|----------|------|
| `createClientTronSigner` | Client (TRON) |
| `createFacilitatorTronSigner` | Facilitator (TRON) |
| `createAuthorizerTronSigner` | Authorizer (TRON, batch-settlement) |

EVM signing uses the public signer adapters of official `@x402/evm` (for example `toClientEvmSigner` and `toFacilitatorEvmSigner`). The former `@bankofai/x402-evm` agent-wallet factories (`createClientEvmSigner`, `createFacilitatorEvmSigner`, `createAuthorizerEvmSigner`) were retired in 2.1.0; follow the [upstream EVM examples](https://github.com/x402-foundation/x402/tree/main/examples/typescript).

---

## Client Features

| Feature | Status |
|------------|--------|
| Automatic 402 handling (`wrapFetchWithPayment`) | ✅ |
| Automatic Permit2 / token approval | ✅ |
| Allowance check | ✅ |
| Signing (TRON, TIP-712) | ✅ |
| Signing (EVM, EIP-712) | ✅ |
| Balance filtering (`filterAffordableRequirements`) | ✅ TRON only, called explicitly by the application |
| Cheapest-token selection (`createCheapestTokenSelector`) | ✅ TRON only, opt-in |
| GasFree (zero-gas TRON payments) | ✅ |
| Spend controls (default-asset allowlist + per-payment cap) | ✅ — **on by default since 1.1.0** |
| Per-asset atomic caps (`allowedAssets[].maxAmountPerPayment`) | ✅ |
| Payment-selection policies (`PaymentPolicy`) | ✅ |
| Lifecycle hooks (`onBeforePaymentCreation`, `onAfterPaymentCreation`, `onPaymentCreationFailure`, `onPaymentResponse`) | ✅ |

`new x402Client()` filters compatible offers and applies spend controls and payment policies. Among the remaining offers, it prefers an omitted or `authorization` value for `extra.paymentFlow`, then takes the first offer in seller order.

For TRON, `createCheapestTokenSelector()` ranks token amounts using registered decimals and assumes six decimals for unknown contracts. Register custom token decimals before comparing offers. The selector uses JavaScript `Number` and keeps the first offer on a tie. For example, it treats `1000000000000000001` and `1000000000000000000` atomic units of Nile Permit2 USDD as equal. For exact ordering within one token, compare the atomic amounts with `BigInt`. Fees and exchange rates are excluded.

For `await filterAffordableRequirements(scheme, offers)`, pass offers for the scheme and network of its signer. The TRON `exact` scheme reads balances on the signer’s network even if an offer names another chain. The helper removes offers whose estimated cost exceeds the balance, and keeps an offer when a balance read or cost estimate fails. Import both helpers from `@bankofai/x402-tron`.

:::caution Spend controls are on by default
With the default settings introduced in 1.1.0, the client accepts default assets and applies a `$1` cap per payment (`DEFAULT_MAX_AMOUNT_PER_PAYMENT`). `spendControls.maxAmountPerPayment` changes this dollar cap for default assets. Set it to `false` to remove the dollar cap.

A matching `allowedAssets[].maxAmountPerPayment` takes precedence over the dollar cap, even for a default token. For example, a Nile USDT entry capped at `"2000000"` allows up to 2 USDT with the default `$1` setting. Each call to `setSpendControls` replaces the previous configuration. Set the global cap and token entries together when you need both.

An allowlisted non-default token has no per-payment cap unless its `allowedAssets` entry specifies `maxAmountPerPayment` in atomic units. With `client` and `TRON_NILE` from the buyer quickstart, this configuration caps the Nile USDD contract used for Permit2 (18 decimals) at **1 USDD** per payment and keeps the default `$1` cap for Nile USDT.

```typescript
client.setSpendControls({
  allowedAssets: [
    {
      network: TRON_NILE,
      asset: "TGjgvdTWWrybVLaVeFqSyVqJQWjxqRYbaK",
      maxAmountPerPayment: "1000000000000000000",
    },
  ],
});
```

To pay 1 USDD using the buyer quickstart, also change its quote policy to the USDD address above and set `expectedAmount` to `"1000000000000000000"`. The seller must quote the same token, recipient and price.

`allowedAssets: true` allows every asset and leaves non-default tokens uncapped. `spendControls: false` disables spend controls entirely.
:::

---

## Server Features

| Feature | Status |
|------------|--------|
| Protected-route integration | ✅ (`paymentMiddlewareFromHTTPServer`, `x402HTTPResourceServer`) |
| Multi-chain `accepts` advertisement | ✅ |
| Gas-sponsoring extension, EVM (`eip2612GasSponsoring` / `erc20ApprovalGasSponsoring`) | ✅ |
| Resource-sponsoring extension, TRON (`trc20ApprovalResourceSponsoring`) | ✅ — new in 1.2.0; declare with `declareTrc20ApprovalResourceSponsoringExtension()` from `@bankofai/x402-tron-extensions` |
| Payment verification (via facilitator) | ✅ |
| Payment settlement (via facilitator) | ✅ |

---

## Facilitator Features

| Feature | Status |
|------------|--------|
| `POST /verify` endpoint | ✅ |
| `POST /settle` endpoint | ✅ |
| `GET /supported` endpoint | ✅ |
| Submit on-chain transaction | ✅ |
| Confirm transaction (receipt polling) | ✅ |
| Extension hooks (`onBeforeSettle` / `onAfterSettle` / `onSettleFailure`) | ✅ |
| EVM smart accounts — deployed accounts, ERC-7702 delegation, ERC-6492 counterfactual wallets | ✅ — signature verification is facilitator-side; ERC-6492 requires an explicit `eip6492AllowedFactories` allowlist |
| Pending settlement (`settlement_pending`) | ✅ — added in 2.0.0. If `transaction` contains a hash, check its receipt on the indicated network. For TRON `exact_gasfree`, the relay can accept a request before a hash is available. If `transaction` is empty, save `extra.gasfreeTraceId` from the settlement response when present and use it with the provider to trace the original request. The TRON signer’s receipt wait defaults to 90 seconds (`confirmationTimeoutMs` on `createFacilitatorTronSigner`). |
| Pending-settlement recovery, TRON | ✅ — new in 2.1.0. After receiving a transaction ID or GasFree relayer trace ID, the TRON schemes record it before waiting for the receipt. A retry can resume a recorded pending payment. If the GasFree submit response is lost before a trace ID reaches the SDK, another settlement attempt can submit to the relayer again. Reconcile the original request with the relayer first. The default `InMemoryTronPendingSettlementStore` covers one process only; for restarts or multiple replicas, inject a persistent, shared `TronPendingSettlementStore` through the `pendingSettlementStore` constructor option. A failed save after broadcast returns `settlement_store_unavailable` (keeping the known transaction ID); an unhandled settlement callback error returns `settlement_execution_failed` |
| `upto` preflight reads, TRON | ✅ — new in 2.1.0. A failed or malformed allowance/balance read returns `chain_read_failed` before any settlement is broadcast |

> The self-hosted example facilitator (`facilitator/basic`) exposes `/verify`, `/settle`, `/supported`. The official hosted facilitator additionally offers the settlement-record queries `GET /payments/tx/{tx_hash}` and `GET /payments`, plus `/health` — see [Official Facilitator](./core-concepts/OfficialFacilitator.md). The standalone service’s bundled configs use port `8001` for the API and `9001` for Prometheus metrics. With matching API and monitoring ports, the same listener serves both. Neither service exposes a `/fee/quote` endpoint.
>
> Since 2.1.0, `HTTPFacilitatorClient` comes from the official `@x402/core` package. Version 2.32.0 uses typed timeout errors and a 90-second default timeout. The repository examples set `timeoutMs: 120_000`. For `exact_gasfree`, the SDK starts its own 120-second polling timeout after the relayer accepts the request. With the same 120-second HTTP timeout, the seller can time out before receiving the trace ID. Allow time for verification, submission, polling and the response when configuring a GasFree route. On HTTP `429`, `getSupported()` makes at most three requests in total (the initial request and up to two retries). `verify()` and `settle()` report the first `429` to the caller.

---

## Supported Tokens

| Token | Network | Status |
|--------|---------|--------|
| USDT (TRC-20) | `tron:728126428`, `tron:3448148188`, `tron:2494104990` | ✅ |
| USDD (TRC-20) | `tron:728126428`, `tron:3448148188` | ✅ |
| USDT (BEP-20) | `eip155:56`, `eip155:97` | ✅ (explicit asset) |
| USDC (BEP-20) | `eip155:56`, `eip155:97` | ✅ (explicit asset; the `eip155:56` address is in no shipped token registry) |
| Official USDC (ERC-20, EIP-3009) | `eip155:8453`, `eip155:84532` | ✅ |
| Custom TRC-20 / BEP-20 | any | ✅ (via the TRON token registry / an explicit `{ asset, amount, extra }` price) |

> Only some of these are **default assets**: USDT on the three TRON networks and USDC on Base and Base Sepolia. Since 1.1.0 a client's spend controls reject every other asset — USDD, every BSC asset, custom tokens — unless it is allowlisted via `spendControls.allowedAssets`. See [Network & Token Support](./core-concepts/network-and-token-support.md#supported-tokens).

---

## Observability

The TRON mechanism writes through a process-global logger exported by `@bankofai/x402-tron` (since 2.1.0; previously from `@bankofai/x402-core`). Call `setLogger(...)` once at startup to redirect logs to a file, `pino`/`winston`, or `noopLogger` to silence. Official `@x402/core` and `@x402/extensions` do not use this logger — register lifecycle hooks where you need their events logged.

---

## Legend

- ✅ = Implemented
- ⚠️ = Partially implemented (see the notes column)
- ❌ = Not supported
