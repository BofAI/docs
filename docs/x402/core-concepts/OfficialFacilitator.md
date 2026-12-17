---
title: 'Official Facilitator'
description: 'Connect to the hosted x402 Facilitator, manage API keys, and handle cache refreshes and authentication outages.'
---

# Official Facilitator

## What is an Official Facilitator?

An official **Facilitator** is a hosted settlement service provided by **BANK OF AI** for handling **verification and on-chain settlement in x402 payment processes**. In traditional architectures, if developers want to support on-chain payments, they typically need to complete the following tasks themselves:

- Deploy or maintain blockchain nodes
- Implement payment verification logic
- Build on-chain settlement processes
- Manage Energy / Gas fees
- Handle transaction status and retry failures

These tasks are not only complex but also significantly increase system operation and maintenance costs.

**The core role of the Official Facilitator is to uniformly host these complex on-chain processing flows.** Developers only need to call the Facilitator API to complete payment verification and settlement, without directly operating the blockchain infrastructure.

### Key Advantages of Using the Official Facilitator

**1️⃣ No need to deploy blockchain infrastructure**

Sellers submit payment authorizations to the Official Facilitator for verification and settlement without running a blockchain node.

**2️⃣ Sellers do not need to fund a settlement wallet**

The Official Facilitator covers TRON Energy and Bandwidth or EVM gas for settlement transactions it broadcasts. A buyer’s first on-chain Permit2 approval is a separate transaction and requires network resources or applicable approval sponsorship. With TRON `exact_gasfree`, the GasFree provider pays the network costs and charges the buyer’s GasFree account a relayer fee in the payment token.

**3️⃣ Extremely simple integration architecture**

Developers only need to configure the Facilitator address on the server-side to integrate the payment settlement process. There is no need to write complex on-chain interaction code, significantly reducing development time.

**4️⃣ Official maintenance and continuous upgrades**

Facilitator is continuously maintained and upgraded by the official, including:

- Network upgrade adaptation
- Security policy updates
- Transaction processing optimization

Developers do not need to worry about system maintenance issues caused by underlying blockchain changes.

**5️⃣ Stable and reliable payment processing capabilities**

Official Facilitator can stably handle payment requests in a production environment, avoiding security or performance issues that developers might encounter when implementing it themselves.

> In short: **Facilitator is like an "on-chain payment settlement gateway"**. Developers only need to call the API to complete the entire on-chain payment process.

---

## How to Call the Official Facilitator?

To call the Official Facilitator, you only need to configure the official **Facilitator service address** `https://facilitator.bankofai.io` on the server-side.

Use `GET https://facilitator.bankofai.io/health` to check that the API process is responding. It returns HTTP `200` and `{"status":"ok"}` even while resource sponsoring is recovering. For Nile approval sponsoring, check `GET /sponsoring/ready?network=tron:3448148188` on the same host. It returns `200` when ready and `503` otherwise.

To check which build served your request, run `curl -si https://facilitator.bankofai.io/health` and inspect the headers. An instance running v2.3.7 returns `X-Facilitator-Version` and, when a valid build revision is available, `X-Facilitator-Revision`.

Official Facilitator supports **two calling modes**.

| Mode | Rate Limit | Description |
|-----|-----|-----|
| **Anonymous Mode** | Official service: 10 requests per IP per minute, counted separately for `/verify` and `/settle`. This is also the self-hosted default when `rate_limit.anonymous` is omitted (configurable). | No API Key required, suitable for local development and functional testing |
| **API Key Mode** | Official service: 1000 requests per API Key per minute, counted separately for `/verify` and `/settle`. Self-hosted deployments use the same default when `rate_limit.authenticated` is omitted (configurable). | API Key required, suitable for production environments and high-frequency payment requests |

The Facilitator uses a recognized `X-API-KEY` to identify the seller and apply the corresponding access rules and rate limits.

> **Counters are per instance.** The official production config uses `rate_limit.store: memory`, so each facilitator instance keeps its own counters; requests that land on different instances are not counted against one shared total. Self-hosted deployments default to the same in-memory store — set `rate_limit.store: redis` (with `redis_url`) to share counters across replicas.

---

### Anonymous Calling Mode

Ordinary payments can use `POST /verify` and `POST /settle` anonymously. The official service limits each endpoint to 10 requests per IP per minute. You can also check supported networks and schemes anonymously.

```bash
curl --fail --silent --show-error https://facilitator.bankofai.io/supported
```

The official Nile USDT approval resource sponsoring feature requires a recognized key. An anonymous sponsorship request receives HTTP `403` with `sponsor_auth_required`. A recognized key is also required for the seller feed at `GET /payments`. Lookups by transaction hash or by `network` and `nonce` can be made anonymously.

The service checks the extension on the signed payment payload. When the payer already has enough Permit2 allowance, the TRON client extension removes the sponsorship declaration before sending the payment. That ordinary payment can use the anonymous limit even if the route advertised sponsoring.

On `/settle`, a `403 sponsor_auth_required` response also carries `Retry-After: 15`. Supply a recognized key before retrying that request.

---

### API Key Calling Mode

In API Key mode, the request needs to carry `X-API-KEY` in the HTTP Header:

```http
X-API-KEY: your_api_key_here
```

Set `FACILITATOR_API_KEY` in Bash as shown in [step 4.3 of the seller quickstart](../getting-started/quickstart-for-sellers.md#43-wire-the-api-key-into-your-server), then query the latest seller record in the same shell. A recognized key for a seller with no records returns `[]`.

```bash
printf 'X-API-KEY: %s\n' "$FACILITATOR_API_KEY" |
  curl --fail-with-body --silent --show-error --header @- 'https://facilitator.bankofai.io/payments?limit=1'
```

With curl 7.76.0 or later, this command keeps the JSON body on HTTP errors and exits with code 22. For the seller feed, `400 missing_identity_or_auth` means the request has no recognized seller key. A keyed request can instead receive `503 api_key_auth_unavailable` while the key cache is unavailable.

With a recognized key, the official service allows 1,000 requests per key per minute on each of `/verify` and `/settle`. For production services, configure a key to use this higher limit and retrieve seller-scoped records.

---

### Key refreshes and temporary authentication failures

The Facilitator reads active keys from DevCenter into a cache; the built-in production configuration refreshes it every **5 seconds**. Both key creation and deletion affect authentication after the next successful refresh, rather than immediately. Each process refreshes independently; replicas need not apply changes together, and database read time also affects the delay.

While the cache is fresh, incorrect keys, keys not yet synced, and revoked keys after syncing are treated as anonymous rather than uniformly rejected with HTTP 401. A successful call does not prove that a key was recognized. In particular, transaction-hash and authorization-identity lookups apply seller filtering only for a **valid, recognized key**.

If DevCenter becomes unavailable, the previous snapshot remains usable for up to three refresh intervals (**15 seconds** with the production configuration, measured from the last successful read). Once it expires, requests carrying `X-API-KEY` to `/verify`, `/settle`, `/payments`, and `/payments/tx/{tx_hash}` receive HTTP **503** with reason code `api_key_auth_unavailable` until refreshes recover. This error has no `Retry-After` header. Retain the key and retry with backoff; do not remove the authentication header to bypass the error. Anonymous requests continue under the existing policy.

See [Facilitator API key cache](../facilitator#api-key-cache-and-authentication-availability) for each endpoint's error response.

---

## Apply for an API Key

To unlock production-level throughput, please apply for a free API Key in the admin backend: [https://admin-facilitator.bankofai.io](https://admin-facilitator.bankofai.io)

This is an admin panel accessible via a browser, where you can register an account (via TronLink wallet), create and manage API Keys. The admin backend is unrelated to payment processing and is only used for API Key management.

---

:::warning
## Security Considerations

- **API Key leakage is equivalent to identity leakage**: Anyone holding your API Key can consume your rate limit quota in your name. Please protect it like a password.
- **Do not commit to code repositories**: Ensure that the `.env` file has been added to `.gitignore` to avoid uploading keys to public platforms like GitHub.
- **1 Key per account limit**: If you believe your Key has been leaked, please log in to the admin backend to delete the old Key and recreate a new one. The old Key becomes invalid after the next successful Facilitator key-cache refresh.
- **Signature authorization does not equal transfer**: The wallet signature during login is only used for identity verification and will not trigger any asset transfers.
:::

---

### Steps to Apply for an API Key

#### Prerequisites

You need a supported blockchain wallet (TronLink wallet is recommended) for login verification. The API Key is bound to your on-chain identity, and each account can create a maximum of **1** API Key.

#### Operating Steps

**Step 1: Enter the login page**

Open your browser and visit [https://admin-facilitator.bankofai.io](https://admin-facilitator.bankofai.io) to enter the Facilitator admin backend login page.

<div style={{ textAlign: 'left' }}>
  <img
    src={require('./images/facilitator_1.jpg').default}
    alt="Facilitator login page with the TronLink wallet option"
    width="100%"
    height="30%"
  />
</div>

**Step 2: Click TronLink to connect wallet**

The page will prompt you to select a wallet, click **TronLink**. Depending on your wallet status, the subsequent process will vary slightly:

- **Wallet not logged in**: TronLink will first pop up a password input box. After entering the password to unlock, the wallet selection pop-up will appear again. Continue to click **TronLink**, and then a message-signing prompt will pop up.

    <div style={{ textAlign: 'left' }}>
    <img
        src={require('./images/facilitator_2.jpg').default}
        alt="TronLink password prompt to unlock the wallet"
        width="40%"
        height="30%"
    />
    </div>

- **Wallet logged in**: After clicking TronLink, the message-signing prompt will pop up directly.

**Step 3: Sign the login message**

Review the Facilitator login message in TronLink and click **Sign** to verify your wallet address.

<div style={{ textAlign: 'left' }}>
  <img
    src={require('./images/facilitator_3.jpg').default}
    alt="TronLink message-signing prompt for Facilitator login"
    width="40%"
    height="30%"
  />
</div>

> The wallet signs this login message off-chain. Signing it costs no TRX and transfers no assets.

**Step 4: Enter Dashboard**

After signing in, you will automatically jump to the Dashboard interface. Here you can see the account overview and API Key management entry.

<div style={{ textAlign: 'left' }}>
  <img
    src={require('./images/facilitator_4.jpg').default}
    alt="Facilitator dashboard with the Create API Key button"
    width="100%"
    height="30%"
  />
</div>

**Step 5: Create API Key**

Click the **"Create API Key"** button on the page. The system will pop up a confirmation dialog for successful creation. Click **"Confirm"** in the dialog to continue.

<div style={{ textAlign: 'left' }}>
  <img
    src={require('./images/facilitator_5.jpg').default}
    alt="API key creation dialog with Copy and Confirm controls"
    width="100%"
    height="30%"
  />
</div>

> **Security Tip**: Do not disclose your API Key to anyone.

**Step 6: View, Copy and Manage API Key**

After clicking **"Confirm"**, you will return to the Dashboard page, and the API Key will be displayed in a hidden state by default. You can manage it in the following ways:

- **View / Hide**: Click the **View** button to the right of the API Key to switch between plain text display and hidden state. You can copy the Key directly whether it is currently displayed or hidden.
- **Delete**: Click the **Delete** button on the far right to delete the current API Key. After deletion, the old Key becomes invalid after the next successful Facilitator key-cache refresh, and you can recreate a new Key.

<div style={{ textAlign: 'left' }}>
  <img
    src={require('./images/facilitator_6.jpg').default}
    alt="Dashboard with a hidden API key and options to view, copy or delete it"
    width="100%"
    height="30%"
  />
</div>

> **Security Tip**: It is recommended to keep the Key hidden when not in use to avoid unintentional exposure in front of others.

---

## API Endpoints

| Method | Path | Description |
|------|------|------|
| GET | `/health` | Service health check |
| GET | `/supported` | Query supported payment capabilities and configurations |
| POST | `/verify` | Verify payment payload validity (**rate-limited**) |
| POST | `/settle` | Settle an authorized payment (**rate-limited**). A verified TRON `upto` payment with zero usage succeeds without a transaction. |
| GET | `/payments/tx/{tx_hash}` | Query payment records by settlement transaction hash |
| GET | `/payments?network={network}&nonce={nonce}` | Query payment records by the on-chain authorization identity |
| GET | `/payments` | Authenticated seller's settlement feed (`?limit=&offset=`; `limit` defaults to `50` and is capped at `200` — a larger value is silently reduced to `200`, not rejected; `offset` defaults to `0`) |
| GET | `/sponsoring/ready` | TRON approval sponsoring readiness. For Nile, use `?network=tron:3448148188`. Omit the parameter to check all configured sponsoring networks. Returns `200` if at least one network is checked and all are ready, or `503` otherwise. An empty or unconfigured network returns `mode: "DISABLED"`. |

> There is **no** `/fee/quote` endpoint, and the schemes carry no facilitator fee. The Facilitator counts `/verify` and `/settle` separately. GasFree proxy routes can also return a rate limit from their upstream relayer. A request that exceeds the Facilitator’s own limit receives HTTP `429` with `{"error":"rate_limit_exceeded"}` and a `Retry-After` header.

### Networks and schemes the official service settles

| Network | Environment |
|---|---|
| `tron:728126428` (TRON Mainnet) · `tron:3448148188` (Nile) | mainnet · testnet |
| `eip155:56` (BSC) · `eip155:97` (BSC testnet) | mainnet · testnet |
| `eip155:8453` (Base) · `eip155:84532` (Base Sepolia) | mainnet · testnet |

Each of these networks registers `exact`, `upto`, and `batch-settlement`. TRON Mainnet and Nile also register `exact_gasfree` when the service has GasFree relayer credentials.

For `POST /verify` and `POST /settle`, use the decimal TRON network ID from the deployment’s `GET /supported` response in both `paymentRequirements.network` and `paymentPayload.accepted.network`. For Nile, use `tron:3448148188`. The self-hosted YAML configuration accepts the legacy spelling `tron:0xcd8690dc`, but a payment request using that ID fails to match the registered Nile scheme.

`/supported` lists two extensions:

- `erc20ApprovalGasSponsoring` is registered for BSC and Base. With the v2.3.7 implementation, the Facilitator broadcasts the buyer’s signed approval and then submits settlement from its own wallet. Each sender pays gas for its transaction.
- `trc20ApprovalResourceSponsoring` — TRON approval resource sponsoring is enabled **on Nile only**, for the configured asset (Nile USDT), and **requires an API Key**. An anonymous request that carries the extension is rejected with `sponsor_auth_required`; an authenticated request for TRON Mainnet is rejected with `sponsor_network_disabled`. `GET /sponsoring/ready` reports whether the sponsoring runtime is ready.

To offer approval sponsorship to SDK clients, declare the corresponding extension on the route. The client discovers it in `PAYMENT-REQUIRED`. The Facilitator checks the submitted sponsorship request against its own configuration.

### Payment Record Query

Only `/settle` writes payment records. A recorded attempt has `status: "success"` or `status: "failed"`. If the SDK returns `settlement_pending`, the row has `status: "failed"` and `errorReason: "settlement_pending"`.

From v2.3.7, the original seller can resume a pending TRON settlement on the process holding the record using the same payload and settlement terms. A rotated key for the same seller works. Keep anonymous retries anonymous. If `/settle` returns HTTP `503` with `settlement_store_unavailable` or `wallet_cli_busy`, honor `Retry-After: 15`. Check any original transaction or GasFree trace ID before retrying. [Retry and recording rules](/x402/core-concepts/facilitator/#facilitator-237)

Some requests return before a record is written. For example, a Permit2 preflight rejection with `permit2_nonce_consumed` and an empty transaction returns HTTP `200` without adding a row. If saving a settlement result fails, `/settle` still returns that result. The hash lookup can return `404` and the seller feed can omit a successful payment. If the receipt includes a transaction ID, check it on the payment network before retrying.

Use `GET /payments/tx/{tx_hash}` to look up a transaction. For an authorization lookup, send nonempty `network` and `nonce` values to `GET /payments`, with optional `asset` and `payer` filters. If all four filters are empty, a recognized key selects the seller feed. Use the values exactly as recorded, including the TRON network ID spelling and address case. Both lookups return HTTP `404` when no records match. A match returns a JSON array, most recently inserted first, with the following fields.

- `network` — CAIP-2 network identifier
- `scheme` — Payment scheme (e.g. `exact`)
- `asset` — Token contract address, or `null`
- `payer` — Payer address. An unidentified payer can be `null` or an empty string (`""`)
- `nonce` — Authorization nonce, or `null`
- `amount` — Amount in atomic units as a string. A successful TRON batch `claim` returns `""` because it records a claim without transferring funds. If the mechanism omits the amount, the record uses the requested amount, including for a failed attempt. An unstorable value becomes `null`. For `exact_gasfree`, the row records the quoted amount. The standard client signs that amount, but a custom client can sign a larger `payload.gasfree.value`. The relayer submits the signed value. The separately signed `maxFee` caps the relayer fee. Reconcile the actual transfer and fee from the confirmed transaction.
- `txHash` — Transaction hash if available, otherwise `null`. For a verified TRON `upto` payment with zero usage, the row has `status: "success"`, `amount: "0"`, and `txHash: null`. Use the payment’s network and authorization nonce to find it.
- `status` — Outcome of this attempt, `"success"` or `"failed"`
- `errorReason` — Failure reason (when applicable)
- `createdAt` — Timestamp

For TRON `batch-settlement`, a successful deposit row records the full deposit in `amount`. For example, if the buyer deposits `5000` atomic units and the first request costs `1000`, the resource server’s receipt reports `extra.chargedAmount: "1000"`. Later off-chain voucher charges appear only in the resource server’s records and receipts. Use those per-request charges when totaling usage.

For `exact_gasfree`, a nonce belongs to one account. To find a buyer’s attempts, pass the signed `payload.gasfree.user` as `payer` and `accepted.asset` as `asset` along with `accepted.network` and `payload.gasfree.nonce`. A network and nonce alone can match another buyer of the same seller. Retries can leave multiple records for the same authorization.

For `errorReason: "settlement_pending"`, check the original transaction receipt when `txHash` is present. With `exact_gasfree`, the relayer may already have accepted the payment while `txHash` is still `null`. If the `/settle` response includes `extra.gasfreeTraceId`, save it. The payment record omits the trace ID. When the facilitator exposes the GasFree proxy for that relayer, query `GET /{profile}/api/v1/gasfree/{traceId}` with `mainnet` or `nile` to match the payment. Check the on-chain receipt once `data.txnHash` appears, or give the trace ID to the provider if the outcome is unclear.

> The seller feed lists records created with that seller’s recognized key on `POST /settle`. An anonymous settlement stays outside the feed even if the seller owns the receiving address. `limit` and `offset` apply only to the feed. An empty page returns HTTP `200` with `[]`.

:::danger Without an API Key
The `tx_hash` and `network` + `nonce` lookups add **no seller filter** when the request is anonymous, so the response may include records bound to a seller — anyone holding an exact identifier can resolve the corresponding record. The `/payments` list endpoint still requires authentication, so there is no unauthenticated listing endpoint; but these lookups are not rate-limited either (the official service's 10-requests-per-IP-per-minute anonymous limit covers `/verify` and `/settle` only), and settlement tx hashes are public on-chain data. Treat settlement metadata as effectively public rather than seller-private.

**This describes the current implementation, not a recommended access-control policy.** Send your API Key to keep queries scoped to your own account, and never treat a settlement tx hash or its nonce as a secret.
:::

---

## Frequently Asked Questions

**Q: Can it run normally without configuring an API Key?**

Yes. Ordinary payments can be verified and settled within the anonymous rate limit. The official Nile USDT approval resource sponsoring feature and the seller feed require a recognized API key.

**Q: Does the API Key expire?**

Currently, API Keys do not actively expire, but if you actively delete and recreate one, the old Key becomes invalid after the next successful Facilitator key-cache refresh.

**Q: Can I use the same API Key for multiple projects?**

Yes, the same API Key can be reused across multiple service instances. On the official service the limit is keyed by API Key, not by calling server: your instances draw on the same 1000 `/settle` requests per minute (and a separate 1000 for `/verify`) rather than each getting its own quota. Those counters are kept per facilitator instance (`rate_limit.store: memory`), so the limit applies within each facilitator instance, not as one global total.

**Q: I want to change my API Key, how do I do it?**

After logging in to the admin backend, click **Delete** on the Dashboard to delete the current Key, then click **"Create API Key"** again to generate a new Key. The old Key becomes invalid after the next successful Facilitator key-cache refresh. Each account allows one key, so schedule a rotation window: delete the old key, create the replacement, update all active projects, and verify calls after the cache refreshes.

**Q: Will Facilitator hold my funds?**

The Facilitator verifies payments and submits transactions. With `exact` and `upto`, settlement pays your receiving address directly. With `batch-settlement`, the buyer funds an on-chain channel contract. Claims record the amount owed, and the contract pays the receiver at settlement.

---

## Next Steps

- [Seller Quick Start](../getting-started/quickstart-for-sellers.md) — Complete server-side integration process
- [Facilitator Overview](./facilitator.md) — In-depth understanding of Facilitator's working mechanism
- [Supported Networks and Tokens](./network-and-token-support.md) — View currently supported blockchain networks
