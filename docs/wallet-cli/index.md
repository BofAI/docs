---
title: "Wallet CLI and x402"
description: "Use wallet-cli for x402 payments."
---

# Wallet CLI and x402

The commands below use **`@tron-walletcli/wallet-cli@4.16.0`**, which includes `x402` and `bai` and pins **TronWeb 6.5.1**. Skills 3.1.0 uses this same CLI version. [Skills quick start](/McpServer-Skills/SKILLS/QuickStart/).

| Task | Entry point |
| --- | --- |
| Pay a protected HTTP API | `wallet-cli x402 pay` |
| Start a local paywall | `wallet-cli x402 serve` |
| Start a temporary paywall and make one real payment on the selected network | `wallet-cli x402 roundtrip` |
| B.AI recharge and order history | `wallet-cli bai recharge`, `wallet-cli bai recharge-orders` |

Configure and select accounts through wallet-cli. An agent-wallet configuration does not automatically become a wallet-cli account. Use decimal CAIP-2 network IDs for the CLI: Nile `tron:3448148188`, TRON mainnet `tron:728126428`, BSC `eip155:56`, and Base `eip155:8453`.

## Payment plugins in wallet-cli 5.0.0 {#wallet-cli-5-plugins}

`@tron-walletcli/wallet-cli@5.0.0` requires Node.js 24.22.1+ on 24.x or 26.12.1+. In this version, install the plugin for each payment command group you need. Plugins run with the wallet’s privileges. Install only packages you trust.

```bash
# For x402 payments
wallet-cli plugin install @bankofai/wallet-cli-x402-plugin@1.0.0
# For B.AI recharge
wallet-cli plugin install @bankofai/wallet-cli-bai-plugin@1.0.0
```

Run `wallet-cli plugin list -o json` and check that the installed plugin’s `state` is `ok`. Then use `wallet-cli --json-schema -o json` to list its commands alongside the built-in commands. [5.0.0 plugin guide](https://github.com/tronprotocol/wallet-cli/blob/wallet-cli-5.0.0/ts/docs/guide/plugins.md).

If you also use the `wallet_cli` signer in Agent Wallet 3.0.0, point `AGENT_WALLET_WALLET_CLI_PATH` in the Agent Wallet process at wallet-cli 4.16.0. Use the executable on macOS or Linux and the package’s `dist/index.js` on Windows. The signer requires `>=4.13.0 <5.0.0` and rejects 5.0.0 when linking an account. [Agent Wallet CLI reference](../Agent-Wallet/Developer/CLI-Reference.md).

## Getting started

- [Quick start](/wallet-cli/quickstart/)
- [Command reference](/wallet-cli/command-reference/)
- [FAQ](/wallet-cli/faq/)
- [Agent payment setup](/x402/getting-started/quickstart-for-agent/)
