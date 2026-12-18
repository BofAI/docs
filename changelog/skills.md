---
title: 'SKILLS'
description: 'Release notes for SKILLS.'
---

# SKILLS

Release notes for SKILLS.

<div className="changelog-entry">
<div className="changelog-date">Nov 27, 2026</div>
<div className="changelog-body">

### Axios updates on the Skills development branch

<div className="changelog-tags"><span className="changelog-tag">Docs</span></div>

The `develop` branch updates Axios for SunPerp, USDD, and TronScan. The quick start covers stable installation and reproducing the development lockfiles. [Skills quick start](/McpServer-Skills/SKILLS/QuickStart/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Nov 18, 2026</div>
<div className="changelog-body">

### Skills 3.1.0 and Wallet CLI 4.16.0

<div className="changelog-tags"><span className="changelog-tag">New Release</span></div>

- The Skill pins `@tron-walletcli/wallet-cli@4.16.0` and adds SunSwap swaps, V2/V3/V4 liquidity, and SunPump trading and launches. The dedicated SunSwap and SunPump Skills use `sun-cli` 1.2.2.
- Updated command guidance for confirmation waits, `--timeout`, uncertain outcomes, approval transaction IDs, `--api-key-stdin`, and `sunswap swap --min-out`. Run commands serially when the network has no TronGrid API key.
- SunPerp and USDD pin TronWeb 6.5.1. The bundled Node.js Skills require `^22.23.4 || ^24.22.1 || >=26.12.1`.

[Skills quick start](/McpServer-Skills/SKILLS/QuickStart/) · [Wallet CLI command reference](/wallet-cli/command-reference/#tron-transaction-execution)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Oct 27, 2026</div>
<div className="changelog-body">

### Setup steps and credentials per Skill

<div className="changelog-tags"><span className="changelog-tag">Docs</span><span className="changelog-tag">Fix</span></div>

- **Quick Start** — the two steps `npx skills add` does not do: `npm install -g @sun-protocol/sun-cli@1.2.2` for SunSwap / SunPump, and `npm install` inside the SunPerp, TronScan and USDD Skill folders. `x402`, `bai` and `8004` are wallet-cli command families outside the wallet-cli Skill's scope.
- **Skill catalog** — the credentials column names the environment variables each Skill reads (`TRON_PRIVATE_KEY`, `SUNPERP_ACCESS_KEY` / `SUNPERP_SECRET_KEY`, `TRONSCAN_API_KEY`, …); the SunPump Skill asks for a logo image before a launch; the SunPerp example no longer suggests changing an existing position's stop-loss.

👉 [Quick Start](/McpServer-Skills/SKILLS/QuickStart/) · [Skill Catalog](/McpServer-Skills/SKILLS/BANKOFAISkill/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Oct 22, 2026</div>
<div className="changelog-body">

### Skills 3.0.1 — Node.js security baseline

<div className="changelog-tags"><span className="changelog-tag">New Release</span></div>

- **Node.js** — the bundled Node.js Skills and the wallet-cli installer require Node.js `^22.23.4 || ^24.22.1 || >=26.12.1`, the October 2026 security releases. The installer validates the full version, including when the pinned CLI is already installed.
- **wallet-cli pin unchanged** — the `wallet-cli` Skill still pins `@tron-walletcli/wallet-cli@4.14.0`.
- **Docs** — the Skills and BANK OF AI quick starts state the new Node.js requirement.

👉 [Quick Start](/McpServer-Skills/SKILLS/QuickStart/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Oct 21, 2026</div>
<div className="changelog-body">

### Install Skills from the stable main branch

<div className="changelog-tags"><span className="changelog-tag">Docs</span><span className="changelog-tag">Fix</span></div>

- **Install command** — now `npx skills add https://github.com/BofAI/skills/tree/main -g`. Without `/tree/main` the installer uses the repository's default branch, `develop`, whose unreleased `wallet-cli` Skill pins a different CLI version from the `@tron-walletcli/wallet-cli@4.14.0` the docs install. The FAQ's update instructions follow the same rule, and no longer pass `-y`, which made the skills CLI install into every agent detected on the machine (all 79 known agents when none is detected) and overwrite their copies.

👉 [Quick Start](/McpServer-Skills/SKILLS/QuickStart/) · [FAQ](/McpServer-Skills/SKILLS/Faq/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Sep 28, 2026</div>
<div className="changelog-body">

### Skills 3.0.0 — wallet-cli is the only wallet path

<div className="changelog-tags"><span className="changelog-tag">New Release</span><span className="changelog-tag">Breaking</span></div>

- **Four skills removed**: `agent-wallet`, `bankofai-guide`, `x402-payment`, and `recharge-skill`, together with their bundled helpers. Use `wallet-cli` for wallet setup, `wallet-cli x402` for x402 payments, and `wallet-cli bai` for B.AI recharge. The catalog now holds **6 skills**, all versioned 3.0.0.
- **No collection-wide wallet guard** — SunSwap, SunPump, and SunPerp no longer require an agent-wallet setup. Each keeps its own supported credentials and signing configuration.
- **`wallet-cli` pinned to 4.14.0** — help, version, schema discovery, and bare CLI calls no longer read wallet data; operational commands still run the startup migration first.
- **Docs** — the Skill catalog lists only the current skills, and the install command is `npx skills add https://github.com/BofAI/skills -g`.

👉 [Skill Catalog](/McpServer-Skills/SKILLS/BANKOFAISkill/) · [Quick Start](/McpServer-Skills/SKILLS/QuickStart/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Sep 9, 2026</div>
<div className="changelog-body">

### Skill catalog details corrected

<div className="changelog-tags"><span className="changelog-tag">Docs</span><span className="changelog-tag">Fix</span></div>

- **SunPerp withdrawals** — the credential column now notes that withdrawals need `TRON_PRIVATE_KEY` to sign the confirmation, in addition to SunPerp API keys.
- **Client support** — the installer targets a broad set of coding agents and assistants (Claude Code, Cursor, Codex, Cline, Gemini CLI, Amp, Zed and more), by symlink where the tool has its own skill directory and by copy where it does not. The FAQ previously listed OpenClaw alone.
- **Recharge base URL** — `BANKOFAI_API_KEY` is issued at `chat.bankofai.io/key`; the recharge skill's leftover `chat.ainft.com` default was corrected in the skills repository.

👉 [Skill Catalog](/McpServer-Skills/SKILLS/BANKOFAISkill/) · [FAQ](/McpServer-Skills/SKILLS/Faq/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Sep 8, 2026</div>
<div className="changelog-body">

### x402-payment CLI requirement corrected

<div className="changelog-tags"><span className="changelog-tag">Docs</span><span className="changelog-tag">Fix</span></div>

- Corrected the `x402-payment` requirement: the skill accepts exactly `x402-cli` version `1.0.1`, not `1.0.1 or newer`. Transaction-ID placeholders were also escaped so the page compiles as valid MDX.

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Sep 7, 2026</div>
<div className="changelog-body">

### Skills 2.0.0 — a leaner, wallet-cli-centered catalog

<div className="changelog-tags"><span className="changelog-tag">New Release</span><span className="changelog-tag">Breaking</span></div>

- **Five skills removed**: `multisig-permissions`, `trc20-toolkit-skill`, `trx-staking-skill`, `twitter-digest`, and `twitter-mcp`. Generic TRON workflows — TRC20 transfers and token queries, staking and SR voting, account-permission management — are now handled by **`wallet-cli`**; X/Twitter workflows no longer belong to this DeFi-focused collection. The catalog now holds **10 skills**.
- **`wallet-cli` 2.0.0** — the pinned CLI moves to `@tron-walletcli/wallet-cli@4.13.0`, and the canonical network identifiers become decimal CAIP-2 ids (`tron:728126428` Mainnet, `tron:3448148188` Nile, `tron:2494104990` Shasta); `tron:mainnet`-style names remain input aliases only.
- **Skill versions unified** — every retained skill now carries the repository release version (2.0.0), enforced by a CI consistency check.

👉 [Skill Catalog](/McpServer-Skills/SKILLS/BANKOFAISkill/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Aug 29, 2026</div>
<div className="changelog-body">

### Install from the stable main branch

<div className="changelog-tags"><span className="changelog-tag">Update</span></div>

- The recommended install source is now pinned to the stable **`main`** branch: `npx skills add https://github.com/BofAI/skills/tree/main`. Other development branches may contain unreleased changes — use them only for intentional testing.

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Aug 26, 2026</div>
<div className="changelog-body">

### New skill: wallet-cli

<div className="changelog-tags"><span className="changelog-tag">New</span><span className="changelog-tag">TRON</span></div>

- Added **`wallet-cli`** — standalone TRON wallet operations (accounts, transfers, staking, governance, contracts, signing, chain queries) through the pinned `@tron-walletcli/wallet-cli@4.12.0`, driven entirely over the CLI's machine-readable JSON contract (`-o json`, exit-code first).
- Hard safety boundaries built in: in agent-driven runs wallet passwords are accepted only via `--password-stdin` (never argv, environment variables, or chat), and the root wallet-administration commands (`import` / `backup` / `delete` / `change-password`) stay **human-only** — the agent will not run them even with confirmation.

👉 [Skill Catalog](/McpServer-Skills/SKILLS/BANKOFAISkill/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Jul 21, 2026</div>
<div className="changelog-body">

### x402-payment now runs on the x402 CLI

<div className="changelog-tags"><span className="changelog-tag">Update</span><span className="changelog-tag">x402</span></div>

- **Payments go through `x402-cli`** (exactly version 1.0.1) instead of bundled local TypeScript scripts. The skill checks your installed version and tells you how to install the CLI when it is missing or mismatched.
- **Every payment is previewed and capped** — a `--dry-run --json` preview before the first payment to an unfamiliar endpoint, and `--max-amount` on the real request. GasFree payments must also cap the relayer fee with `--max-gasfree-fee`, which the payment cap does not cover.
- **Canonical CAIP-2 TRON identifiers only** — `tron:0x2b6653dc`, `tron:0xcd8690dc`, `tron:0x94a9059e`. Shorthand aliases such as `tron:mainnet` are rejected. The `agent-wallet` skill uses the same identifiers.
- The retired `--gasfree-info` / `--gasfree-activate` script flags are gone, and uninstall now handles custom skill directories.

👉 [Skill Catalog](/McpServer-Skills/SKILLS/BANKOFAISkill/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Jul 10, 2026</div>
<div className="changelog-body">

### GasFree guidance

<div className="changelog-tags"><span className="changelog-tag">Update</span><span className="changelog-tag">x402</span></div>

- Skills now document the **`exact_gasfree` payment scheme** on TRON — pay for an x402 service without keeping TRX around for energy.

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Apr 15, 2026</div>
<div className="changelog-body">

### Introduction and one-line install

<div className="changelog-tags"><span className="changelog-tag">Docs</span></div>

- Added an **Introduction** page explaining what Skills give your AI, plus a **Quick Start** that gets you installed in a single command.

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">Mar 13, 2026</div>
<div className="changelog-body">

### BANK OF AI Skill

<div className="changelog-tags"><span className="changelog-tag">New</span></div>

- Published the **BANK OF AI Skill** reference — the bundle that teaches your AI client to read balances, quote swaps, and execute on-chain transactions through Agent Wallet.

</div>
</div>
