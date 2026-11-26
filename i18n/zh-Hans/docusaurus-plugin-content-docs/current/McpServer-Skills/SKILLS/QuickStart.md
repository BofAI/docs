---
title: "Skills 快速入门"
sidebar_label: "快速入门"
description: "按需安装 Skills，并使用 wallet-cli 配置官方钱包入口。"
---

# Skills 快速入门

需要 Node.js 22.23.4+（22.x）、24.22.1+（24.x）或 26.12.1+。选择所需 Skill，不再默认安装所有旧钱包和入门助手。

## 安装 wallet-cli

```bash
npm install -g @tron-walletcli/wallet-cli@4.16.0
wallet-cli --version
```

:::tip 安装时报权限错误？
在 macOS 或 Linux 上，如果 `npm install -g` 报权限错误（如 `EACCES`），请参考 npm 官方文档：[Resolving EACCES permissions errors when installing packages globally](https://docs.npmjs.com/resolving-eacces-permissions-errors-when-installing-packages-globally)。
:::

## 选择 Skill

```bash
npx skills add https://github.com/BofAI/skills/tree/main --skill wallet-cli -g
```

`npx skills add` 安装 Skill 定义。请按上面的命令单独安装 CLI。Skills **3.1.0** 将 `wallet-cli` 锁定为 **4.16.0**。安装地址请保留 `/tree/main`，以使用稳定分支。参见 [Skills 3.1.0 更新日志](https://github.com/BofAI/skills/blob/v3.1.0/CHANGELOG.md)。

需要 DeFi 与数据业务（SunSwap、SunPump、SunPerp、TronScan、USDD）时，使用交互式选择安装：

```bash
npx skills add https://github.com/BofAI/skills/tree/main -g
```

按需安装 Skill 并查看各自的依赖。独立的 SunSwap、SunPump Skill 使用 `sun-cli`。`wallet-cli` Skill 也可以通过自己的命令组操作这两个协议。

`npx skills add` 不会做的两步，需要自己完成：

- **sun-cli**：SunSwap 和 SunPump Skill 要求版本恰好为 1.2.2（用 `sun --version` 检查）：`npm install -g @sun-protocol/sun-cli@1.2.2`。
- **Node 依赖**：SunPerp、TronScan、USDD Skill 需要在各自安装目录里执行 `npm install`，例如 `cd ~/.agents/skills/tronscan-data-lookup && npm install`。

## 配置及调用

按 [Wallet CLI 快速入门](/zh-Hans/wallet-cli/quickstart/)在本地配置和选择账户。不要把密码、助记词、私钥粘贴到聊天中。

- TRON 钱包、SunSwap 换币与 V2/V3/V4 流动性、SunPump 买卖与发币都可使用 `wallet-cli` Skill。CLI 还提供 `x402`、`bai` 和 `8004` 命令组，按各自的使用说明调用。
- x402 支付：使用 [wallet-cli x402](/zh-Hans/wallet-cli/command-reference/)。
- B.AI 充值与记录：用 `wallet-cli bai --help` 查看 `bai` 下的命令（单个命令的输入 schema 用 `wallet-cli bai recharge --json-schema`；`wallet-cli bai --json-schema` 返回的是完整命令目录，而不只是 `bai`），并配置 B.AI API Key。
- DeFi 与数据业务：按对应 Skill 的说明配置。

Skills 3.0.0 已删除 `bankofai-guide`、`agent-wallet`、`x402-payment` 和 `recharge-skill`，当前技能列表见[技能大全](/zh-Hans/McpServer-Skills/SKILLS/BANKOFAISkill/)。OpenClaw 一键安装器处于暂停维护状态，不作为新用户推荐入口。

[Skill 列表](/zh-Hans/McpServer-Skills/SKILLS/BANKOFAISkill/) · [常见问题](/zh-Hans/McpServer-Skills/SKILLS/Faq/)
