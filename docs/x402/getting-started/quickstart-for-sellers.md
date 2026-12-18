---
title: 'Quickstart for Sellers'
description: 'Add x402 payments to an API with official Core, Express, and TRON or EVM mechanisms.'
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Quickstart for Sellers

> **Choose your network before testing.** The TRON Nile example charges 1 test USDT. The Base example uses Base Mainnet and charges 1 real USDC when a buyer pays. You can inspect either offer with the unpaid curl request in Step 5.

## What You'll Build

After completing this guide, you'll have a **service that charges for API calls**:

- When a user or AI agent calls your API, the system automatically requires payment of a specified token
- The sample quotes a fixed price per call to `/credit`
- Payment verification and blockchain settlement are fully automated — funds go directly to your wallet

:::info (TypeScript-only)
BANK OF AI’s TRON SDK is written in TypeScript: the TRON mechanism ships as `@bankofai/x402-tron` and runs on the official `@x402/*` Core, EVM and framework packages. This guide shows how to build with the published npm packages.
:::

---

## Prerequisites

### Verify Your Environment

Use Bash for the commands in this guide. On Windows, open Bash in WSL and run the installation, startup and test commands there. Check that the required tools are available in that shell.

```bash
node --version    # Requires Node.js 24.22.1+ (24.x) or 26.12.1+
pnpm --version    # This guide uses 11.1.1
git --version     # Version control tool
```

If any command says "command not found", install it first:
- Node.js: go to [nodejs.org](https://nodejs.org/en/download) to download the installer (includes `npm`)
- pnpm: after installing Node.js, run `npm install -g pnpm@11.1.1`
- Git: go to [git-scm.com](https://git-scm.com/) to download

---

### Create a Payment Wallet

You need a blockchain wallet address to receive tokens from users. Follow the steps below based on your chosen network:

<Tabs>
<TabItem value="TRON" label="TRON (Recommended)">

**Create a TronLink Wallet (approx. 3 minutes):**

1. Install the [TronLink extension](https://www.tronlink.org/) in your browser (Google Chrome or Microsoft Edge), or download the TronLink app on your phone
2. Open the extension and click "Create Wallet"
3. Set a login password (used to unlock the wallet, stored locally only)
4. **Important:** The system will display a seed phrase (12 English words) — **write it down on paper** and keep it safe. You can use it to restore your wallet
5. Verify the seed phrase as prompted to complete wallet creation
6. Copy your wallet address from the home screen (starts with the letter **`T`**, e.g. `TXyz1234...`)

Use this address as the Nile route’s `payTo`. To test a payment, the buyer needs Nile USDT and resources or test TRX for the first Permit2 approval.

</TabItem>
<TabItem value="BSC" label="BSC">

**Create a MetaMask Wallet (approx. 3 minutes):**

1. Install the [MetaMask extension](https://metamask.io/) in your browser (Chrome/Firefox/Edge supported)
2. Open the extension and click "Create a new wallet"
3. Set a password, then **write down your seed phrase (12 English words) on paper and keep it safe**
4. Verify the seed phrase as prompted to complete creation
5. Copy your wallet address from the home screen (starts with **`0x`**, e.g. `0xAbc123...`)

For a BSC route, configure this address as `payTo` and specify the token contract and atomic amount in the price. The worked examples below use Nile and Base.

</TabItem>
<TabItem value="BASE" label="Base">

**Create a Base Wallet (approx. 3 minutes):**

1. Install [Coinbase Wallet](https://www.coinbase.com/wallet) or [MetaMask](https://metamask.io/)
2. Create a dedicated wallet and store its recovery phrase securely
3. Switch to Base Mainnet
4. Copy the `0x` wallet address that will receive USDC payments

Set `payTo` to this public address. Its initial USDC balance can be zero. The buyer holds the USDC and signs the EIP-3009 authorization.

</TabItem>
</Tabs>

> ⚠️ **Wallet Security Reminder:**
> - Your seed phrase and private key are the "master key" to your wallet — **no one (including platform support) should ever ask you for them**
> - Write your seed phrase on paper and store it in a safe physical location — do not save it in your phone gallery or cloud storage
> - Use Nile for a test payment. The Base example settles on mainnet and transfers real USDC even if you create a new wallet for this guide.

---

### Configuration Reference

| Configuration | Description | How to Obtain |
|--------|------|----------|
| **TRON Wallet Address** | Wallet address starting with `T` (your payout address) | Copy from TronLink |
| **BSC Wallet Address** | Wallet address starting with `0x` (your payout address) | Copy from MetaMask |
| **Base Wallet Address** | Wallet address starting with `0x` (your payout address) | Copy from Coinbase Wallet or MetaMask |
| **Nile test funds** | The buyer pays 1 test USDT and needs resources or test TRX for the first Permit2 approval. A self-hosted facilitator needs resources or test TRX for settlement. | [Nile Faucet](https://nileex.io/join/getJoinPage) |
| **Base Mainnet USDC** | The buyer pays 1 USDC to the seller’s `payTo` address. | Official USDC on `eip155:8453` |

**Testnet vs. Mainnet:**

- **Testnet**: Uses free test tokens, no real funds involved, suitable for development and debugging. Network identifiers: `tron:3448148188` / `eip155:97` / `eip155:84532` (Base Sepolia, USDC — test here before going to Base Mainnet)
- **Mainnet**: Involves real payments, used when going live. Network identifiers: `tron:728126428` / `eip155:56` / Base `eip155:8453`

---

## Step 1: Install the SDK Packages

Use a project directory with a `package.json`. In a new, empty directory, run `npm init -y` first. The example uses Express 4 and its matching TypeScript declarations.

```bash
pnpm add --save-exact express@4.22.3 @x402/core@2.32.0 @x402/express@2.32.0 @bankofai/x402-tron@2.1.6 @x402/evm@2.32.0 tronweb@6.5.2 ethers@6.17.0
pnpm add -D --allow-build=esbuild tsx@4.22.4 typescript@5.9.3 @types/node@24 @types/express@4.17.25
```

pnpm saves `--allow-build=esbuild` in the project’s build settings so `tsx` can install its compiler. This flag is specific to pnpm.

Use the framework package that matches your server (`@x402/express`, `@x402/hono`, `@x402/fastify`, or `@x402/next`) at version `2.32.0`. TRON SDK `2.1.6` requires exactly `@x402/core@2.32.0`. Install `@x402/evm` only for BSC/Base routes.

For npm, use `npm install --save-exact` for the runtime packages and `npm install -D` for the development tools. With Yarn, use `yarn add --exact` and `yarn add -D`.

For TronWeb HTTP dependency overrides in your own application, see [Dependency security](/x402/sdk-features/#dependency-security).

When upgrading an existing application, align all official `@x402/*` transports too. If you use `@x402/core/schemas`, migrate to Zod 4 and replace `error.errors` with `error.issues`; see the [SDK Feature Matrix](/x402/sdk-features/).

If you want a more complete client → server → facilitator example, refer to the repository [examples](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript). Application development should still depend on the published packages instead of linking the monorepo source.

---

## Step 2: Prepare Configuration Values

The minimal server needs only two values:

| Configuration | Description | Example |
|------|------|------|
| `url` option for `HTTPFacilitatorClient` | Payment verification and settlement service URL | `https://facilitator.bankofai.io` |
| `payTo` | Your receiving address on the selected network | TRON: `T...`; BSC/Base: `0x...` |

For the two `exact` routes below, the resource server needs only the seller’s public receiving address (`payTo`). The buyer signs the payment authorization and the facilitator submits the settlement.

> ⚠️ **Security reminder:** Keep your private key only in a local env file or as an environment variable. **Never commit a file containing a private key to Git or share it with anyone.**

---

## Step 3: Create a Payment-Protected API Server

Choose the TRON or Base example, save it as `src/server.ts` (create `src` if needed), and replace the `payTo` placeholder with your public receiving address on that network. The example checks the address before listening. The TRON snippet uses `tronweb` for this check and the Base snippet uses `ethers`.

<Tabs>
<TabItem value="TRON" label="TRON">

```typescript
import express from "express";
import { HTTPFacilitatorClient, x402ResourceServer } from "@x402/core/server";
import { x402HTTPResourceServer } from "@x402/core/http";
import { paymentMiddlewareFromHTTPServer } from "@x402/express";
import { TRON_NILE } from "@bankofai/x402-tron";
import { ExactTronScheme } from "@bankofai/x402-tron/exact/server";
import { TronWeb } from "tronweb";

const payTo: string = "T...";
if (
  !payTo.startsWith("T") || !TronWeb.isAddress(payTo) ||
  TronWeb.address.toHex(payTo) === "41" + "0".repeat(40)
) {
  throw new Error("Set payTo to your TRON Base58 receiving address");
}

const server = new x402ResourceServer(
  new HTTPFacilitatorClient({
    timeoutMs: 120_000,
    // For the local TRON facilitator in Step 4, use http://127.0.0.1:4022.
    url: "https://facilitator.bankofai.io",
  })
);

server.register(TRON_NILE, new ExactTronScheme());

express()
  .disable("etag")
  .all("/credit", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.method !== "GET") {
      res.set("Allow", "GET, OPTIONS").status(req.method === "OPTIONS" ? 204 : 405).end();
      return;
    }
    if (req.get("If-None-Match") !== undefined || req.get("If-Modified-Since") !== undefined) {
      res.status(400).json({ error: "Send an unconditional GET /credit" });
      return;
    }
    next();
  })
  .use(
    paymentMiddlewareFromHTTPServer(
      new x402HTTPResourceServer(server, {
        "GET /credit": {
          accepts: [
            {
              scheme: "exact",
              network: TRON_NILE,
              payTo,
              price: "1 USDT",
            },
          ],
        },
      })
    )
  )
  .get("/credit", (_req, res) =>
    res.json({
      status: "success",
      credit: 1000000,
    })
  )
  .listen(4021, () => console.log("Resource server on http://localhost:4021"));
```

</TabItem>
<TabItem value="BASE" label="Base Mainnet">

```typescript
import express from "express";
import { HTTPFacilitatorClient, x402ResourceServer } from "@x402/core/server";
import { x402HTTPResourceServer } from "@x402/core/http";
import { paymentMiddlewareFromHTTPServer } from "@x402/express";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import { isAddress, ZeroAddress } from "ethers";

const payTo: string = "0x...";
if (!payTo.startsWith("0x") || !isAddress(payTo) || payTo.toLowerCase() === ZeroAddress) {
  throw new Error("Set payTo to your Base receiving address");
}

const server = new x402ResourceServer(
  new HTTPFacilitatorClient({
    timeoutMs: 120_000,
    // A self-hosted facilitator must advertise exact on eip155:8453.
    url: "https://facilitator.bankofai.io",
  })
);

server.register("eip155:8453", new ExactEvmScheme());

express()
  .disable("etag")
  .all("/credit", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.method !== "GET") {
      res.set("Allow", "GET, OPTIONS").status(req.method === "OPTIONS" ? 204 : 405).end();
      return;
    }
    if (req.get("If-None-Match") !== undefined || req.get("If-Modified-Since") !== undefined) {
      res.status(400).json({ error: "Send an unconditional GET /credit" });
      return;
    }
    next();
  })
  .use(
    paymentMiddlewareFromHTTPServer(
      new x402HTTPResourceServer(server, {
        "GET /credit": {
          accepts: [
            {
              scheme: "exact",
              network: "eip155:8453",
              payTo,
              price: "1 USDC",
            },
          ],
        },
      })
    )
  )
  .get("/credit", (_req, res) =>
    res.json({
      status: "success",
      credit: 1000000,
    })
  )
  .listen(4021, () => console.log("Resource server on http://localhost:4021"));
```

</TabItem>
</Tabs>

**Key configuration parameters:**

| Parameter | Description | Example |
|------|------|--------|
| `payTo` | Your receiving wallet address | TRON: `T...`; Base: `0x...` |
| `accepts[].price` | Price per request — a **config** key; on the wire the SDK converts it into `amount` + `asset` (+ `extra`) | TRON: `"1 USDT"`; Base: `"1 USDC"` |
| `accepts[].network` | Network to use | TRON Nile: `tron:3448148188`; Base Mainnet: `eip155:8453` |
| `accepts[].scheme` | Payment scheme | `"exact"` |
| `routes` | Map of `"METHOD /path"` → `{ accepts }` | `"GET /credit"` |

The TRON example uses Permit2 for `"1 USDT"`. The Base example’s USDC quote omits `extra.assetTransferMethod`. The EVM `exact` client defaults to EIP-3009. When pricing a custom token with `{ asset, amount, extra }`, use a positive integer amount in atomic units and set `price.extra.assetTransferMethod` to match the token contract. On TRON, once the price passes validation, `accepts[].extra.assetTransferMethod` overrides the price’s method if set. See [TRON transfer methods](/x402/core-concepts/network-and-token-support/#tron-exact-transfer-method).

Both route tokens have six decimals. Use at most six fractional digits when setting their prices. With the `exact` schemes used here, the TRON price parser rejects `"0.0010009 USDT"` and the Base parser truncates `"0.0010009 USDC"` to `"1000"` atomic units (0.001 USDC). Check the resulting `accepts[].amount` in `PAYMENT-REQUIRED`.

Each paid `GET /credit` returns a fresh result. The route sends `Cache-Control: no-store` and rejects requests carrying `If-None-Match` or `If-Modified-Since` with HTTP `400` before requesting payment. Without this check, Express can return `304 Not Modified` with an empty body while the payment middleware still requests settlement. Use an unpaid GET to inspect the price. The example rejects HEAD with HTTP `405` before payment. By default, Core matches HEAD to a GET payment route, and a signed HEAD can settle even though Express sends no response body.

On the first unpaid, unconditional GET to `/credit`, the middleware returns HTTP `402` with the offer. The buyer signs the authorization and resends the request. In these `exact` routes, Express runs the handler after verification and buffers its response. For a status below `400`, including a `302` redirect, it requests settlement before sending the response. If the handler returns `4xx` or `5xx`, Express sends the handler’s error and skips settlement.

The sample handler returns a fixed `credit` value. If a handler writes to an account balance before settlement, that write survives a later settlement failure. For real credits, record the pending order and credit each order only once, after settlement is confirmed.

---

## Step 4: Connect to a Facilitator

### What is a Facilitator?

A Facilitator is an **automated settlement service**: when someone pays your API, the Facilitator verifies the payment is genuine and settles it on-chain, ensuring funds reach your payout wallet. The server you built in Step 3 only points at a Facilitator through `HTTPFacilitatorClient` — it does not settle on its own.

Express can start listening even if `/supported` times out or returns an empty `kinds` array. The first protected GET reports the initialization failure, and the next one retries. If `kinds` is nonempty but omits the route’s network and scheme, startup validation exits the process with code 1. Check that the Facilitator supports the configured route before restarting.

### Two Options — Which Should You Choose?

| | Official Facilitator (Recommended) | Self-Hosted Facilitator |
|---|---|---|
| **Maintenance required** | No — officially hosted | Yes — you run it yourself |
| **Settlement signer required from the seller** | No | Yes (to settle on-chain) |
| **Difficulty** | Low (configure the service URL) | Medium (run the example facilitator) |
| **Best for** | Fast deployment, most users | Full control over the settlement wallet, RPC endpoints, and registered networks/schemes |

<Tabs>
<TabItem value="official" label="✅ Official Facilitator (Recommended)">

The officially hosted Facilitator service requires **no infrastructure to maintain**. See [Official Facilitator](../core-concepts/OfficialFacilitator.md) for the full step-by-step guide.

#### 4.1 Configure the Service Endpoint

Both Step 3 examples already use `https://facilitator.bankofai.io`. You can proceed to Step 5 for an ordinary payment. The official service allows 10 anonymous requests per IP per minute on each of `/verify` and `/settle`. Follow steps 4.2 and 4.3 for higher limits or access to the seller payment feed.

For Nile USDT approval resource sponsoring, configure a recognized API key, declare the sponsoring extension on the seller’s route and register its client extension in the buyer. The Step 3 route uses the ordinary Permit2 approval flow. [Nile USDT sponsorship setup](/x402/sdk-features/#extensions).

#### 4.2 Apply for an API Key

1. Open the [Admin Portal](https://admin-facilitator.bankofai.io) in your browser and sign in with your wallet
2. On the Dashboard, click **"Create API Key"**
3. Confirm, then click **View** in the Dashboard to see and copy your API Key

With an API Key, the official service allows **1,000 requests per API Key per minute for each of `/verify` and `/settle`**.

#### 4.3 Wire the API Key into Your Server

The server sends the key in the `X-API-KEY` header. For deployment, supply `FACILITATOR_API_KEY` through your secret manager. For a local test, run this line in Bash, paste the key at the hidden prompt, press Enter, and start your server from the same shell.

```bash
IFS= read -r -s -p 'Facilitator API key: ' FACILITATOR_API_KEY && export FACILITATOR_API_KEY && printf '\n'
```

Replace the `server` declaration in Step 3 with the following, then register the scheme for your network.

```typescript
const apiKey = process.env.FACILITATOR_API_KEY?.trim();
if (!apiKey) throw new Error("Set FACILITATOR_API_KEY before starting the server");

const apiKeyHeaders = { "X-API-KEY": apiKey };
const server = new x402ResourceServer(
  new HTTPFacilitatorClient({
    timeoutMs: 120_000,
    url: "https://facilitator.bankofai.io",
    createAuthHeaders: async () => ({
      verify: apiKeyHeaders,
      settle: apiKeyHeaders,
      supported: apiKeyHeaders,
    }),
  }),
);
```

> **Key refreshes and retries:** Key creation and deletion take effect after the next successful Facilitator cache refresh (every 5 seconds in the built-in production configuration, independently per process). While the cache is fresh, unrecognized keys use anonymous access, so a successful call does not prove authentication. Keyed verification and settlement requests receive `503 api_key_auth_unavailable` if the cache expires while refreshes are failing. Retain the authentication header and retry with backoff; see [authentication availability](../../core-concepts/facilitator#api-key-cache-and-authentication-availability).

> ⚠️ **Security reminder:** Your API Key is a service credential — **treat it like a password and never commit it to Git**.

> ✅ **Done!** The Official Facilitator is configured — **no local service to start**. Proceed directly to Step 5 to test.

</TabItem>
<TabItem value="selfhost" label="Self-Hosted Facilitator">

The TRON `exact` payment in this example carries no Facilitator service fee. It runs the example facilitator (`examples/typescript/facilitator/basic`), which exposes `/verify`, `/settle`, `/supported` over HTTP and dispatches by the payment's `network` field.

The bundled `facilitator/basic` example registers TRON networks only. For BSC or Base, you can use the official service or deploy the standalone `x402-facilitator`. Its production configuration enables `exact` on BSC Mainnet, BSC Testnet, Base Mainnet and Base Sepolia. Verify the scheme and network on your own deployment with `GET /supported`. [Standalone Facilitator setup](/x402/core-concepts/facilitator/)

> ⚠️ **Security reminder — please read first:**
> - A self-hosted Facilitator uses your wallet to submit on-chain settlement transactions — **this wallet should be separate from your receiving wallet**
> - Provide the example’s TRON settlement wallet with Energy and Bandwidth or enough TRX to cover network fees.
> - If you use a test private key in `.env-exact`, keep the file local and out of version control.

#### 4.1 How the Self-Hosted Facilitator Works

In the v2.1.6 checkout, open `examples/typescript/facilitator/basic/src/index.ts` and replace the existing `const facilitator = …` declaration with the block below. The original failure hook logs its entire context, including the signed payment payload.

```typescript
function settlementReference({ accepted, payload }: PaymentPayload) {
  const auth = payload.permit2Authorization;
  if (typeof auth !== "object" || auth === null ||
      !("nonce" in auth) || typeof auth.nonce !== "string" || !/^0x[0-9a-f]{64}$/i.test(auth.nonce) ||
      !("from" in auth) || typeof auth.from !== "string" || !/^0x[0-9a-f]{40}$/i.test(auth.from)) {
    return { network: accepted.network };
  }
  return { network: accepted.network, asset: accepted.asset, payer: auth.from, nonce: auth.nonce };
}

const facilitator = new x402Facilitator()
  .onBeforeSettle(async ({ paymentPayload }) => {
    console.info("[settle] before", settlementReference(paymentPayload));
  })
  .onAfterSettle(async ({ paymentPayload, result }) => {
    console.info("[settle] result", {
      ...settlementReference(paymentPayload),
      success: result.success,
      transaction: result.transaction,
    });
  })
  .onSettleFailure(async ({ paymentPayload }) => {
    console.error("[settle] exception", settlementReference(paymentPayload));
  });
```

Core calls `onAfterSettle` when the mechanism returns a result, including `success: false`. Check `success` and keep any transaction ID for reconciliation. A thrown mechanism error reaches `onSettleFailure`.

At the end of the same file, replace the existing `app.listen(…)` call so this local test listens on IPv4 loopback. Keep the existing `/verify`, `/settle` and `/supported` handlers.

```typescript
app.listen(PORT, "127.0.0.1", () => {
  console.log(`Facilitator on http://127.0.0.1:${PORT}  (tron=${tron})`);
});
```

For each TRON network, `registerTron` resolves an Agent Wallet, creates the signer with `createFacilitatorTronSigner(wallet, { network, apiKey })` and registers `ExactTronScheme`. Agent Wallet reads the test key when using environment credentials.

#### 4.2 Start the Facilitator

From `examples/typescript` in a `v2.1.6` checkout of x402, install the workspace dependencies, build the local TRON packages, and prepare the environment file. [Example source and setup](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript).

```bash
pnpm install --frozen-lockfile
pnpm --filter @bankofai/x402-tron --filter @bankofai/x402-tron-extensions build
test -e .env-exact || cp .env-exact.example .env-exact
```

For this local test, pass `url: "http://127.0.0.1:4022"` to the `HTTPFacilitatorClient` constructor in the Step 3 TRON example.

Start the example from `examples/typescript` with a dedicated Nile settlement wallet. Agent Wallet gives configured wallets priority over environment credentials.

- **Existing Agent Wallet configuration.** Select the test wallet as the active wallet in that configuration, remove the `AGENT_WALLET_PRIVATE_KEY` placeholder from `.env-exact`, and run `FACILITATOR_PORT=4022 pnpm dev:facilitator`.
- **Test key in `.env-exact`.** Set `AGENT_WALLET_PRIVATE_KEY` in that file to the test wallet’s private key. Launch with an empty wallet directory and clear inherited signing credentials for this process so the example reads the key from the file.

```bash
nile_wallet_dir=$(mktemp -d) &&
  env -u AGENT_WALLET_PRIVATE_KEY -u AGENT_WALLET_MNEMONIC \
    FACILITATOR_PORT=4022 AGENT_WALLET_DIR="$nile_wallet_dir" pnpm dev:facilitator
```

**After a successful start, you should see output like:**

```
[tron] facilitator registered tron:3448148188 (T…)
[tron] facilitator registered tron:2494104990 (T…)
[tron] facilitator registered tron:728126428 (T…)
Facilitator on http://127.0.0.1:4022  (tron=true)
```

Before sending a payment, check that the address on the `tron:3448148188` log line matches your Nile settlement wallet. The example also tries to register Shasta and Mainnet. A raw key produces the same address on all three networks. If the Nile address differs, stop the process and check the wallet configuration. Keep the verified instance running for Step 5.

</TabItem>
</Tabs>

---

## Step 5: Start and Test Your API

### 5.1 Start the API Server

From your API project, start the server in a terminal where `FACILITATOR_API_KEY` is set if you chose authenticated access. For the self-hosted option, leave the facilitator running in its own terminal.

```bash
pnpm exec tsx src/server.ts
```

With npm, run `npm exec -- tsx src/server.ts`. With Yarn, run `yarn tsx src/server.ts`.

**On success you should see:**

```
Resource server on http://localhost:4021
```

This log confirms that Express is listening. Check the protected route in the next step.

### 5.2 Test Unpaid Access (Should Be Rejected)

Open another Bash terminal and send an unpaid request.

```bash
curl -i http://localhost:4021/credit
```

The expected HTTP status is `402` and the JSON body is `{"error":"Payment required"}`. From the API project directory, run this check to validate the status and the v2 quote in `PAYMENT-REQUIRED`. For a Yarn Plug’n’Play project, start the command with `yarn node` so it can load the project’s packages.

```bash
node --input-type=module <<'JS'
import { decodePaymentRequiredHeader } from "@x402/core/http";
import { PaymentRequiredV2Schema } from "@x402/core/schemas";

const response = await fetch("http://localhost:4021/credit", { redirect: "manual" });
if (response.status !== 402) throw new Error(`Expected HTTP 402, got ${response.status}`);
if (response.headers.has("PAYMENT-RESPONSE") || response.headers.has("X-PAYMENT-RESPONSE")) {
  throw new Error("Unpaid GET /credit returned a settlement receipt. Check the original request before paying.");
}
const header = response.headers.get("PAYMENT-REQUIRED");
if (!header) throw new Error("Missing PAYMENT-REQUIRED header");
const offer = PaymentRequiredV2Schema.parse(decodePaymentRequiredHeader(header));
console.log(JSON.stringify(offer.accepts, null, 2));
JS
```

Before testing a payment, compare `payTo` with the receiving address in your wallet and check `scheme`, `network`, `asset`, and `amount` against the intended route. The v2 schema accepts any nonempty `payTo` string. The check exits with an error if the connection fails, the status differs, the initial response contains a settlement receipt, or the v2 quote is missing or fails schema validation.

### 5.3 Test the Full Payment Flow

For the Nile route, run the client from [Quickstart for Human Users](./quickstart-for-human.md) against `http://localhost:4021/credit`. For Base Mainnet, use an EVM client registered for `exact` on `eip155:8453` with a USDC-funded buyer wallet. To test with 0.001 USDC, [change and verify the mainnet price](#5-confirm-and-do-a-small-real-test) before running the client. For Nile, the buyer client prints the transaction ID from the settlement receipt. The `/credit` response body for either route is shown below.

```json
{ "status": "success", "credit": 1000000 }
```

---

## Troubleshooting

| Problem | Cause | Solution |
|---------|-------|----------|
| `Failed to fetch` / connection refused | Facilitator or server not running | Start the facilitator first, then run your API server entry point |
| Client selects nothing / no matching requirement | The client selected a network or token that the server does not advertise | Check the server's `accepts` (network + token), e.g. `TRON_NILE` + `USDT` |
| `No network/scheme registered for x402 version: 2 …` | The selected client network has no registered scheme | Ensure the client registers your target network, such as `TRON_NILE` |
| Balance or allowance error | The buyer lacks the quoted token, or the Nile USDT Permit2 allowance is insufficient. | Check the buyer’s balance on the quoted network. On Nile, the client can submit the first approval using resources or test TRX. The Base USDC example uses EIP-3009 and needs no Permit2 approval. |
| Facilitator request timed out (HTTP `502`) | Express did not receive the complete Facilitator response within the configured 120 seconds. The TRON SDK allows up to 90 seconds by default for receipt confirmation alone. | Check which operation timed out. For `/settle`, reconcile the original transaction ID or authorization before retrying the payment. |

With the default Express route, the buyer can receive HTTP `402` even when the Facilitator returned `429` or `503`. A verification error is reported in `PAYMENT-REQUIRED.error`. A settlement error is reported in `PAYMENT-RESPONSE.errorReason`. If `/verify` is rate-limited, the decoded `error` reads `Facilitator verify failed (429): {"error":"rate_limit_exceeded"}`. The buyer’s response omits the Facilitator’s `Retry-After` header. A `503 api_key_auth_unavailable` from `/settle` produces a failed receipt that can omit both `network` and `transaction`. Use the original authorization to trace the attempt. The authentication and rate-limit checks run before the service writes a settlement record.

When the Facilitator reports `settlement_pending` with a nonempty `transaction`, Core 2.32.0 calls `/settle` once more with the same signed payload. Each call has its own 120-second timeout in this example. Use the original nonce to correlate the calls. The buyer supplies one signature for both.

The buyer receives the second result. When standalone Facilitator v2.3.7 finds the original seller’s pending TRON transaction in the same process, it checks that receipt even if the Permit2 nonce has been consumed. Keep the original payment payload, settlement terms and seller identity. A retry routed to another process or sent after a restart can return `permit2_nonce_consumed` with an empty `transaction`. Look up the original network and nonce in `/payments` or check the settlement logs. Confirm the original transaction before asking the buyer to pay again.

Core does not automatically retry `503 settlement_store_unavailable` from TRON `/settle`. Reconcile the original transaction and honor the Facilitator’s `Retry-After: 15`. An earlier attempt may have been broadcast even if this response has no transaction ID and the payment list has no new row. [Retry conditions](/x402/core-concepts/facilitator/#facilitator-237)

---

## Running on Mainnet

After fully validating on the testnet, only a few steps are needed to go live and accept real payments:

### 1. Point the Client and Server at Mainnet

- In the buyer script, replace the `TRON_NILE` import with `TRON_MAINNET` and set `const network = TRON_MAINNET`. Set `expectedAsset` to mainnet USDT (`TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t`) and `X402_EXPECTED_PAY_TO` to the seller’s mainnet receiving address. Replace the tutorial’s test-only `EnvWalletProvider` setup with the [configured wallet selection example](/Agent-Wallet/Developer/SDK-Guide/#resolve-a-wallet). Pass `{ network }` to `resolveWalletProvider`, select your configured mainnet payer by wallet ID, and verify its address before paying. The wallet, signer, scheme registration, receipt check and transaction output all use `network`.
- In the TRON resource server, import `TRON_MAINNET`, use it in both `server.register()` and `accepts[].network`, and set `payTo` to your mainnet receiving address.

The Base example already uses mainnet.

### 2. Set a Reliable EVM RPC

The standalone Facilitator reads its RPC endpoints from `src/network.ts`. To use a private RPC endpoint, change the network registry and rebuild the service. The deployment YAML selects the networks and schemes. On BSC Mainnet it uses `bsc-dataseed.bnbchain.org` as the primary node and `bsc-dataseed-public.bnbchain.org` as a fallback for receipt reads. On Base Mainnet it uses `mainnet.base.org`. If you build your own signer, configure the RPC transport on that signer. [Facilitator v2.3.7 network registry](https://github.com/BofAI/x402-facilitator/blob/v2.3.7/src/network.ts)

### 3. (Self-Hosted) Switch the Facilitator to Mainnet

For mainnet, deploy the standalone Facilitator with a dedicated settlement wallet. Restrict the API port to your resource server. For a native deployment on the same host, set `server.host` to `127.0.0.1`. For separate hosts, use a private network and a firewall rule that allows only the resource server to reach the port. The service accepts anonymous requests by default. [Self-hosted Facilitator deployment](/x402/core-concepts/facilitator/)

Pass the private endpoint as `url` when constructing `HTTPFacilitatorClient` and check that `GET /supported` lists `exact` on your target network. For TRON Mainnet, provision Energy or TRX for settlement and configure your TronGrid API key.

### 4. (Official Facilitator) No Local Change Needed

If you use the official facilitator, keep `HTTPFacilitatorClient`'s `url` as `https://facilitator.bankofai.io` and continue using your `FACILITATOR_API_KEY`. Update the route’s `network`, scheme registration, and `payTo` address together for the target mainnet.

### 5. Confirm and Do a Small Real Test

The Step 3 routes charge **1 USDT on TRON or 1 USDC on Base**. After testing the payment, receipt and error handling on testnet, check the mainnet quote before signing.

1. For a 0.001-token test, change the `/credit` route’s `accepts[].price` to `"0.001 USDT"` on TRON Mainnet or `"0.001 USDC"` on Base Mainnet. Restart the resource server to load the price.
2. Repeat the unpaid `GET /credit` from Step 5.2 and decode `PAYMENT-REQUIRED`. In the offer you intend to pay, verify the mainnet `network`, token contract in `asset`, and your receiving address in `payTo`. Check the transfer method for that route (TRON USDT uses Permit2 and Base USDC defaults to EIP-3009). Both tokens have six decimals, so `amount` must be `"1000"` for this test. A quote of `"1000000"` still charges one whole token.
3. Apply the [small-payment policy](#small-payment-policy) in the buyer, then make one paid request. Look up the transaction on the explorer for that network and confirm the funds reached the receiving wallet. [TronScan](https://tronscan.org) · [BaseScan](https://basescan.org)
4. Set the intended public price, restart the resource server, and verify the unpaid quote again before opening the API to the public.

#### Pin the quote in the buyer {#small-payment-policy}

The automatic payment client makes a fresh request to `/credit`. In the buyer process, set `X402_EXPECTED_PAY_TO` to the seller’s payout address configured in Step 3. If you use the TRON buyer quickstart, keep its existing policy. Set `network` to `TRON_MAINNET`, `expectedAsset` to the mainnet USDT address below and `expectedAmount` to `"1000"` for this test. If your client has no quote policy, put the `import` at the top of the file. Add the rest of the snippet after creating `client` and before calling `fetchWithPay`.

This example uses TRON Mainnet USDT. For Base Mainnet USDC, change `expectedNetwork` to `eip155:8453`, change `expectedAsset` to `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`, and set `X402_EXPECTED_PAY_TO` to the Base route’s payout address. The policy accepts the SDK default when the transfer method is omitted. For these two assets the defaults are Permit2 for TRON USDT and EIP-3009 for Base USDC. An explicit transfer method must match the selected route. For Base Mainnet USDC, the buyer also checks the EIP-712 domain in the offer. It requires `extra.name` to be `"USD Coin"` and `extra.version` to be the string `"2"`. The SDK uses these values to sign the authorization.

This test uses the default `authorization` flow from Step 3, so the buyer accepts an omitted flow or an explicit `authorization`. A Base `upfront` offer would settle before the handler runs. The buyer accepts authorization windows of 30 to 300 seconds to allow time for signing and delivery while limiting how long the authorization can be used.

```typescript
import { PaymentRequiredV2Schema } from "@x402/core/schemas";

const expectedNetwork = "tron:728126428";
const minAuthorizationSeconds = 30;
const maxAuthorizationSeconds = 300;
const expectedAsset = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t";
const expectedMethod = expectedNetwork.startsWith("tron:") ? "permit2" : "eip3009";
const expectedPayTo = process.env.X402_EXPECTED_PAY_TO?.trim();
if (!expectedPayTo) throw new Error("Set X402_EXPECTED_PAY_TO to the seller's payout address");

function sameAddress(value: unknown, expected: string): boolean {
  if (typeof value !== "string") return false;
  return expectedNetwork.startsWith("eip155:")
    ? value.toLowerCase() === expected.toLowerCase()
    : value === expected;
}

client.onBeforePaymentCreation(async ({ paymentRequired }) => {
  if (!PaymentRequiredV2Schema.safeParse(paymentRequired).success) {
    return { abort: true, reason: "Invalid v2 PAYMENT-REQUIRED header" };
  }
});
client.registerPolicy((_version, offers) => offers.filter(offer =>
  offer.scheme === "exact" &&
  offer.network === expectedNetwork &&
  (offer.extra?.paymentFlow === undefined || offer.extra.paymentFlow === "authorization") &&
  sameAddress(offer.asset, expectedAsset) &&
  sameAddress(offer.payTo, expectedPayTo) &&
  (offer.extra?.assetTransferMethod === undefined || offer.extra.assetTransferMethod === expectedMethod) &&
  (expectedMethod !== "eip3009" || (offer.extra?.name === "USD Coin" && offer.extra.version === "2")) &&
  offer.amount === "1000" &&
  Number.isSafeInteger(offer.maxTimeoutSeconds) &&
  offer.maxTimeoutSeconds >= minAuthorizationSeconds &&
  offer.maxTimeoutSeconds <= maxAuthorizationSeconds
));
```

---

## Next Steps

- For TRON batch payments, the 2.1.6 example server schedules claims and payouts. Configure the channel’s `receiverAuthorizerSigner` for cooperative refunds. To schedule refunds, add both a positive `refundIntervalSecs` and a `selectRefundChannels` callback to the existing `manager.start({...})` call. The callback returns the channels eligible under your refund policy. Calling `start()` again while the manager is running leaves its current settings in effect. [Batch server setup](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript/servers/batch-settlement).
- If you want a more complete example, refer to the repository [examples](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript), which include the client → server → facilitator loop plus the `gasfree`, `upto`, and `batch-settlement` scenarios
- Read the [core concepts](../core-concepts/http-402.md) to understand how the x402 protocol works
- Want detailed configuration for both Facilitator options? See the [Facilitator documentation](../core-concepts/facilitator.md)
- Experience calling a paid API from the [user perspective](./quickstart-for-human.md), or configure an [AI agent](./quickstart-for-agent.md) to call your service automatically

---

## Summary

Congratulations 🎉! You've completed the Seller Quickstart. Here's everything you accomplished:

| Step | What You Did |
|------|----------|
| **Prerequisites** | Prepared the receiving address for the chosen network |
| **Step 1** | Installed the x402 SDK packages |
| **Step 2** | Prepared the facilitator URL and receiving address |
| **Step 3** | Ran a keyless Express resource server with payment protection |
| **Step 4** | Connected to a Facilitator (official or self-hosted) for settlement |
| **Step 5** | Verified payment protection and the full client → server → facilitator payment flow |

Your API is now ready to accept blockchain payments via the x402 protocol!
