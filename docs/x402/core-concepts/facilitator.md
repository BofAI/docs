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
- **Token transfers.** Depending on the scheme, the Facilitator submits an ERC-3009 `transferWithAuthorization`, a Permit2 transfer through `x402ExactPermit2Proxy` (`exact`) or `x402UptoPermit2Proxy` (`upto`), or a GasFree relay request. In `batch-settlement`, a `claim` records the amount owed. A subsequent `settle` transfers the funds to the receiver.

By introducing a Facilitator, servers no longer need to maintain direct connections to blockchain nodes or implement complex signature verification logic themselves. This reduces operational complexity while ensuring accurate and real-time transaction validation.

## Responsibilities of the Facilitator

- **Payment Verification**: Ensures that the signed payload strictly complies with the server's declared payment requirements.
- **Payment Settlement**: Submits validated transactions to the blockchain and monitors their confirmation status.
- **Settlement records.** The service records the outcome reported by the settlement mechanism. A broadcast transaction can have a failed record while its receipt is pending. Invalid request bodies, denied sponsorship, Permit2 preflight errors without a transaction hash, and internal errors thrown during settlement return before a record is written. When `network`, `asset`, `payer`, and `nonce` are all present, the database allows one successful row for that combination. Failed attempts and batch settlements with a null nonce can have multiple rows. If saving fails, the service logs the error and returns the original settlement result.
- **Result Feedback**: Returns verification and settlement results to the server, enabling it to decide whether to deliver the requested resource.

> **Note**: The Facilitator **does not custody funds** and does not act as an escrow. It only executes verification and on-chain operations according to the client's signed authorization.

## Why Use a Facilitator?

Integrating a Facilitator provides significant advantages:

- **Reduced Operational Overhead**: Servers do not need to directly manage blockchain nodes or RPC infrastructure.
- **Protocol Standardization**: Ensures consistent payment verification and settlement processes across services.
- **Fast Integration**: Servers can begin accepting payments with minimal blockchain development effort.
- **Resource Fee Management**: The Facilitator covers TRON Energy and Bandwidth or EVM gas for settlement transactions it submits. Since SDK 1.2.0 a TRON Facilitator may additionally opt into the `trc20ApprovalResourceSponsoring` extension, temporarily delegating its own Stake 2.0 Energy — and, when needed, Bandwidth — to the payer so the payer's first `approve(Permit2)` costs them no TRX. This is opt-in: the Facilitator must register the sponsoring runtime together with a bounded sponsorship policy and a durable operation coordinator. The resource server declares the extension on the route so an SDK client can attach a sponsored approval when needed. The Facilitator validates the incoming request against its configured policy. The standalone `BofAI/x402-facilitator` automatically registers `erc20ApprovalGasSponsoring` for its configured EVM networks, including when self-hosted. A custom SDK-based Facilitator must register that extension to sponsor Permit2 approvals. The official service also offers TRON approval resource sponsoring for Nile USDT with an API key. [Official Facilitator](./OfficialFacilitator.md)

Although developers may implement verification and settlement logic locally, using a Facilitator significantly accelerates development and ensures protocol-compliant implementation.

---

## Facilitator Options: Which Should You Use?

To use x402, you need access to a Facilitator service. There are currently two options:

| | Official Facilitator | Self-Hosted Facilitator |
|---|---|---|
| **Best for** | Most sellers, especially those new to x402 | Advanced users who need full control over the settlement wallet, RPC endpoints, and which networks/schemes are registered |
| **Requires server maintenance** | No | Yes |
| **Requires a settlement wallet** | No | Yes — a funded wallet resolved through `@bankofai/agent-wallet` (pays network fees) |
| **Setup difficulty** | Low (configure the service URL) | Medium (requires deployment and configuration) |
| **Network & scheme control** | Fixed set | Select supported networks and schemes in the deployment YAML |
| **Recommended for** | Testing, quick launch, small to medium-scale apps | Large-scale production, private or compliance-bound deployments |

---

## Option 1: Use the Official Facilitator (Recommended)

The officially hosted Facilitator service is available and ready to use — no infrastructure to maintain on your side.

In the seller application, pass `new HTTPFacilitatorClient({ url: "https://facilitator.bankofai.io" })`. If you store the endpoint in `FACILITATOR_URL`, read it in your application and pass it as `url`. An omitted or empty `url` selects the SDK default, `https://x402.org/facilitator`. Ordinary verification and settlement work anonymously within the per-IP limits. Send a recognized API key in `X-API-KEY` for higher limits, the seller payment feed, or official Nile USDT approval resource sponsoring.

**The official service involves two distinct URLs — please note the difference:**

| Address | Purpose |
|---------|---------|
| [https://admin-facilitator.bankofai.io](https://admin-facilitator.bankofai.io) | **Admin Portal** — Register, create, and manage your Facilitator API Key (open in browser) |
| `https://facilitator.bankofai.io` | **Service endpoint** for payment verification and settlement |

Quick usage examples can be found in [OfficialFacilitator](./OfficialFacilitator.md)

---

## Option 2: Self-Hosted Facilitator

If you need full control over the settlement wallet, RPC endpoints, energy management, or which networks and schemes are registered — or you have specific privacy or compliance requirements — you can deploy your own Facilitator service.

Deploy from the **v2.3.7** tag or use the `bankofai/x402-tron-facilitator:v2.3.7` image. Source installations require Node.js **24.22.1+ (24.x) or 26.12.1+**. Docker and CI use 24.22.2. The installation overrides pin Zod to **4.6.7**. [v2.3.7 deployment instructions](https://github.com/BofAI/x402-facilitator/blob/v2.3.7/README.md).

Applications can upgrade independently to TRON SDK 2.1.6 and official Core 2.32.0. When connecting to an existing facilitator, check its `/supported` response for the target network and scheme. [SDK version matrix](/x402/sdk-features/#tron-sdk-2-1-6).

The v2.3.7 lockfile resolves TronWeb to **6.5.2**, Axios to **1.21.1**, follow-redirects to **1.16.3**, and Hono Node Server to **2.1.6**. Preserve the installation overrides when updating dependencies.

This deployment section describes the complete `BofAI/x402-facilitator` service. The minimal SDK example at `examples/typescript/facilitator/basic` exposes only `/verify`, `/settle`, and `/supported` and does not require a database; the database and DevCenter requirements below apply to the complete service.

### Startup configuration

Set `FACILITATOR_SERVICE_ENV` to `dev` or `prod` to select the matching bundled YAML. For a custom YAML, set `FACILITATOR_CONFIG_PATH` to its path inside the running process or container. That path takes precedence when both variables are set. Startup fails when neither source is selected.

| Bundled configuration | Log file inside the container | API key for Nile USDT approval sponsoring |
| --- | --- | --- |
| `dev` | `/data/logs/facilitator/app.log` | Optional |
| `prod` | `/app/logs/app.log` | Required |

To persist the file on the host, mount a writable directory at the parent of the selected log file. The image runs as UID/GID `1000:1000`. A mount at `/app/logs` captures production logs. With the bundled development configuration, mount at `/data/logs/facilitator`.

In a custom YAML, each network’s `schemes` list accepts `exact`, `upto` and `batch-settlement`. Omitting the list enables all three. To advertise `exact_gasfree`, enable `exact` on Nile or TRON Mainnet and provide both the GasFree relayer key and secret for that network. Adding `exact_gasfree` directly to `schemes` fails startup validation. After startup, check `kinds` in `GET /supported` for the network and scheme your route needs.

For `exact_gasfree`, the service calls its own proxy on `127.0.0.1` at the configured API port. The listener must accept IPv4 loopback connections even when the resource server connects over a private network. With the image’s default port, request `GET http://127.0.0.1:8001/nile/api/v1/config/provider/all` from inside the container to check connectivity to the Nile relayer. On mainnet, use `/mainnet/api/v1/config/provider/all`.

### Changes in v2.3.7 {#facilitator-237}

**Resume a pending TRON settlement.** Retry `POST /settle` with the original `paymentPayload` and `paymentRequirements`, including the actual charge for `upto`. Route the retry to the process holding the pending record. After rotating an API key, wait until the service recognizes the new key as belonging to the original seller before retrying. Anonymous submissions require anonymous retries. Even after a TRON Permit2 nonce is consumed, a matching retry checks the original receipt without signing or broadcasting again. If no original transaction matches, the service still returns HTTP `200` with `success: false` and `permit2_nonce_consumed`.

Within each process, the schemes on each TRON network share 2,048 slots and allow up to 64 concurrent settlement or reconciliation attempts. A pending record holds its slot and the original transaction ID or GasFree trace ID. When slots are full, the service rejects new payments before submission. Existing records can still be reconciled within the concurrency limit. Pending records are lost on process exit. Monitor `tron_settlement_slots_used` and `tron_settlement_admission_rejections_total`.

**Handle HTTP `503`.** The following responses include `Retry-After: 15`. Wait at least 15 seconds before retrying the original operation. If a previous payment is unresolved, reconcile it first.

- For `settlement_store_unavailable` on TRON `/settle`, check `transaction` and `extra.gasfreeTraceId`. If both are empty or absent, this call adds no payment record. If either is present, the service attempts to save the result. Use the identifier to check the original submission.
- EVM `batch-settlement` authorizer requests, including refunds, can return `wallet_cli_busy` when the Wallet CLI queue is full or the wait expires. All networks and signers in a process share one queue. By default one operation runs at a time and up to four more can wait for 30 seconds each. Adjust concurrency with `wallet_cli.max_concurrent`. Monitor `wallet_cli_active_operations`, `wallet_cli_queued_operations` and `wallet_cli_admission_rejections_total`.

**Log rotation.** With file logging enabled, the default is to rotate before the next line would take the file over 50 MiB and keep five archives. Set `logging.max_file_bytes` and `logging.max_archives` to change these limits. Each output queue is limited to 1 MiB. Monitor `logging_dropped_lines_total` for lost lines. [Release notes](https://github.com/BofAI/x402-facilitator/blob/v2.3.7/CHANGELOG.md)

### Changes in v2.3.6 {#facilitator-236}

**Identify the running build.** Send `GET /health` to the API port and read `X-Facilitator-Version`. When `FACILITATOR_BUILD_REVISION` is a 40-character lowercase hexadecimal Git commit ID, the service also returns `X-Facilitator-Revision`. The `Facilitator initialized` startup log includes the same build information. CI publishes the stable image as `bankofai/x402-tron-facilitator:v2.3.6`. TN candidates get both their matching `dev-v…` tag and the rolling `dev` tag.

**Trace a failed GasFree request.** Supply an `X-Request-ID` of 1–80 ASCII letters, digits, underscores or hyphens and look for that `requestId` in the `GasFree HTTP request failed` log. If the ID is absent or invalid, the service generates a UUID for the log. The logged `method`, `handler` and `status` match the Prometheus `http_requests_total` labels, for example `POST`, `/nile/*` and `4xx`. Use `statusCode` and `source` to distinguish a local body limit rejection (`413`, `middleware`, `body_too_large`) from an upstream `413` (`upstream`). A proxy-generated `502` still returns `code: "bad_gateway"` to the caller. Look in the log for the specific cause, such as `upstream_timeout`. For failed submits, the log records selected transaction fields and redacts recognized credentials and signatures from upstream error text. [Release notes](https://github.com/BofAI/x402-facilitator/blob/v2.3.6/CHANGELOG.md)

### Changes in v2.3.5 {#facilitator-235}

`v2.3.5` uses TRON mechanism and resource extension `2.1.6`, official Core, EVM and extensions `2.32.0`, and Agent Wallet `3.0.0`. Its lockfile resolves `ws` to `8.23.1`. [Tagged changelog](https://github.com/BofAI/x402-facilitator/blob/v2.3.5/CHANGELOG.md).

For a new cooperative TRON `batch-settlement` refund, the resource server must send the channel receiver authorizer’s `refundAuthorizerSignature` in the payload to `/settle`. Nonempty `claims` also require `claimAuthorizerSignature`. A missing required signature produces `success: false`, `errorReason: "invalid_batch_settlement_tron_refund_authorization_required"` and an empty `transaction` string. When upgrading an existing channel, use the authorizer bound at channel creation. The configured facilitator authorizer can still sign standalone claims. [TRON batch settlement specification](https://github.com/BofAI/x402/blob/v2.1.6/specs/schemes/batch-settlement/scheme_batch_settlement_tron.md).

<span id="facilitator-234-candidate" />

### Changes in v2.3.4 {#facilitator-234}

Tag `v2.3.4` points to commit `46c07d9`. It pins the TRON mechanism and resource extension to `2.1.5`, official Core, EVM, and extensions to `2.32.0`, and Agent Wallet to `3.0.0`. The earlier `dev-v2.3.4` tag predates support for hexadecimal Permit2 inputs. [Tagged changelog](https://github.com/BofAI/x402-facilitator/blob/v2.3.4/CHANGELOG.md).

- **EVM `exact` authorizations.** Both `/verify` and `/settle` accept `0x`-prefixed hexadecimal uint256 strings for EIP-3009 `value`, `validAfter`, and `validBefore`, and for Permit2 `nonce`, `deadline`, `permitted.amount`, and `witness.validAfter`. Lookup by nonce supports submitted strings of up to 80 characters. [Payment record queries](#payment-record-queries)
- **Verification and settlement errors.** When the SDK returns `invalid_exact_evm_payload`, the service returns `invalid_payload` in `invalidReason` on `/verify` or `errorReason` on `/settle`. A recorded settlement failure uses the same `invalid_payload` reason.
- **Permit2 settlement preflight.** When the authorization is busy, storage is unavailable, or the nonce check is unavailable, `/settle` returns HTTP `503` with `Retry-After: 15`. An invalid authorization returns `400`. In v2.3.4 a consumed nonce returns `200` with `success: false`. See [v2.3.7](#facilitator-237) for the pending TRON transaction exception. These preflight failures create no settlement record when there is no transaction hash.
- **Settlement records.** If optional metadata such as `asset` or `payer` exceeds its database column limit, that field is stored as SQL `NULL` and the rest of the settlement can still be recorded. Batch settlements have a `NULL` nonce. The service stores the SDK’s `payer` value, including an empty string (`""`). If the SDK omits it, the service tries to extract the payer from the payment payload and stores SQL `NULL` if none is available.

The Debian 13 Distroless runtime runs as a non-root user and uses Node.js’s built-in OpenSSL for TLS.

The image sets `SERVER_PORT=8001`, which takes precedence over a mounted YAML file’s `server.port`. To expose the API on host port 8080 for a local test, publish `127.0.0.1:8080:8001`. To change the port **inside** the container, set `SERVER_PORT` to the desired port and publish that container port. The built-in probe checks `/health` on `SERVER_PORT`. Both bundled configurations set `monitoring.port` to `9001`. With the default API port of `8001`, metrics have a separate listener. If you set `SERVER_PORT=9001`, the API and `/metrics` share that listener. [Release Dockerfile](https://github.com/BofAI/x402-facilitator/blob/v2.3.7/Dockerfile)

### Runtime secrets

Both built-in development and production configurations now use **1Password Connect** (`onepassword.mode: connect`). Inject `OP_CONNECT_HOST` and `OP_CONNECT_TOKEN` at runtime; the token must have read access to the referenced vaults. The Connect endpoint must be reachable from the container. Use HTTPS, or HTTP only over a trusted private connection. Do not commit credentials to the configuration.

1Password references use `vault/item/field` format. TronGrid and GasFree credentials prefer their supported environment variables; TronGrid also checks its YAML value before 1Password. Database configuration follows a separate rule: an explicit `onepassword.database_url` takes precedence over `database.url`, and resolution failures stop startup without falling back to the YAML URL. When supplying database credentials through separate 1Password fields, configure `onepassword.database_user` and `onepassword.database_password` together and keep credentials out of the URL.

A custom configuration can select `onepassword.mode: service_account`, using `OP_SERVICE_ACCOUNT_TOKEN` or `onepassword.token`; omitting `mode` still defaults to `service_account`, and the two modes do not share credential fallbacks.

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
> - Provide the settlement wallet with the resources it needs on each network. Use Energy and Bandwidth or TRX on TRON, BNB on BSC, and ETH on Base.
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
| POST | `/settle` | Submit a payment for settlement (**rate-limited**). Requests rejected during preflight can return before a payment record is written. |
| GET | `/payments/tx/{tx_hash}` | Query payment records by settlement transaction hash (seller-scoped when authenticated) |
| GET | `/payments?network={network}&nonce={nonce}` | Query payment records by the on-chain authorization identity (seller-scoped when authenticated) |
| GET | `/payments` | Authenticated seller's settlement feed (`?limit=&offset=`; `limit` defaults to `50` and is capped at `200` — a larger value is silently reduced to `200`, not rejected; `offset` defaults to `0`) |
| GET | `/sponsoring/ready` | TRON approval sponsoring readiness. For Nile, use `?network=tron:3448148188`. Omit the parameter to check all configured sponsoring networks. Returns `200` if at least one network is checked and all are ready, or `503` otherwise. An empty or unconfigured network returns `mode: "DISABLED"`. |
| GET | `/metrics` | Prometheus metrics (operational; exposed on the main port only when monitoring shares it) |
| GET | `/{profile}/api/v1/config/provider/all` · `/{profile}/api/v1/config/token/all` | GasFree provider and token lists |
| GET | `/{profile}/api/v1/address/{address}` · `/{profile}/api/v1/gasfree/{traceId}` | Look up a GasFree account or the status of a submitted request |
| POST | `/{profile}/api/v1/gasfree/submit` | Submit a signed GasFree request |

For TRON batch settlement, the channel manager sends `claim` and receiver payout (`settle`) directly to `POST /settle`. For either operation it sets `amount: "0"` and `maxTimeoutSeconds: 0` in both `paymentPayload.accepted` and `paymentRequirements`. A separate `POST /verify` for these operations returns HTTP `200` with `isValid: false` and `invalidReason: "invalid_batch_settlement_tron_payload_type"`.

An authorization lookup requires nonempty `network` and `nonce` values. No match returns `404 not_found`. If any identity filter has a value but the required pair is incomplete, the service returns `400 invalid_identity_query`. Empty strings count as omitted. For example, `/payments?network=&nonce=` requests the seller feed with a recognized key and returns `400 missing_identity_or_auth` without one.

For payment errors, read `invalidReason` on `/verify` and `errorReason` on `/settle`. Two HTTP errors use different fields. A body over the size limit (1 MiB by default) returns HTTP `413` with `{"code":"body_too_large","message":"Request body too large"}`. Rate limiting returns HTTP `429` with `{"error":"rate_limit_exceeded"}` and a `Retry-After` header.

| HTTP status | Reason returned by the Facilitator |
| --- | --- |
| `200` | A consumed Permit2 nonce returns `permit2_nonce_consumed` on `/settle` unless it matches a pending TRON transaction for the original seller. Sponsored approvals can return `approval_transaction_reused` if the signed approval was already used for another payment, `sponsor_approval_lifetime_exceeded` if its lifetime exceeds 630 seconds, or `sponsor_existing_delegation` on `/settle`. |
| `400` | `invalid_json` for unreadable JSON, `missing_parameters` for a body that fails schema validation, or `permit2_invalid_authorization` for a malformed Permit2 authorization on `/settle`. |
| `403` | A request carrying `trc20ApprovalResourceSponsoring` can return `sponsor_auth_required`, `sponsor_network_disabled`, or `sponsor_pay_to_invalid`. |
| `503` | `sponsor_owner_busy`, `sponsor_recovery_in_progress`, and `sponsor_storage_unavailable` carry `Retry-After: 15`. On `/settle`, so do `permit2_authorization_busy`, `permit2_storage_unavailable`, and `permit2_nonce_check_unavailable`. In [v2.3.7](#facilitator-237), `settlement_store_unavailable` and `wallet_cli_busy` also carry this header. A stale API key cache returns `api_key_auth_unavailable` for keyed requests without a retry header. |
| `500` | An unexpected verification or settlement error returns `internal_error`. |

For a sponsorship refusal at the access check, `/settle` includes `Retry-After: 15` even on HTTP `403`. Read `errorReason` and correct the key, network or recipient before retrying. The corresponding `403` from `/verify` omits this header.

In the GasFree paths, replace `{profile}` with `mainnet` or `nile`. For example, a successful `GET /nile/api/v1/config/provider/all` returns the upstream HTTP `200` with the list in `data.providers`. Once initialized, the proxy returns HTTP `404` and `{"error":"route_not_found","message":"Unsupported GasFree method or path"}` for an unsupported method/path pair. An upstream redirect returns `502 bad_gateway`. Connection failures, timeouts, unreadable responses and responses over 16 MiB also return `502`. Readable upstream errors within the size limit retain their status, including `429`. Missing proxy settings or credentials for the selected network return `503` with a `detail` field. [Proxy implementation](https://github.com/BofAI/x402-facilitator/blob/v2.3.7/src/gasfree-proxy.ts).

> There is **no** `/fee/quote` endpoint, and the schemes carry no facilitator fee at all. See [Payment Record Queries](#payment-record-queries) for the lookup parameters.

### TRON `exact` errors {#tron-exact-errors}

These TRON `exact` checks apply to Facilitator 2.3.3 through 2.3.7. The SDK errors below use HTTP `200`. A `/verify` response includes `isValid: false` and `invalidReason`. A `/settle` response includes `success: false` and `errorReason`. If the payment is rejected before broadcast, `transaction` is an empty string.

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

Self-hosted services count anonymous requests by the TCP peer’s IP address. Requests arriving through one reverse proxy therefore share its allowance by default. Set `TRUST_PROXY_FOR_RATELIMIT=true` only when trusted proxies are the only peers that can reach the service and they write the client address. The limiter then uses the rightmost nonempty entry in `X-Forwarded-For`.

> **Counters are per instance.** The official production config uses `rate_limit.store: memory`, so each facilitator instance keeps its own counters; requests that land on different instances are not counted against one shared total. Self-hosted deployments default to the same in-memory store — set `rate_limit.store: redis` (with `redis_url`) to share counters across replicas.

> **Tip**: For any production workload, apply for an API Key via the [Admin Portal](https://admin-facilitator.bankofai.io) to unlock the higher rate limit.

---

## Payment Record Queries

Look up a transaction with `GET /payments/tx/{tx_hash}`. To look up an authorization, supply both `network` and `nonce` to `GET /payments`. Optionally add `asset` and `payer` to narrow the results. `GET /payments` without identifiers returns the authenticated seller’s feed. The database enforces uniqueness across successful records on `network`, `asset`, `payer`, and `nonce` when all four have values. The `scheme` field describes the payment mechanism and is outside that index.

Only `/settle` writes payment records. A recorded attempt has `status: "success"` or `status: "failed"`. If the SDK returns `settlement_pending`, the row has `status: "failed"` and `errorReason: "settlement_pending"`.

Some requests return before a record is written. For example, a Permit2 preflight rejection with `permit2_nonce_consumed` and an empty transaction returns HTTP `200` without adding a row. If saving a settlement result fails, `/settle` still returns that result. The hash lookup can return `404` and the seller feed can omit a successful payment. If the receipt includes a transaction ID, check it on the payment network before retrying.

For `GET /payments/tx/{tx_hash}`, copy the receipt’s `transaction` exactly, including its case and any `0x` prefix. A differently formatted hash can return `404` for a recorded transaction.

Authorization lookups compare the stored strings exactly. Use the network ID and nonce as submitted, and use the stored address format and case when filtering by `asset` or `payer`. For example, a query with `tron:0xcd8690dc` will miss a Nile row stored as `tron:3448148188`.

For the Nile USDT Permit2 example, use `accepted.network` and copy `payload.permit2Authorization.nonce` from the signed payment, including its `0x` prefix. If you add an `asset` filter, use the Base58 contract from `accepted.asset`. For a successful payment from this SDK, the `payer` filter is the 20-byte hex address in `permit2Authorization.from`. Using the hex token address in `permitted.token` or the Base58 wallet address in the corresponding filter can miss a recorded payment.

`status` is the outcome saved for that settlement call. If a `failed` row has `errorReason: "settlement_pending"` and a `txHash`, check the original transaction receipt on the recorded `network` before paying again. Reading the row again does not refresh its on-chain status.

For `exact_gasfree`, the SDK reads the nonce from the signing account. Two buyers paying the same seller can both have nonce `"0"` on the same network. Use the signed payment’s `accepted.network` and `accepted.asset` for the network and asset filters. Copy `payload.gasfree.user` into `payer` and `payload.gasfree.nonce` into `nonce`. The derived wallet in `payload.gasfreeAddress` is a separate address. Even with all four filters, retries can produce several rows. Compare their transaction hashes and outcomes before attributing a payment to an order.

With `exact_gasfree`, the relayer can accept the payment and status polling can time out before a transaction hash is available. In this case `/settle` returns HTTP `200` with `success: false`, `errorReason: "settlement_pending"`, `transaction: ""`, and `extra.gasfreeTraceId`. Save the trace ID from this response. The ledger can show a `failed` attempt with `txHash: null`. If the GasFree proxy is configured for the relayer that accepted the request, query `GET /{profile}/api/v1/gasfree/{traceId}` on the payment’s network. When the result includes `data.txnHash`, use it to check the original on-chain receipt. If the status remains unresolved, give the trace ID to the provider before authorizing another payment. If the relayer’s submit response was lost, the Facilitator may have no trace ID. Give the relayer the original network, payer and signed nonce before calling `/settle` again, since another attempt can resubmit that authorization. [GasFree settlement implementation](https://github.com/BofAI/x402/blob/v2.1.6/typescript/packages/mechanisms/tron/src/gasfree/facilitator/scheme.ts).

For an EVM Permit2 nonce of up to 80 characters, query with the payment network and the exact nonce string you submitted, including the `0x` prefix and any leading zeros if present. A hexadecimal nonce padded beyond 80 characters can still represent a valid uint256. The ledger then stores SQL `NULL` in the nonce field, so a nonce query cannot find that record. If settlement returned a transaction hash, look up the record with `GET /payments/tx/{tx_hash}`.

The Facilitator assigns a record to the seller whose key it recognizes on `POST /settle`. If that call was anonymous, the record stays outside the seller’s feed even when `payTo` belongs to the seller. An authenticated lookup by hash or nonce returns `404` if no record matches for that seller.

Only the seller feed uses `limit` and `offset`. It returns a JSON array and responds with `200` and `[]` beyond the last record. Hash and authorization lookups return all matching rows within the caller’s scope. For `batch-settlement`, records have no per-payment nonce. Look up an on-chain operation by its transaction hash. For a TRON voucher charged locally, use the resource server’s channel record and receipt. The resource server skips the Facilitator’s `/settle` call for that charge.

:::danger Anonymous identifier lookups are not seller-scoped
How access currently behaves:

- **With a valid `X-API-KEY`** — results are filtered to the seller that key belongs to.
- **Anonymous `tx_hash` or `network` + `nonce` lookup** — the current implementation adds **no seller filter**, so the response may include records that are bound to a seller.
- **The `/payments` list endpoint** — still requires authentication: with all identity filters omitted or empty, it returns `400` unless the caller supplies a recognized API key.
- **No rate limit on these lookups** — the official service's anonymous limit applies to `/verify` and `/settle` only; the record-query endpoints are not individually rate-limited.

Settlement tx hashes are public on-chain data. A `network` + `nonce` lookup can also return a recorded pre-broadcast failure when the nonce was stored. Treat settlement metadata as public to anyone who has a matching identifier. The response omits the seller ID.

**This describes the current implementation, not a recommended access-control policy.** Do not design around it: never treat a settlement tx hash or its authorization nonce as a secret, and send an API Key whenever a query should be scoped to your own account. The behavior may be tightened in a future release.
:::

---

## Fees

The schemes registered by standalone Facilitator 2.3.3 through 2.3.7 charge no service fee. With an official client, an `exact` payment uses the quoted amount. With `upto`, the payer signs a maximum and the resource server sets the final charge based on usage. It can be below the maximum. On TRON, after verification, a zero-usage settlement returns success with `amount: "0"` and an empty `transaction`. [TRON upto settlement implementation](https://github.com/BofAI/x402/blob/v2.1.6/typescript/packages/mechanisms/tron/src/upto/facilitator/permit2.ts).

The costs that do exist:

- **Network costs.** The Facilitator pays for the settlement transaction it signs, using TRON resources (or TRX), BNB on BSC, or ETH on Base. For an EVM Permit2 approval signed by the buyer, gas comes from the buyer’s BNB or ETH balance even when the Facilitator broadcasts it. On TRON, a self-funded approval uses the buyer’s resources or TRX.
- **The GasFree relayer fee** on TRON `exact_gasfree` — the relayer's service charge for fronting the network energy (a per-payment transfer fee, plus a one-time activation fee for a new GasFree account) — is set by the relayer and deducted from the payment token on top of the payment amount. Clients should cap it explicitly.

---

## Trust Model

The x402 protocol is designed around **minimal trust assumptions**:

- **Signature-Based Authorization**: The Facilitator can only transfer funds within the scope explicitly authorized by the client's signature.
- **Where funds are held.** With `exact` and `upto`, the settlement transfer goes to the seller. For `batch-settlement` on TRON and EVM, the payer funds a channel contract. A claim records the amount due, and settlement pays the receiver. The EVM SDK also supports `auth-capture`, whose default flow holds funds in an escrow contract. Check the facilitator’s `/supported` response before configuring that scheme.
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
