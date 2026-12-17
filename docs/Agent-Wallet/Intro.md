# Introduction

:::note
Agent Wallet documentation covers the `@bankofai/agent-wallet` 3.x SDK and CLI used by existing SDK, server, and community integrations. For new wallet setup, use [wallet-cli](../wallet-cli/quickstart.md). Agent Wallet can link an existing account through the `wallet_cli` wallet type and delegate signing to that CLI.

As of November 26, 2026, npm `latest` is **3.0.0** and `beta` is **3.1.0-beta.1**. The **3.1.0** source is on `main` and awaits npm publication. [npm release tags](https://registry.npmjs.org/@bankofai%2fagent-wallet) · [Installation and version requirements](./Developer/SDK-Guide.md#sdk-version-requirements).
:::

## Enjoy the Convenience of AI Agents Without the Private Key Risk

### Your Private Key Is One File Read Away from Being Stolen

You want your AI agent to handle on-chain work automatically — airdrop farming, token swaps, paying gas fees, scheduled transfers. To do any of that, the agent needs a "key" (your private key) to sign transactions on your behalf.

So you save your private key as plaintext in a configuration file on your computer — anyone who can read that file has your key.

**That's like writing your bank card number and PIN on a sticky note and walking into a room full of strangers.**

That room is your computer. Those strangers are everything else running on your machine — MCP servers, browser extensions, AI coding assistants, automation scripts. Any of them with read access to the file can copy the plaintext key.

---

### This Isn't Hypothetical — It's Already Happening

- **Dependency chain poisoning.** You install a useful MCP server. Three months later, one of its 200 npm dependencies gets a malicious update — quietly scanning all files for anything that looks like a private key, then sending it out. You never see it happen. By the time you notice, your wallet is empty.

- **The "helpful" agent that leaks too much.** Your AI assistant reads your project directory to understand context. Your configuration file is in there. The assistant sends file contents to a remote API for analysis. Your private key is now sitting quietly in someone else's server logs — not stolen, just "accidentally" uploaded.

- **Git's perfect memory.** You hardcoded a key during development and deleted it later. But you committed it once, three weeks ago. It's still in `git log -p`. Anyone with access to that commit can still retrieve the key, even after you remove it from the latest version.

In each example, someone with access to the file, logs or commit can recover the key.

---

## The Approach: One Signing Interface, Keys Kept Elsewhere

When you use a Web3 wallet like TronLink/MetaMask, do you paste your raw private key into every app? Of course not. The wallet holds the key and signs on your behalf.

**Agent-wallet gives your AI agent the same thing: a single signing interface (`getAddress`, `signTransaction`, `signTypedData`) in front of a key backend you choose.** Your agent code — or the MCP server / skill it uses — asks Agent-wallet to sign; it never needs to handle the key itself.

Agent-wallet 3.x supports three wallet types:

| Wallet type | Where the key lives | Recommended for |
| :--- | :--- | :--- |
| `wallet_cli` | [wallet-cli](../wallet-cli/quickstart.md) stores the software account’s key in its encrypted keystore. Agent Wallet starts a wallet-cli child process and supplies the password for that signing operation through stdin. | Local signing |
| `privy` | Custodied by [Privy](https://privy.io) — no private key on your disk. Signing requests go to Privy's API. | Server-side agents that already use Privy |
| `raw_secret` | Stored **in plaintext** in `~/.agent-wallet/wallets_config.json`. | Development and throwaway test keys only |

For CI and other disposable environments, the SDK can also read a key straight from environment variables (`AGENT_WALLET_PRIVATE_KEY` or `AGENT_WALLET_MNEMONIC`). That is plaintext too — see the [SDK Guide](./Developer/SDK-Guide.md).

:::caution Upgrading from 2.x
3.0 removed the `local_secure` wallet type, the Agent Wallet master password, `AGENT_WALLET_PASSWORD` and `runtime_secrets.json`. 3.x does not convert existing `local_secure` wallets. Back up your 2.x directory and record the addresses shown for each wallet. When migrating a `local_secure` wallet created from a mnemonic, reimporting the phrase at the same index restores only the address for the original derivation profile. [2.x migration instructions](./FAQ.md#upgrade-from-2x).
:::

---

## How It Compares

| | :x: Traditional (plaintext key in configuration files) | :white_check_mark: Agent-wallet with `wallet_cli` |
| :--- | :--- | :--- |
| **What the agent's config holds** | :x: The private key itself | :white_check_mark: A wallet-cli account ID and a password source (ideally an `exec` script) |
| **Key file read by another program** | :rotating_light: **Total loss** | :shield: The keystore is encrypted by wallet-cli |
| **One signing API for TRON and EVM** | :warning: Depends on your code | :white_check_mark: Same `Wallet` interface for every backend |
| **Works offline?** | :warning: Depends | `raw_secret` signs locally. A `wallet_cli` software account can sign offline if its password source works offline. `privy` needs a connection to the Privy API. |

---

## Three Steps to a First Signature

No need to understand everything first — get it running, then explore. This path uses the quickest wallet type, `raw_secret`, with a **throwaway test key** (never real funds):

**Step 1 — Install Agent-wallet:**
```bash
npm install -g @bankofai/agent-wallet
```

**Step 2 — Import a test key:**
```bash
agent-wallet add raw_secret -w intro_test &&
  agent-wallet resolve-address intro_test
```
Choose `private_key` and enter a throwaway test key in the terminal. The CLI stores it in plaintext in `wallets_config.json`. If `intro_test` already exists, use a new ID in all three commands. Continue only if the displayed EVM address matches your test wallet.

**Step 3 — Your first signature:**
```bash
agent-wallet sign typed-data '{"types":{"EIP712Domain":[{"name":"name","type":"string"},{"name":"chainId","type":"uint256"}],"Message":[{"name":"contents","type":"string"}]},"primaryType":"Message","domain":{"name":"AgentWallet","chainId":1},"message":{"contents":"Hello from my AI agent"}}' -n eip155:1 -w intro_test
```

When a line starting with `Signature:` appears — congratulations, your Agent-wallet is live.

> For real funds, link a wallet-cli account instead. The full walkthrough is in **[Quick Start](./QuickStart.md)**.

---

## Next: Connect Your AI Agent

Agent-wallet is set up and signing works. Now the question is: **how do I get my AI agent to actually use this wallet?**

Pick the path that fits you:

### 🎮 I'm a casual user — using existing tools

You don't need to know any code! You can use the ready-made suite: **[OpenClaw Extension](../Openclaw-extension/Intro.md) + [MCP Server](../McpServer-Skills/MCP/Intro.md) + [Skills](../McpServer-Skills/SKILLS/Intro.md)**. Check each tool's own setup page for the wallet it expects — new setups use [wallet-cli](../wallet-cli/quickstart.md) directly.

#### 🤝 How do they work together?

The hosted TRON MCP server exposes read-only tools. A local MCP server with write tools and a configured signer can submit transactions. The wallet-cli Skill calls wallet-cli directly. [TRON MCP deployment modes](../McpServer-Skills/MCP/TRONMCPServer/Intro.md) · [Wallet CLI Skill](../McpServer-Skills/SKILLS/BANKOFAISkill.md)

In an application that uses Agent Wallet, the application reviews the network, recipient and amount, then calls `signTransaction` on the selected wallet. For a `wallet_cli` software account, the local wallet-cli process signs with the keystore. The application receives the signed transaction and can broadcast it. Put any required user confirmation before the signing call. [Signing examples](./Developer/SDK-Cookbook.md)

> Can't wait to try it? Head to 👉 **[Quick Start](./QuickStart.md)** and follow along.

### ⌨️ I'm an advanced user — managing wallets via CLI

Managing multiple wallets, exec-script credentials, or custom storage directories? Head to **[CLI Reference](./Developer/CLI-Reference.md)**.

### 👨‍💻 I'm a developer — building my own agent

<details>
<summary>Expand developer path — TypeScript SDK</summary>

The Agent Wallet 3.x TypeScript SDK reads the configuration saved by the CLI. After setting up a wallet, use this example to display the default wallet’s address on TRON Nile.

```typescript
import { resolveWallet } from "@bankofai/agent-wallet";

const wallet = await resolveWallet({ network: "tron:3448148188" }); // TRON Nile
console.log(await wallet.getAddress());
```

The [TRX transfer example](./Developer/SDK-Cookbook.md#tron-transfer) shows how to build a transaction, verify the recipient and amount, and sign it with `wallet.signTransaction()`.

> **[SDK Guide](./Developer/SDK-Guide.md)** — step-by-step integration guide.
> **[SDK Cookbook](./Developer/SDK-Cookbook.md)** — end-to-end real transactions: TRON transfers, BSC transfers, x402 payment signing.

</details>

---

## Supported Chains

Every network is given as a canonical CAIP-2 identifier:

| Chain Type | Networks |
| :--- | :--- |
| **EVM** | `eip155:<chainId>` — Ethereum (`eip155:1`), BSC (`eip155:56`), Base (`eip155:8453`), and any other EVM-compatible chain, mainnet or testnet |
| **TRON** | `tron:<chainId>` — Mainnet (`tron:728126428`), Nile Testnet (`tron:3448148188`), Shasta Testnet (`tron:2494104990`) |

For a `wallet_cli` wallet, run `wallet-cli networks -o json` and pass the matching `id` to Agent Wallet. [SDK network parameters](./Developer/SDK-Guide.md#networks).

Both chain types share the same interface — learn it once, use it everywhere.

---

## Still Have Questions?

| I'm wondering… | Go here |
| :--- | :--- |
| Will AI drain my wallet? | [FAQ](./FAQ.md) — keep a dedicated, small agent wallet |
| Never written code? | [Quick Start](./QuickStart.md) |
| Prefer the command line? | [CLI Reference](./Developer/CLI-Reference.md) |
| Building your own agent? | [SDK Guide](./Developer/SDK-Guide.md) |
| Looking for ready-made code? | [SDK Cookbook](./Developer/SDK-Cookbook.md) |
