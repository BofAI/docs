# SDK Guide

You've tried the CLI and can sign from the command line. Now you want signing inside your own code — an MCP Server, an automation script, an AI agent workflow.

This page shows you how. By the end, you'll be able to resolve a wallet, read its address, and sign transactions and EIP-712 / TIP-712 typed data with the `@bankofai/agent-wallet` 3.x TypeScript SDK.

:::tip New here?
Start with the [Quick Start](../QuickStart.md) to create a wallet. Point the SDK and CLI at the same wallet directory to use the same `wallets_config.json`. Leave `AGENT_WALLET_DIR` unset for the default directory. In 3.0.0 an explicitly empty value makes the CLI use the working directory while the SDK uses `~/.agent-wallet`.
:::

:::note Python SDK
Agent-wallet 3.x is TypeScript only. The Python package `bankofai-agent-wallet` on PyPI stopped at 2.4.0 and follows the 2.x model (`local_secure`, master password, `sign_message`); it does not support the `wallet_cli` type or the 3.x signing results described here.
:::

---

## Step 1: Install

### SDK version requirements {#sdk-version-requirements}

As of November 26, 2026, npm has published versions **3.0.0** and **3.1.0-beta.1**. [npm release tags](https://registry.npmjs.org/@bankofai%2fagent-wallet).

| Version | Availability | Node.js declared by the SDK | Zod used by the SDK |
| :--- | :--- | :--- | :--- |
| `3.0.0` | npm `latest` | `>=18.0.0` | `^3.22.0` |
| `3.1.0-beta.1` | npm `beta` | `^22.23.4 \|\| ^24.22.1 \|\| >=26.12.1` | `^4.6.6` |
| `3.1.0` | Merged into `main`, npm publication pending | `^22.23.4 \|\| ^24.22.1 \|\| >=26.12.1` | `^4.6.6` |

When using wallet-cli 4.16.0, use one of the patched Node.js versions in the 3.1 rows. Agent Wallet 3.1 also checks the full version and rejects prereleases with `unsupported_runtime` when it launches the wallet-cli JavaScript entrypoint with the current Node.js executable. When it runs an executable from `PATH`, that executable uses its own runtime. Agent Wallet 3.0.0 checks Node.js 20+ for the JavaScript entrypoint.

Check the active runtime before installing.

```bash
node -v
```

:::tip Install / Upgrade Node.js

We recommend using [nvm](https://github.com/nvm-sh/nvm) to manage Node.js versions:

```bash
# Install nvm (skip if already installed)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# Reload shell config
source ~/.bashrc   # or source ~/.zshrc

# Install and switch to the current Node.js LTS
nvm install --lts
nvm use --lts
```

You can also download the **LTS** installer directly from [nodejs.org](https://nodejs.org).

:::

**Install the SDK**

```bash
npm install @bankofai/agent-wallet
```

The package ships both ESM and CommonJS builds. With Agent Wallet 3.0.0 and TypeScript 5.9 in `module: "Node16"` mode, a static import from a CommonJS file can fail with `TS1479`. Version 3.0.0 points TypeScript at ESM declarations for all three public entry points. Use a dynamic import inside an async function, such as `const { resolveWallet } = await import("@bankofai/agent-wallet")`, or use an ESM source file (`.mts`) for the static import.

The `wallet_cli` signing backend and the TRON helpers in `/integrations/wallet-cli` both run wallet-cli. Install the optional peer dependency in your project, or provide a compatible CLI executable.

```bash
npm install '@tron-walletcli/wallet-cli@^4.13.0'
```

### Upgrading an SDK integration to 3.1 {#upgrade-sdk-to-31}

To test the published prerelease, install Agent Wallet and a matching Zod version for your own schemas.

```bash
npm install @bankofai/agent-wallet@3.1.0-beta.1 'zod@^4.6.6'
```

If your app supplies `WalletCliClient.run(..., { dataSchema, ... })`, construct `dataSchema` with Zod 4. For a string-keyed record, use `z.record(z.string(), z.unknown())`. `run()` returns the schema’s parsed output in `result.data`. A successful CLI envelope whose data fails validation raises `WalletCliExecutionError` with `code: "contract_mismatch"`. The core wallet methods `signTransaction()` and `signTypedData()` and the `wallets_config.json` format keep their 3.0 contracts.

The 3.1 packages provide matching TypeScript declarations for ESM and CommonJS at the root, `/advanced`, and `/integrations/wallet-cli` entry points. The dependency update uses viem `^2.54.2`. The reviewed source lockfile resolves `ws` to **8.21.0**.

To try the merged 3.1.0 source, go to `packages/typescript` in a checkout of the reviewed commit and run `pnpm install --frozen-lockfile` followed by `pnpm build`. That checkout also updates the Vitest toolchain to **4.1.12** and applies pnpm dependency overrides. [Reviewed source](https://github.com/BofAI/agent-wallet/tree/902293d3ccd06a82789150f252fee6314dfe81a8/packages/typescript)

---

## Step 2: Choose Where the Key Comes From

`resolveWalletProvider()` and `resolveWallet()` check the following sources in order.

1. **Wallet config (recommended).** If `wallets_config.json` in the wallet directory (`dir` option → `AGENT_WALLET_DIR` → `~/.agent-wallet`) contains at least one wallet, a `ConfigWalletProvider` is used. It handles every wallet type the CLI can create: `wallet_cli`, `privy`, and `raw_secret`.
2. **Environment fallback.** If the file is missing or contains an empty wallet list, the SDK uses `EnvWalletProvider`. An unreadable or invalid configuration throws an error.

There is no password to export: `wallet_cli` credentials come from the exec script or value saved in the wallet config, and `privy` credentials are saved there too.

### Environment Variable Fallback {#environment-variable-fallback}

In isolated tests, set one of the two credentials below. In CI, inject the chosen variable from the job’s secrets. For a local test, enter the credential at the Bash prompt and start the application from the same shell.

**Disposable test private key**

```bash
IFS= read -r -s -p 'Test private key: ' AGENT_WALLET_PRIVATE_KEY && export AGENT_WALLET_PRIVATE_KEY && printf '\n'
```

**Test wallet mnemonic**

```bash
IFS= read -r -s -p 'Test wallet mnemonic: ' AGENT_WALLET_MNEMONIC && export AGENT_WALLET_MNEMONIC && printf '\n'
```

:::danger Plaintext key
This reads your private key in plaintext from the environment. Only use it in fully isolated test environments with throwaway keys. Setting both variables at once is an error.
:::

### Environment Variable Reference

| Variable | Purpose | Used by |
| :--- | :--- | :--- |
| `AGENT_WALLET_DIR` | Wallet directory (default `~/.agent-wallet`) | Wallet config |
| `AGENT_WALLET_WALLET_CLI_PATH` | Executable or JavaScript entrypoint. The default client checks this path first, then the installed peer package, then `wallet-cli` on `PATH`. | `wallet_cli` wallets and TRON CLI helpers |
| `AGENT_WALLET_PRIVATE_KEY` | Plaintext private key (hex) | Env fallback — choose one |
| `AGENT_WALLET_MNEMONIC` | Plaintext mnemonic phrase | Env fallback — choose one |
| `AGENT_WALLET_MNEMONIC_ACCOUNT_INDEX` | Mnemonic account index (default `0`) | Env fallback |

The env fallback is only consulted when the wallet config has no wallets. The 2.x names `TRON_PRIVATE_KEY`, `TRON_MNEMONIC`, `TRON_ACCOUNT_INDEX` and `AGENT_WALLET_PASSWORD` are no longer read.

---

## Usage Examples

### Networks

Every `network` option takes an exact canonical CAIP-2 string: `eip155:<chainId>` (e.g. `eip155:1`, `eip155:56`, `eip155:97`) or `tron:<chainId>` (`tron:728126428` mainnet, `tron:3448148188` Nile, `tron:2494104990` Shasta). Aliases such as `tron:nile`, `tron:mainnet`, bare `tron` / `eip155`, hex TRON ids, and case or whitespace variants throw a `NetworkError`.

The chain ID must contain 1 to 32 decimal digits and start with `1` through `9`. For example, `eip155:1` is valid. `eip155:01` and `tron:0` raise a `NetworkError`.

`raw_secret`, env-fallback and `wallet_cli` wallets **require** a network — it selects the EVM or TRON signer (and, for a mnemonic, the derivation path `m/44'/60'/0'/0/{index}` or `m/44'/195'/0'/0/{index}`). `privy` wallets may omit it.

Run `wallet-cli networks -o json` to see the networks available in your installation. The `wallet_cli` adapter checks the network ID, family and chain ID. For EVM, a chain ID above `9007199254740991` raises a `NetworkError` before the adapter looks up the network. For example, wallet-cli added built-in support for Base Mainnet (`eip155:8453`) and Base Sepolia (`eip155:84532`) in 4.14.0. A network missing from the installed version’s list raises `network_mismatch`.

### Resolve a Wallet {#resolve-a-wallet}

Use `resolveWallet({ network })` when your application accepts the configured default or the environment fallback. With a configuration file, the SDK selects the active wallet, or the first configured wallet if none is active.

```typescript
import { resolveWallet } from "@bankofai/agent-wallet";

const wallet = await resolveWallet({ network: "tron:3448148188" });
console.log(await wallet.getAddress());
```

When an operation requires a particular wallet ID, check the provider first. An environment-only provider ignores the `walletId` option passed to `resolveWallet()`. The following example requires the configured `agent_small` wallet on BSC Testnet.

```typescript
import { ConfigWalletProvider, resolveWalletProvider } from "@bankofai/agent-wallet";

const provider = resolveWalletProvider({ network: "eip155:97" });
if (!(provider instanceof ConfigWalletProvider)) {
  throw new Error("Configure agent_small in Agent Wallet first");
}
const wallet = await provider.getWallet("agent_small");
console.log(await wallet.getAddress());
```

Both resolution functions accept `dir` to choose the Agent Wallet configuration directory.

### The `Wallet` Interface

```typescript
interface Wallet {
  getAddress(): Promise<string>;
  signTransaction(payload: TransactionPayload, options?: SignOptions): Promise<SignedTransactionArtifact>;
}

interface Eip712Capable {
  signTypedData(data: Record<string, unknown>, options?: SignOptions): Promise<string>;
}

type SignOptions = {
  authorizationSignature?: string; // forwarded to Privy as privy-authorization-signature
  signal?: AbortSignal;            // cancels a wallet-cli signing subprocess
};
```

- `signTransaction` returns a typed artifact: `{ family: "evm", rawTransaction }` (hex **without** `0x`) or `{ family: "tron", transaction }` (the transaction object with `txID` and `signature` attached). Branch on `family` — don't parse strings.
- `signTypedData` returns a hex signature **without** the `0x` prefix. It lives on the separate `Eip712Capable` interface; check for it before calling (all three built-in wallet types implement it).
- There is no `signMessage` or `signRaw` in 3.x.

### Sign a Transaction

The functions below sign transactions that your application has already built and reviewed. Each passes a testnet ID to `resolveWallet` and uses the default wallet selected by the configuration or environment. To require a dedicated test wallet, select its ID using the [configured wallet example](#resolve-a-wallet) and check its address before signing. For building and broadcasting, see the [SDK Cookbook](./SDK-Cookbook.md).

#### TRON Transaction

Review the transaction returned by TronGrid before signing. The example computes SHA-256 over the bytes of `raw_data_hex` and checks any supplied `txID`. In Agent Wallet 3.0.0, `raw_secret`, environment-backed wallets and `privy` use a supplied, well-formed transaction ID. Keep the full `raw_data` as well when using `wallet_cli`. For a check that the encoded transfer matches the intended addresses and amount, see the [TRX transfer example](./SDK-Cookbook.md#tron-transfer).

```typescript
import { createHash } from "node:crypto";
import { resolveWallet, type TronTransactionPayload } from "@bankofai/agent-wallet";

export async function signNileTransaction(unsignedTx: TronTransactionPayload) {
  const raw = unsignedTx.raw_data_hex?.replace(/^0x/i, "");
  if (!raw || !/^(?:[0-9a-f]{2})+$/i.test(raw)) {
    throw new Error("Expected complete hexadecimal bytes in raw_data_hex");
  }
  const txID = createHash("sha256").update(Buffer.from(raw, "hex")).digest("hex");
  if (unsignedTx.txID !== undefined && (
    typeof unsignedTx.txID !== "string" || unsignedTx.txID.replace(/^0x/i, "").toLowerCase() !== txID
  )) {
    throw new Error("Transaction ID does not match raw_data_hex");
  }
  const wallet = await resolveWallet({ network: "tron:3448148188" });
  const signed = await wallet.signTransaction({ ...unsignedTx, raw_data_hex: raw, txID });
  if (signed.family !== "tron") throw new Error("Expected a TRON transaction");
  return signed.transaction;
}
```

#### EVM Transaction (BSC, Ethereum, etc.)

For a legacy BSC Testnet transfer, supply the sender’s pending nonce, estimated gas, and gas price from that network. Pass `value` in wei and `gasPrice` in wei per gas.

```typescript
import { resolveWallet } from "@bankofai/agent-wallet";

type BscTestTransfer = {
  to: string;
  value: bigint;
  nonce: number;
  gas: bigint;
  gasPrice: bigint;
};

export async function signBscTestTransfer({ to, value, nonce, gas, gasPrice }: BscTestTransfer) {
  const wallet = await resolveWallet({ network: "eip155:97" });
  const signed = await wallet.signTransaction({ to, value, nonce, gas, gasPrice, chainId: 97 });
  if (signed.family !== "evm") throw new Error("Expected an EVM transaction");
  return "0x" + signed.rawTransaction;
}
```

`wallet_cli` wallets additionally reject a `chainId` that doesn't match the wallet's network, already-signed payloads, and EIP-4844 / EIP-7702 transactions.

Build the transaction from the transfer fields the caller reviewed. Agent Wallet 3.0.0’s local EVM signer uses the transaction’s `chainId`. The Privy adapter also accepts a `transaction` wrapper and a `chain_id` field, which can take precedence over the top-level `chainId`.

### Sign EIP-712 Typed Data

This example signs an EIP-712 message containing the wallet address on BSC Testnet. For an x402 payment, use the domain, types, and message defined by the selected payment scheme.

```typescript
import { resolveWallet, type Eip712Capable, type Wallet } from "@bankofai/agent-wallet";

function supportsTypedData(wallet: Wallet): wallet is Wallet & Eip712Capable {
  return "signTypedData" in wallet && typeof wallet.signTypedData === "function";
}

export async function signAccountCheck() {
  const wallet = await resolveWallet({ network: "eip155:97" });
  if (!supportsTypedData(wallet)) throw new Error("Wallet cannot sign typed data");
  return wallet.signTypedData({
    types: {
      EIP712Domain: [
        { name: "name", type: "string" },
        { name: "chainId", type: "uint256" },
      ],
      AccountCheck: [{ name: "account", type: "address" }],
    },
    primaryType: "AccountCheck",
    domain: { name: "Agent Wallet SDK example", chainId: 97 },
    message: { account: await wallet.getAddress() },
  });
}
```

If you use Privy and will verify or reuse the same EIP-712 object, call `wallet.signTypedData(structuredClone(typedData))`. The 3.0.0 Privy adapter renames `primaryType` to `primary_type` on its input. Passing a copy preserves the original for another signer or verifier.

---

### Manage Multiple Wallets

Use `listWallets()` to list the configured IDs and see which wallet is active. With a configuration provider, `getWallet(id, network)` selects a signer for one operation. Calling `setActive(id)` also saves the selection to disk as the default for that directory.

```typescript
import { ConfigWalletProvider, resolveWalletProvider } from "@bankofai/agent-wallet";

const provider = resolveWalletProvider({ network: "eip155:97" });
if (provider instanceof ConfigWalletProvider) {
  for (const [id, config, isActive] of provider.listWallets()) {
    console.log(id, config.type, isActive ? "*" : "");
  }
}
```

A `ConfigWalletProvider` reads the file when you construct it. After another process runs `agent-wallet use`, create a new provider and get its active wallet to pick up the change. In 3.0.0, `setActive()` writes the provider’s entire cached configuration. If another process has since added a wallet, calling `setActive()` on the older provider can remove that wallet’s entry from disk. Serialize changes to the same directory and construct the provider after the preceding writer finishes.

If `setActive()` throws while saving, discard that provider before signing. In 3.0.0 it changes the active ID in memory before writing the file. After a write failure, a fresh provider reads the persisted selection. Fix the write error and confirm the intended wallet ID and address before resuming.

For a `wallet_cli` entry with no `params.account`, obtaining the adapter leaves the underlying account unselected. The adapter looks up the CLI’s active account when it first needs an identity to return an address or sign. It caches the first successful lookup. To bind the operation to a specific account, configure its account ID and compare `await wallet.getAddress()` with the expected address.

---

### Error Handling

The SDK's typed errors extend `WalletError`. A few setup and input failures are thrown as plain `Error` instead: no wallet source found (no configured wallets and no `AGENT_WALLET_PRIVATE_KEY` / `AGENT_WALLET_MNEMONIC`), both of those env vars set at once, a malformed private key, or an invalid `AGENT_WALLET_MNEMONIC_ACCOUNT_INDEX`. This helper returns the signed transaction on success. On failure it logs a diagnostic for recognized errors and propagates the original error to the caller.

```typescript
import {
  WalletNotFoundError,
  NetworkError,
  SigningError,
  WalletCliNotFoundError,
  WalletCliExecutionError,
  type WalletProvider,
  type TransactionPayload,
} from "@bankofai/agent-wallet";

export async function signWithDiagnostics(provider: WalletProvider, unsignedTx: TransactionPayload) {
  try {
    const wallet = await provider.getActiveWallet();
    return await wallet.signTransaction(unsignedTx);
  } catch (e) {
    if (e instanceof WalletNotFoundError) {
      console.error("Wallet not found — check the wallet id");
    } else if (e instanceof NetworkError) {
      console.error("Invalid or mismatched network — use canonical CAIP-2, e.g. tron:3448148188");
    } else if (e instanceof WalletCliNotFoundError) {
      console.error("wallet-cli is not installed or not on PATH");
    } else if (e instanceof WalletCliExecutionError || e instanceof SigningError) {
      console.error("Signing failed:", e.message);
    }
    throw e;
  }
}
```

Error type hierarchy (all exported from the package root):

```
WalletError
├── WalletNotFoundError              # Specified wallet id not found (or no wallets configured)
├── DecryptionError                  # Kept for compatibility; not thrown by 3.x wallet types
├── InsufficientBalanceError         # Not thrown by the SDK; for your own code
├── SigningError                     # Signing operation failed or payload rejected
├── NetworkError                     # Non-canonical or mismatched network
├── UnsupportedOperationError        # Operation not supported by this wallet
└── ExternalSignerError
    ├── ExternalSignerConfigError
    │   ├── PrivyConfigError
    │   └── WalletCliConfigError
    ├── ExternalSignerExecutionError
    │   ├── PrivyRequestError
    │   ├── PrivyRateLimitError
    │   ├── PrivyAuthError
    │   └── WalletCliExecutionError
    │       └── WalletCliSubmittedTransactionError
    ├── ExternalSignerUsageError
    │   └── WalletCliUsageError
    └── ExternalSignerNotFoundError
        └── WalletCliNotFoundError
```

`WalletCliExecutionError` and `WalletCliUsageError` carry a `code`. Codes raised by agent-wallet itself: `capability_missing` (the wallet-cli executable cannot sign this family; an account without an address for the family raises `contract_mismatch`), `network_mismatch` (network unknown to wallet-cli; checked after the capability), `contract_mismatch`, `unsupported_version`, `unsupported_runtime`, `migration_required` / `migration_completed` / `migration_cancelled`, `timeout`, `aborted`, `spawn_error`, `stdin_write`, `output_limit`, `status_query_failed`, and `internal_error` when wallet-cli's failure envelope has an empty `code` (an envelope with no `code` at all raises `contract_mismatch`). When wallet-cli returns a failure envelope, its own code is passed through unchanged (for example `account_not_found`, `auth_failed`): exit `2` becomes `WalletCliUsageError`, exit `1` becomes `WalletCliExecutionError`. A `wallet_cli` transaction whose `chainId` does not match `-n` is rejected with `SigningError`, not `NetworkError`.

:::tip Don't auto-retry wallet-cli timeouts
If the wallet-cli subprocess times out while building or signing, `signAndBroadcast()` throws `WalletCliExecutionError` with code `timeout`. If the `exec` script that supplies the signing password times out, the SDK throws `ExternalSignerConfigError` without a `code` field. Both happen before broadcast.

If the broadcast subprocess times out, the helper returns `{ txId, stage: 'timeout' }` when it can recover the ID from the signed or unsigned transaction. Otherwise it throws the original `WalletCliExecutionError` with code `timeout`.

With `wait: true`, a status query that fails after broadcast throws `WalletCliSubmittedTransactionError` with the original `txId`. A query that times out carries code `timeout`. Check the original transaction by ID or in the sending account’s history before retrying.
:::

### TRON broadcast compatibility with wallet-cli 4.16.0 {#tron-broadcast-compatibility}

`broadcast()` and `signAndBroadcast()` use the optional TRON integration. With wallet-cli 4.16.0, `tx broadcast` waits for confirmation by default. In Agent Wallet 3.0.0, 3.1.0-beta.1, and the reviewed 3.1.0 source, `blockNumber` is optional in the broadcast response. When present, it must be a string. A numeric `blockNumber` from the CLI can therefore raise `contract_mismatch` after the transaction was already submitted.

When `signAndBroadcast()` successfully parses the broadcast response and `wait` is omitted or `false`, it returns `{ txId, stage: 'submitted' }` even if the CLI already observed an on-chain success or failure. Use `getTxStatus(client, txId, network)` on the same network to check inclusion. For a contract call such as a TRC-20 transfer, it can report `confirmed` before the node reports the execution result. This also applies to SDK polling with `wait: true`. Call `getTxInfo(client, txId, network)` and inspect `data.info.receipt.result` in the returned envelope. With wallet-cli 4.16.0, the summary `data.status` can be `success` even when `data.info` is empty or the contract result is `DEFAULT`. If execution remains unknown, retain the original transaction ID for follow-up.

In Agent Wallet 3.0.0, TypeScript types the `data` from `getTxInfo()` as `unknown`. A top-level `data.info.result` of `FAILED` takes precedence even if the nested receipt says `SUCCESS`.

```typescript
import type { WalletCliClient } from "@bankofai/agent-wallet/advanced";
import { getTxInfo } from "@bankofai/agent-wallet/integrations/wallet-cli";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function readContractExecution(client: WalletCliClient, txId: string, network: string) {
  const { data } = await getTxInfo(client, txId, network);
  if (!isRecord(data) || !isRecord(data.info)) return "unknown";
  const info = data.info;
  if (info.result === "FAILED") return "failed";
  const result = isRecord(info.receipt) ? info.receipt.result : undefined;
  if (result === "SUCCESS") return "success";
  if (typeof result === "string" && result !== "" && result !== "DEFAULT") return "failed";
  return "unknown";
}
```

With `wait: true`, the CLI waits for confirmation during the broadcast call. The SDK starts its own polling clock once that call returns. Before each status query, the SDK checks the deadline set by `waitTimeoutMs`. If the deadline has been reached, it returns `{ txId, stage: 'timeout' }`. A query already in progress can still return `confirmed` or `failed` after the deadline. If the query finds no final status, the SDK waits the full three seconds before checking the deadline again. [Wallet CLI transaction results](/wallet-cli/command-reference/#tron-transaction-execution).

### Advanced Entry Points

| Import path | Contents |
| :--- | :--- |
| `@bankofai/agent-wallet` | `resolveWallet`, `resolveWalletProvider`, `ConfigWalletProvider`, `EnvWalletProvider`, `Network`, `WalletType`, `loadConfig` / `saveConfig`, types and errors |
| `@bankofai/agent-wallet/advanced` | Low-level adapters and clients (`EvmSigner`, `TronSigner`, `RawSecretSigner`, `PrivyAdapter`, `WalletCliAdapter`, `PrivyClient`, `WalletCliClient`), secret providers (`ExecSecretProvider`, `StaticSecretProvider`) |
| `@bankofai/agent-wallet/advanced` (continued) | Also `LocalSigner`, the config resolvers (`ExternalSignerConfigResolver`, `PrivyConfigResolver`, `WalletCliConfigResolver`), `resolveSecret` / `isSecretRef` / `DEFAULT_EXEC_TIMEOUT_MS` / `DEFAULT_SECRET_STDOUT_LIMIT` / `DEFAULT_SECRET_STDERR_LIMIT`, `defaultSecretProviderFactory`, and `parseWalletCliNetwork` / `assertTronWalletCliNetwork` |
| `@bankofai/agent-wallet/integrations/wallet-cli` | TRON-only helpers that use wallet-cli for build / broadcast / status: `signAndBroadcast`, `buildTransfer`, `broadcast`, `getTxStatus`, `getBalance`, `getTxInfo` |

---

## Next Steps

- Prefer the command line? → [CLI Reference](./CLI-Reference.md)
- Looking for ready-made code? → [SDK Cookbook](./SDK-Cookbook.md)
- Understand Agent-wallet's design → [Introduction](../Intro.md)
- Common questions → [FAQ](../FAQ.md)
