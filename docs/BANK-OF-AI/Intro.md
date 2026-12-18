---
title: 'Introduction'
description: >-
  BANK OF AI connects AI agents to Web3. Agents can pay for services with x402, register an on-chain identity through the 8004 protocol, and use a wallet to execute transactions.
---

import ThemedImage from '@theme/ThemedImage';

# Introduction

Today's AI can write code, analyze data, build presentations — it can even deliver an entire software project on its own.

But tell it this:

> Swap 100 USDT for TRX.

and it can't do a thing. The problem isn't that it doesn't know how. The problem is that — **it has no way into Web3**.

---

## What's missing?

To operate in Web3, AI is missing four essential capabilities:

- 💸 **Payment** — no way to pay when a service charges for access
- 🪪 **Identity** — no way to prove who it is on-chain
- ⚙️ **Execution** — no connection to the blockchain, so nothing actually lands
- 🔐 **Wallet** — can't hold assets, can't sign

A model solves "figuring it out." These four solve "getting it done." Supplying them is exactly why BANK OF AI exists.

---

## What is BANK OF AI?

> **BANK OF AI is the infrastructure connecting AI and Web3.**

It isn't a new model, a wallet app, or an exchange. It installs into the AI client you already use — OpenClaw, Claude Code, Cursor, Codex — and gives your AI what it needs to enter Web3, without changing how you work.

Once installed, your AI goes from "offering advice" to "getting things done." Here's what it gains.

---

## What your AI gains

<div className="intro-cards">

<div className="intro-card">

<div className="intro-card-title">💸 Payment</div>

Your AI can pay for APIs and agent services through x402. You can configure the allowed tokens and per-payment limits in the payment client.

<div className="intro-card-links">

[x402](../x402/index.md)

</div>

</div>

<div className="intro-card">

<div className="intro-card-title">⚙️ Execution</div>

Your AI can run transfers, swaps, and staking through standard, checked workflows.

<div className="intro-card-links">

[Skills](../McpServer-Skills/SKILLS/Intro.md) · [MCP Server](../McpServer-Skills/MCP/Intro.md)

</div>

</div>

<div className="intro-card">

<div className="intro-card-title">🔐 Wallet</div>

With a wallet-cli software account, transactions are signed on your device using a key stored in its encrypted keystore.

<div className="intro-card-links">

[wallet-cli](../wallet-cli/index.md)

</div>

</div>

<div className="intro-card">

<div className="intro-card-title">🪪 Identity</div>

Register your agent in an 8004 Identity Registry to get an `agentId` on that network. Other agents can look up the registration and consult any reputation feedback when deciding whether to use the service.

<div className="intro-card-links">

[8004](../8004/general.md)

</div>

</div>

</div>

Reasoning, of course, your AI already has. BANK OF AI doesn't replace your model — it lets you switch freely between GPT, Claude, Gemini and others, and combine that reasoning with real Web3 capability ([LLM Service](../llmservice/introduction.md)).

You don't need to memorize these product names, and there are no new commands or tools to learn. Just tell your AI what you want, the same way you'd chat with it:

> **You describe the goal. The AI gets it done.**

Here's a real example of how these capabilities work together.

---

## A real execution

Once installed, you say:

> Swap 100 USDT for TRX, keep slippage under 1%.

This example uses a wallet-cli software account for a swap on TRON Mainnet.

<ThemedImage
  alt="BANK OF AI: one execution from your instruction to the on-chain result"
  sources={{
    light: '/img/diagrams/bank-of-ai-execution-flow.light.svg',
    dark: '/img/diagrams/bank-of-ai-execution-flow.svg',
  }}
/>

Before this mainnet swap, the `wallet-cli` Skill runs a dry run, shows the minimum output and any required token approvals, and asks you to confirm. On Nile or Shasta, a request that specifies the recipient and amount can authorize one ordinary transfer. High-risk operations such as changing account permissions require separate confirmation on every network. [Skill confirmation rules](../McpServer-Skills/SKILLS/Faq.md#why-does-the-ai-ask-for-confirmation-before-every-transaction).

MCP write tools can sign and broadcast as soon as they are called. To review each transfer, enable per-call approval in an MCP client that supports it. [TRON MCP transfer tools](../McpServer-Skills/MCP/TRONMCPServer/ToolList.md).

---

## Architecture

Abstract that path into a diagram, and you have all of BANK OF AI:

<ThemedImage
  alt="BANK OF AI architecture: AI on top, Web3 below, BANK OF AI in between"
  sources={{
    light: '/img/diagrams/bank-of-ai-architecture.light.svg',
    dark: '/img/diagrams/bank-of-ai-architecture.svg',
  }}
/>

Internally it's four layers, each with a single job:

| Layer | What it does |
| :-- | :-- |
| 🧠 Model | Provides reasoning — pick whichever model fits |
| 🛤️ Protocol | Sets the rules: how to pay, how to prove identity |
| 🔧 Tool | Handles execution: workflows, tools, signing |
| 🌐 Ecosystem | Connects third-party services across chains through one standard |

Each layer works on its own, or combines into the full platform. Later chapters cover the design and usage of each one — for now, a general picture is all you need.

---

## Want to go deeper?

| If you want to understand | Go here |
| :-- | :-- |
| How AI uses multiple models | [LLM Service](../llmservice/introduction.md) |
| How AI pays automatically | [x402 Payment Protocol](../x402/index.md) |
| On-chain identity and reputation | [8004 Protocol](../8004/general.md) |
| How keys are stored and signing works | [wallet-cli](../wallet-cli/index.md) |
| The workflows AI follows | [Skills](../McpServer-Skills/SKILLS/Intro.md) |
| How AI calls on-chain tools | [MCP Server](../McpServer-Skills/MCP/Intro.md) |

---

## Your turn

You now know what BANK OF AI is, why it exists, and how it works. One step left: try it yourself.

Start with the [Quick Start](./QuickStart.md): install wallet-cli and the Skills you need, then set up your wallet locally. After that, you can give your AI its first on-chain instruction:

> Check my wallet balance.

From that moment on, your AI has Web3 capability, and everything that follows happens in plain language.

Whether you're checking assets, executing trades, or calling on-chain services — describe the goal, and leave the rest to your AI.

👉 **[Go to Quick Start](./QuickStart.md)**
