# CLI Reference

A complete reference for every `agent-wallet` 3.x command. Whether you're reviewing the basics or configuring automation scripts, you'll find the answer here.

:::tip Just getting started?
If you haven't created a wallet yet, head to [Quick Start](../QuickStart.md) first.
:::

```
Usage: agent-wallet <command> [options]

Commands:
  start             Quick setup: init + configure wallet
  add               Add a wallet configuration
  list              List all configured wallets
  use [id]          Set the active wallet
  inspect <id>      Show wallet details
  resolve-address [id]  Resolve wallet addresses
  remove [id]       Remove a wallet
  sign              Sign transactions or typed data
  reset             Delete all wallet data
```

Every command accepts `--dir, -d <path>` and `--help, -h`. Run `agent-wallet start wallet_cli -h` for help linking an account. In 3.0.0, help for `remove` and `reset` omits their `-y` / `--yes` option.

:::caution Removed in 3.0
`init`, `change-password`, `sign msg`, the `local_secure` wallet type, and the `-p/--password` and `--save-runtime-secrets` flags no longer exist; `-g/--generate` is still parsed but ignored — 3.x does not generate keys. Agent-wallet 3.x has no master password and does not generate keys.
:::

---

## Basic Commands

### `agent-wallet start` (Create a Wallet and Make It Active)

```bash
agent-wallet start                       # interactive: choose a wallet type
```

Creates the wallet directory if needed, adds one wallet, and makes it the **active** wallet. If wallets already exist, `start` first asks whether to `add` another or `exit`; pass `--override` to skip that question.

For unattended setup, name the wallet type, pass a new wallet ID with `-w`, and supply the credentials for that type. Use `--override` when the directory already contains wallets. If the ID already exists, `start` exits with status 1 and keeps the existing entry. To select an existing wallet, run `agent-wallet use <id>`.

| Option | Applies to | Description |
| :--- | :--- | :--- |
| `-w, --wallet-id <id>` | all | Wallet ID to create. Prompt defaults: `default_raw`, `default_privy`, `default_cli` |
| `--override` | `start` only | Skip the "already initialized" prompt when wallets already exist |
| `-k, --private-key <hex>` | `raw_secret` | Import a hex private key |
| `-m, --mnemonic <words>` | `raw_secret` | Import a BIP-39 mnemonic |
| `-mi, --mnemonic-index <n>` | `raw_secret` | Address index used with `-m`. Use a decimal integer from `0` to `2147483647`. Defaults to `0` when omitted. |
| `--derive-as <profile>` | `raw_secret` | `eip155` or `tron`; answers the mnemonic derivation prompt (3.0.0 checks the value but does not store it, so it does not change the derived addresses) |
| `--app-id <id>` | `privy` | Privy app ID |
| `--app-secret <secret>` | `privy` | Privy app secret (plaintext; prefer `--app-secret-exec`) |
| `--app-secret-exec <path>` | `privy` | Executable that prints the Privy app secret |
| `--privy-wallet-id <id>` | `privy` | Existing Privy wallet ID |
| `--account <account>` | `wallet_cli` | Existing wallet-cli account ID or label. If omitted in a terminal, the CLI prompts for an account. Press Enter to use wallet-cli’s active account. Non-interactive runs use the active account when this option is omitted. |
| `--cli-password-exec <path>` | `wallet_cli` | Executable that prints the wallet-cli keystore password |
| `-d, --dir <path>` | all | Wallet directory |

#### `wallet_cli` wallets

Link an existing [wallet-cli](../../wallet-cli/quickstart.md) account by label or ID. Replace `<account-id>` with the `data.accountId` for the address you verified. A software account created with `wallet-cli create` can sign for both TRON and EVM. You can also link a watch-only account and resolve its public address. Signing with that account fails with `watch-only account cannot sign`.

```bash
agent-wallet start wallet_cli \
  --wallet-id my_cli_wallet \
  --account '<account-id>' \
  --cli-password-exec /absolute/path/to/fetch-password.sh
```

- Requires `@tron-walletcli/wallet-cli` `>=4.13.0 <5.0.0`. Agent-wallet looks for it in this order: `AGENT_WALLET_WALLET_CLI_PATH`, a copy installed as a local package dependency alongside Agent-wallet, then `wallet-cli` on your `PATH`. If it is missing, the command prints install guidance and exits 1.
- The account is checked with wallet-cli **before** any password is collected; the canonical account ID is saved, so later changes to wallet-cli's active account don't affect this wallet.
- Use `--cli-password-exec` or the interactive prompt. The CLI rejects `--cli-password`, but a password typed as an argument can still be recorded in shell history or exposed in the process list. Without `--cli-password-exec`, an interactive prompt offers `direct` (stored as plaintext in `wallets_config.json`, mode `0600`) or `exec`.

#### Privy wallets {#privy-wallets}

Links an existing [Privy](https://privy.io) server wallet. No private key is stored on your disk; signing calls Privy's API, so it needs network access.

In the shell that runs this example, set `PRIVY_APP_ID` and `PRIVY_WALLET_ID` to the IDs from Privy. Set `PRIVY_SECRET_SCRIPT` to the absolute path of the executable that prints the app secret. The shell passes these values to the CLI flags below.

```bash
agent-wallet start privy -w default_privy \
  --app-id "${PRIVY_APP_ID:?Set PRIVY_APP_ID}" \
  --app-secret-exec "${PRIVY_SECRET_SCRIPT:?Set PRIVY_SECRET_SCRIPT}" \
  --privy-wallet-id "${PRIVY_WALLET_ID:?Set PRIVY_WALLET_ID}"
```

`start` reports success after saving the local configuration. Run `agent-wallet resolve-address default_privy` to look up the address through Privy and compare it with the wallet you intended to link.

#### `raw_secret` wallets

:::danger Avoid `raw_secret` for real funds
This type stores your private key or mnemonic **unencrypted** in `wallets_config.json` — any program with file system access can read it. Only use it with throwaway keys in isolated test environments.
:::

Run the command, choose private key or mnemonic, and enter the test credential at the hidden terminal prompt. Values passed with `-k` or `-m` appear in process arguments.

```bash
agent-wallet start raw_secret -w default_raw
```

For a scripted mnemonic import, validate `--mnemonic-index` before calling `start` or `add`. In 3.0.0, `1.5` can be saved successfully and then prevent every wallet in that file from loading. An index of `2147483648` also saves successfully but fails at address derivation. There is no BIP-39 passphrase option. A wallet originally derived with an additional passphrase will produce different addresses here.

### `agent-wallet add` (Add Another Wallet)

```bash
agent-wallet add
```

Same subcommands and options as `start` (except `--override`). The new wallet becomes active only if no wallet was active before; switch with `use`.

### `agent-wallet sign` (Core Signing Operations)

The CLI selects a wallet from `wallets_config.json`. Pass `-w <wallet-id>` or set the active wallet with `agent-wallet use`. The environment-only fallback through `AGENT_WALLET_PRIVATE_KEY` is available to the SDK’s `resolveWallet()`. CLI signing requires a configured wallet.

```text
agent-wallet sign tx '<json>' -n <network> [-w <wallet-id>]
agent-wallet sign typed-data '<json>' -n <network> [-w <wallet-id>]
```

| Option | Short | Description |
| :--- | :--- | :--- |
| `--network` | `-n` | Canonical CAIP-2 network: `eip155:<chainId>` or `tron:<chainId>`. **Required for `raw_secret` and `wallet_cli`.** Optional for `privy` (EVM transactions use the payload's `chainId`), but must be canonical if given |
| `--wallet-id` | `-w` | Wallet to sign with (defaults to the active wallet) |
| `--dir` | `-d` | Wallet directory |

Use `tron:728126428` for TRON Mainnet, `tron:3448148188` for Nile, `tron:2494104990` for Shasta, or `eip155:97` for BSC Testnet. The chain ID must contain 1 to 32 decimal digits and start with `1` through `9`. For example, `eip155:1` is valid. `eip155:01` and `tron:0` raise a `NetworkError`. For a `wallet_cli` wallet, check the ID with `wallet-cli networks -o json`. [SDK network parameters](./SDK-Guide.md#networks).

**Sign a Nile transaction.** Obtain the unsigned transaction from the Nile node, review the transfer, and save it as `unsigned-nile.json`. Keep its complete `raw_data`, `raw_data_hex`, and matching `txID`. With a `wallet_cli` wallet, Agent Wallet 3.0.0 passes this JSON to wallet-cli 4.16.0 for offline signing. The `-n` option selects the signing network. To verify that the transaction’s reference block belongs to Nile, check it against a Nile node. Before signing, this example checks the expiration time and compares `txID` with the SHA-256 hash of the bytes in `raw_data_hex`.

```bash
nile_tx=$(node -e '
  const json = require("node:fs").readFileSync("unsigned-nile.json", "utf8");
  const tx = JSON.parse(json);
  const expiration = tx?.raw_data?.expiration;
  if (!Number.isSafeInteger(expiration) || expiration <= Date.now()) {
    throw new Error("Transaction expiration is missing, invalid or in the past. Rebuild the transaction.");
  }
  const raw = tx.raw_data_hex;
  if (typeof raw !== "string" || !/^(?:[0-9a-f]{2})+$/i.test(raw)) {
    throw new Error("Expected complete hexadecimal bytes in raw_data_hex");
  }
  const id = require("node:crypto").createHash("sha256").update(Buffer.from(raw, "hex")).digest("hex");
  if (typeof tx.txID !== "string" || tx.txID.toLowerCase() !== id) {
    throw new Error("Transaction ID does not match raw_data_hex");
  }
  process.stdout.write(json);
') && agent-wallet sign tx "$nile_tx" -n tron:3448148188
```

**Sign a BSC Testnet transaction.** Save the reviewed legacy BNB transfer as `unsigned-bsc.json`. This example accepts only six fields: the recipient `to`, numeric `chainId: 97`, the sender’s pending `nonce`, `gas`, `gasPrice`, and `value` in wei.

Use the JSON number `0` for zero quantities. The Agent Wallet 3.0.0 `raw_secret` signer encodes the strings `"0"` and `"0x0"` as noncanonical RLP integers. Use a hex string such as `"0x20000000000001"` for `value` or `gasPrice` above JavaScript’s safe integer range. The JSON number `9007199254740993` rounds to `9007199254740992` during parsing, and the Privy adapter forwards the rounded value.

Both `raw_secret` and Privy use the chain ID in the transaction. Before signing, this example checks the chain ID, address format and quantities, and rejects extra fields such as `chain_id` and a nested `transaction`. To work with the ethers parser used by wallet-cli, the example also limits `nonce` to JavaScript’s safe integer range. Use the node’s gas estimate. A simple transfer needs at least `21000` gas.

```bash
bsc_tx=$(node -e '
  const json = require("node:fs").readFileSync("unsigned-bsc.json", "utf8");
  const tx = JSON.parse(json, (key, value, context) => {
    if (typeof value === "number" && context?.source && !/^[0-9]+$/.test(context.source)) {
      throw new Error("Use unsigned integer notation for " + key);
    }
    return value;
  });
  const maxUint256 = (1n << 256n) - 1n;
  const limits = {
    nonce: [0n, BigInt(Number.MAX_SAFE_INTEGER)],
    gas: [21_000n, (1n << 64n) - 1n],
    gasPrice: [0n, maxUint256],
    value: [0n, maxUint256],
  };
  const fields = ["chainId", "to", ...Object.keys(limits)];
  if (tx?.chainId !== 97 || Object.keys(tx).some(key => !fields.includes(key)) ||
      typeof tx.to !== "string" || !/^0x[0-9a-fA-F]{40}$/.test(tx.to)) {
    throw new Error("Expected a legacy BSC Testnet transfer with numeric chainId 97");
  }
  for (const [key, [min, max]] of Object.entries(limits)) {
    const q = tx[key];
    const integer = Number.isSafeInteger(q) && q >= 0;
    const encoded = typeof q === "string" && /^(?:0x[1-9a-fA-F][0-9a-fA-F]{0,63}|[1-9][0-9]{0,77})$/.test(q);
    if (!integer && !encoded) throw new Error("Missing or invalid quantity " + key);
    const n = BigInt(q);
    if (n < min || n > max) throw new Error("Quantity out of range: " + key);
  }
  process.stdout.write(json);
') && agent-wallet sign tx "$bsc_tx" -n eip155:97
```

#### Sign an EIP-712 message on BSC Testnet {#test-message}

When signing typed data supplied by another application, check `domain.chainId` against the approved network. With `raw_secret` in 3.0.0, the signature covers the supplied domain even if `-n` specifies a different EVM chain.

```bash
agent-wallet sign typed-data '{
  "types": {
    "EIP712Domain": [{"name":"name","type":"string"},{"name":"chainId","type":"uint256"}],
    "Message": [{"name":"contents","type":"string"}]
  },
  "primaryType": "Message",
  "domain": {"name":"Agent Wallet CLI example","chainId":97},
  "message": {"contents":"Check testnet signing"}
}' -n eip155:97
```

The TRON command prints `Signed tx:` followed by the signed transaction JSON. The EVM command prints the same prefix followed by the raw transaction without `0x`. A typed-data signature starts with `Signature:` followed by the hex signature without `0x`.

:::note No message signing
`sign msg` was removed in 3.0. Agent-wallet only signs transactions and typed data.
:::

---

## Wallet Management

Manage multiple wallets — add, switch, inspect, remove.

**List all wallets** (`*` marks the active one):
```bash
agent-wallet list
```

**Switch the active wallet** (omit the ID to pick from a list):
```bash
agent-wallet use my-bsc-wallet
```

If 3.0.0 reports that the wallet was not found, check `agent-wallet list` in the same directory. A failed configuration write produces the same message for an existing ID. Check write access to `wallets_config.json`, retry `use`, and verify the `*` marker.

**Inspect a wallet** (secrets are always shown as `[redacted]`):
```bash
agent-wallet inspect my-bsc-wallet
```

To sign the [test message above](#test-message) with a specific wallet, append `-w my-bsc-wallet` to that command, using your wallet ID. Keep `-n eip155:97` to match the message domain. This selects the wallet for that command only.

**Remove a wallet** (omit the ID to pick from a list):
```bash
agent-wallet remove my-bsc-wallet
```

| Flag | Short | Description |
| :--- | :--- | :--- |
| `--yes` | `-y` | Skip confirmation prompt (**required in non-interactive / agent contexts**) |

Removing a `wallet_cli` or `privy` entry disconnects it from Agent Wallet. If you remove the active wallet and other entries remain, the interactive CLI offers to select a replacement. In a background process, the active ID is cleared. Run `agent-wallet use <remaining-id>` to select the wallet subsequent commands should sign with.

### `agent-wallet resolve-address` (Resolve Wallet Addresses)

Display the on-chain addresses associated with a wallet, without signing:

- `raw_secret` returns both EVM and TRON addresses. An imported private key is used directly for both. With a mnemonic, each family uses its own derivation path at the selected account index.
- `wallet_cli` wallets show both addresses when the wallet-cli account has both families (one address otherwise). No password is requested.
- `privy` wallets show the single address reported by Privy.

```bash
agent-wallet resolve-address my-wallet
```

If you omit the wallet ID, the CLI will present an interactive list to choose from.

Example output:
```
Wallet  my-wallet
Type    raw_secret

Addresses
EVM   0x…
TRON  T…
```

---

## Non-Interactive Execution (For Automation & Background Services)

If the directory already contains wallets, use `agent-wallet add wallet_cli` to preserve the active wallet or `agent-wallet start wallet_cli --override` to activate the new one without the initial prompt. Place `--override` after the wallet type. The CLI treats a wallet type immediately following `--override` as its option value.

- **Creating wallets.** Pass the type and `-w <new-id>`. For `raw_secret`, supply either `-k` or `-m` with `--derive-as`. For `privy`, pass `--app-id`, `--privy-wallet-id`, and `--app-secret-exec` (or `--app-secret`) to avoid credential prompts. For `wallet_cli`, pass `--cli-password-exec`. Use `--account` to choose an account explicitly. If you omit it, wallet-cli must already have an active account, whose ID Agent Wallet then saves.
- **Credential scripts.** Pass the absolute path of an executable file to `--cli-password-exec` or `--app-secret-exec`. Agent Wallet does not expand a literal `~` or parse an inline shell command. The script inherits the process environment and has a default timeout of 10 seconds. Write only the secret to stdout. Agent Wallet strips leading and trailing ASCII whitespace and runs the `wallet_cli` script for each signature.
- **Signing:** always pass `-n`, and `-w` if you don't want to depend on the active wallet.
- **Removing or resetting.** Use `agent-wallet remove <id> -y` for one entry. Omitting the ID requires an interactive selection, even with `-y`. To clear the whole configuration, use `agent-wallet reset -y`.
- **Check flag spelling:** the CLI ignores flags it does not recognise instead of failing, so a misspelled flag (for example `--walet-id`) silently falls back to a prompt or a default.

`wallets_config.json` stores wallet entries in the `wallets` map, keyed by wallet ID. The optional `active_wallet` field contains the selected ID. A missing or null value means no wallet is active. Each entry has a `type` and `params`: `raw_secret` → `source` with `private_key`, or `mnemonic` plus `account_index`; `privy` → `app_id`, `app_secret`, `wallet_id`; `wallet_cli` → `account` (optional) and `password`. `app_secret` and `password` are either a string or an exec reference (`private_key` and `mnemonic` are plain strings) (`timeout` in milliseconds is optional):

```json
{ "exec": "/absolute/path/to/fetch-password.sh", "timeout": 10000 }
```

### Custom Storage Directory

All commands accept `--dir` to select a wallet directory. To share a directory with the SDK, set `AGENT_WALLET_DIR` to its absolute path. To use `~/.agent-wallet`, unset the variable. With `AGENT_WALLET_DIR=""` and no directory override, the 3.0.0 CLI reads `wallets_config.json` from the working directory while the SDK looks in `~/.agent-wallet`.

```bash
agent-wallet start raw_secret --dir /Volumes/MyUSB/agent-wallet
agent-wallet list --dir /Volumes/MyUSB/agent-wallet
```

### Environment Variables

| Variable | Purpose |
| :--- | :--- |
| `AGENT_WALLET_DIR` | Default wallet directory (CLI and SDK) |
| `AGENT_WALLET_WALLET_CLI_PATH` | Path to the wallet-cli executable or JavaScript entrypoint. Takes precedence over the installed package and `PATH`. |
| `AGENT_WALLET_PRIVATE_KEY` / `AGENT_WALLET_MNEMONIC` / `AGENT_WALLET_MNEMONIC_ACCOUNT_INDEX` | SDK environment fallback only (used when no wallet is configured) — see [SDK Guide](./SDK-Guide.md#environment-variable-fallback) |

---

## Dangerous Operations

:::danger The following operations are irreversible — use with extreme caution!
:::

### `agent-wallet reset` (Delete Local Wallet Configuration) {#agent-wallet-reset-reset-all-data}

Deletes `wallets_config.json` from the wallet directory — every wallet configuration, including any `raw_secret` keys stored in it. Other files in the directory are left in place. wallet-cli accounts and Privy wallets themselves are not affected. The CLI asks for confirmation **twice**; pass `-y/--yes` to skip both prompts in automation.

```bash
agent-wallet reset
```

---

## Real-World Example: Signing in a Shell Script

This Bash script signs typed data non-interactively. It accepts one output line containing `Signature: ` followed by 130 hexadecimal characters and stores those characters in `SIGNATURE`. A failed command or an unexpected output format exits with status 1.

```bash
#!/bin/bash
# Strict mode: stop on errors, unset variables, and failures inside pipelines
set -euo pipefail

# Typed data to sign (built by your own logic)
TYPED_DATA='{"types":{"EIP712Domain":[{"name":"name","type":"string"},{"name":"chainId","type":"uint256"}],"Message":[{"name":"contents","type":"string"}]},"primaryType":"Message","domain":{"name":"MyScript","chainId":56},"message":{"contents":"Hello from my script"}}'

echo "Calling local Agent-wallet for signing..."

# On failure the CLI exits non-zero and prints the reason (e.g. "Wallet 'my-bsc-wallet' not found")
if ! OUTPUT=$(agent-wallet sign typed-data "$TYPED_DATA" -n eip155:56 -w my-bsc-wallet); then
  printf 'Signing failed: %s\n' "$OUTPUT" >&2
  exit 1
fi

signature_line='^Signature: ([0-9a-fA-F]{130})$'
if [[ ! $OUTPUT =~ $signature_line ]]; then
  echo "Unexpected signature format" >&2
  exit 1
fi
SIGNATURE=${BASH_REMATCH[1]}

echo "✅ Signing successful!"
# Pass "$SIGNATURE" to the caller that requested it.
```

---

## Next Steps

- New to this? → [Quick Start](../QuickStart.md)
- Building your own agent? → [SDK Guide](./SDK-Guide.md)
- Looking for ready-made code? → [SDK Cookbook](./SDK-Cookbook.md)
- Common questions → [FAQ](../FAQ.md)
