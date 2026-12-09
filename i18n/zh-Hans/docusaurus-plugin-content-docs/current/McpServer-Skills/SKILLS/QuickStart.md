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
npx --yes skills@1.7.4 add https://github.com/BofAI/skills/tree/main --skill wallet-cli -a codex -g -y
```

这条命令为 Codex 在用户范围内安装指定的 Skill。Claude Code 用户可将 `codex` 换成 `claude-code`。`npx` 里的版本号指定安装工具，Git 地址指定 Skill 的来源。

`npx skills add` 安装 Skill 定义。请按上面的命令单独安装 CLI。Skills **3.1.0** 将 `wallet-cli` 锁定为 **4.16.0**。安装地址请保留 `/tree/main`，以使用稳定分支。参见 [Skills 3.1.0 更新日志](https://github.com/BofAI/skills/blob/v3.1.0/CHANGELOG.md)。

使用 Codex 或 Claude Code 时，也可以使用 Skills 3.1.0 自带的 wallet-cli 安装脚本。在 `v3.1.0` 版本的 Skills 仓库根目录运行以下命令，可预览目标 Skill 目录和全局 CLI 版本。

```bash
sh wallet-cli/install.sh --client codex --tag v3.1.0 --dry-run
```

在这个脚本中，Claude Code 使用 `--client claude`。安装到 Codex 时，脚本把 Skill 复制到 `~/.codex/skills/wallet-cli`，上面的 `npx skills` 命令则使用 `~/.agents/skills/wallet-cli`。为同一套 Codex 选择一种安装方式，并用它更新，以免留下两份副本。脚本安装到 Claude Code 时默认使用 `~/.claude/skills/wallet-cli`。

去掉 `--dry-run` 后，脚本会克隆 `--tag` 指定的分支或标签，再从中复制 Skill。如果 npm 报告的全局版本与 **4.16.0** 不同（包括更高版本），或 `PATH` 中找不到 `wallet-cli`，脚本默认全局安装 4.16.0。若只更新 Skill，请加 `--skill-only`。已有的目标 Skill 目录会先移到同级 `.backups/` 目录，再安装新副本。[安装脚本选项](https://github.com/BofAI/skills/blob/v3.1.0/wallet-cli/README.md)。

安装器的 `Verified CLI` 显示 npm 记录的全局包版本。请在实际运行 Skill 的终端或环境中执行 `command -v wallet-cli` 和 `wallet-cli --version`。如果后者显示的版本不是 `4.16.0`，检查 `PATH` 中哪个可执行文件排在前面。

要选择 DeFi 或数据查询 Skill，先列出稳定分支中的可用名称。第二条命令只为 Codex 安装 TronScan。传给 `--skill` 时请使用列表里的名称，包含空格的名称要加引号。

```bash
npx --yes skills@1.7.4 add https://github.com/BofAI/skills/tree/main --list
npx --yes skills@1.7.4 add https://github.com/BofAI/skills/tree/main --skill "TronScan Data Lookup" -a codex -g -y
```

在普通终端中，省略 `--skill`、`-a` 和 `-y` 可以交互选择。安装器识别到 Agent 运行环境时可能跳过提示；这时如果漏写 `--skill`，可能选中来源仓库中的全部 Skill。

按需安装 Skill 并查看各自的依赖。独立的 SunSwap、SunPump Skill 使用 `sun-cli`。`wallet-cli` Skill 也可以通过自己的命令组操作这两个协议。

`npx skills add` 不会做的两步，需要自己完成：

- **sun-cli**：SunSwap 和 SunPump Skill 要求版本恰好为 1.2.2（用 `sun --version` 检查）：`npm install -g @sun-protocol/sun-cli@1.2.2`。
- SunPerp、TronScan 和 USDD 的 **Node 依赖**需要在安装器为当前客户端显示的 Skill 目录里运行 `npm install` 安装。以默认全局安装的 TronScan 为例，Codex 的目录是 `~/.agents/skills/tronscan-data-lookup`，Claude Code 的目录是 `~/.claude/skills/tronscan-data-lookup`。

如果从 `develop` 分支检出源码，SunPerp 和 USDD 仍使用 TronWeb 6.5.1，并将其依赖 Axios 固定到 `1.21.1`。TronScan 直接依赖 Axios `^1.21.1`，锁文件解析到 `1.21.1`。要复现这些版本，请在对应 Skill 的源码目录执行 `npm ci`。上面的安装命令使用稳定版 `main`。[依赖变更](https://github.com/BofAI/skills/commit/6b7d48f60f7a6e5a2da68879f881f67591be8e34)。

## 配置及调用

安装独立的 SunSwap Skill 后，可用下面的只读命令查询主网上 100 TRX 兑换 USDT 的报价，无需钱包。输入金额以 SUN 为单位（1 TRX = 1,000,000 SUN）。

```bash
sun --json --network mainnet swap:quote TRX USDT 100000000
```

要查询 Nile 测试网报价，请使用 `--network nile`。如果 Nile 报价服务返回 HTTP 502，可稍后在 Nile 重试。

使用 `wallet-cli` Skill 时，请按 [Wallet CLI 快速入门](/zh-Hans/wallet-cli/quickstart/) 在本地配置和选择账户。不要把密码、助记词、私钥粘贴到聊天中。

- TRON 钱包、SunSwap 换币与 V2/V3/V4 流动性、SunPump 买卖与发币都可使用 `wallet-cli` Skill。CLI 还提供 `x402`、`bai` 和 `8004` 命令组，按各自的使用说明调用。
- x402 支付：使用 [wallet-cli x402](/zh-Hans/wallet-cli/command-reference/)。
- B.AI 充值与记录：用 `wallet-cli bai --help` 查看 `bai` 下的命令（单个命令的输入 schema 用 `wallet-cli bai recharge --json-schema`；`wallet-cli bai --json-schema` 返回的是完整命令目录，而不只是 `bai`），并配置 B.AI API Key。
- DeFi 与数据业务：按对应 Skill 的说明配置。

Skills 3.0.0 已删除 `bankofai-guide`、`agent-wallet`、`x402-payment` 和 `recharge-skill`，当前技能列表见[技能大全](/zh-Hans/McpServer-Skills/SKILLS/BANKOFAISkill/)。OpenClaw 一键安装器处于暂停维护状态，不作为新用户推荐入口。

[Skill 列表](/zh-Hans/McpServer-Skills/SKILLS/BANKOFAISkill/) · [常见问题](/zh-Hans/McpServer-Skills/SKILLS/Faq/)
