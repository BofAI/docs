---
title: 'SKILLS'
description: 'SKILLS 的版本发布记录。'
---

# SKILLS

SKILLS 的版本发布记录。

<div className="changelog-entry">
<div className="changelog-date">2026-11-27</div>
<div className="changelog-body">

### 三个 Skill 的开发分支依赖更新

<div className="changelog-tags"><span className="changelog-tag">Docs</span></div>

`develop` 更新了 SunPerp、USDD 和 TronScan 的 Axios 依赖。快速入门分别说明了稳定版安装和开发分支锁文件的用法。[Skills 快速入门](/zh-Hans/McpServer-Skills/SKILLS/QuickStart/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-11-18</div>
<div className="changelog-body">

### Skills 3.1.0 与 Wallet CLI 4.16.0

<div className="changelog-tags"><span className="changelog-tag">New Release</span></div>

- Skill 锁定 `@tron-walletcli/wallet-cli@4.16.0`，新增 SunSwap 换币与 V2/V3/V4 流动性，以及 SunPump 买卖与发币。独立 SunSwap 和 SunPump Skill 使用 `sun-cli` 1.2.2。
- 补充交易链上确认机制、命令超时设置（`--timeout`）、交易结果不明确时的核对方法、授权交易 ID、`--api-key-stdin` 和 `sunswap swap --min-out` 的使用说明。网络未配置 TronGrid API Key 时逐条执行命令。
- SunPerp 和 USDD 固定使用 TronWeb 6.5.1。内置 Node.js Skills 要求 `^22.23.4 || ^24.22.1 || >=26.12.1`。

[Skills 快速入门](/zh-Hans/McpServer-Skills/SKILLS/QuickStart/) · [Wallet CLI 命令参考](/zh-Hans/wallet-cli/command-reference/#tron-transaction-execution)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-10-27</div>
<div className="changelog-body">

### 各 Skill 的安装步骤与凭据

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">修复</span></div>

- **快速入门**——补上 `npx skills add` 不会做的两步：SunSwap / SunPump 需要 `npm install -g @sun-protocol/sun-cli@1.2.2`，SunPerp、TronScan、USDD 需要在 Skill 目录里 `npm install`。`x402`、`bai`、`8004` 是 wallet-cli 的命令组，不在 wallet-cli Skill 范围内。
- **技能大全**——凭据一列写明各 Skill 读取的环境变量（`TRON_PRIVATE_KEY`、`SUNPERP_ACCESS_KEY` / `SUNPERP_SECRET_KEY`、`TRONSCAN_API_KEY` 等）；SunPump Skill 发币前会要求提供 logo；SunPerp 的示例不再暗示可以修改已有仓位的止损。

👉 [快速入门](/zh-Hans/McpServer-Skills/SKILLS/QuickStart/) · [技能大全](/zh-Hans/McpServer-Skills/SKILLS/BANKOFAISkill/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-10-22</div>
<div className="changelog-body">

### Skills 3.0.1——Node.js 安全基线

<div className="changelog-tags"><span className="changelog-tag">新版本</span></div>

- **Node.js**——内置的 Node.js Skills 与 wallet-cli 安装器要求 Node.js `^22.23.4 || ^24.22.1 || >=26.12.1`，即 2026 年 10 月的安全更新版本。安装器会校验完整版本号，即使已安装锁定版本的 CLI 也会检查。
- **wallet-cli 锁定版本不变**——`wallet-cli` Skill 仍锁定 `@tron-walletcli/wallet-cli@4.14.0`。
- **文档**——Skills 与 BANK OF AI 快速入门已写明新的 Node.js 要求。

👉 [快速入门](/zh-Hans/McpServer-Skills/SKILLS/QuickStart/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-10-21</div>
<div className="changelog-body">

### 从稳定的 main 分支安装 Skills

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">修复</span></div>

- **安装命令**——改为 `npx skills add https://github.com/BofAI/skills/tree/main -g`。不加 `/tree/main` 时安装器会用仓库的默认分支 `develop`，那里尚未发布的 `wallet-cli` Skill 锁定的 CLI 版本与文档安装的 `@tron-walletcli/wallet-cli@4.14.0` 不同。FAQ 中的更新步骤同样遵循这一规则，并去掉了 `-y`——它会让 skills CLI 装进本机检测到的所有 Agent（一个都没检测到时装进全部 79 个已知 Agent）并覆盖已有副本。

👉 [快速入门](/zh-Hans/McpServer-Skills/SKILLS/QuickStart/) · [常见问题](/zh-Hans/McpServer-Skills/SKILLS/Faq/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-09-28</div>
<div className="changelog-body">

### Skills 3.0.0——钱包统一走 wallet-cli

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">破坏性变更</span></div>

- **删除四个技能**：`agent-wallet`、`bankofai-guide`、`x402-payment`、`recharge-skill` 及其附带脚本。钱包配置用 `wallet-cli`，x402 支付用 `wallet-cli x402`，B.AI 充值用 `wallet-cli bai`。技能目录现有 **6 个技能**，版本统一为 3.0.0。
- **不再有全局钱包前置要求**——SunSwap、SunPump、SunPerp 不再强制要求配置 agent-wallet，各自保留原有的凭据与签名配置方式。
- **`wallet-cli` 固定为 4.14.0**——帮助、版本、schema 查询及不带参数的调用不再读取钱包数据；实际操作命令仍会先执行启动迁移。
- **文档**——技能目录只列当前技能，安装命令为 `npx skills add https://github.com/BofAI/skills -g`。

👉 [技能目录](/zh-Hans/McpServer-Skills/SKILLS/BANKOFAISkill/) · [快速入门](/zh-Hans/McpServer-Skills/SKILLS/QuickStart/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-09-09</div>
<div className="changelog-body">

### 技能目录细节修正

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">修复</span></div>

- **SunPerp 提现**——凭证列补充说明：提现除 SunPerp 密钥外，还需要 `TRON_PRIVATE_KEY` 用于签署确认。
- **客户端支持范围**——安装器覆盖了相当广的一批编程助手与 AI 客户端（Claude Code、Cursor、Codex、Cline、Gemini CLI、Amp、Zed 等），对有独立技能目录的工具建立软链接，没有的则直接复制。此前 FAQ 只列了 OpenClaw。
- **充值服务地址**——`BANKOFAI_API_KEY` 在 `chat.bankofai.io/key` 获取；skills 仓库中 recharge 技能残留的 `chat.ainft.com` 默认值已修正。

👉 [技能目录](/zh-Hans/McpServer-Skills/SKILLS/BANKOFAISkill/) · [常见问题](/zh-Hans/McpServer-Skills/SKILLS/Faq/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-09-08</div>
<div className="changelog-body">

### x402-payment CLI 版本要求订正

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">修复</span></div>

- 订正 `x402-payment` 的要求：该技能只接受 `x402-cli` `1.0.1`，而不是“1.0.1 及以上”。同时转义交易 ID 占位符，使页面符合 MDX 语法并可正常编译。

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-09-07</div>
<div className="changelog-body">

### Skills 2.0.0 —— 更精简、以 wallet-cli 为中心的技能目录

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">破坏性变更</span></div>

- **移除五个技能**：`multisig-permissions`、`trc20-toolkit-skill`、`trx-staking-skill`、`twitter-digest`、`twitter-mcp`。通用 TRON 操作——TRC20 转账与代币查询、质押与 SR 投票、账户权限管理——现由 **`wallet-cli`** 承接；X/Twitter 工作流不再属于这个以 DeFi 为核心的集合。目录现共 **10 个技能**。
- **`wallet-cli` 2.0.0**——锁定的 CLI 升至 `@tron-walletcli/wallet-cli@4.13.0`，规范网络标识改为十进制 CAIP-2 ID（主网 `tron:728126428`、Nile `tron:3448148188`、Shasta `tron:2494104990`）；`tron:mainnet` 这类名称仅作为输入别名保留。
- **技能版本统一**——所有保留技能的版本号与仓库发布版本（2.0.0）一致，并由 CI 一致性检查保障。

👉 [技能目录](/zh-Hans/McpServer-Skills/SKILLS/BANKOFAISkill/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-08-29</div>
<div className="changelog-body">

### 安装源锁定稳定的 main 分支

<div className="changelog-tags"><span className="changelog-tag">更新</span></div>

- 推荐安装源现已锁定**稳定的 `main` 分支**：`npx skills add https://github.com/BofAI/skills/tree/main`。其他开发分支可能包含未发布内容，仅供有意测试时使用。

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-08-26</div>
<div className="changelog-body">

### 新技能：wallet-cli

<div className="changelog-tags"><span className="changelog-tag">新增</span><span className="changelog-tag">TRON</span></div>

- 新增 **`wallet-cli`**——通过锁定版 `@tron-walletcli/wallet-cli@4.12.0` 直接完成 TRON 钱包操作（账户、转账、质押、治理、合约、签名、链上查询），全程走 CLI 的机器可读 JSON 契约（`-o json`，先看退出码）。
- 内置硬性安全边界：Agent 执行时钱包密码只接受 `--password-stdin` 传入（不进命令行参数、环境变量或对话）；根钱包管理命令（`import` / `backup` / `delete` / `change-password`）**仅限人工执行**——即使用户确认，Agent 也不会代跑。

👉 [技能目录](/zh-Hans/McpServer-Skills/SKILLS/BANKOFAISkill/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-07-21</div>
<div className="changelog-body">

### x402-payment 改用 x402 CLI

<div className="changelog-tags"><span className="changelog-tag">更新</span><span className="changelog-tag">x402</span></div>

- **支付统一走 `x402-cli`**（仅限 1.0.1），不再使用技能内置的本地 TypeScript 脚本。技能会校验已安装版本，缺失或版本不匹配时提示如何安装。
- **每笔付款先预览、再限额**——首次调用陌生端点前先跑 `--dry-run --json` 预览，真实付款带 `--max-amount`。GasFree 付款还必须用 `--max-gasfree-fee` 给中继费单独限额，因为付款上限并不包含它。
- **只接受规范的 CAIP-2 TRON 标识符**——`tron:0x2b6653dc`、`tron:0xcd8690dc`、`tron:0x94a9059e`；`tron:mainnet` 这类简写会被拒绝。`agent-wallet` 技能同样改用这套标识符。
- 已下线的 `--gasfree-info` / `--gasfree-activate` 脚本参数被移除；卸载脚本现在支持自定义技能目录。

👉 [技能目录](/zh-Hans/McpServer-Skills/SKILLS/BANKOFAISkill/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-07-10</div>
<div className="changelog-body">

### GasFree 支付说明

<div className="changelog-tags"><span className="changelog-tag">更新</span><span className="changelog-tag">x402</span></div>

- Skills 现已支持并说明 TRON 上的 **`exact_gasfree` 支付方案**——账户里不备 TRX 也能付款调用 x402 服务。

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-04-15</div>
<div className="changelog-body">

### 新增简介与一行安装

<div className="changelog-tags"><span className="changelog-tag">文档</span></div>

- 新增**简介**页，说明 Skills 究竟给你的 AI 带来了什么；配套**快速开始**，一条命令完成安装。

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-03-13</div>
<div className="changelog-body">

### BANK OF AI Skill

<div className="changelog-tags"><span className="changelog-tag">新增</span></div>

- 发布 **BANK OF AI Skill** 说明文档——正是这套技能包让 AI 客户端学会查余额、问报价，并通过 Agent Wallet 执行链上交易。

</div>
</div>
