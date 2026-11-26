---
title: "Skills Quick Start"
sidebar_label: "Quick Start"
description: "Install selected Skills and use wallet-cli as the official wallet entry point."
---

# Skills Quick Start

Requires Node.js 22.23.4+ (22.x), 24.22.1+ (24.x), or 26.12.1+. Select the Skills you need instead of installing every legacy wallet and onboarding helper by default.

## Install wallet-cli

```bash
npm install -g @tron-walletcli/wallet-cli@4.16.0
wallet-cli --version
```

:::tip Permission error on install?
If `npm install -g` fails with a permission error (such as `EACCES`) on macOS or Linux, see npm's official guide: [Resolving EACCES permissions errors when installing packages globally](https://docs.npmjs.com/resolving-eacces-permissions-errors-when-installing-packages-globally).
:::

## Select the Skill

```bash
npx skills add https://github.com/BofAI/skills/tree/main --skill wallet-cli -g
```

`npx skills add` installs Skill definitions. Install the CLI separately as shown above. Skills **3.1.0** pins `wallet-cli` to **4.16.0**. Keep `/tree/main` in the install URL to select the stable branch. See the [Skills 3.1.0 changelog](https://github.com/BofAI/skills/blob/v3.1.0/CHANGELOG.md).

For DeFi and data workflows (SunSwap, SunPump, SunPerp, TronScan, USDD), select additional Skills interactively:

```bash
npx skills add https://github.com/BofAI/skills/tree/main -g
```

Install the Skills you need and check their dependencies. The dedicated SunSwap and SunPump Skills use `sun-cli`. The `wallet-cli` Skill also covers those protocols through its own command groups.

Two setup steps that `npx skills add` does not perform:

- **sun-cli** for the SunSwap and SunPump Skills — they require exactly 1.2.2 (`sun --version`): `npm install -g @sun-protocol/sun-cli@1.2.2`.
- **Node dependencies** for the SunPerp, TronScan and USDD Skills — run `npm install` inside each installed Skill folder, for example `cd ~/.agents/skills/tronscan-data-lookup && npm install`.

## Configure and use

Configure and select an account locally using the [Wallet CLI quick start](/wallet-cli/quickstart/). Never paste passwords, mnemonics, or private keys into chat.

- TRON wallet, SunSwap swaps and V2/V3/V4 liquidity, and SunPump trading and launches use the `wallet-cli` Skill. The CLI also has `x402`, `bai`, and `8004` command groups with separate usage instructions.
- x402 payments: use [wallet-cli x402](/wallet-cli/command-reference/).
- B.AI recharge and records: list the `bai` commands with `wallet-cli bai --help` (a single command's input schema: `wallet-cli bai recharge --json-schema`; `wallet-cli bai --json-schema` returns the whole command catalog, not just `bai`) and configure a B.AI API key.
- DeFi and data workflows: follow each Skill's own requirements.

Skills 3.0.0 removed `bankofai-guide`, `agent-wallet`, `x402-payment`, and `recharge-skill`; see the [Skill catalog](/McpServer-Skills/SKILLS/BANKOFAISkill/) for the current list. The OpenClaw one-click installer is paused and is not the recommended entry point for new users.

[Skill catalog](/McpServer-Skills/SKILLS/BANKOFAISkill/) · [FAQ](/McpServer-Skills/SKILLS/Faq/)
