---
title: "Wallet CLI 与 x402"
description: "使用 wallet-cli 进行 x402 支付。"
---

# Wallet CLI 与 x402

下列命令使用 **`@tron-walletcli/wallet-cli@4.16.0`**。该版本内置 `x402` 和 `bai`，并锁定 **TronWeb 6.5.1**。Skills 3.1.0 使用同一 CLI 版本。[Skills 快速入门](/zh-Hans/McpServer-Skills/SKILLS/QuickStart/)。

| 需求 | 新入口 |
| --- | --- |
| 支付受保护的 HTTP API | `wallet-cli x402 pay` |
| 启动本地收费服务 | `wallet-cli x402 serve` |
| 启动临时收费服务，并在所选网络实际支付一次 | `wallet-cli x402 roundtrip` |
| B.AI 充值及订单查询 | `wallet-cli bai recharge`、`wallet-cli bai recharge-orders` |

钱包由 wallet-cli 配置和选择，原有 agent-wallet 配置不会自动变成 wallet-cli 账户。CLI 网络参数使用十进制 CAIP-2 标识，例如 Nile `tron:3448148188`、TRON 主网 `tron:728126428`、BSC `eip155:56`、Base `eip155:8453`。

## wallet-cli 5.0.0 的支付插件 {#wallet-cli-5-plugins}

`@tron-walletcli/wallet-cli@5.0.0` 需要 Node.js 24.x（至少 24.22.1）或 26.12.1 及以上版本。该版本需要按用途安装对应的支付或充值插件。插件与钱包具有相同的运行权限，请只安装可信的包。

```bash
# 使用 x402 支付
wallet-cli plugin install @bankofai/wallet-cli-x402-plugin@1.0.0
# 使用 B.AI 充值
wallet-cli plugin install @bankofai/wallet-cli-bai-plugin@1.0.0
```

运行 `wallet-cli plugin list -o json`，确认所装插件的 `state` 为 `ok`。再用 `wallet-cli --json-schema -o json` 查看当前可用的插件命令和内置命令。[5.0.0 插件指南](https://github.com/tronprotocol/wallet-cli/blob/wallet-cli-5.0.0/ts/docs/guide/plugins.md)。

如果同时使用 Agent Wallet 3.0.0 的 `wallet_cli` 签名后端，请在 Agent Wallet 进程中将 `AGENT_WALLET_WALLET_CLI_PATH` 指向 wallet-cli 4.16.0。在 macOS 或 Linux 上可使用可执行文件路径，在 Windows 上使用包内的 `dist/index.js`。该后端要求 `>=4.13.0 <5.0.0`，关联账户时会拒绝 5.0.0。[Agent Wallet CLI 参考](../Agent-Wallet/Developer/CLI-Reference.md)。

## 开始使用

- [快速入门](/zh-Hans/wallet-cli/quickstart/)
- [命令参考](/zh-Hans/wallet-cli/command-reference/)
- [常见问题](/zh-Hans/wallet-cli/faq/)
- [为 AI Agent 配置支付](/zh-Hans/x402/getting-started/quickstart-for-agent/)
