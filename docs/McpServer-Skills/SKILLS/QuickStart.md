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
npx --yes skills@1.7.4 add https://github.com/BofAI/skills/tree/main --skill wallet-cli -a codex -g -y
```

This installs the named Skill for Codex at user scope. For Claude Code, replace `codex` with `claude-code`. The package version in `npx` selects the installer. The Git URL selects the Skill source.

`npx skills add` installs Skill definitions. Install the CLI separately as shown above. Skills **3.1.0** pins `wallet-cli` to **4.16.0**. Keep `/tree/main` in the install URL to select the stable branch. See the [Skills 3.1.0 changelog](https://github.com/BofAI/skills/blob/v3.1.0/CHANGELOG.md).

For Codex or Claude Code, Skills 3.1.0 also ships a dedicated wallet-cli installer. From the root of a `v3.1.0` checkout, preview which Skill directory and global CLI version it will use.

```bash
sh wallet-cli/install.sh --client codex --tag v3.1.0 --dry-run
```

Use `--client claude` for Claude Code. For Codex, the script copies the Skill to `~/.codex/skills/wallet-cli`. The `npx skills` command above uses `~/.agents/skills/wallet-cli`. Choose one installer per Codex installation and use it for updates to avoid leaving a second copy behind. For Claude Code, the script defaults to `~/.claude/skills/wallet-cli`.

Removing `--dry-run` makes the script clone the ref selected by `--tag` and copy the Skill from that clone. By default it installs **4.16.0** globally if npm reports a different version, including a newer one, or if `wallet-cli` is missing from `PATH`. Use `--skill-only` to keep your current CLI. The installer moves any existing Skill at the target to `.backups/` before copying the new version. [Installer options](https://github.com/BofAI/skills/blob/v3.1.0/wallet-cli/README.md).

The installer’s `Verified CLI` line reads the global npm package version. In the terminal or runtime that will run the Skill, check `command -v wallet-cli` and `wallet-cli --version`. If the latter differs from `4.16.0`, check which executable appears first in `PATH`.

To see the names available for DeFi and data workflows, list the Skills in the stable repository. The second command installs just TronScan for Codex. Copy the displayed Skill name, including spaces, when using `--skill`.

```bash
npx --yes skills@1.7.4 add https://github.com/BofAI/skills/tree/main --list
npx --yes skills@1.7.4 add https://github.com/BofAI/skills/tree/main --skill "TronScan Data Lookup" -a codex -g -y
```

In a regular terminal, omit `--skill`, `-a` and `-y` to select interactively. When the installer detects an agent runtime it can skip prompts and select every Skill in the source if `--skill` is missing.

Install the Skills you need and check their dependencies. The dedicated SunSwap and SunPump Skills use `sun-cli`. The `wallet-cli` Skill also covers those protocols through its own command groups.

Two setup steps that `npx skills add` does not perform:

- **sun-cli** for the SunSwap and SunPump Skills — they require exactly 1.2.2 (`sun --version`): `npm install -g @sun-protocol/sun-cli@1.2.2`.
- **Node dependencies** for SunPerp, TronScan and USDD. Run `npm install` in the directory the installer reports for that Skill and client. For a default global TronScan install, Codex uses `~/.agents/skills/tronscan-data-lookup` and Claude Code uses `~/.claude/skills/tronscan-data-lookup`.

On the `develop` branch, SunPerp and USDD use TronWeb 6.5.1 and pin its Axios dependency to `1.21.1`. TronScan requires Axios `^1.21.1` directly and its lockfile resolves `1.21.1`. To reproduce those versions, run `npm ci` in the individual Skill’s source directory. The install commands above select the stable `main` branch. [Dependency changes](https://github.com/BofAI/skills/commit/6b7d48f60f7a6e5a2da68879f881f67591be8e34).

## Configure and use

With the standalone SunSwap Skill, use this read-only command to get a Mainnet quote for exchanging 100 TRX for USDT. It needs no wallet. The input amount is in SUN (1 TRX = 1,000,000 SUN).

```bash
sun --json --network mainnet swap:quote TRX USDT 100000000
```

For a Nile testnet quote, use `--network nile`. If the Nile router returns HTTP 502, retry on Nile later.

For the `wallet-cli` Skill, configure and select an account locally using the [Wallet CLI quick start](/wallet-cli/quickstart/). Never paste passwords, mnemonics, or private keys into chat.

- TRON wallet, SunSwap swaps and V2/V3/V4 liquidity, and SunPump trading and launches use the `wallet-cli` Skill. The CLI also has `x402`, `bai`, and `8004` command groups with separate usage instructions.
- x402 payments: use [wallet-cli x402](/wallet-cli/command-reference/).
- B.AI recharge and records: list the `bai` commands with `wallet-cli bai --help` (a single command's input schema: `wallet-cli bai recharge --json-schema`; `wallet-cli bai --json-schema` returns the whole command catalog, not just `bai`) and configure a B.AI API key.
- DeFi and data workflows: follow each Skill's own requirements.

Skills 3.0.0 removed `bankofai-guide`, `agent-wallet`, `x402-payment`, and `recharge-skill`; see the [Skill catalog](/McpServer-Skills/SKILLS/BANKOFAISkill/) for the current list. The OpenClaw one-click installer is paused and is not the recommended entry point for new users.

[Skill catalog](/McpServer-Skills/SKILLS/BANKOFAISkill/) · [FAQ](/McpServer-Skills/SKILLS/Faq/)
