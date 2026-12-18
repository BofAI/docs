import ThemedImage from '@theme/ThemedImage';

# SDK Cookbook

The first two examples send TRX on Nile and BNB on BSC Testnet. Your application builds the transfer, [Agent Wallet](./SDK-Guide.md) signs it, and the application broadcasts it. The third example returns the Base USDC `exact` payload containing the authorization and its signature.

All examples are TypeScript — Agent-wallet 3.x has no Python SDK (the PyPI package `bankofai-agent-wallet` stopped at 2.4.0).

---

## Prerequisites

All three examples need the SDK and a signer.

1. Install the Agent Wallet SDK. [SDK Guide](./SDK-Guide.md)
2. Configure a wallet with the CLI (`wallet_cli` is recommended), or set the environment fallback variables for a disposable test wallet. [Quick Start](../QuickStart.md)

For the transfer examples, fund the sender with test TRX on Nile or test BNB on BSC Testnet. Sending test TRX to a new Nile address also activates it. The Base USDC example only signs an authorization and requires no testnet funds. [TRON account activation](https://developers.tron.network/docs/account#activating-an-account)

:::danger Avoid the environment fallback (`AGENT_WALLET_PRIVATE_KEY`) and `raw_secret` for real funds
Both keep your private key in plaintext. Only use them in fully isolated test environments with throwaway keys. For mainnet operations, use a `wallet_cli` (or `privy`) wallet.
:::

---

## TRON Transfer

**Use case**: An AI agent needs to initiate a TRX transfer on the TRON network — for example, paying API call fees, sweeping funds to another address, or settling a reward after completing an automated task.

**How it works**:

This example calls TronGrid’s `createtransaction` endpoint to build an unsigned transfer, passes it to Agent Wallet for signing, and submits the signed transaction to `broadcasttransaction`.

<ThemedImage
  alt="TRX transfer built by TronGrid, signed locally by wallet_cli, and submitted to TronGrid"
  sources={{
    light: '/img/diagrams/agent-wallet-tron-flow.light.svg',
    dark: '/img/diagrams/agent-wallet-tron-flow.svg',
  }}
/>

The `raw_secret` backend signs in the application process, `wallet_cli` signs in a local subprocess, and `privy` sends the signing request to the Privy API. Agent Wallet 3.0.0 sends the TRON transaction to wallet-cli 4.16.0 via `tx sign --transaction`, which signs offline. Use a trusted TronGrid endpoint for the selected network because this signing path skips the online reference-block check.

### Install Dependencies

This single-signer example uses TronWeb 6.5.2 to check the transfer before signing and recover the sender from the signature before broadcasting. Use Node.js 22.23.4+ (22.x), 24.22.1+ (24.x), or 26.12.1+.

```bash
npm install @bankofai/agent-wallet axios tronweb@6.5.2
```

Save the example as `transfer.mts`. In TypeScript 5.9, TronWeb 6.5.2’s ESM declarations trigger `TS2507` and `TS2835` in `Node16` and `NodeNext` modes. The example uses `createRequire` to load the CommonJS build and `resolution-mode` to select its matching declarations, keeping library type checks enabled.

### Full Code

```typescript
import { createRequire } from "node:module";
import { resolveWalletProvider } from "@bankofai/agent-wallet";
import axios from "axios";
import type * as TronWebModule from "tronweb" with { "resolution-mode": "require" };

const { TronWeb, utils }: typeof TronWebModule = createRequire(import.meta.url)("tronweb");

const TRONGRID_API = "https://nile.trongrid.io"; // Must match the wallet network below.
const REQUEST_TIMEOUT_MS = 15_000;

async function transferTRX(
  fromAddress: string,
  toAddress: string,
  amountSun: number // 1 TRX = 1_000_000 SUN
) {
  // Step 1: Initialize Agent-wallet
  const provider = resolveWalletProvider({ network: "tron:3448148188" }); // Nile
  const wallet = await provider.getActiveWallet();

  // Check the sender locally before asking TronGrid to build the transfer
  const walletAddress = await wallet.getAddress();
  if (fromAddress !== walletAddress) {
    throw new Error(`fromAddress mismatch: expected ${walletAddress}, got ${fromAddress}`);
  }

  // Step 2: Build the unsigned transaction via TronGrid
  if (!Number.isSafeInteger(amountSun) || amountSun <= 0) {
    throw new Error("Transfer amount must be a positive safe integer in SUN");
  }
  const transfer = { owner_address: fromAddress, to_address: toAddress, amount: amountSun };
  const { data: unsignedTx } = await axios.post(
    `${TRONGRID_API}/wallet/createtransaction`,
    { ...transfer, visible: true },
    { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }
  );
  if (!unsignedTx?.txID) {
    throw new Error("Failed to build transaction: " + JSON.stringify(unsignedTx));
  }
  if (
    !utils.transaction.txCheckWithArgs(unsignedTx, transfer, {}, "TransferContract") ||
    !utils.transaction.txCheck(unsignedTx)
  ) {
    throw new Error("Unsigned transaction does not match the requested TRX transfer");
  }

  const expiration = unsignedTx.raw_data.expiration;
  if (!Number.isSafeInteger(expiration) || expiration <= Date.now()) {
    throw new Error("Transaction expiration is missing, invalid or in the past. Rebuild the transaction.");
  }
  const txID: string = unsignedTx.txID.replace(/^0x/i, "").toLowerCase();
  console.log("Unsigned txID:", txID);

  // Step 3: Sign with Agent-wallet — the result is a typed artifact
  const signed = await wallet.signTransaction(structuredClone(unsignedTx));
  if (signed.family !== "tron") {
    throw new Error("Expected a TRON signing result — check the wallet network");
  }
  const { txID: signedID, signature } = signed.transaction;
  if (typeof signedID !== "string" || signedID.replace(/^0x/i, "").toLowerCase() !== txID) {
    throw new Error("Signing result refers to a different transaction");
  }
  if (!Array.isArray(signature) || signature.length !== 1 ||
      typeof signature[0] !== "string" || !/^[0-9a-f]{130}$/i.test(signature[0])) {
    throw new Error("Expected one 65-byte TRON signature");
  }
  if (TronWeb.address.fromHex(utils.crypto.ecRecover(txID, signature[0])) !== fromAddress) {
    throw new Error("Signature does not match the sender of the reviewed transfer");
  }
  if (expiration <= Date.now()) {
    throw new Error("Transaction expired during signing. Rebuild and sign again. Nothing was broadcast.");
  }
  const signedTx = { ...unsignedTx, txID, signature };

  // Step 4: Broadcast via TronGrid
  let broadcastResult: {
    result?: boolean;
    code?: string;
    txid?: string;
    transaction?: { txID?: string };
  } | null;
  try {
    const response = await axios.post(
      `${TRONGRID_API}/wallet/broadcasttransaction`,
      signedTx,
      { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }
    );
    broadcastResult = response.data;
  } catch {
    throw new Error(`Broadcast outcome unknown. Check transaction ${signedTx.txID} on the sending network before retrying.`);
  }

  if (broadcastResult?.result !== true) {
    const reason = broadcastResult?.code ?? "missing success acknowledgment";
    throw new Error(`Broadcast not acknowledged for ${signedTx.txID} (${reason}). Check this transaction before retrying.`);
  }

  for (const reported of [broadcastResult.txid, broadcastResult.transaction?.txID]) {
    if (reported !== undefined &&
        (typeof reported !== "string" || reported.replace(/^0x/i, "").toLowerCase() !== txID)) {
      throw new Error(`The node returned a different transaction ID. Check ${txID} on the sending network before retrying.`);
    }
  }

  console.log("Node accepted the broadcast. txID:", signedTx.txID);
  return signedTx.txID;
}

// Example usage
transferTRX(
  "YOUR_TRON_ADDRESS",      // replace with your wallet address
  "RECIPIENT_TRON_ADDRESS", // replace with the recipient address
  1_000_000                 // 1 TRX
).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
```


:::caution Notes
- The example compares `raw_data.expiration` in milliseconds with the local clock before signing and again before broadcast. If it expires before submission, rebuild, review and sign a fresh transaction.
- The build and broadcast requests each have a 15-second deadline. A build failure stops the script before signing. If the broadcast times out or the connection drops, the node may already have received the transaction. Look up the ID from the error on the sending network before retrying. After an acknowledged broadcast, check the receipt to confirm the transfer succeeded.
- Use the Nile testnet for testing. Get test tokens from the [Nile Faucet](https://nileex.io/join/getJoinPage).
- For mainnet, change `TRONGRID_API` to `https://api.trongrid.io` and `network` to `tron:728126428`. Aliases such as `tron:nile` / `tron:mainnet` are rejected in 3.x.
:::

:::tip `visible: true` and address format
The code passes `visible: true` to TronGrid. This parameter affects the address format the API expects:

- **`visible: true`**: the API expects addresses in **Base58 format** (the standard human-readable TRON address, e.g. `TNmo...`)
- **`visible: false` (or omitted)**: the API expects addresses in **hex format** (e.g. `41b9f...`)

The example uses Base58 addresses, consistent with `visible: true`.
:::

---

## EVM Transfer (BSC / Ethereum)

Pass the expected sender, recipient and amount for the BSC Testnet transfer. If the selected wallet has a different address, the example stops before signing. It uses ethers v6 to estimate gas, broadcast the signed transfer and check the receipt.

<ThemedImage
  alt="BNB transfer on BSC Testnet with fee estimation, local wallet_cli signing, broadcast, and confirmation"
  sources={{
    light: '/img/diagrams/agent-wallet-evm-flow.light.svg',
    dark: '/img/diagrams/agent-wallet-evm-flow.svg',
  }}
/>

To use another EVM network with an 18-decimal native token, set `RPC_URL` and `CHAIN_ID` for that network. With `wallet_cli`, the network must also appear in `wallet-cli networks`. For example, wallet-cli 4.16.0 requires you to configure Polygon before signing. [Wallet network requirements](../FAQ.md).

### Install Dependencies

```bash
npm install @bankofai/agent-wallet ethers@6
```

### Full Code

```typescript
import { resolveWalletProvider } from "@bankofai/agent-wallet";
import { ethers } from "ethers";

const RPC_URL = "https://bsc-testnet-rpc.publicnode.com";
const CHAIN_ID = 97;
const CONFIRMATION_TIMEOUT_MS = 60_000;
const rpc = new ethers.JsonRpcProvider(RPC_URL);

function transactionFees(fees: ethers.FeeData) {
  if (fees.maxFeePerGas != null && fees.maxPriorityFeePerGas != null) {
    return { maxFeePerGas: fees.maxFeePerGas, maxPriorityFeePerGas: fees.maxPriorityFeePerGas };
  }
  if (fees.gasPrice != null) return { gasPrice: fees.gasPrice };
  throw new Error("RPC returned no usable gas prices");
}

async function transferBNB(expectedFrom: string, toAddress: string, amountBNB: string) {
  const value = ethers.parseEther(amountBNB);
  if (value <= 0n) throw new Error("BNB amount must be positive");

  if ((await rpc.getNetwork()).chainId !== BigInt(CHAIN_ID)) {
    throw new Error("RPC network does not match CHAIN_ID");
  }

  const provider = resolveWalletProvider({ network: `eip155:${CHAIN_ID}` });
  const wallet = await provider.getActiveWallet();
  const from = ethers.getAddress(await wallet.getAddress());
  if (from !== ethers.getAddress(expectedFrom)) {
    throw new Error("Selected wallet does not match the expected sender");
  }
  const transfer = { to: ethers.getAddress(toAddress), value };
  const nonce = await rpc.getTransactionCount(from, "pending");
  const fees = transactionFees(await rpc.getFeeData());
  const gas = await rpc.estimateGas({ from, ...transfer, ...fees });
  const expected = ethers.Transaction.from({
    ...transfer, ...fees, chainId: CHAIN_ID, nonce, gasLimit: gas,
    type: fees.maxFeePerGas != null ? 2 : 0,
  });

  const signed = await wallet.signTransaction({ ...transfer, ...fees, gas, nonce, chainId: CHAIN_ID });
  if (signed.family !== "evm") throw new Error("Expected an EVM signing result");

  const raw = "0x" + signed.rawTransaction;
  const tx = ethers.Transaction.from(raw);
  if (!tx.isSigned() || tx.from !== from || tx.unsignedHash !== expected.unsignedHash) {
    throw new Error("Signed transaction differs from the reviewed BNB transfer");
  }
  const txHash = tx.hash;
  console.log("Signed transaction hash:", txHash);
  let submitted: ethers.TransactionResponse;
  try {
    submitted = await rpc.broadcastTransaction(raw);
  } catch {
    throw new Error(`Broadcast was not acknowledged. Check ${txHash} on chain ${CHAIN_ID} before retrying.`);
  }

  let receipt: ethers.TransactionReceipt | null;
  try {
    receipt = await submitted.wait(1, CONFIRMATION_TIMEOUT_MS);
  } catch (error) {
    if (ethers.isError(error, "CALL_EXCEPTION") && error.receipt?.status === 0) {
      receipt = error.receipt;
    } else if (ethers.isError(error, "TRANSACTION_REPLACED")) {
      throw new Error(`Transaction ${txHash} was replaced by ${error.replacement.hash} on chain ${CHAIN_ID}. Check the replacement receipt before retrying.`);
    } else if (ethers.isError(error, "TIMEOUT")) {
      throw new Error(`Confirmation timed out. Check ${txHash} on chain ${CHAIN_ID} before retrying.`);
    } else {
      throw new Error(`Receipt lookup failed. Check ${txHash} on chain ${CHAIN_ID} before retrying.`);
    }
  }
  if (!receipt || receipt.hash.toLowerCase() !== txHash) {
    throw new Error(`No matching receipt for ${txHash}. Check chain ${CHAIN_ID} before retrying.`);
  }
  if (receipt.status === 0) throw new Error(`Transfer reverted: ${txHash}`);
  if (receipt.status !== 1) throw new Error(`Unconfirmed outcome. Check ${txHash} before retrying.`);

  console.log("Confirmed in block:", receipt.blockNumber);
  return txHash;
}

transferBNB("0xYOUR_SENDER_ADDRESS", "0xYOUR_RECIPIENT_ADDRESS", "0.001") // Replace both addresses with the sender and recipient you reviewed.
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  })
  .finally(() => rpc.destroy());
```


:::caution Notes
- Use BSC Testnet (chainId=97) for testing. Get test tokens from the [BSC Faucet](https://testnet.binance.org/faucet-smart).
- The script uses EIP-1559 fees when the RPC supplies both fields, and a legacy transaction when it supplies only `gasPrice`. A zero priority fee is valid.
- Send sequentially from each account, or coordinate nonce allocation across concurrent senders. Two workers can read the same `pending` nonce.
- Exit code `0` means the original transaction has a successful receipt with one confirmation. If confirmation times out, check the original hash and the account history on the same network before sending again.
:::

---

## x402 EIP-3009 Payment Signing

**Use case**: An AI agent is accessing a paid API protected by the x402 protocol — such as fetching real-time data, calling an AI inference service, or triggering an on-chain operation. The server responds with HTTP 402, requiring the agent to provide a payment authorization before it can retrieve the content.

**How it works**:

For the EIP-3009 offer in this example, the agent signs a `TransferWithAuthorization` and includes it in the paid request. Agent Wallet delegates signing to the selected backend. `wallet_cli` and `raw_secret` sign locally, while `privy` sends the request to the Privy API. The facilitator submits the authorized transfer.

:::note Which structure to sign
For this Base USDC example, select an `exact` offer with `extra.assetTransferMethod` omitted or set to `eip3009`. This example accepts the default authorization flow, with `extra.paymentFlow` omitted or set to `authorization`. An `upfront` offer allows the server to settle before running the handler. The Agent Wallet examples `bsc-x402-sign-typed-data.ts` and `tron-x402-sign-typed-data.ts` use a custom `PaymentPermitDetails` structure to demonstrate wallet signing and verification. For x402, construct the authorization for the network, token contract and transfer method in the selected offer. [Network and token support](../../x402/core-concepts/network-and-token-support.md).
:::

<ThemedImage
  alt="wallet_cli signs a Base USDC authorization locally. The server sends it to the facilitator for verification and settlement."
  sources={{
    light: '/img/diagrams/agent-wallet-x402-permit-flow.light.svg',
    dark: '/img/diagrams/agent-wallet-x402-permit-flow.svg',
  }}
/>

Pass the selected offer and the payer, recipient and amount approved by the caller. Supply the approved amount in atomic units as a `bigint` (`1_000_000n` for 1 USDC). The helper generates a fresh nonce and derives the deadline from `maxTimeoutSeconds`.

This example accepts offer timeouts from 30 to 300 seconds. The buyer sets the 300-second authorization limit locally. The 30-second minimum leaves time for signing and sending the request, since the `@x402/evm` 2.32.0 facilitator requires at least six seconds to remain at verification.

```bash
npm install @bankofai/agent-wallet @x402/core ethers@6
```

```typescript
import { resolveWalletProvider } from "@bankofai/agent-wallet";
import type { Eip712Capable, Wallet } from "@bankofai/agent-wallet";
import type { PaymentRequirements } from "@x402/core/types";
import { getAddress, isHexString, MaxUint256, ZeroAddress } from "ethers";
import { randomBytes } from "node:crypto";

const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const MIN_AUTHORIZATION_SECONDS = 30;
const MAX_AUTHORIZATION_SECONDS = 300;
const MIN_REMAINING_SECONDS = 6n;

async function signTransferWithAuthorization(
  accepted: PaymentRequirements,
  approved: { from: string; to: string; value: bigint }
) {
  const { scheme, network, asset, payTo, amount, maxTimeoutSeconds, extra } = accepted;
  if (scheme !== "exact" || network !== "eip155:8453" ||
      !isHexString(asset, 20) || getAddress(asset) !== BASE_USDC ||
      (extra?.assetTransferMethod !== undefined && extra.assetTransferMethod !== "eip3009") ||
      extra?.name !== "USD Coin" || extra?.version !== "2") {
    throw new Error("Expected an exact EIP-3009 offer for official Base USDC");
  }
  if (extra.paymentFlow !== undefined && extra.paymentFlow !== "authorization") {
    throw new Error("This example only accepts the authorization payment flow");
  }
  if (!isHexString(payTo, 20) || payTo === ZeroAddress) {
    throw new Error("The offer recipient must be a nonzero 20-byte 0x address");
  }
  const to = getAddress(payTo);
  if (to !== getAddress(approved.to) || typeof amount !== "string" || !/^[0-9]{1,78}$/.test(amount) ||
      BigInt(amount) !== approved.value || approved.value > MaxUint256) {
    throw new Error("Offer does not match the approved recipient or amount");
  }
  if (!Number.isSafeInteger(maxTimeoutSeconds) ||
      maxTimeoutSeconds < MIN_AUTHORIZATION_SECONDS || maxTimeoutSeconds > MAX_AUTHORIZATION_SECONDS) {
    throw new Error("Offer timeout is outside the buyer's accepted range");
  }
  const expectedPayer = getAddress(approved.from);
  // Initialize Agent-wallet (EVM wallet, network must match the x402 payment network)
  // For Agent Wallet 3.0.0, wallet-cli 4.16.0 includes Base and is within the supported 4.x range.
  const provider = resolveWalletProvider({ network: "eip155:8453" }); // Base mainnet
  const wallet = await provider.getActiveWallet();
  const from = getAddress(await wallet.getAddress());
  if (from !== expectedPayer) {
    throw new Error("Authorization from does not match the active wallet");
  }
  const nowSeconds = () => BigInt(Math.floor(Date.now() / 1000));
  const deadline = nowSeconds() + BigInt(maxTimeoutSeconds);
  const authorization = {
    from, to, value: amount, validAfter: "0", validBefore: deadline.toString(),
    nonce: "0x" + randomBytes(32).toString("hex"),
  };

  // Build EIP-712 typed data (aligned with the x402 protocol spec)
  const typedData = {
    types: {
      EIP712Domain: [
        { name: "name", type: "string" },
        { name: "version", type: "string" },
        { name: "chainId", type: "uint256" },
        { name: "verifyingContract", type: "address" },
      ],
      TransferWithAuthorization: [
        { name: "from", type: "address" },
        { name: "to", type: "address" },
        { name: "value", type: "uint256" },
        { name: "validAfter", type: "uint256" },
        { name: "validBefore", type: "uint256" },
        { name: "nonce", type: "bytes32" },
      ],
    },
    primaryType: "TransferWithAuthorization",
    domain: {
      name: "USD Coin",
      version: "2",
      chainId: 8453,
      verifyingContract: BASE_USDC,
    },
    message: authorization,
  };

  // signTypedData lives on Eip712Capable, not on the base Wallet interface
  if (!("signTypedData" in wallet)) {
    throw new Error("This wallet cannot sign typed data");
  }
  const signer = wallet as Wallet & Eip712Capable;

  // Sign with Agent-wallet (hex signature without the 0x prefix)
  const signature = await signer.signTypedData(typedData);
  if (deadline - nowSeconds() < MIN_REMAINING_SECONDS) {
    throw new Error("Too little time remains to submit this authorization");
  }
  return { authorization, signature: `0x${signature}` as const };
}
```


:::tip
Use the complete selected offer entry as `accepted`. Run `const payload = await signTransferWithAuthorization(accepted, approved)` before encoding the header. Encoding the promise directly produces an empty `payload` object. Pass `{ x402Version: 2, resource: offer.resource, accepted, payload }` to `encodePaymentSignatureHeader` from `@x402/core/http`. Send the returned string in the `PAYMENT-SIGNATURE` header when retrying the request. Here `offer` is the decoded `PAYMENT-REQUIRED` header. [HTTP 402 payment headers](../../x402/core-concepts/http-402.md).
:::

---

## More Examples

The following examples are in the Agent Wallet TypeScript source tree. Both `*-sign-and-broadcast` scripts send test tokens to a hardcoded `TO_ADDRESS`. Replace it with your intended test recipient and check the sender and amount before running either script.

| Example | Description |
| :--- | :--- |
| `tron-sign-and-broadcast` | Build a TRX transfer via TronGrid, sign, and broadcast |
| `bsc-sign-and-broadcast` | Build, sign, and broadcast a BSC transaction |
| `wallet-cli-sign` | Sign through a configured `wallet_cli` wallet |
| `dual-sign-typed-data-from-private-key` | Sign the same demo message (`domain.chainId: 1`) with TRON and EVM signers. A mnemonic derives a different key for each family. |
| `switch-active-wallet` | Switch wallets and save the new default to `wallets_config.json`. The change persists after the script exits. |
| `create-wallet-provider` | Resolve wallet providers with `resolveWalletProvider` |
| `tron-x402-sign-typed-data` | Sign and verify the demo `PaymentPermitDetails` message on TRON |
| `bsc-x402-sign-typed-data` | Sign and verify the demo `PaymentPermitDetails` message on BSC |
| `verify-tron-privy-typed-data` | Select a Privy wallet and compare its address with the recovered TRON address. For TRON Mainnet, change `domain.chainId` from `1` to `728126428`. `Verified: true` only confirms that the addresses match. |
| `compare-sign-consistency` | Compare `raw_secret` and Privy output formats. The checks compare hex prefixes or JSON keys only. Different signatures can still print `consistent: true`. |

**Testing environment fallback.** Both `dual-sign-typed-data-from-private-key` and `create-wallet-provider` map `PRIVATE_KEY` or `MNEMONIC` to SDK environment variables. Configured wallets still take precedence. To test a disposable key, point `AGENT_WALLET_DIR` at an empty directory for the test.

**Verifying a Privy signature.** In `tron-x402-sign-typed-data` and `bsc-x402-sign-typed-data`, use `await wallet.signTypedData(structuredClone(PAYMENT_PERMIT))` for the first signature. The Privy adapter renames `primaryType` on its input. The later verification reads the original field and can throw `InvalidPrimaryTypeError` if you pass the original object.

**Choosing the wallet directory.** `verify-tron-privy-typed-data` and `compare-sign-consistency` default to `/tmp/test-wallet`. Set `AGENT_WALLET_DIR` to the directory containing your test configuration.

When using wallet-cli 4.16.0 on Nile, set `domain.chainId` to `3448148188` in the typed message before running `wallet-cli-sign` or `tron-sign-and-broadcast`. The example files specify `1` and `728126428` respectively, so the CLI returns `chain_id_mismatch` on Nile. `tron-sign-and-broadcast` also sets `dir` to `/tmp/test-wallet`. To use your configured wallet directory, remove that `dir` option. [Reviewed example files](https://github.com/BofAI/agent-wallet/tree/902293d3ccd06a82789150f252fee6314dfe81a8/packages/typescript/examples).

:::tip TRON transfers through wallet-cli
The optional `signAndBroadcast()` helper builds, signs, and broadcasts a TRON transfer. `wait: true` adds polling by the SDK after the broadcast call. Review [wallet-cli 4.16.0 broadcast compatibility](./SDK-Guide.md#tron-broadcast-compatibility) before using this helper. Mainnet (`tron:728126428`) requires `confirmMainnet: true`.
:::

---

## Next Steps

- Prefer the command line? → [CLI Reference](./CLI-Reference.md)
- Building your own agent? → [SDK Guide](./SDK-Guide.md)
- Learn how x402 and Agent-wallet work together → [x402 Introduction](../../x402/index.md)
- Common questions → [FAQ](../FAQ.md)
