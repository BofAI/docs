---
title: '更新日志'
description: 'BANK OF AI 各产品的更新与公告——全部产品，按时间倒序。'
---

# 更新日志

BANK OF AI 各产品的更新与公告。

<div className="changelog-entry">
<div className="changelog-date">2026-12-14</div>
<div className="changelog-body">

### Facilitator 2.3.7 发布

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">x402</span></div>

TRON 待确认结算可由原卖家在同一进程内恢复，即使 Permit2 nonce 已消耗也可核对原回执。新增结算并发限制、Wallet CLI 排队上限和日志轮转。[版本详情](./x402/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-12-03</div>
<div className="changelog-body">

### Facilitator 2.3.6 发布

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">x402</span></div>

API 响应头可查看实际运行的版本。GasFree 错误日志可按请求 ID、路由和状态码关联查询。[版本详情](./x402/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-12-02</div>
<div className="changelog-body">

### TRON SDK 2.1.6 与 Facilitator 2.3.5

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">x402</span></div>

TRON 批量结算更新了退款签名与客户端对账要求。GasFree 代理限定了可用路由。[x402 更新详情](./x402/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-11-27</div>
<div className="changelog-body">

### Facilitator 2.3.4 发布，Skills 开发分支更新依赖

<div className="changelog-tags"><span className="changelog-tag">Docs</span></div>

Facilitator 正式标签 `v2.3.4` 支持十六进制格式的 EVM 授权。Skills 的 `develop` 分支更新了三个 Skill 的 Axios 依赖。[Facilitator](./x402/) · [Skills](./skills/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-11-26</div>
<div className="changelog-body">

### TRON SDK 2.1.5 正式发布

<div className="changelog-tags"><span className="changelog-tag">New Release</span><span className="changelog-tag">x402</span></div>

- TRON SDK 2.1.5 已在 npm 发布，配套官方 Core 2.32.0。此次更新加强了 GasFree 许可和批量结算凭证校验。[详情](./x402/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-11-26</div>
<div className="changelog-body">

### Agent Wallet 3.1.0 源码与 npm 发布状态

<div className="changelog-tags"><span className="changelog-tag">Docs</span><span className="changelog-tag">Agent Wallet</span></div>

- 源码合入后补充 npm 发布状态与 3.1 SDK 迁移要求。[详情](./agent-wallet/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-11-24</div>
<div className="changelog-body">

### TRON SDK 2.1.4 与 Facilitator 2.3.3

<div className="changelog-tags"><span className="changelog-tag">Docs</span><span className="changelog-tag">x402</span></div>

- 同步 TRON SDK 安装与 Facilitator 部署说明，补充 TronWeb 6.5.2 依赖以及 TRON `exact` 的校验规则。[详情](./x402/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-11-18</div>
<div className="changelog-body">

### Skills 3.1.0 与 Wallet CLI 4.16.0

<div className="changelog-tags"><span className="changelog-tag">New Release</span><span className="changelog-tag">Skills</span></div>

- 同步 CLI 锁定版本，补充 SunSwap、SunPump 和 TRON 交易执行说明。[详情](./skills/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-11-12</div>
<div className="changelog-body">

### Wallet CLI 4.16.0 与 TronWeb 安装说明

<div className="changelog-tags"><span className="changelog-tag">Docs</span><span className="changelog-tag">x402</span></div>

- wallet-cli 指南同步已发布的 4.16.0，说明其精确依赖 TronWeb 6.5.1、GET 请求体限制及预览错误详情。wallet-cli Skill 继续使用自己的 CLI 版本锁定。[Wallet CLI 详情](./x402/)
- 明确 8004 TypeScript SDK 1.2.1 的 TronWeb 范围（`^6.5.1`）、源码锁文件（6.5.1）与全新安装结果（6.5.2）的区别，并链接业务项目的 HTTP 依赖覆盖配置。[安装指南](/zh-Hans/8004/Usage/Install/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-11-12</div>
<div className="changelog-body">

### TRON MCP 源码 v1.1.10 与 v1.1.11：主网 RPC 配置与 TronWeb 6.5.2

<div className="changelog-tags"><span className="changelog-tag">Docs</span><span className="changelog-tag">MCP</span></div>

- TRON MCP 文档同步至源码 v1.1.11：v1.1.10 引入按部署选择主网 RPC、恢复无 Key 时的默认节点，并限制 TronGrid 凭据转发；v1.1.11 将 TronWeb 升级为 6.5.2。npm `latest` 仍为 1.1.7。[详情](./mcp-server/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-11-11</div>
<div className="changelog-body">

### TRON MCP 源码 v1.1.9：部署与输入限制

<div className="changelog-tags"><span className="changelog-tag">Docs</span><span className="changelog-tag">MCP</span></div>

- TRON MCP 文档同步源码 v1.1.9：依赖修复、主网 RPC 回退、HTTP/工具输入限制及 Docker 日志权限。npm `latest` 仍为 1.1.7，部署文档明确区分源码与发布包的行为。[详情](./mcp-server/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-11-11</div>
<div className="changelog-body">

### SDK 2.1.2 与 Facilitator 2.3.1

<div className="changelog-tags"><span className="changelog-tag">Docs</span><span className="changelog-tag">x402</span></div>

- SDK 安装与依赖说明同步到 2.1.2，Facilitator 运行要求及 1Password Connect 部署说明同步到 2.3.1。[详情](./x402/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-11-04</div>
<div className="changelog-body">

### x402 文档同步 SDK 与 Facilitator 新版本

<div className="changelog-tags"><span className="changelog-tag">Docs</span><span className="changelog-tag">x402</span><span className="changelog-tag">Fix</span></div>

- SDK 2.1.1 / 官方 Core 2.29.0 与 Zod 4 迁移、Facilitator 2.3.0 的 EVM nonce 恢复和运行要求。[详情](./x402/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-10-27</div>
<div className="changelog-body">

### 反向审计：代码中有、文档未覆盖的内容

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">修复</span></div>

- Facilitator 错误码、8004 的 subgraph 默认值与合约回退原因、Agent Wallet 错误码与配置结构、wallet-cli 错误码与充值规则、各 Skill 的安装步骤与凭据、OpenClaw 安装器细节、TRON MCP 的包内容与 HTTP 细节。[x402](./x402/) · [8004](./8004/) · [Agent Wallet](./agent-wallet/) · [SKILLS](./skills/) · [OpenClaw](./openclaw-extension/) · [MCP](./mcp-server/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-10-25</div>
<div className="changelog-body">

### x402 文档对齐 SDK 2.1.0 与 Facilitator v2.2.2

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">x402</span><span className="changelog-tag">修复</span></div>

- 基于官方 `@x402/core` 2.28.0 的 2.1.0 版本组合（TRON 资源赞助使用 `@bankofai/x402-tron-extensions`）、十进制 TRON ID、官方 Facilitator 匿名调用 `/verify` 与 `/settle` 各每分钟 10 次的限流、Nile 资源赞助。[详情](./x402/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-10-23</div>
<div className="changelog-body">

### 各产品的 Node.js 版本要求更新

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">修复</span></div>

- 安装相关页面改为各项目源码要求的 2026 年 10 月安全更新版本（仍声明旧下限的已发布包——agent-wallet `3.0.0` 为 `>=18`、TRON MCP Server `1.1.7` 为 `>=20`——已在对应页面注明）：Agent Wallet、wallet-cli、SKILLS 和 OpenClaw Extension 需要 Node.js 22.23.4+（22.x）、24.22.1+（24.x）或 26.12.1+；8004 TypeScript SDK 相同，但最高只到 26.x；TRON MCP Server 需要 22.23.4+ 或 24.22.1+（源码 `v1.1.8`；不支持 Node.js 26；npm `1.1.7` 声明的是 `>=20`）；x402 SDK 需要 24.22.1+。OpenClaw 的两个安装器现在会在安装任何内容之前检查完整版本号。

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-10-23</div>
<div className="changelog-body">

### 8004 文档对齐 SDK 1.2.1

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">8004</span><span className="changelog-tag">修复</span></div>

- Base 主网与 Base Sepolia、`registerIPFS()` 输出的规范 registration-v1 键名、新的 TypeScript 注册表读取 API，以及 1.2.1 的 Node.js 要求。[详情](./8004/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-10-23</div>
<div className="changelog-body">

### OpenClaw Extension 与 TRON MCP Server 文档按代码更正

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">修复</span></div>

- OpenClaw：安装器仍锁定 Skills `v1.5.15`、agent-wallet 2.3.1 与 `chat.ainft.com`——9 月 9 日所述的安装器改动并未发布，文档现按实际安装器描述。[详情](./openclaw-extension/) TRON MCP Server：未配置 API Key 时的主网 RPC 回落、工具与提示词细节，以及真实的钱包报错文本。[详情](./mcp-server/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-10-22</div>
<div className="changelog-body">

### SKILLS 3.0.1——Node.js 安全基线

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">SKILLS</span></div>

- 内置的 Node.js Skills 与 wallet-cli 安装器要求 Node.js `^22.23.4 || ^24.22.1 || >=26.12.1`。`wallet-cli` Skill 仍锁定 `@tron-walletcli/wallet-cli@4.14.0`。[详情](./skills/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-10-21</div>
<div className="changelog-body">

### Agent Wallet 文档按 3.0 重写

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">Agent Wallet</span><span className="changelog-tag">破坏性变更</span></div>

- Agent Wallet 各页改为对应 3.0.0：`wallet_cli`、`privy`、`raw_secret` 三种钱包，exec 脚本提供凭据，网络标识须为精确的 CAIP-2。`local_secure`、`AGENT_WALLET_PASSWORD` 和 Python SDK 不再介绍。[详情](./agent-wallet/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-10-21</div>
<div className="changelog-body">

### SKILLS 安装命令固定到 main 分支

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">SKILLS</span><span className="changelog-tag">修复</span></div>

- 使用 `npx skills add https://github.com/BofAI/skills/tree/main -g` 安装，使 Skills 与文档中的 wallet-cli 版本一致。[详情](./skills/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-09-28</div>
<div className="changelog-body">

### SKILLS 3.0.0——移除四个旧技能

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">SKILLS</span><span className="changelog-tag">破坏性变更</span></div>

- Skills 3.0.0 删除了 `agent-wallet`、`bankofai-guide`、`x402-payment` 和 `recharge-skill`，技能目录现有 **6 个技能**；钱包配置、x402 支付和 B.AI 充值统一改用 **`wallet-cli`**，并固定为 `@tron-walletcli/wallet-cli@4.14.0`。[详情](./skills/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-09-28</div>
<div className="changelog-body">

### x402 命令行文档迁移到 wallet-cli

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">x402</span><span className="changelog-tag">CLI</span></div>

- x402 命令行指南移至 [Wallet CLI](/zh-Hans/wallet-cli/)，统一使用 `wallet-cli x402`；独立 x402-cli 的页面已移除。[详情](./x402/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-09-10</div>
<div className="changelog-body">

### Agent Wallet v3.0.0

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">Agent Wallet</span><span className="changelog-tag">破坏性变更</span></div>

- 新增 `wallet_cli` 钱包类型；移除 `local_secure`、主密码与 `AGENT_WALLET_PASSWORD`；`signTransaction()` 返回带类型的结果；移除 `signRaw` / `signMessage`；低阶 API 移到 `/advanced`。[详情](./agent-wallet/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-09-09</div>
<div className="changelog-body">

### 8004 与 Openclaw 扩展校正

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">修复</span><span className="changelog-tag">8004</span><span className="changelog-tag">Openclaw</span></div>

- 8004 文档内部已一致：`setWallet` 由四种互不一致的调用形态统一为每种 SDK 一种，并说明新钱包签名的三种提供方式、移除旧版 TRON `chainId`、改用 SDK 实际接受的网络标识、私钥改从环境变量读取。Openclaw 安装器不再固定在已被取代的技能标签上，并写入正确的 BANK OF AI 域名。*（10 月 23 日更正：这些安装器改动并未发布。）*[8004 详情](./8004/) · [Openclaw 详情](./openclaw-extension/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-09-09</div>
<div className="changelog-body">

### 第二轮文档对照源码校核

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">x402</span><span className="changelog-tag">Agent Wallet</span><span className="changelog-tag">SKILLS</span></div>

- 对 x402 SDK、CLI、Facilitator、Agent Wallet 与 Skills 各仓库做了第二轮校核。修正了载荷字段、重试范围与仅 TRON 可用的能力描述；EVM 授权 gas 代付按真实生效条件重新说明；Agent Wallet SDK 指南补充了 `resolveWallet()` 与 `SignOptions`。[x402 详情](./x402/) · [Agent Wallet 详情](./agent-wallet/) · [SKILLS 详情](./skills/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-09-08</div>
<div className="changelog-body">

### 文档已与当前源代码同步

<div className="changelog-tags"><span className="changelog-tag">文档</span><span className="changelog-tag">x402</span><span className="changelog-tag">Agent Wallet</span><span className="changelog-tag">SKILLS</span></div>

- 已依据当前 x402 SDK、CLI、Facilitator、Agent Wallet 与 Skills 仓库同步英文和简体中文文档。订正内容包括 `auth-capture` 仅有 client 的当前状态、Privy 的 `--network` 例外，以及 `x402-payment` 技能必须使用准确版本 `x402-cli@1.0.1` 的要求；同时修复了仓库链接、MDX 语法与失效的站内链接。[x402 详情](./x402/) · [Agent Wallet 详情](./agent-wallet/) · [SKILLS 详情](./skills/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-09-07</div>
<div className="changelog-body">

### SKILLS 2.0.0 —— 破坏性目录精简

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">SKILLS</span><span className="changelog-tag">破坏性变更</span></div>

- Skills 2.0.0 移除 `multisig-permissions`、`trc20-toolkit-skill`、`trx-staking-skill`、`twitter-digest`、`twitter-mcp`——前三者的 TRON 操作并入 **`wallet-cli`**（现锁定 `@tron-walletcli/wallet-cli@4.13.0`，规范网络标识为十进制 CAIP-2 ID），两个 X/Twitter 技能则移出这个以 DeFi 为核心的集合。目录现共 10 个技能，版本统一为 2.0.0。[详情](./skills/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-08-29</div>
<div className="changelog-body">

### SKILLS —— 安装源锁定 main 分支

<div className="changelog-tags"><span className="changelog-tag">更新</span><span className="changelog-tag">SKILLS</span></div>

- 技能安装现已锁定**稳定的 `main` 分支**——`npx skills add https://github.com/BofAI/skills/tree/main`；其他开发分支可能包含未发布内容。[详情](./skills/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-08-28</div>
<div className="changelog-body">

### x402 SDK v1.2.0 —— TRON 授权资源赞助

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">x402</span><span className="changelog-tag">TRON</span></div>

- **x402 SDK 1.2.0** 新增 `trc20ApprovalResourceSponsoring` 扩展：在 TRON 上，付款方只签名一次性的 `approve(Permit2, MaxUint256)` 而不广播，由启用了该扩展的 facilitator 校验后临时委托付款方所缺的 Stake 2.0 能量（必要时还有带宽）、广播交易并回收资源——因此首笔 Permit2 付款或通道存入无需 TRX。`@bankofai/x402-extensions` 与 `-tron` 升至 1.2.0，四个服务端中间件升至 1.1.1，其余包保持 1.1.0。官方 facilitator 未启用该扩展。[详情](./x402/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-08-26</div>
<div className="changelog-body">

### SKILLS —— 新技能 wallet-cli

<div className="changelog-tags"><span className="changelog-tag">新增</span><span className="changelog-tag">SKILLS</span><span className="changelog-tag">TRON</span></div>

- **`wallet-cli`** 加入技能目录（现共 15 个技能）：通过锁定版 `@tron-walletcli/wallet-cli@4.12.0` 直接完成 TRON 钱包操作——转账、质押、治理、合约、签名、链上查询；Agent 执行时密码仅经 stdin 传入，钱包管理仅限人工。[详情](./skills/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-08-25</div>
<div className="changelog-body">

### x402 SDK v1.1.0 · 文档

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">x402</span><span className="changelog-tag">文档</span></div>

- **x402 SDK 1.1.0**——付款流程显式化（`upfront` / `escrow` 通过 `extra.paymentFlow` 在协议中传递，默认 `authorization`）、客户端消费管控默认开启（单笔约 `$1` 上限 + 默认资产白名单）、付款选择策略与生命周期钩子、EVM 智能账户支持（ERC-7702、白名单内 ERC-6492），`HTTPFacilitatorClient` 默认超时 90 秒。11 个包需整体升级，要求 Node.js 22+。[SDK 功能矩阵](../x402/sdk-features/)
- **文档订正**——移除已废弃的 facilitator 计费内容（`base_fee`、`extra.fee`、`/fee/quote`）；官方服务将匿名 `/settle` 限制为每个 IP 每分钟 1 次；不再宣称 GasFree 会被自动优选——CLI 取第一条匹配过滤条件的支付要求，需要强制时请传 `--scheme exact_gasfree`；TRON Shasta 现已注明「SDK/CLI 可签名、但官方 facilitator 不结算」（请用 Nile 或自建）；CLI 页面标明了它的**锁定依赖**——CLI 1.0.2 内含的 `@bankofai/x402-*` SDK 包仍是 1.0.1，因此尚不具备 1.1.0 的客户端消费管控；Skills 各页的安装命令统一改为 `npx skills add … -g`。[x402 文档](../)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-08-20</div>
<div className="changelog-body">

### Facilitator —— BSC 回执可靠性

<div className="changelog-tags"><span className="changelog-tag">修复</span><span className="changelog-tag">Facilitator</span></div>

- **BSC 主网**（`eip155:56`）的结算回执查询新增备用 RPC 兜底，单个节点无响应不再把已结算的付款误判为失败。[官方 Facilitator](../x402/core-concepts/OfficialFacilitator/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-07-30</div>
<div className="changelog-body">

### x402 CLI v1.0.2 —— 支持 Base

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">x402</span><span className="changelog-tag">Base</span></div>

- **CLI 已支持 Base**——`eip155:8453` 与 `eip155:84532` 均支持 USDC。Base 在 `exact` 方案下使用 EIP-3009 授权，而非 Permit2。
- **Agent Wallet 成为 CLI 默认付款方**——`pay` 用你当前激活的钱包签名，私钥不再进环境变量。若配置了钱包但没有激活项，CLI 会在签名前停下而不是替你选。[详情](./x402/)
- 付费请求不再跟随 HTTP 重定向，避免 `PAYMENT-SIGNATURE` 流向其他源。

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-07-29</div>
<div className="changelog-body">

### 官方 Facilitator —— 支持 Base 结算

<div className="changelog-tags"><span className="changelog-tag">更新</span><span className="changelog-tag">Facilitator</span><span className="changelog-tag">Base</span></div>

- 官方 facilitator 现已结算 **Base USDC**——在 TRON 主网/Nile 与 BSC 主网/测试网之外，新增启用 `eip155:8453`（主网）与 `eip155:84532`（Sepolia）。仓库自带的示例 facilitator 在 EVM 侧仍只注册 `eip155:97` 与 `eip155:56`，自托管的 Base 卖家需自行添加。[官方 Facilitator](../x402/core-concepts/OfficialFacilitator/)
- **自托管破坏性变更**——facilitator 配置只接受规范 CAIP-2 标识符；`bsc:mainnet`、`tron:nile` 这类友好别名不再解析，启动时直接报错。

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-07-21</div>
<div className="changelog-body">

### 文档

<div className="changelog-tags"><span className="changelog-tag">产品更新</span><span className="changelog-tag">文档</span><span className="changelog-tag">x402</span><span className="changelog-tag">SKILLS</span></div>

- **SKILLS —— `x402-payment` 改用 `x402-cli` 付款**（仅限 1.0.1），不再使用内置本地脚本；新增 `--dry-run` 预览、`--max-amount` 限额、GasFree 必须限费，以及规范的 CAIP-2 TRON 标识符。[详情](./skills/)

- **TRON 网络标识符全面改用 CAIP-2 格式**——`tron:0x2b6653dc`（主网）、`tron:0xcd8690dc`（Nile）、`tron:0x94a9059e`（Shasta）。应用代码中建议使用 SDK 常量 `TRON_MAINNET` / `TRON_NILE` / `TRON_SHASTA`，而不是硬编码十六进制字符串。[网络与代币支持](../x402/core-concepts/network-and-token-support/)
- **明确 `auth-capture` 状态**——x402 定义了五种命名方案；`auth-capture` 目前仅提供 EVM client，server 与 facilitator 实现仍待发布。[SDK 功能](../x402/sdk-features/)
- **x402 快速开始精简**——买家与卖家两篇均已简化。
- **新增模型**：LLM Service 增加 Kimi K3 定价文档。
- **BANK OF AI 简介重写**——围绕"你的 AI 究竟多了什么"重新组织，配四项能力概览与端到端执行示例。
- **新增板块——最佳实践**：产品文档之外的动手演练与操作习惯沉淀。[阅读第一篇](../devnotes/first-onchain-swap/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-07-20</div>
<div className="changelog-body">

### x402 CLI v1.0.1

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">x402</span><span className="changelog-tag">TRON</span></div>

- **x402 CLI v1.0.1**——TRON **GasFree** 支付（`exact_gasfree`，无需 TRX）、标准 CAIP-2 网络标识（旧的 `tron:nile` 被拒绝）、`settled` 与 `delivered` 状态区分。基于 x402 SDK 1.0.1。[详情](./x402/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-07-17</div>
<div className="changelog-body">

### 文档

<div className="changelog-tags"><span className="changelog-tag">产品更新</span><span className="changelog-tag">文档</span></div>

- **新增 x402 CLI 文档集**：概览、快速开始、完整命令参考与 FAQ，中英双语。[Wallet CLI 指引](/zh-Hans/wallet-cli/)
- **文档站升级**：离线全文搜索（⌘K）、更新日志页签、板块图标、更清爽的侧边栏布局。

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-07-15</div>
<div className="changelog-body">

### x402 CLI

<div className="changelog-tags"><span className="changelog-tag">新版本</span><span className="changelog-tag">x402</span><span className="changelog-tag">CLI</span></div>

- **`v1.0.0` 首个正式版发布**——`@bankofai/x402-cli`，用于 x402 支付的 TypeScript 命令行客户端：`pay` 支付任意受保护 URL、`serve` 启动本地付费端点、`roundtrip` 端到端冒烟测试。
- 基于已发布的 `@bankofai/x402-core` / `x402-evm` / `x402-tron` SDK 1.0 包构建；`scheme=exact` 配合 Permit2。
- 支持网络：TRON（`tron:mainnet` / `tron:nile` / `tron:shasta`）与 BSC（`eip155:56` / `eip155:97`）。[Wallet CLI 指引](/zh-Hans/wallet-cli/quickstart/)

</div>
</div>
<div className="changelog-entry">
<div className="changelog-date">2026-07-10</div>
<div className="changelog-body">

### SKILLS · LLM Service

<div className="changelog-tags"><span className="changelog-tag">更新</span><span className="changelog-tag">新模型</span><span className="changelog-tag">x402</span></div>

- **SKILLS**——新增 TRON 上 **`exact_gasfree` 方案**的说明。如果你锁定了旧版本，需要重新安装。[详情](./skills/)
- **LLM Service**——新增 **GPT-5.6** 系列：`sol`、`terra`、`luna`。[详情](./llm-service/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-07-02</div>
<div className="changelog-body">

### LLM Service

<div className="changelog-tags"><span className="changelog-tag">新模型</span></div>

- 新增 **Claude Fable 5** 与 **Claude Sonnet 5**，定价完整。[详情](./llm-service/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-06-19</div>
<div className="changelog-body">

### LLM Service

<div className="changelog-tags"><span className="changelog-tag">新模型</span><span className="changelog-tag">定价</span></div>

- 新增 **GLM-5.2**。
- 修正 **Qwen 缓存读取价格**——按旧数字估算过成本的话需要重新核对。[详情](./llm-service/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-06-13</div>
<div className="changelog-body">

### LLM Service

<div className="changelog-tags"><span className="changelog-tag">移除</span></div>

- 废弃模型已从模型列表和定价页移除，继续调用这些模型名会直接报错。[详情](./llm-service/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-06-01</div>
<div className="changelog-body">

### LLM Service

<div className="changelog-tags"><span className="changelog-tag">新模型</span></div>

- 新增 **MiniMax M3** 与 **Claude Opus 4.8**，模型侧边栏按系列重新归类。[详情](./llm-service/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-04-15</div>
<div className="changelog-body">

### SKILLS · Agent Wallet

<div className="changelog-tags"><span className="changelog-tag">文档</span></div>

- **SKILLS**——新增简介，配套快速开始，一条命令完成安装。[详情](./skills/)
- **Agent Wallet**——新增简介，讲清私钥存在哪里、签名怎么完成；配套快速开始带你创建第一个钱包。[详情](./agent-wallet/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-04-01</div>
<div className="changelog-body">

### Openclaw 扩展

<div className="changelog-tags"><span className="changelog-tag">隐私</span></div>

- 扩展界面中的钱包地址改为**脱敏展示**——共享屏幕或录屏时更安全。[详情](./openclaw-extension/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-03-31</div>
<div className="changelog-body">

### Openclaw 扩展

<div className="changelog-tags"><span className="changelog-tag">新增</span></div>

- 在 macOS 与 Linux 之外补充 **Windows 安装指引**。[详情](./openclaw-extension/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-03-22</div>
<div className="changelog-body">

### Agent Wallet

<div className="changelog-tags"><span className="changelog-tag">新增</span><span className="changelog-tag">安全</span></div>

- 发布开发者文档三件套：**CLI 参考**、**SDK 指南**、**SDK Cookbook**。
- 配置示例已移除 `echo $AGENT_WALLET_PASSWORD`，以免把密码显示在终端。如果另行在赋值命令中直接键入密码，明文也可能留在命令历史里。[详情](./agent-wallet/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-03-17</div>
<div className="changelog-body">

### MCP Server · Openclaw 扩展

<div className="changelog-tags"><span className="changelog-tag">新增</span><span className="changelog-tag">文档</span></div>

- **MCP Server**——新增 TRON MCP Server 完整**工具清单**，含参数说明。[详情](./mcp-server/)
- **Openclaw 扩展**——首次发布：简介与快速开始，把浏览器扩展连上 Agent Wallet。[详情](./openclaw-extension/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-03-13</div>
<div className="changelog-body">

### SKILLS

<div className="changelog-tags"><span className="changelog-tag">新增</span></div>

- 发布 **BANK OF AI Skill** 说明文档——正是这套技能包让 AI 客户端学会查余额、问报价，并通过 Agent Wallet 执行交易。[详情](./skills/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-03-10</div>
<div className="changelog-body">

### MCP Server

<div className="changelog-tags"><span className="changelog-tag">新增</span><span className="changelog-tag">TRON</span></div>

- 两种接入方式：**官方服务接入**直接使用托管地址，**本地私有化部署**适用于密钥和流量必须留在自己环境的场景。[详情](./mcp-server/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-03-02</div>
<div className="changelog-body">

### 8004 协议

<div className="changelog-tags"><span className="changelog-tag">更新</span></div>

- 仓库地址从 `bankofai` 迁移到 **`BofAI`**。旧链接会自动跳转，但脚本或依赖里写死的地址需要更新。[详情](./8004/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-02-12</div>
<div className="changelog-body">

### 8004 协议

<div className="changelog-tags"><span className="changelog-tag">新版本</span></div>

- **v1.1.0**——新增支持网络与合约地址页，发布 Usage 三篇（安装、配置 Agent、HTTP 注册），并重写快速开始，完整走通注册第一个 Agent 的流程。[详情](./8004/)

</div>
</div>

<div className="changelog-entry">
<div className="changelog-date">2026-02-11</div>
<div className="changelog-body">

### MCP Server · 8004 协议

<div className="changelog-tags"><span className="changelog-tag">新增</span></div>

- **MCP Server**——**TRON MCP Server** 与 **BSC MCP Server** 首批文档发布，覆盖安装、功能与接口说明。[详情](./mcp-server/)
- **8004 协议**——初版文档上线，讲清链上 Agent 身份解决什么问题以及怎么上手。[详情](./8004/)

</div>
</div>
