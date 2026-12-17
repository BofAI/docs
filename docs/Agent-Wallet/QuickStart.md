import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Quick Start

:::note
Agent Wallet documentation covers the `@bankofai/agent-wallet` 3.x SDK and CLI used by existing SDK, server, and community integrations. The official setup entry for new users is [wallet-cli](../wallet-cli/quickstart.md). Agent-wallet can link a wallet-cli account (Path A below), but never imports or decrypts wallet-cli keys.
:::

From zero to a working Agent-wallet that your AI agent or your own code can sign with. Pick one path:

- **Path A — Link a wallet-cli account (recommended for real funds).** Keys stay in wallet-cli's encrypted keystore.
- **Path B — Import a raw secret (development only).** The private key or mnemonic is stored **in plaintext** in `~/.agent-wallet/wallets_config.json`.

Privy users: see [CLI Reference → Privy](./Developer/CLI-Reference.md#privy-wallets).

:::tip Prerequisites & CLI command details
- Your AI Agent supports shell command execution (OpenClaw, a Telegram bot, web chat, Claude Code, Cursor, etc.), or you are integrating the SDK into your own code.
- This page only walks you through the shortest path. For every command and flag, see the [CLI Reference](./Developer/CLI-Reference.md).
:::

:::caution Upgrading from 2.x?
3.0 removed `local_secure`, the master password, `AGENT_WALLET_PASSWORD`, and `runtime_secrets.json`, and the bundled `agent-wallet` / `bankofai-guide` conversational Skills were removed in Skills 3.0.0. Existing `local_secure` wallets are not converted. See the [FAQ](./FAQ.md#upgrade-from-2x) before upgrading.
:::

---

## Step 1: Install

### 1.1 Prepare Your Environment: Install Node.js

Use **Node.js 22.23.4+ (22.x), 24.22.1+ (24.x), or 26.12.1+** for this guide. These are the requirements for wallet-cli 4.16.0 and Agent Wallet 3.1. The Agent Wallet package installed by default is **3.0.0**, which declares Node.js `>=18.0.0` on its own. See [SDK version requirements](./Developer/SDK-Guide.md#sdk-version-requirements).

Open a terminal (Mac users press `Command + Space` and search for "Terminal"), then type:

```bash
node -v
```

- **If the output is `v22.23.4`+ (22.x), `v24.22.1`+ (24.x), or `v26.12.1`+:** Great, skip straight to 1.2!
- **If there's no output, an error, or an older version:** go to the **[Node.js official website](https://nodejs.org)** and download the latest **LTS** installer. After installation, close and reopen your terminal, then run `node -v` again to confirm.

<details>
<summary>Developer preferred: Install via nvm (beginners can skip this)</summary>

```bash
# 1. Install nvm (skip if already installed)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# 2. Reload your terminal config
source ~/.bashrc   # zsh users: source ~/.zshrc

# 3. Install and switch to the current Node.js LTS
nvm install --lts && nvm use --lts
```

</details>

### 1.2 Install Agent-wallet

```bash
npm install -g @bankofai/agent-wallet
```

Verify the installation:
```bash
agent-wallet --help
```

If you see `Usage: agent-wallet <command> [options]` followed by the command list, you're good to go.

---

## Step 2: Create Your Wallet

<Tabs>
<TabItem value="wallet-cli" label="Path A: wallet-cli (recommended)" default>

**2.1 Install a compatible wallet-cli** (Agent-wallet 3.x supports `>=4.13.0 <5.0.0`):

```bash
npm install -g @tron-walletcli/wallet-cli@4.16.0
wallet-cli --version
```

**2.2 Create or import a wallet-cli account.** On first use, wallet-cli sets up `~/.wallet-cli` and prompts for a master password. Avoid leading or trailing spaces. Agent Wallet strips them from both directly entered passwords and password script output.

```bash
wallet-cli create --label main-1 -o json
```

wallet-cli 4.16.0 accepts English BIP-39 mnemonics and checks their checksum. `import mnemonic` has no BIP-39 passphrase option. If the original wallet used a passphrase, see the [recovery instructions](./FAQ.md#what-if-i-forget-the-wallet-cli-password) before importing.

To restore an existing wallet instead, run `wallet-cli import mnemonic --label main-1 -o json` or `wallet-cli import private-key --label main-1 -o json`. Mnemonics, private keys and the password are entered at hidden prompts — never put them in command arguments, environment variables, logs, or chats. See the [wallet-cli Quick Start](../wallet-cli/quickstart.md#back-up-account) for backup.

Check `command` in the JSON output. If it is `migration`, wallet-cli skipped account creation or import even if it exited with code `0`. Rerun the original command when `data.upgraded` is `true`. If `data.cancelled` is `true`, the upgrade is still pending. Continue only after the original command succeeds and returns `data.accountId`.

**2.3 Create a password script** so the wallet-cli password is never stored in Agent-wallet's config. The script just prints the password to stdout — for example with the 1Password CLI:

```bash
#!/bin/sh
op read 'op://Private/wallet-cli-password/password'
```

Replace the `op://…` reference with the entry that holds your wallet-cli master password. Create `~/bin` if needed, save the script as `~/bin/fetch-wallet-cli-password.sh`, and run `chmod 700 "$HOME/bin/fetch-wallet-cli-password.sh"`. The script must be able to read the password when the agent runs it.

**2.4 Link the account to Agent Wallet.** Replace `<account-id>` below with `data.accountId` from step 2.2. A fresh mnemonic import restores index `0`. If the original account used a different index, use the imported account ID to [derive that index](./FAQ.md#derive-wallet-cli-account), then use the `data.accountId` returned by `derive` in the command below.

Creating, importing or deriving a software account selects it in wallet-cli. Reimporting a mnemonic can switch the active account back to index `0`. If the import returned `data.status: "existing"`, wallet-cli kept the original label. The requested label `main-1` may belong to another account. When restoring an account, compare the address for your chain in `data.addresses` with your records before linking it.

```bash
agent-wallet start wallet_cli \
  --wallet-id my_cli_wallet \
  --account '<account-id>' \
  --cli-password-exec "$HOME/bin/fetch-wallet-cli-password.sh"
```

Agent Wallet checks the wallet-cli version and account, then saves the canonical account ID and script path. Neither linking nor `resolve-address` runs the password script. The test signature in Step 3 checks that the script works and the password unlocks the account. The end of the `start` output should look like this.

```
Wallet 'my_cli_wallet' created:
...
Active wallet: my_cli_wallet

Quick guide:
...
```

:::tip Typing the password instead of using a script
Run `agent-wallet start wallet_cli` without `--cli-password-exec` and pick `direct` at the password-source prompt. The password is then stored as a plaintext string in `wallets_config.json` (file mode `0600`). `inspect` always shows it as `[redacted]`, but any program that can read the file can read the password. Passing `--cli-password <password>` on the command line is rejected.
:::

</TabItem>
<TabItem value="raw-secret" label="Path B: raw_secret (dev only)">

:::danger Plaintext storage
`raw_secret` writes your private key or mnemonic **unencrypted** to `~/.agent-wallet/wallets_config.json`. Any program that can read files in your home directory can read it. Use only throwaway test keys.
:::

Agent-wallet 3.x does not generate keys — import an existing test key:

```bash
agent-wallet start raw_secret --wallet-id dev_wallet
```

Choose `private_key` or `mnemonic` at the prompt. For a mnemonic, enter the address index used by the original test wallet. At `Derive mnemonic as`, choose `eip155` or `tron`. Agent Wallet 3.0.0 does not save that choice. It derives both addresses using each chain’s own path. It uses an empty BIP-39 passphrase and can derive addresses even when the mnemonic checksum is wrong. Before using the wallet, compare the address in Step 3 with the original.

Expected output:

```
Warning: Raw secret material will be stored in plaintext in wallets_config.json.
...
Wallet 'dev_wallet' created:
...
Active wallet: dev_wallet

Quick guide:
...
```

</TabItem>
</Tabs>

---

## Step 3: Check the Wallet

**Check the addresses for the wallet you just created.** The two commands below use `my_cli_wallet` from Path A. For Path B, use `dev_wallet` in both commands.

```bash
agent-wallet resolve-address my_cli_wallet
```

For a `raw_secret` wallet or a dual-family wallet-cli account, the output includes both addresses. Compare the address for the family you want to test with your account records.

```
Wallet  my_cli_wallet
Type    wallet_cli

Addresses
EVM   0x...
TRON  T...
```

**Sign a test message.** For the EVM address, use BSC Testnet (`-n eip155:97` and `domain.chainId` set to `97`). To check the TRON address on Nile, change both values to `-n tron:3448148188` and `"chainId":3448148188`. The command signs locally with either wallet type in this guide.

```bash
agent-wallet sign typed-data '{"types":{"EIP712Domain":[{"name":"name","type":"string"},{"name":"chainId","type":"uint256"}],"Message":[{"name":"contents","type":"string"}]},"primaryType":"Message","domain":{"name":"AgentWallet","chainId":97},"message":{"contents":"hello"}}' -n eip155:97 -w my_cli_wallet
```

Success prints `Signature: <hex>`.

---

## Step 4: Point Your Agent at the Wallet

A new SDK provider reads `wallets_config.json` from its configured directory. If the integration uses the default signer, check `agent-wallet list` for the active wallet (marked `*`). Use `agent-wallet use my_cli_wallet` to select Path A, or `agent-wallet use dev_wallet` for Path B. Restart an agent that already holds a provider or signer so it reads the new selection. [SDK wallet resolution](./Developer/SDK-Guide.md#resolve-a-wallet)

- If you stored the wallet somewhere else with `--dir`, set `AGENT_WALLET_DIR` to that directory in the environment your agent runs in.
- If you used `--cli-password-exec`, make sure the script works in that environment too (for example, the 1Password CLI must be signed in for the user the agent runs as).
- After changing environment variables, restart your AI agent backend so it picks them up.

---

## You've Completed the Full Flow

| I want to… | Go here |
| :--- | :--- |
| Prefer the command line? | [CLI Reference](./Developer/CLI-Reference.md) |
| Building your own agent? | [SDK Guide](./Developer/SDK-Guide.md) |
| Looking for ready-made code? | [SDK Cookbook](./Developer/SDK-Cookbook.md) |
| Understand the security design | [Introduction](./Intro.md) |
| Check common questions | [FAQ](./FAQ.md) |
