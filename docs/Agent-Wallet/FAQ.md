# FAQ

Let's answer the things you're probably most worried about, then cover the day-to-day details.

---

## 💰 Will AI drain my entire wallet?

Use a dedicated account for the agent and fund it for the intended task. Create it in your terminal.

```bash
wallet-cli create --label agent-small -o json
```

Continue when the result shows `success: true`, `command: "create"`, and `data.status: "created"`. If the label is already taken, choose a new one. If `command` is `"migration"`, finish the upgrade and run `create` again. Replace the entire `wlt_<seed-id>.0` placeholder below with `data.accountId` from the successful creation.

```bash
agent-wallet add wallet_cli --wallet-id agent_small --account 'wlt_<seed-id>.0' \
  --cli-password-exec "$HOME/bin/fetch-wallet-cli-password.sh" &&
  agent-wallet resolve-address agent_small
```

Use the password script from the [quick start](./QuickStart.md). Compare the resolved address with the address from `wallet-cli create`. The two CLIs track their active accounts separately. `wallet-cli create` makes the newly created account the current wallet-cli account. If Agent Wallet already has an active wallet, `agent-wallet add` keeps it active. To switch wallet-cli back afterward, run `wallet-cli use <previous-account-id>`. The `agent_small` link still points to the account you created. For a single CLI signature, pass `-w agent_small`. To make this wallet the default for this Agent Wallet directory, run `agent-wallet use agent_small` and reload any running integration that caches its signer.

---

## 🔌 Can my AI still sign if I go offline?

`raw_secret` signs in-process. A `wallet_cli` software account signs on your machine and can work offline if its password source is also available offline. A `privy` wallet sends signing requests to Privy’s API and needs a network connection.

The TRON transfer helper in the optional wallet-cli integration needs a node connection to build a current transaction and to broadcast it.

---

## 🔑 Is there still a master password? What if I forget it?

### I used `local_secure` and `AGENT_WALLET_PASSWORD` in 2.x — what now? {#upgrade-from-2x}

Agent-wallet 3.0 removed the `local_secure` wallet type, the agent-wallet master password, `AGENT_WALLET_PASSWORD`, `runtime_secrets.json`, and the `init`, `change-password` and `sign msg` commands. 3.x does not read or convert `local_secure` wallets.

1. Back up the 2.x wallet directory selected by `--dir` or `AGENT_WALLET_DIR` (default `~/.agent-wallet`). With the 2.x CLI, run `agent-wallet list` and `agent-wallet resolve-address <id>` for each wallet. Record its EVM and TRON addresses. For a mnemonic import, also identify the original derivation profile and address index.
2. Give 3.x a separate, empty directory with `--dir` or `AGENT_WALLET_DIR`. A configuration containing a `local_secure` entry fails 3.x validation. Keep the 2.x directory and its password available while checking the new setup.
3. Restore the keys for each account. Agent Wallet 2.4.0 `local_secure` used **one private key for both EVM and TRON**. For a mnemonic, it derived that key using the chosen `eip155` or `tron` profile and address index.
   - **If you have the original private key**, import it into wallet-cli to preserve both addresses. Link the first account with `agent-wallet start wallet_cli` and additional accounts with `agent-wallet add wallet_cli`. For isolated development, `raw_secret` can also import the same key.
   - **If you import the mnemonic**, wallet-cli 4.16.0 software wallets and Agent Wallet 3.0.0 `raw_secret` derive a separate key for each family. At the original index, only the address for the original derivation profile matches. Keep the 2.x setup available for the other address. [Restore a wallet-cli account](#what-if-i-forget-the-wallet-cli-password)
4. For a wallet already held in Privy, use `agent-wallet start privy` or `agent-wallet add privy` to link its existing Privy wallet ID. Compare its address with your records.
5. Before retiring the old setup, verify each wallet’s addresses and sign test typed data on each network you use. Select the intended default with `agent-wallet use <id>`. If any address differs or the original key material is unavailable, keep the working 2.x wallet and its backup.

Also update environment variables: `TRON_PRIVATE_KEY`, `TRON_MNEMONIC` and `TRON_ACCOUNT_INDEX` are no longer read — use `AGENT_WALLET_PRIVATE_KEY`, `AGENT_WALLET_MNEMONIC` and `AGENT_WALLET_MNEMONIC_ACCOUNT_INDEX`. Network values must be canonical (`tron:728126428`, `tron:3448148188`, `eip155:1` …).

### What if I forget the wallet-cli password?

First check the password source configured for the linked account, such as your password manager. If the password is unavailable, importing into the existing wallet-cli keystore still asks for that password.

To restore from a backed-up mnemonic or private key, point `WALLET_CLI_HOME` at a **new, empty directory** in your local terminal. Keep the original keystore while you verify recovery.

- **Private key.** Run `wallet-cli import private-key` and set the new password at the prompt.
- **Mnemonic.** Check the native backup’s `passphraseSet` flag. If it is `true`, restore the phrase with its original BIP-39 passphrase in a wallet that accepts both. For a phrase created without a BIP-39 passphrase, run `wallet-cli import mnemonic --label restored` and set the new wallet-cli password. This restores address index `0`. If the original index was greater than zero, derive it before linking the account. This Bash example uses index `3`. Replace it with the index from your records and enter the **new** master password at the hidden prompt.

```bash
(
  IFS= read -r -s -p 'New wallet-cli password: ' restored_password || exit 1
  printf '\n' >&2
  printf '%s\n' "$restored_password"
) | wallet-cli derive --account restored --index 3 --password-stdin -o json
```

For an older TRON account, also check the recorded derivation path. [Legacy TRON paths](https://github.com/tronprotocol/wallet-cli/blob/wallet-cli-4.16.0/ts/docs/troubleshooting/legacy-derivation-recovery.md)

Compare the restored address with your records. Run `agent-wallet add wallet_cli` with a new Agent Wallet ID, the restored wallet-cli account ID, and its new password source. Give the agent the same `WALLET_CLI_HOME` and select the recovered wallet ID for signing. This setting determines which keystore all wallet-cli accounts in that process can access. `AGENT_WALLET_DIR` separately selects the Agent Wallet configuration. A wallet-cli `backup --keystore` file requires the password used to encrypt it.

---

## Everyday Use

### What exactly is Agent-wallet?

A signing layer for AI agents. It gives your code one interface — `getAddress`, `signTransaction`, `signTypedData` — and routes each request to the key backend you configured (`wallet_cli`, `privy`, or `raw_secret`). `signTransaction` returns a signed transaction to the caller. To build, sign, and broadcast a TRON transfer in one call, use `signAndBroadcast` from the optional wallet-cli integration. [TRON broadcast behavior](./Developer/SDK-Guide.md#tron-broadcast-compatibility).

### Agent-wallet or wallet-cli — which do I need?

- **wallet-cli** holds keys (encrypted keystore) and is the official setup entry for new users and BANK OF AI tools. See [wallet-cli](../wallet-cli/quickstart.md).
- **Agent-wallet** is for code that is built on the `@bankofai/agent-wallet` SDK. With the `wallet_cli` type it signs through your wallet-cli account, so both can share one key.

### CLI vs SDK — which do I need?

- **CLI** — command-line tool for configuring wallets and manually testing signatures
- **SDK** — TypeScript library for calling signing directly from your own code

The SDK reads the configuration the CLI creates.

### Can I sign a plain message?

No. 3.x signs transactions and EIP-712 / TIP-712 typed data only; `sign msg`, `signMessage()` and `signRaw()` were removed.

### How many wallets can I create on one machine?

No limit. You can configure separate wallets for different AI agents, different chains, or different purposes. Use `agent-wallet add` to add and `agent-wallet use` to switch between them.

---

## Wallet Types

### What's the difference between `wallet_cli`, `privy`, and `raw_secret`?

| | `wallet_cli` | `privy` | `raw_secret` |
| :--- | :---: | :---: | :---: |
| **Key storage** | ✅ wallet-cli encrypted keystore | ☁️ Privy cloud custody | ❌ Plaintext in `wallets_config.json` |
| **If an agent reads Agent-wallet's config** | ✅ No key inside (only a wallet-cli account ID and password source) | ✅ No key inside (API credentials; the app secret can be an exec script) | ❌ Key stolen instantly |
| **Network needed to sign** | Only if the password source needs it | Yes (Privy API) | No |
| **Use case** | ✅ Local production signing | ✅ Server-side agents with Privy | ⚠️ Fully isolated dev only |

:::danger `raw_secret` exposes your private key as plaintext
Any process that can read files in your home directory can read the key. Use `raw_secret` only with throwaway keys in a fully isolated test environment.
:::

:::tip Store wallet-cli and Privy secrets as exec scripts
Use `--cli-password-exec` / `--app-secret-exec` so the secret is fetched (for example from 1Password) when needed instead of being written into `wallets_config.json`. A password typed at the `direct` prompt is stored there in plaintext (file mode `0600`).
:::

### What values does the `network` parameter accept?

Exact canonical CAIP-2 identifiers only:

| Value | Description |
| :--- | :--- |
| `tron:728126428` | TRON Mainnet |
| `tron:3448148188` | TRON Nile Testnet |
| `tron:2494104990` | TRON Shasta Testnet |
| `eip155:1` | Ethereum Mainnet |
| `eip155:56` | BSC Mainnet |
| `eip155:97` | BSC Testnet |
| `eip155:137` | Polygon Mainnet |
| `eip155:8453` | Base Mainnet |
| `eip155:42161` | Arbitrum Mainnet |

> Use `eip155:<chainId>` or `tron:<chainId>`. The chain ID must contain 1 to 32 decimal digits and start with `1` through `9`. For example, `eip155:1` is valid. `eip155:01` and `tron:0` raise a `NetworkError`.
>
> Run `wallet-cli networks -o json` to see the networks available in your installation. The `wallet_cli` adapter checks the network ID, family and chain ID. For EVM, a chain ID above `9007199254740991` raises a `NetworkError` before the adapter looks up the network. A correctly formatted network that wallet-cli does not list returns `network_mismatch`.

---

## Security

### Does the private key ever leave my machine?

For `raw_secret` and `wallet_cli` wallets, signing happens locally — Agent-wallet makes no network request to sign. `privy` wallets are the exception: the key is custodied by Privy (it never sits on your disk), and signing requests go to Privy's API.

### How does a `wallet_cli` wallet handle the password?

Agent-wallet never reads or decrypts the wallet-cli keystore. For each signature it pins the configured account and network, obtains the password (running the exec script again each time, 10-second default timeout), writes it only to that one wallet-cli subprocess's stdin, and checks that the returned signer matches the account. The password is never passed on the command line.

### How should I store secrets securely?

- ✅ Use a password manager (1Password, Bitwarden) and reference it with an exec script
- ❌ Don't hardcode secrets in source code or pass them as command-line arguments
- ❌ Don't commit `~/.agent-wallet/wallets_config.json` or `.env` files to git

---

## Installation & Environment

### What operating systems are supported?

Agent Wallet supports macOS, Linux, and Windows. Use the Node.js version required by the Agent Wallet package and any installed wallet-cli. See [SDK version requirements](./Developer/SDK-Guide.md#sdk-version-requirements).

On platforms supporting Unix permissions, Agent Wallet sets the config file to `600` and its directory to `700`. On Windows, point `AGENT_WALLET_WALLET_CLI_PATH` to wallet-cli's JavaScript entrypoint.

### `npm install -g` gives a permission error?

This is common on macOS / Linux. Two solutions:

**Method 1 (Recommended): Use nvm to manage Node.js** — it installs global packages in your user directory, no `sudo` needed.

**Method 2: Fix npm global directory permissions:**
```bash
mkdir -p ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.zshrc
source ~/.zshrc
```

### My agent says "wallet not found" or "network is required"?

The most common causes:

1. **Wrong storage directory**: you used `--dir` when creating the wallet, but the agent looks at the default path. Set `AGENT_WALLET_DIR="/your/custom/path"` in the agent's environment and restart it.
2. **No active wallet (CLI)**: `agent-wallet sign` without `-w` fails when no wallet is active. Run `agent-wallet list`; if nothing is marked `*`, run `agent-wallet use <id>`. (The SDK's `resolveWallet()` / `getActiveWallet()` don't fail here — they fall back to the first configured wallet.)
3. **Missing or non-canonical network**: `raw_secret` and `wallet_cli` wallets need a network such as `tron:3448148188` or `eip155:56`.

### `wallet-cli not found` when adding a `wallet_cli` wallet?

Install a compatible version (`npm install -g '@tron-walletcli/wallet-cli@^4.13.0'`) and make sure `wallet-cli --version` works in the same shell, or set `AGENT_WALLET_WALLET_CLI_PATH`. wallet-cli 4.12.x and 5.x are not supported by Agent-wallet 3.x.

### `agent-wallet` command not found?

On macOS or Linux, check the global executable directory in the current shell:

```bash
export PATH="$(npm prefix -g)/bin:$PATH"
command -v agent-wallet
```

If this locates the executable, add the export line to your shell startup file after npm is available. On Windows, the executable directory is the path printed by `npm prefix -g`. Check it in PowerShell with `Get-Command agent-wallet`.

---

## OpenClaw Integration

### Is OpenClaw required?

No. Agent-wallet is a standalone signing tool that can be used independently via CLI or SDK.

### OpenClaw says "signing failed" or "wallet not connected"?

Troubleshoot in this order:

1. Confirm the tool you use actually signs through Agent-wallet 3.x — new BANK OF AI setups use [wallet-cli](../wallet-cli/quickstart.md) directly.
2. Confirm a wallet has been configured: `agent-wallet list` should show at least one wallet, with `*` on the active one.
3. Confirm the agent's environment uses the same wallet directory (`AGENT_WALLET_DIR`), and restart the agent after changing it.
4. With a configured EVM wallet, run the [BSC Testnet message-signing example](./Developer/CLI-Reference.md#test-message). A successful run prints `Signature:` followed by the hex signature. This step only signs the example message.

### Does signing cost gas fees?

Signing itself costs zero gas. Gas fees are only incurred when a signed transaction is broadcast to the blockchain.

---

## Next Steps

- Never written code? → [Quick Start](./QuickStart.md)
- Prefer the command line? → [CLI Reference](./Developer/CLI-Reference.md)
- Building your own agent? → [SDK Guide](./Developer/SDK-Guide.md)
- Looking for ready-made code? → [SDK Cookbook](./Developer/SDK-Cookbook.md)
- Learn about OpenClaw Extension → [OpenClaw Introduction](../Openclaw-extension/Intro.md)
