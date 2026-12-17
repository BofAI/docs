---
title: 'Quickstart for Human Users'
description: 'Build an x402 payment client with official Core and the TRON SDK.'
---

# Quickstart for Human Users

## Who Is This Guide For?

This guide is for developers who want to **call an x402-protected API from code** and have payments handled automatically. When you're done, you'll have a working TypeScript script that detects a 402 response, pays for access, and retrieves the protected content — all without manual steps.

> **Testnet first:** This guide uses testnet by default. You can safely follow every step without spending real money.

:::info (TypeScript-only)
BANK OF AI’s TRON SDK is written in TypeScript: the TRON mechanism ships as `@bankofai/x402-tron` and runs on the official `@x402/*` Core and HTTP packages. This guide shows how to integrate the published npm packages directly.
:::

---

## Prerequisites

### First: Private Key Security

> 🔴 **Private key security warning — please read before you begin:**
>
> - Your **private key** can sign transactions for the single-key test account used here. Anyone with the key can spend its funds.
> - This guide requires you to configure a private key. Follow these rules strictly:
>   1. **Never** write your private key directly in code files
>   2. **Never** commit a file containing a private key to Git or push it to GitHub
>   3. **Never** send your private key via messaging apps, email, or chat
>   4. For this example, enter the key at the hidden prompt in Step Two.
>   5. For testing, create a **dedicated test wallet** holding only a small amount of test tokens — never use a wallet holding real assets

### Checklist Before You Start

- [ ] **Node.js 24.22.1+ (24.x) or 26.12.1+** installed. The commands below use pnpm 11.1.1.
- [ ] A dedicated **test wallet** created (see below)
- [ ] Test tokens claimed (free)
- [ ] A target x402-protected API URL, such as the `/credit` endpoint from [Quickstart for Sellers](./quickstart-for-sellers.md)

### Create a Test Wallet and Get Test Tokens

**Create a test wallet:**

1. Install the [TronLink browser extension](https://www.tronlink.org/) or mobile app
2. Click "Create Wallet", set a password, and **write down your seed phrase on paper and store it safely**
3. After creation, copy your wallet address (starts with `T`)

**Claim free test tokens:**

1. Go to the [Nile Testnet Faucet](https://nileex.io/join/getJoinPage)
2. Paste your TRON test wallet address and claim test TRX and test USDT
3. In TronLink, switch to the "Nile Testnet" and confirm the balance

**Export your private key:**

1. In TronLink, go to Settings → Account Management → Export Private Key
2. Enter your password to confirm
3. Copy the 64-character hex string — you'll need it in the next step

> The example charges `1 USDT`. With zero USDT allowance, the client first broadcasts a separate transaction granting Permit2 the maximum USDT allowance (`MaxUint256`). The wallet needs Energy and Bandwidth or test TRX for that transaction. The 1 USDT quote caps the payment authorization only.

---

## Step One: Install the SDK Packages

Use a project directory with a `package.json`. In a new, empty directory, run `npm init -y` first. Install the published packages and development tools.

```bash
pnpm add --save-exact @bankofai/agent-wallet@3.0.0 @x402/core@2.32.0 @x402/fetch@2.32.0 @bankofai/x402-tron@2.1.6
pnpm add -D --allow-build=esbuild tsx@4.22.4 typescript@5.9.3 @types/node@24
```

pnpm saves `--allow-build=esbuild` in the project’s build settings so `tsx` can install its compiler. This flag is specific to pnpm.

For npm, use `npm install --save-exact` for the runtime packages and `npm install -D` for the development tools. With Yarn, use `yarn add --exact` and `yarn add -D`. TRON SDK `2.1.6` requires exactly `@x402/core@2.32.0`.

For TronWeb HTTP dependency overrides in your own application, see [Dependency security](/x402/sdk-features/#dependency-security).

When upgrading an existing application, align all official `@x402/*` transports too. If you use `@x402/core/schemas`, migrate to Zod 4 and replace `error.errors` with `error.issues`; see the [SDK Feature Matrix](/x402/sdk-features/).

:::info Wallet selection
This client uses Agent Wallet 3.0.0’s `EnvWalletProvider` with only the test private key entered in Step Two. A configured default wallet or an inherited mnemonic cannot change which account pays. For an application that uses a configured wallet ID, see the [SDK wallet selection example](../../Agent-Wallet/Developer/SDK-Guide.md#resolve-a-wallet).
:::

---

## Step Two: Configure the Buyer Wallet and Receiving Address {#step-two-configure-your-private-key}

Run the following command in Bash (on Windows, use Bash in WSL). When the prompt appears, paste your Nile test key and press Enter. Bash hides the input and keeps the key out of the command history. Run the client in the same shell.

```bash
IFS= read -r -s -p 'Nile private key: ' AGENT_WALLET_PRIVATE_KEY && export AGENT_WALLET_PRIVATE_KEY && printf '\n'
```

Enter the seller’s public Nile receiving address from the seller’s wallet or your own server configuration. Use its Base58 form (starting with `T`). The buyer compares each offer to this address before signing.

```bash
IFS= read -r -p 'Seller Nile receiving address: ' X402_EXPECTED_PAY_TO && export X402_EXPECTED_PAY_TO
```

> This example registers `exact` on Nile (`tron:3448148188`). The `network` constant in Step Three selects the TRON network for the buyer.

If you have a TronGrid API key, set it in the terminal that runs the script. The example below passes it to the signer.

```bash
IFS= read -r -s -p 'TronGrid API key: ' TRON_GRID_API_KEY && export TRON_GRID_API_KEY && printf '\n'
```

> ⚠️ **Security reminder:** Keep your private key only in an environment variable or a secure secret manager. **Never commit files containing private keys to Git or share them with anyone.**

---

## Step Three: Write and Run the Client Code

Save the following Node.js client as `src/index.ts`, creating `src` if needed. After an HTTP `402`, it checks the v2 header format and the payment terms before signing and retrying `/credit`. If the initial response already carries a settlement receipt, the client stops before signing, even when the status is `402` and a new offer is present. It uses `redirect: "manual"` so it can read a settlement receipt on the redirect response itself.

The buyer selects a Nile USDT offer that specifies Permit2 or leaves the transfer method to the token registry. It accepts a `maxTimeoutSeconds` of 30 to 300 seconds. The example server defaults to 300 seconds. The TRON SDK sets the deadline when it builds the Permit2 authorization. Waiting for the first USDT approval, signing the payment, and sending it all use part of that window. Before sending the signed request, the client checks that at least 6 seconds remain. The Facilitator checks the same deadline when the request arrives.

```typescript
import { EnvWalletProvider, type Wallet, type Eip712Capable } from "@bankofai/agent-wallet";
import { x402Client } from "@x402/core/client";
import { PaymentRequiredV2Schema } from "@x402/core/schemas";
import { decodePaymentRequiredHeader, decodePaymentResponseHeader, decodePaymentSignatureHeader } from "@x402/core/http";
import { wrapFetchWithPayment } from "@x402/fetch";
import { createClientTronSigner, normalizeAddressForSigning, tronNetworksEqual, TRON_NILE } from "@bankofai/x402-tron";
import { ExactTronScheme } from "@bankofai/x402-tron/exact/client";

function supportsTypedData(wallet: Wallet): wallet is Wallet & Eip712Capable {
  return "signTypedData" in wallet && typeof wallet.signTypedData === "function";
}

function matchesPayer(payer: unknown, address: string): boolean {
  if (typeof payer !== "string") return false;
  try {
    return normalizeAddressForSigning(payer) === normalizeAddressForSigning(address);
  } catch {
    return false;
  }
}

function settlementHeader(headers: Headers): string | null {
  const current = headers.get("PAYMENT-RESPONSE");
  if (current) return current;
  return headers.get("X-PAYMENT-RESPONSE") ?? current;
}

function transactionId(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const digits = value.replace(/^0x/i, "");
  return /^[0-9a-f]{64}$/i.test(digits) && !/^0+$/.test(digits) ? value : undefined;
}

async function main() {
  const network = TRON_NILE;
  const expectedAsset = "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf";
  const expectedAmount = "1000000";
  const minAuthorizationSeconds = 30;
  const maxAuthorizationSeconds = 300;
  const expectedPayTo = process.env.X402_EXPECTED_PAY_TO?.trim();
  if (!expectedPayTo) throw new Error("Set X402_EXPECTED_PAY_TO to the seller's payout address");
  const provider = new EnvWalletProvider({
    network,
    env: { AGENT_WALLET_PRIVATE_KEY: process.env.AGENT_WALLET_PRIVATE_KEY },
  });
  const wallet = await provider.getActiveWallet();
  if (!supportsTypedData(wallet)) {
    throw new Error("The selected wallet must support typed-data signing");
  }
  let approvalTxId: string | undefined;
  const signer = await createClientTronSigner({
    getAddress: () => wallet.getAddress(),
    signTypedData: data => wallet.signTypedData(data),
    async signTransaction(transaction) {
      const signed = await wallet.signTransaction(transaction);
      if (signed.family === "tron") approvalTxId = transactionId(signed.transaction.txID);
      return signed;
    },
  }, {
    network,
    apiKey: process.env.TRON_GRID_API_KEY,
  });
  const client = new x402Client();
  client.register(network, new ExactTronScheme(signer));
  client.onBeforePaymentCreation(async ({ paymentRequired }) => {
    if (!PaymentRequiredV2Schema.safeParse(paymentRequired).success) {
      return { abort: true, reason: "Invalid v2 PAYMENT-REQUIRED header" };
    }
  });
  client.registerPolicy((_version, offers) => offers.filter(offer =>
    offer.scheme === "exact" && offer.network === network &&
    (offer.extra?.paymentFlow === undefined || offer.extra.paymentFlow === "authorization") &&
    (offer.extra?.assetTransferMethod === undefined || offer.extra.assetTransferMethod === "permit2") &&
    offer.asset === expectedAsset && offer.payTo === expectedPayTo &&
    offer.amount === expectedAmount &&
    Number.isSafeInteger(offer.maxTimeoutSeconds) &&
    offer.maxTimeoutSeconds >= minAuthorizationSeconds &&
    offer.maxTimeoutSeconds <= maxAuthorizationSeconds
  ));
  let authorizationReference: string | undefined;
  let signedResponseHeader: string | null = null;

  function unconfirmed(message: string) {
    const details = [message];
    if (approvalTxId) {
      details.push(`The wallet signed Permit2 approval ${approvalTxId} on ${network}. Check its receipt and the token allowance.`);
    }
    if (authorizationReference) {
      details.push(`The client attempted the paid request (${authorizationReference}). Check the original request with the provider before paying again.`);
    }
    return new Error(details.join("\n"));
  }

  function readReceipt(header: string) {
    try {
      return decodePaymentResponseHeader(header);
    } catch {
      throw unconfirmed("Invalid PAYMENT-RESPONSE on GET /credit");
    }
  }

  function describeReceipt(header: string): string {
    try {
      const receipt = decodePaymentResponseHeader(header);
      const id = transactionId(receipt.transaction);
      const chain = typeof receipt.network === "string" ? ` on ${receipt.network}` : "";
      const reference = id ? ` for ${id}${chain}` : "";
      const reason = typeof receipt.errorReason === "string" ? ` (${receipt.errorReason})` : "";
      return `Received receipt${reference}${reason}`;
    } catch {
      return "Invalid PAYMENT-RESPONSE on GET /credit";
    }
  }

  const fetchWithPay = wrapFetchWithPayment(async (input, init) => {
    const request = new Request(input, init);
    const signature = request.headers.get("PAYMENT-SIGNATURE");
    if (signature) {
      const { accepted, payload } = decodePaymentSignatureHeader(signature);
      const auth = payload.permit2Authorization;
      if (!auth || typeof auth !== "object" ||
          !("from" in auth) || typeof auth.from !== "string" ||
          !("nonce" in auth) || typeof auth.nonce !== "string" ||
          !("deadline" in auth) || typeof auth.deadline !== "string" || !/^[0-9]+$/.test(auth.deadline)) {
        throw new Error("Missing Permit2 authorization details. No paid request was sent.");
      }
      if (BigInt(auth.deadline) < BigInt(Math.floor(Date.now() / 1000) + 6)) {
        throw new Error("Permit2 authorization has fewer than 6 seconds left. No paid request was sent.");
      }
      const query = new URLSearchParams({
        network: accepted.network, asset: accepted.asset, payer: auth.from, nonce: auth.nonce,
      });
      authorizationReference = `/payments?${query}`;
    }
    const response = await fetch(request);
    const header = settlementHeader(response.headers);
    if (!signature && header !== null) {
      throw new Error(`${describeReceipt(header)} without a payment authorization from this run. GET /credit returned HTTP ${response.status}. Check the original request with the provider.`);
    }
    if (signature) signedResponseHeader = header;
    return response;
  }, client);

  let response: Response;
  try {
    response = await fetchWithPay("http://localhost:4021/credit", { redirect: "manual" });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!authorizationReference && !approvalTxId) throw error;
    const detail = signedResponseHeader ? `. ${describeReceipt(signedResponseHeader)}` : "";
    throw unconfirmed(message + detail);
  }
  const header = settlementHeader(response.headers);
  if (!header) {
    if (response.ok) throw unconfirmed("Missing PAYMENT-RESPONSE on GET /credit");

    const required = response.headers.get("PAYMENT-REQUIRED");
    let detail = "";
    if (required) {
      try {
        const { error } = decodePaymentRequiredHeader(required);
        if (typeof error === "string" && error) detail = ` (${error})`;
      } catch {
        detail = " (invalid PAYMENT-REQUIRED header)";
      }
    }
    throw unconfirmed(`GET /credit returned HTTP ${response.status}${detail}`);
  }

  const receipt = readReceipt(header);
  const txId = transactionId(receipt.transaction);
  const sameNetwork = typeof receipt.network === "string" && tronNetworksEqual(receipt.network, network);
  if (txId && sameNetwork) {
    const hash = txId.replace(/^0x/i, "").toLowerCase();
    if (approvalTxId && hash === approvalTxId.replace(/^0x/i, "").toLowerCase()) {
      throw unconfirmed(`Receipt references this wallet's Permit2 approval ${txId} on ${network}. The payment still needs confirmation`);
    }
    if (receipt.payer !== undefined && !matchesPayer(receipt.payer, signer.address)) {
      throw unconfirmed(`Receipt for ${txId} on ${network} identifies a different or invalid payer`);
    }
  }
  if (receipt.success === false) {
    const reason = typeof receipt.errorReason === "string" ? receipt.errorReason : "Settlement failed";
    const failure = `GET /credit returned HTTP ${response.status} (${reason})`;
    if (txId && sameNetwork) {
      throw unconfirmed(`${failure}. Check transaction ${txId} on ${network}`);
    }
    const candidate = txId ? `. ${describeReceipt(header)}` : "";
    throw unconfirmed(failure + candidate);
  }
  if (!sameNetwork || receipt.success !== true) {
    const detail = sameNetwork ? "Invalid receipt success flag" : `Expected a receipt for ${network}`;
    throw unconfirmed(`${detail}. ${describeReceipt(header)}`);
  }
  if (!txId) {
    throw unconfirmed(`Invalid transaction ID in the settlement receipt for ${network}`);
  }
  if (receipt.amount !== undefined && (
    typeof receipt.amount !== "string" || !/^[0-9]+$/.test(receipt.amount) ||
    BigInt(receipt.amount) !== BigInt(expectedAmount)
  )) {
    throw unconfirmed(`Receipt for ${txId} on ${network} reports an invalid or different settlement amount`);
  }
  if (!response.ok) {
    throw new Error(
      `Settlement receipt reports success for ${txId} on ${network}. GET /credit returned HTTP ${response.status}. Contact the provider with this transaction ID. Do not pay again.`
    );
  }
  let credit: unknown;
  try {
    credit = await response.json();
  } catch {
    throw new Error(
      `Settlement receipt reports success for ${txId} on ${network}. The /credit body could not be read as JSON. Contact the provider with this transaction ID. Do not pay again.`
    );
  }
  if (
    typeof credit !== "object" || credit === null ||
    !("status" in credit) || credit.status !== "success" ||
    !("credit" in credit) || credit.credit !== 1_000_000
  ) {
    throw new Error(
      `Settlement receipt reports success for ${txId} on ${network}. GET /credit did not return the expected credit payload. Contact the provider with this transaction ID. Do not pay again.`
    );
  }
  console.log(`Transaction on ${network}: ${txId}`);
  console.log(JSON.stringify(credit));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
```

The client prefers a nonempty `PAYMENT-RESPONSE` and also recognizes the legacy `X-PAYMENT-RESPONSE` header. If the receipt identifies the Permit2 approval signed by this wallet during the run, the client reports the original payment nonce so the provider can trace settlement.

When settlement is unconfirmed, give the seller the original authorization details from the error. With the standalone or hosted BANK OF AI Facilitator, the seller can use the printed `/payments` path to look up the signed Nile USDT payment by network, asset, payer and nonce. With the SDK’s local `facilitator/basic` example, match the network, asset, payer and nonce in the seller’s `[settle] result` logs to find any transaction ID for that authorization. Check any known transaction ID on Nile before paying again. A missing record leaves the outcome unknown. [Facilitator payment queries](/x402/core-concepts/facilitator/#payment-record-queries)

### Run the client

First, make sure a resource server + facilitator are running (see [Quickstart for Sellers](./quickstart-for-sellers.md)), then run your client app with the same environment variables:

```bash
pnpm exec tsx src/index.ts
```

With npm, run `npm exec -- tsx src/index.ts`. With Yarn, run `yarn tsx src/index.ts`.

**Expected output:**

```
Transaction on tron:3448148188: <transaction ID from the receipt>
{"status":"success","credit":1000000}
```

> The first line shows the network and transaction ID from the successful `exact` settlement receipt. The second line is the `/credit` response body. Look up the ID on the explorer for the printed network and check the token, recipient and amount. [Nile TronScan](https://nile.tronscan.org) · [Mainnet TronScan](https://tronscan.org)

The sample handler returns the fixed JSON value `credit: 1000000`. It has no account ledger. Read the token amount from the payment offer. For another endpoint, validate delivery against its own response format.

> To run the TRON example on mainnet, follow the network and wallet changes in the seller guide before making a payment. [Mainnet setup](/x402/getting-started/quickstart-for-sellers/#running-on-mainnet)

:::caution Per-payment limits for default and custom tokens
Since SDK 1.1.0, the client accepts only default assets unless you opt in to others. It applies a `$1` limit to default assets before your selector runs. The seller’s `1 USDT` Nile quote fits this limit. To raise the limit for default assets to `$5`, add this line in `main()` after creating the client and before making the request.

```typescript
client.setSpendControls({ maxAmountPerPayment: "$5" });
```

The sample still requires exactly 1 Nile USDT for the configured seller after you raise the cap. To agree to a different price, update `expectedAmount` in token base units as well. [Small-payment policy](/x402/getting-started/quickstart-for-sellers/#small-payment-policy)

To pay a non-default token such as Nile USDD, add its network and contract address to `allowedAssets`, then set `expectedAsset` and `expectedAmount` to the agreed token and price. The global dollar limit applies only to default assets. Set `allowedAssets[].maxAmountPerPayment` in the token’s smallest units to cap payments for that token. See the [Nile USDD Permit2 example](/x402/sdk-features/#client-features).
:::

---

## Step Four: Error Troubleshooting

| Problem | Cause | Solution |
|---------|-------|----------|
| `filtered out by policies` | None of the eligible offers matches the configured payment. | Compare the seller’s receiving address, token and price with the buyer’s settings. No payment was signed. |
| `different settlement amount` | The optional amount in an `exact` receipt is invalid or differs from the authorized amount in the token’s smallest units. | Keep the transaction ID and check the on-chain transfer against the original offer. |
| `different or invalid payer` | The payer in the receipt is invalid or differs from the signing address. | Keep the transaction ID and ask the provider to reconcile the payer with the original request. |
| `without a payment authorization from this run` | The initial request returned a receipt before this client created a payment authorization. | Keep its transaction ID and ask the provider which payment it belongs to. |
| `resolve_wallet could not find a wallet source in config or env` | The test private key is missing or empty | Repeat Step Two in the Bash session that runs this client. |
| `Missing PAYMENT-RESPONSE on GET /credit` | The endpoint returned HTTP success without a settlement receipt | Check the route’s payment middleware and server logs before making another paid request. |
| `Settlement receipt reports success` | The endpoint returned a successful receipt, but the resource request failed, the body was invalid JSON, or the expected credit field was missing or incorrect. | Keep the original transaction ID and ask the provider for the resource. |
| `HTTP 402 (api_key_auth_unavailable)` | The seller’s Express route received a Facilitator authentication-cache error. | The seller should keep the API key and check the Facilitator. If the client already signed, give the seller the lookup path printed in the error. The Facilitator rejects a request with this cache error before writing a settlement record. |
| `HTTP 402 (settlement_pending)` | The settlement transaction was broadcast and confirmation is pending. | Look up the transaction ID from the error on the indicated network. Wait for the original transaction’s outcome before making another payment. |
| `HTTP 402 (permit2_nonce_consumed)` or `HTTP 402 (settlement_store_unavailable)` | The authorization has been used or the Facilitator cannot process settlement at this time. | Give the seller the `/payments` lookup from the error and any transaction ID. [Reconcile the original settlement](/x402/core-concepts/facilitator/#facilitator-237) before paying again. |
| `insufficient_funds` | The Nile wallet has too little test USDT for the quote | Check the active address, its Nile USDT balance, and the quoted amount. |
| `No network/scheme registered for x402 version: 2 …` | The client has no registered scheme matching an offer from the server. | Check that `accepts` includes `exact` on the configured `network` and that the client registers that pair. |
| `HTTP 412 (permit2_allowance_required)` | The facilitator found that the token allowance to Permit2 does not cover the quote. | Check the paying wallet’s allowance for the quoted token on the quoted network. On the self-funded Nile route in this guide, check the approval receipt and available Energy, Bandwidth or test TRX. |
| `fewer than 6 seconds left` | Waiting for an approval or a wallet signature used up the Permit2 payment window. The client stopped before sending the paid request. | If the error includes an approval transaction ID, check its receipt and the USDT allowance on Nile. Then request a fresh quote. |
| `The wallet signed Permit2 approval` | The wallet signed an allowance transaction. A `/payments` lookup in the error means the client also attempted the signed request to `/credit`. | Check the approval receipt and current allowance. If the error includes a payment lookup, use it to check the original payment with the seller before retrying. |
| `trc20_approval_client_extension_not_registered` | The route advertises TRON approval sponsoring, but the example client has only registered the payment scheme. | Install `@bankofai/x402-tron-extensions@2.1.6` and register `createTrc20ApprovalResourceSponsoringClientExtension(signer)` with `client.registerExtension` before making the request. [Extension setup](/x402/sdk-features/#extensions) |
| `approval_reset_required` (TRON) | The token already has a non-zero but insufficient Permit2 allowance, and the default `zero-first` strategy will not overwrite it | Set the token's Permit2 allowance back to `0`, then retry — the SDK never inserts an implicit `approve(0)` |
| `approval_asset_unsupported` (TRON) | The token is not a known Permit2 asset and no approval strategy was configured for it | Configure it with `createTrc20ApprovalPolicy`, or pay with a supported token |
| `http response body too large: limit 1048576 bytes` | A `402` body exceeded 1 MiB. The client prints the SDK error message. | After a signed request, inspect the reported transaction on its network if the receipt supplied an ID. Otherwise ask the provider to trace the request before paying again. |
| Connection lost or timed out | Either the initial request or the authorized request can lose its connection. | If the client advises checking the original request, reconcile it with the provider before paying again. |

---

## Summary

Through this guide you:

- **Created a test wallet** and claimed test tokens, understanding why private key security matters
- **Installed the SDK** and configured your private key as an environment variable (not in code)
- **Wrote and ran** automated payment client code
- **Understood the full flow**: SDK detects 402 → signs authorization → pays → retrieves content

---

## Next Steps

- Read [Core Concepts](../core-concepts/http-402.md) to understand the x402 protocol in depth
- See [Network and Token Support](../core-concepts/network-and-token-support.md) for supported tokens and networks
- Want to build your own paid API? See [Quickstart for Sellers](./quickstart-for-sellers.md)

---

## References

- [x402 npm packages](https://www.npmjs.com/package/@bankofai/x402-tron) — published packages for application development
- [Fetch client example](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript/clients/fetch) — if you want a more complete client example, refer to the examples
- [Agent Wallet](https://github.com/BofAI/agent-wallet) — key custody used by the SDK
