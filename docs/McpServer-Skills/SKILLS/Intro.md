# Introduction

:::note
Use wallet-cli as the official wallet entry point. See the [Wallet CLI guide](/wallet-cli/) for payment and recharge commands. Available Skills depend on the selected release.
:::

BANK OF AI SKILLS gives compatible AI assistants workflows for TRON. Each Skill identifies the tool and credentials it needs and explains how to query data, preview a transaction, or execute it.

---

## 🌟 Why You Need Professional Skills

The `wallet-cli` Skill defines how to preview and confirm mainnet transfers and DeFi writes. The SunPerp Skill checks leverage settings and opening-order stop-losses. Each uses its own commands, credentials, and configuration.

### 🎬 Real Scenario: You Want to "Buy Some TRX with 50 USDT"

> Use wallet-cli to swap 50 USDT for TRX on mainnet. Show me the preview first.

1. The assistant runs `wallet-cli sunswap swap USDT TRX 50 --network mainnet --dry-run -o json`. The CLI checks the input balance and returns the expected and minimum TRX output. The default slippage tolerance is 0.5%.
2. For this router swap, the CLI checks the USDT allowance for Permit2. If the allowance is too low, the preview lists the approval it needs for the swap amount, here 50 USDT.
3. The assistant shows the network, amount, minimum output, and any approvals, then waits for confirmation. To keep a specific minimum across preview and execution, use `--min-out` in SUN, the smallest unit of TRX. [Wallet CLI command reference](/wallet-cli/command-reference/#tron-transaction-execution)

---

## 🛡️ Using Skills with your wallet {#️-your-assets-are-absolutely-safe-with-skills}

**"Can Skills spend my money without permission?"**
For mainnet transfers and trades, the `wallet-cli` Skill shows a preview and asks you to confirm. On Nile and Shasta, a clear request can authorize a single ordinary transfer. High-risk operations such as account permission changes require confirmation on every network. [Skill catalog](./BANKOFAISkill.md#wallet-cli).

**"Will installing lots of Skills slow things down?"**
Clients that support on-demand loading first read Skill names and descriptions, then load the full instructions when a Skill is selected. Startup overhead depends on the client and the number of installed Skills.

---

## What Can Skills Do for You?

Skills covering the most common TRON scenarios — the table below shows everything at a glance. Each comes with a sample prompt you can paste straight into your AI chat; click a skill name for its full docs.

| Skill | What it does | Try saying |
| :-- | :-- | :-- |
| 🧰 [wallet-cli](./BANKOFAISkill.md#wallet-cli) | Transfers, staking, voting, contract calls, signing, chain queries, SunSwap, and SunPump via the pinned `wallet-cli` npm package. For software accounts, the agent passes the signing password via `--password-stdin`. Confirm Ledger signatures on the device. Run `import` (all subcommands), `backup`, `delete`, and `change-password` yourself. | "Check my account balance and staking state on Nile with wallet-cli" |
| 💱 [sunswap](./BANKOFAISkill.md#sunswap)<br/>`sunswap-dex-trading` | Check prices, compare rates, swap tokens in one go | "How much TRX can I get for 100 USDT?" |
| 🚀 [sunpump-agent-skill](./BANKOFAISkill.md#sunpump-agent-skill)<br/>`sunpump-meme-token-toolkit` | Launch a meme token in one sentence, trade and track SunPump (TRON mainnet only; creation needs no wallet) | "Launch a meme token on SunPump" |
| 📈 [sunperp-skill](./BANKOFAISkill.md#sunperp-skill)<br/>`sunperp-perpetual-futures-trading` | Query market data and open or close positions. The Skill caps requested leverage changes at 20x by default. Opening orders require a stop-loss by default. | “Open a 5x long with a stop trigger 5% below the reference price” |
| 🕵️ [tronscan-skill](./BANKOFAISkill.md#tronscan-skill)<br/>`tronscan-data-lookup` | Look up Mainnet accounts, transactions, and token holder distribution | “How much of this token do the ten largest addresses hold?” |
| 💵 [usdd-skill](./BANKOFAISkill.md#usdd-skill)<br/>`usdd-just-protocol` | Read mainnet PSM fees, swap USDT and USDD, and query vault (CDP) positions | “Check PSM fees, then preview selling 1000 USDT for USDD” |

---

## 🎯 Are These Skills Right for Me?

- **👶 I'm a total beginner:** Perfect! No more wrestling with candlestick charts, slippage settings, or gas fee calculations. Just tell the AI what you want in plain language — it does the hard work and feeds you the results.
- **🕴️ I'm an experienced trader:** Tired of staring at screens all day? Let the AI batch-monitor data and calculate yields, freeing up your time and energy. You focus on strategy — let the AI handle the tedious execution.
- **🍉 I just want to explore.** Use a public address to check balances, transactions, or token holders without connecting a wallet. [TronScan Skill](./BANKOFAISkill.md#tronscan-skill)

---

<div style={{textAlign: 'center', margin: '3rem 0'}}>

**Ready? Just 2 steps, less than 1 minute.**

<a href="../QuickStart" style={{display: 'inline-block', padding: '1rem 2.5rem', fontSize: '1.2rem', fontWeight: 'bold', color: '#fff', backgroundColor: '#25c2a0', borderRadius: '8px', textDecoration: 'none'}}>
Go to Quick Start
</a>

</div>
