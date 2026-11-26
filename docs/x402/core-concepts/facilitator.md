---
title: 'Facilitator'
description: 'Payment verification, settlement APIs, self-hosting requirements, and nonce recovery for the x402 Facilitator.'
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Facilitator

The Facilitator is an **optional but highly recommended** service designed to simplify payment verification and settlement between clients (buyers) and servers (sellers) on blockchain networks.

## What is a Facilitator?

A Facilitator is a middleware service primarily responsible for:

- **Payload Verification**: Validating the payment payload submitted by the client.
- **Settlement Execution**: Submitting transactions to the blockchain on behalf of the server to complete settlement.
- **Token Transfer**: Executing the on-chain settlement for the scheme — ERC-3009 `transferWithAuthorization`, a Permit2 transfer via the `x402ExactPermit2Proxy` (`exact`) or `x402UptoPermit2Proxy` (`upto`), a batch-settlement claim, or a GasFree relay.

By introducing a Facilitator, servers no longer need to maintain direct connections to blockchain nodes or implement complex signature verification logic themselves. This reduces operational complexity while ensuring accurate and real-time transaction validation.

## Responsibilities of the Facilitator

- **Payment Verification**: Ensures that the signed payload strictly complies with the server's declared payment requirements.
- **Payment Settlement**: Submits validated transactions to the blockchain and monitors their confirmation status.
- **Settlement Records**: Persists one row for each settle attempt that reaches a result from the settle mechanism — success or failure — so failed attempts and retries accumulate. Requests rejected before or around settlement get no row: malformed bodies (400), sponsoring-access rejections (403/503), Permit2 replay-guard errors, and internal errors (500). A partial unique index on (`network`, `asset`, `payer`, `nonce`) where `status = 'success'` allows at most one *successful* row per authorization, complementing on-chain replay protection, which lets a given authorization settle only once. It also answers record queries, seller-scoped when the caller authenticates. A save failure is logged but never changes the `/settle` response.
- **Result Feedback**: Returns verification and settlement results to the server, enabling it to decide whether to deliver the requested resource.

> **Note**: The Facilitator **does not custody funds** and does not act as an escrow. It only executes verification and on-chain operations according to the client's signed authorization.

## Why Use a Facilitator?

Integrating a Facilitator provides significant advantages:

- **Reduced Operational Overhead**: Servers do not need to directly manage blockchain nodes or RPC infrastructure.
- **Protocol Standardization**: Ensures consistent payment verification and settlement processes across services.
- **Fast Integration**: Servers can begin accepting payments with minimal blockchain development effort.
- **Resource Fee Management**: The Facilitator covers transaction execution costs such as TRX (Energy and Bandwidth) / BNB, reducing the operational burden on the server. Since SDK 1.2.0 a TRON Facilitator may additionally opt into the `trc20ApprovalResourceSponsoring` extension, temporarily delegating its own Stake 2.0 Energy — and, when needed, Bandwidth — to the payer so the payer's first `approve(Permit2)` costs them no TRX. This is opt-in: the Facilitator must register the sponsoring runtime together with a bounded sponsorship policy and a durable operation coordinator. Either way the resource server must also declare the extension on the route — that declaration is what makes an SDK client attach the sponsoring payload (the Facilitator itself does not check it, so a non-SDK client could skip that step). EVM networks have an equivalent capability — sponsoring the payer's ERC-20 `approve` gas — but the SDK does not wire it up for you: a self-hosted Facilitator must register the extension itself. The official Facilitator registers it for the EVM networks it serves, and enables TRON approval resource sponsoring on Nile for API Key holders; see [Official Facilitator](./OfficialFacilitator.md).

Although developers may implement verification and settlement logic locally, using a Facilitator significantly accelerates development and ensures protocol-compliant implementation.

---

## Facilitator Options: Which Should You Use?

To use x402, you need access to a Facilitator service. There are currently two options:

| | Official Facilitator | Self-Hosted Facilitator |
|---|---|---|
| **Best for** | Most sellers, especially those new to x402 | Advanced users who need full control over the settlement wallet, RPC endpoints, and which networks/schemes are registered |
| **Requires server maintenance** | No | Yes |
| **Requires a settlement wallet** | No | Yes — a funded wallet resolved through `@bankofai/agent-wallet` (pays network fees) |
| **Setup difficulty** | Low (just obtain an API Key) | Medium (requires deployment and configuration) |
| **Network & scheme control** | Fixed set | Fully customizable |
| **Recommended for** | Testing, quick launch, small to medium-scale apps | Large-scale production, private or compliance-bound deployments |

---

## Option 1: Use the Official Facilitator (Recommended)

The officially hosted Facilitator service is available and ready to use — no infrastructure to maintain on your side.

**Workflow:** Obtain an API Key → Add it to your project → Point `FACILITATOR_URL` at the official service endpoint.

**The official service involves two distinct URLs — please note the difference:**

| Address | Purpose |
|---------|---------|
| [https://admin-facilitator.bankofai.io](https://admin-facilitator.bankofai.io) | **Admin Portal** — Register, create, and manage your Facilitator API Key (open in browser) |
| `https://facilitator.bankofai.io` | **Service Endpoint** — Set as `FACILITATOR_URL` in your code; handles payment verification and settlement (API calls only, not for browser access) |

Quick usage examples can be found in [OfficialFacilitator](./OfficialFacilitator.md)

---

## Option 2: Self-Hosted Facilitator

If you need full control over the settlement wallet, RPC endpoints, energy management, or which networks and schemes are registered — or you have specific privacy or compliance requirements — you can deploy your own Facilitator service.

The current source release is **v2.3.3** (2026-11-24): official `@x402/core`, `@x402/evm`, and `@x402/extensions` **2.29.0**, TRON mechanism and independent resource extension **2.1.4**, and an explicit `@bankofai/agent-wallet` **3.1.0-beta.1** pin. Source installations require Node.js **24.22.1+ (24.x) or 26.12.1+**; Docker and CI pin 24.22.2, and Node.js 22 is no longer supported. Installation overrides pin Zod to **4.6.7**; preserve that override when refreshing dependencies. See the [Facilitator v2.3.3 README](https://github.com/BofAI/x402-facilitator/blob/v2.3.3/README.md) for deployment details.

This release uses a single **TronWeb 6.5.2** installation. The service's installation overrides pin its Axios to **1.21.1** and require follow-redirects **^1.16.3**; the release lockfile resolves follow-redirects to **1.16.3**. The lockfile resolves Hono Node Server to **2.1.6**. Install from the release lockfile and preserve its overrides when updating dependencies.

This deployment section describes the complete `BofAI/x402-facilitator` service. The minimal SDK example at `examples/typescript/facilitator/basic` exposes only `/verify`, `/settle`, and `/supported` and does not require a database; the database and DevCenter requirements below apply to the complete service.

### Runtime secrets

Both built-in development and production configurations now use **1Password Connect** (`onepassword.mode: connect`). Inject `OP_CONNECT_HOST` and `OP_CONNECT_TOKEN` at runtime; the token must have read access to the referenced vaults. The Connect endpoint must be reachable from the container. Use HTTPS, or HTTP only over a trusted private connection. Do not commit credentials to the configuration.

1Password references use `vault/item/field` format. TronGrid and GasFree credentials prefer their supported environment variables; TronGrid also checks its YAML value before 1Password. Database configuration follows a separate rule: an explicit `onepassword.database_url` takes precedence over `database.url`, and resolution failures stop startup without falling back to the YAML URL. When supplying database credentials through separate 1Password fields, configure `onepassword.database_user` and `onepassword.database_password` together and keep credentials out of the URL.

A custom configuration can select `onepassword.mode: service_account`, using `OP_SERVICE_ACCOUNT_TOKEN` or `onepassword.token`; omitting `mode` still defaults to `service_account`, and the two modes do not share credential fallbacks. Select the built-in production configuration with `FACILITATOR_SERVICE_ENV=prod`, or supply a custom file with `FACILITATOR_CONFIG_PATH`.

### DevCenter API key database

v2.3.2 requires a separately configured DevCenter PostgreSQL connection for API key reads: use `onepassword.api_key_database_url`, or `api_key_database.url` in a custom configuration. The 1Password reference takes precedence, and resolution failure stops startup without falling back to the local URL. The main database continues to hold settlements, PostgreSQL sponsoring ledgers, and Permit2 advisory locks. Facilitator no longer creates `sellers` / `api_keys_plus` or reads keys from the main database. DevCenter owns key issuance and revocation.

The built-in configurations use these references; provision the fields in each vault before upgrading:

| Setting | Development | Production |
|---------|-------------|------------|
| `onepassword.api_key_database_url` | `x402-facilitator-dev/psql/devcenter-url` | `x402-facilitator/psql/devcenter-url` |
| `onepassword.sponsoring_owner` | `x402-facilitator-dev/sponsoring/owner` | `x402-facilitator/sponsoring/owner` |
| `onepassword.agent_wallet_password` | `x402-facilitator-dev/wallet/agent_wallet_password` | `x402-facilitator/wallet/agent_wallet_password` |

The DevCenter DSN must specify a database name and connection role. Supported schemes are `postgresql://`, `postgres://`, and `postgresql+asyncpg://`. A complete DSN may supply its own credentials; a URL without credentials reuses the paired `onepassword.database_user` and `onepassword.database_password` references. Grant the role database `CONNECT`, schema `USAGE`, and `SELECT` on the `key`, `seller_id`, and `is_active` columns of `api_keys_plus`. Preserve each key's original `seller_id` so existing settlement history stays associated with the correct seller.

Each process uses at most one dedicated connection for key reads and enforces read-only transactions. TLS defaults to `api_key_database.ssl_mode: verify-full`; add a private CA to Node's trust store with `NODE_EXTRA_CA_CERTS`. Local testing can explicitly set `ssl_mode: disable`. Do not include TLS parameters (such as `sslmode` or `sslrootcert`), `options`, `statement_timeout`, or `query_timeout` in the DSN; configure TLS through `api_key_database.ssl_mode`.

### Sponsoring Owner and wallet-cli password

The built-in configurations now load the Nile sponsoring Owner through `onepassword.sponsoring_owner` and validate its TRON address at startup. Custom configurations may set `resource_sponsoring.owner` to an address or an individual `vault/item/field` reference. With multiple networks, at most one entry may omit `owner` and use the global reference; the remaining entries must each specify their own value.

The `wallet_cli` provider requires a compatible wallet-cli executable. In each wallet entry that should use the configured 1Password password, set `params.password` in `wallets_config.json` to the literal marker `facilitator:1password`. All entries using this marker share the password cache selected by `onepassword.agent_wallet_password`.

When that reference is configured, Facilitator loads the password before accepting requests; a failed read or empty password stops startup. The password remains cached in process memory until exit, without automatic refresh: **restart Facilitator after changing it**. Signing uses a single-use copy passed to wallet-cli through stdin and cleared afterward. The subprocess does not inherit `OP_*` or `AGENT_WALLET_PASSWORD` environment variables. Normal shutdown clears the cache and outstanding copies. The legacy `AGENT_WALLET_PASSWORD` variable is no longer used for this password-loading flow.

### EVM nonce recovery

The v2.3.0 EVM wallet bridge shares an in-process nonce queue per network and wallet, retaining each unmined transaction's hash and signed bytes. If a transaction is dropped from the pool or its broadcast response is lost, the next send first rebroadcasts the originals in nonce order. Only an explicit insufficient-funds, fee-cap, or `transaction underpriced` node rejection of a fresh transaction releases that reservation. Failed recovery blocks new signing until the original is accepted or the confirmed account nonce advances. This state is in memory; it provides neither restart recovery nor cross-process nonce coordination.

> ⚠️ **Self-hosting security notes:**
> - A self-hosted Facilitator needs a **dedicated funded wallet** to pay blockchain transaction fees. It is resolved through `@bankofai/agent-wallet` v3: with the `privy` or `wallet_cli` provider the key stays outside the service process; the `raw_secret` provider keeps a plaintext key in its config and is for development only
> - **This Facilitator wallet should be separate from your payment recipient wallet** — create a new wallet specifically for this purpose
> - Only deposit a small amount of tokens into the Facilitator wallet (enough for fees); do not store large amounts
> - Never place a raw private key in `.env`, a config file, or a shell command — **and never upload wallet material to GitHub or share it with anyone**

Quick usage examples can be found in [Quickstart for Sellers](../getting-started/quickstart-for-sellers.md)

---

## Facilitator API Endpoints

The complete `x402-facilitator` service provides the following API endpoints, whether hosted officially or deployed privately:

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness check |
| GET | `/supported` | Supported payment capabilities and configuration |
| POST | `/verify` | Verify payment payload validity (**rate-limited**, see below) |
| POST | `/settle` | Execute on-chain settlement (**rate-limited**, see below); persists a settlement record |
| GET | `/payments/tx/{tx_hash}` | Query payment records by settlement transaction hash (seller-scoped when authenticated) |
| GET | `/payments?network=&nonce=[&asset=&payer=]` | Query payment records by the on-chain authorization identity (seller-scoped when authenticated) |
| GET | `/payments` | Authenticated seller's settlement feed (`?limit=&offset=`; `limit` defaults to `50` and is capped at `200` — a larger value is silently reduced to `200`, not rejected; `offset` defaults to `0`) |
| GET | `/sponsoring/ready` | TRON approval resource sponsoring readiness (`?network=` checks one network); HTTP `200` when ready, `503` otherwise (booting, recovering, degraded, or sponsoring disabled) |
| GET | `/metrics` | Prometheus metrics (operational; exposed on the main port only when monitoring shares it) |
| ALL | `/mainnet/*` · `/nile/*` | GasFree Open API transparent proxy (HMAC-signed) — used internally by the TRON `exact_gasfree` scheme |

Record-query failures use these codes: `404 not_found` when no record matches, `400 invalid_identity_query` for a partial identity query (any of `network`/`nonce`/`asset`/`payer` without the required `network`+`nonce` pair), and `400 missing_identity_or_auth` when `/payments` has neither identity parameters nor valid API key authentication.

`/verify` and `/settle` keep the x402 response shape (`invalidReason` / `errorReason`). Besides the SDK's own reasons, the service returns: `400 invalid_json` or `missing_parameters` for a malformed body; `413` `{"code":"body_too_large","message":…}` (default limit 1 MiB); `429` `{"error":"rate_limit_exceeded"}`; `403 sponsor_auth_required`, `sponsor_network_disabled` or `sponsor_pay_to_invalid` when a request carries `trc20ApprovalResourceSponsoring` that the deployment will not sponsor; and `503` with `Retry-After` for transient conditions (`sponsor_owner_busy`, `sponsor_recovery_in_progress`, `sponsor_storage_unavailable`, and on `/settle` only `permit2_authorization_busy`, `permit2_storage_unavailable`, `permit2_nonce_check_unavailable`). On `/settle`, a Permit2 authorization whose nonce is already consumed fails with `permit2_nonce_consumed` (HTTP 200) without broadcasting a new transaction; a malformed one fails `/settle` with `400 permit2_invalid_authorization`. Sponsored approvals can also fail at the protocol level (HTTP 200, in `invalidReason` / `errorReason`): `approval_transaction_reused` (the signed approve was already used for a different payment request), `sponsor_approval_lifetime_exceeded` (the signed approve is valid for longer than 630 seconds) and, on `/settle` only, `sponsor_existing_delegation`. An unexpected failure returns `500 internal_error`. The GasFree proxy is served only under `/mainnet` and `/nile` (any other path gets a plain `404`), and answers `502 bad_gateway` when the upstream fails or its response is too large.

> There is **no** `/fee/quote` endpoint, and the schemes carry no facilitator fee at all. Payment records are keyed on the on-chain authorization identity (`network` + `scheme` + `asset` + `payer` + `nonce`), not a client-supplied payment ID.

### TRON `exact` errors {#tron-exact-errors}

Facilitator v2.3.3 uses SDK 2.1.4 to validate TRON `exact` payments. The SDK errors below use HTTP `200`. A `/verify` response includes `isValid: false` and `invalidReason`. A `/settle` response includes `success: false` and `errorReason`. If the payment is rejected before broadcast, `transaction` is an empty string.

| Reason | Trigger |
|--------|---------|
| `invalid_exact_tron_asset` | The asset address is malformed or points to a known infrastructure contract. |
| `invalid_exact_tron_amount` | The amount is outside the positive `uint256` range or is formatted differently from a decimal integer string. |
| `invalid_exact_tron_asset_transfer_method` | The transfer method is unsupported for the asset or the authorization uses the other method. |
| `invalid_exact_tron_payload_authorization` | The payload lacks a complete authorization or contains both authorization formats. |
| `chain_read_failed` | A required balance or Permit2 allowance read failed. The SDK rejects the payment before broadcasting a new settlement transaction. |

For example, a zero amount on TRON Mainnet can produce these HTTP 200 responses.

`POST /verify`

```json
{"isValid":false,"invalidReason":"invalid_exact_tron_amount"}
```

`POST /settle`

```json
{"success":false,"errorReason":"invalid_exact_tron_amount","network":"tron:728126428","transaction":""}
```

These codes describe the scheme result. The service's request and Permit2 replay checks can return their own errors before the SDK evaluates the payment. [TRON transfer methods](/x402/core-concepts/network-and-token-support/#tron-exact-transfer-method).

---

## API key cache and authentication availability

Startup must complete an initial active-key read from DevCenter before the service starts listening. The in-memory snapshot then refreshes every `rate_limit.api_key_refresh_interval` seconds (default `60`; built-in production configuration `5`). Key creation and revocation affect authentication only after the next successful refresh; **they do not take effect immediately**. Each process maintains its own cache, so replicas need not apply changes at the same time; the refresh interval also excludes database read time.

While the cache is fresh, an unrecognized key (a typo, a newly created key not yet synced, or a revoked key after syncing) is treated as anonymous, **not uniformly rejected with HTTP 401**. Verification and settlement use anonymous limits, sponsorship requiring authentication is rejected, identifier-based record lookups have no seller filter, and a seller-feed request to `/payments` returns `400 missing_identity_or_auth`. A successful request alone therefore does not prove that the key was recognized.

If refreshes fail, the last successful snapshot remains usable for up to three refresh intervals (`15` seconds with the built-in production configuration, measured from the last successful read). Once that age is reached, the following requests carrying a nonempty `X-API-KEY` receive HTTP `503` until a refresh succeeds, rather than falling back to anonymous access:

| Endpoint | HTTP 503 response body |
|----------|------------------------|
| `POST /verify` | `{"isValid":false,"invalidReason":"api_key_auth_unavailable"}` |
| `POST /settle` | `{"success":false,"errorReason":"api_key_auth_unavailable"}` |
| `GET /payments`, `GET /payments/tx/{tx_hash}` | `{"code":"api_key_auth_unavailable","message":"API key authentication is temporarily unavailable"}` |

These authentication errors have no `Retry-After` header and are returned before settlement or record creation. Clients should retain the API key and retry with backoff; do not remove the header to bypass the error. Requests without a key continue under the existing anonymous policy. `/health`, `/supported`, and `/sponsoring/ready` are not blocked by this authentication gate, so a successful `/health` response does not establish that key authentication is available.

---

## Rate Limiting

The `/verify` and `/settle` endpoints enforce dynamic rate limits based on the caller's authentication status, with a separate counter for each endpoint:

| Mode | Rate Limit | How to Authenticate |
|------|------------|---------------------|
| **Authenticated** | Official service: 1000 requests per API Key per minute, counted separately for `/verify` and `/settle`. Self-hosted deployments use the same default when `rate_limit.authenticated` is omitted (configurable). | Include `X-API-KEY: <your_key>` header |
| **Anonymous** | Official service: 10 requests per IP per minute, counted separately for `/verify` and `/settle`. This is also the self-hosted default when `rate_limit.anonymous` is omitted (configurable). | No API Key provided |

Other endpoints (`/supported`, `/payments/*`, `/sponsoring/ready`, `/health`) are not rate-limited. Over the limit, the response is HTTP `429` `{"error":"rate_limit_exceeded"}` with a `Retry-After` header.

> **Counters are per instance.** The official production config uses `rate_limit.store: memory`, so each facilitator instance keeps its own counters; requests that land on different instances are not counted against one shared total. Self-hosted deployments default to the same in-memory store — set `rate_limit.store: redis` (with `redis_url`) to share counters across replicas.

> **Tip**: For any production workload, apply for an API Key via the [Admin Portal](https://admin-facilitator.bankofai.io) to unlock the higher rate limit.

---

## Payment Record Queries

The `/payments/tx/{tx_hash}` and `/payments?network=&nonce=[&asset=&payer=]` endpoints support querying historical payment records; `/payments` alone returns the authenticated seller's settlement feed. Records are keyed on the on-chain authorization identity (`network` + `scheme` + `asset` + `payer` + `nonce`) rather than a client-supplied payment ID.

When the request includes a valid `X-API-KEY` header, the results are **automatically scoped to the seller** associated with that API Key — you will only see your own payment records.

:::danger Anonymous identifier lookups are not seller-scoped
How access currently behaves:

- **With a valid `X-API-KEY`** — results are filtered to the seller that key belongs to.
- **Anonymous `tx_hash` or `network` + `nonce` lookup** — the current implementation adds **no seller filter**, so the response may include records that are bound to a seller.
- **The `/payments` list endpoint** — still requires authentication: with no identity parameters and no API Key it returns `400`, and a partial identity query returns `400` rather than degrading into a feed.
- **No rate limit on these lookups** — the official service's anonymous limit applies to `/verify` and `/settle` only; the record-query endpoints are not individually rate-limited.

Settlement tx hashes are public on-chain data, and the `network` + `nonce` lookup additionally resolves **failed** settlements — including pre-broadcast failures, which carry no tx hash at all and so cannot be reached any other way. The practical consequence is that **settlement metadata should be treated as effectively public**, even though no unauthenticated listing endpoint exists. The response body never includes the seller id, so what a lookup exposes is the payment metadata of a seller-bound record, not seller attribution.

**This describes the current implementation, not a recommended access-control policy.** Do not design around it: never treat a settlement tx hash or its authorization nonce as a secret, and send an API Key whenever a query should be scoped to your own account. The behavior may be tightened in a future release.
:::

---

## Fees

The current schemes carry **no facilitator fee**: there is no `base_fee` configuration, no fee object in the payment requirements, and no `/fee/quote` endpoint — all removed in SDK 1.0.1. A settlement transfers the signed amount to the seller — never less than the advertised amount, and exactly that amount when paying with the official SDK or CLI clients.

The costs that do exist:

- **Network fees** (TRX energy/bandwidth, BNB or ETH gas) are paid by the Facilitator's settlement wallet.
- **The GasFree relayer fee** on TRON `exact_gasfree` — the relayer's service charge for fronting the network energy (a per-payment transfer fee, plus a one-time activation fee for a new GasFree account) — is set by the relayer and deducted from the payment token on top of the payment amount. Clients should cap it explicitly.

---

## Trust Model

The x402 protocol is designed around **minimal trust assumptions**:

- **Signature-Based Authorization**: The Facilitator can only transfer funds within the scope explicitly authorized by the client's signature.
- **Direct Fund Flow**: Under `exact` and `upto`, funds move directly from the client to the seller without passing through a pooled account. `batch-settlement` is the deliberate exception — the payer deposits into an on-chain escrow that holds channel balances until a settle operation sweeps many claims into one transfer. No scheme takes a facilitator fee.
- **On-Chain Transparency**: All transactions are publicly verifiable on-chain.

Even a **malicious Facilitator** cannot:

- Transfer funds beyond the client's authorized limit.
- Redirect funds to an address not specified in the signed payload.
- Modify any signed payment terms.

---

## Summary

Within the x402 protocol architecture, the **Facilitator** serves as an independent on-chain verification and settlement layer. It enables servers to securely confirm payments and complete blockchain settlements without deploying a full blockchain infrastructure.

---

## Next Steps

- [Official Facilitator](./OfficialFacilitator.md) — How to apply for and configure an API Key for the official Facilitator (step-by-step with screenshots)
- [Quickstart for Sellers](../getting-started/quickstart-for-sellers.md) — Complete server-side integration walkthrough
- [Wallet](./wallet.md) — Learn how to manage wallets used for payments
- [Network and Token Support](./network-and-token-support.md) — Learn about supported networks and tokens
