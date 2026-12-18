# 简介

:::note
Agent Wallet 文档介绍现有 SDK、服务端和社区集成所使用的 `@bankofai/agent-wallet` 3.x SDK 与 CLI。新钱包通过 [wallet-cli](../wallet-cli/quickstart.md) 配置。Agent Wallet 可通过 `wallet_cli` 钱包类型关联已有账户，并委托 CLI 签名。

截至 2026-11-26，npm `latest` 为 **3.0.0**，`beta` 为 **3.1.0-beta.1**。**3.1.0** 源码已合入 `main`，待发布到 npm。参见 [npm 发布标签](https://registry.npmjs.org/@bankofai%2fagent-wallet)与 [安装和版本要求](./Developer/SDK-Guide.md#sdk-version-requirements)。
:::

## 享受 AI Agent 便利，告别私钥泄露焦虑

### 你的私钥，距离被盗可能只差一次文件读取

你想让 AI 代理帮你自动完成链上操作——刷空投、做兑换、付 Gas 费、定时转账。要做这些事，AI 代理需要一把"钥匙"（私钥）来替你签名。

于是你把私钥以明文的方式保存在了电脑的一个配置文件里——谁能读到这个文件，谁就拿到了你的私钥。

**这就好比把银行卡和密码贴在脑门上，走进了一间挤满陌生人的办公室。**

那间办公室就是你的电脑。那些"陌生人"就是你机器上同时运行的一切——MCP Server、浏览器插件、AI 编程助手、自动化脚本。其中有权限读取该文件的程序，都可以复制里面的明文私钥。

---

### 这不是吓你，它正在发生

- **依赖链投毒。** 你装了一个好用的 MCP Server。三个月后，它 200 个 npm 依赖中的某一个被注入了恶意代码——悄悄扫描所有文件，找到长得像私钥的字符串就发走。你完全不知道发生了什么，等你发现的时候，钱包已经空了。

- **"好心"代理的意外泄露。** AI 助手为了理解你的项目，读了整个工作目录。你的配置文件也在里面。助手把文件内容发给远端 API 做分析。你的私钥现在安静地躺在别人的服务器日志里——不是被偷的，是被"顺便"上传的。

- **Git 的"完美记忆"。** 你在开发时把私钥写进了代码，后来删了。但三周前你 commit 过一次。`git log -p` 里还有。即使最新版已删除私钥，能访问旧提交的人仍然可以从中取出私钥。

上述情况都可能留下可读取的私钥副本，位置包括本地文件、远程日志和 Git 历史。

---

## 思路：统一的签名接口，密钥放在别处

你平时用 Web3 钱包（比如 TronLink/MetaMask）时，会把明文私钥贴进每个应用吗？当然不会。钱包保管私钥，替你签名。

**Agent-wallet 给 AI 代理提供同样的东西：一个统一的签名接口（`getAddress`、`signTransaction`、`signTypedData`），背后接你选定的密钥后端。** 你的代理代码——或者它所使用的 MCP Server / Skill——只需请 Agent-wallet 签名，自己从不接触私钥。

Agent-wallet 3.x 支持三种钱包类型：

| 钱包类型 | 私钥在哪里 | 适用场景 |
| :--- | :--- | :--- |
| `wallet_cli` | [wallet-cli](../wallet-cli/quickstart.md) 将软件账户的密钥保存在加密密钥库中。Agent Wallet 启动 wallet-cli 子进程，通过标准输入提供本次签名所需的密码。 | 本机签名 |
| `privy` | 由 [Privy](https://privy.io) 托管——你的磁盘上没有私钥。签名请求发往 Privy API。 | 已在使用 Privy 的服务端代理 |
| `raw_secret` | **以明文**保存在 `~/.agent-wallet/wallets_config.json` 中。 | 仅限开发和一次性测试密钥 |

在 CI 等一次性环境中，SDK 也可以直接从环境变量（`AGENT_WALLET_PRIVATE_KEY` 或 `AGENT_WALLET_MNEMONIC`）读取私钥。这同样是明文——参见 [SDK 接入指南](./Developer/SDK-Guide.md)。

:::caution 从 2.x 升级
3.0 移除了 `local_secure` 钱包类型、Agent Wallet 主密码、`AGENT_WALLET_PASSWORD` 和 `runtime_secrets.json`。3.x 不会自动转换已有的 `local_secure` 钱包。请备份 2.x 实际使用的目录，并记录每个钱包显示的地址。如果原钱包是用助记词创建的 `local_secure`，在新版本中按原索引重新导入助记词时，只能恢复原派生类型对应的地址。[2.x 迁移步骤](./FAQ.md#upgrade-from-2x)。
:::

---

## 方案对比

| | :x: 传统方案（私钥明文写在配置文件里） | :white_check_mark: Agent-wallet + `wallet_cli` |
| :--- | :--- | :--- |
| **代理的配置里存的是什么** | :x: 私钥本身 | :white_check_mark: wallet-cli 账户 ID 和密码来源（最好是 `exec` 脚本） |
| **密钥文件被其他程序读到** | :rotating_light: **全军覆没** | :shield: keystore 由 wallet-cli 加密 |
| **TRON 与 EVM 用同一套签名 API** | :warning: 看你的代码 | :white_check_mark: 所有后端都是同一个 `Wallet` 接口 |
| **能离线运行吗？** | :warning: 看情况 | `raw_secret` 在本机签名。`wallet_cli` 软件账户需要能离线获取密码才能离线签名。`privy` 需要连接 Privy API。 |

---

## 三步完成第一次签名

不需要先搞懂所有概念，先跑起来再说。这条路径使用最快的 `raw_secret` 类型，配合一把**一次性测试私钥**（绝不要用于真实资金）：

**第一步——安装 Agent-wallet：**
```bash
npm install -g @bankofai/agent-wallet
```

**第二步——导入测试私钥：**
```bash
agent-wallet add raw_secret -w intro_test &&
  agent-wallet resolve-address intro_test
```
按提示选择 `private_key`，在终端输入一次性测试私钥。CLI 会将它明文保存到 `wallets_config.json`。如果 `intro_test` 已存在，请换一个新 ID，并同步替换下方签名命令中的 ID。确认输出的 EVM 地址与测试钱包一致后再继续。

**第三步——完成第一次签名：**
```bash
agent-wallet sign typed-data '{"types":{"EIP712Domain":[{"name":"name","type":"string"},{"name":"chainId","type":"uint256"}],"Message":[{"name":"contents","type":"string"}]},"primaryType":"Message","domain":{"name":"AgentWallet","chainId":1},"message":{"contents":"Hello from my AI agent"}}' -n eip155:1 -w intro_test
```

看到以 `Signature:` 开头的一行输出——恭喜，你的 Agent-wallet 已经上线了。

> 涉及真实资金时，请改为连结 wallet-cli 账户。完整步骤见 **[快速开始](./QuickStart.md)**。

---

## 下一步：接入你的 AI 代理

Agent-wallet 配好了，签名也通了。接下来的问题是：**怎么让我的 AI 代理用上这个钱包？**

根据你的角色，走不同的路：

### 🎮 我是普通玩家——用现成的工具

你完全不需要懂代码！可以直接使用配套的工具：**[OpenClaw Extension](../Openclaw-extension/Intro.md) + [MCP Server](../McpServer-Skills/MCP/Intro.md) + [Skills](../McpServer-Skills/SKILLS/Intro.md)**。请以各工具自己的配置页为准确认它使用哪种钱包——新的配置直接使用 [wallet-cli](../wallet-cli/quickstart.md)。

#### 🤝 它们是怎么配合干活的？

官方托管的 TRON MCP 服务提供只读工具。本地 MCP 服务启用写入工具并配置签名钱包后，可以提交交易。wallet-cli Skill 则直接调用 wallet-cli。[TRON MCP 部署模式](../McpServer-Skills/MCP/TRONMCPServer/Intro.md) · [Wallet CLI Skill](../McpServer-Skills/SKILLS/BANKOFAISkill.md)

接入 Agent Wallet 的应用先核对网络、收款方和金额，再调用所选钱包的 `signTransaction`。使用 `wallet_cli` 软件账户时，本地 wallet-cli 进程用 keystore 签名，应用收到已签名交易后可以广播。如果流程需要用户确认，应在调用签名前完成。[签名示例](./Developer/SDK-Cookbook.md)

> 迫不及待想试试？去 👉 **[快速开始](./QuickStart.md)** 跟着做一遍。

### ⌨️ 我是进阶用户——想用 CLI 管理钱包

需要管理多个钱包、使用 exec 脚本凭据、自定义存储目录？去 **[CLI 命令行手册](./Developer/CLI-Reference.md)**。

### 👨‍💻 我是开发者——自己写代理

<details>
<summary>展开开发者路线 — TypeScript SDK</summary>

Agent Wallet 3.x 的 TypeScript SDK 读取 CLI 写入的配置。配置好钱包后，可用下面的代码查看默认钱包在 TRON Nile 测试网上的地址。

```typescript
import { resolveWallet } from "@bankofai/agent-wallet";

const wallet = await resolveWallet({ network: "tron:3448148188" }); // TRON Nile
console.log(await wallet.getAddress());
```

如何构建交易、核对收款地址和金额并调用 `wallet.signTransaction()` 签名，见 [TRX 转账示例](./Developer/SDK-Cookbook.md#tron-转账)。

> **[SDK 接入指南](./Developer/SDK-Guide.md)** — 手把手集成教程。
> **[完整代码示例](./Developer/SDK-Cookbook.md)** — 端到端真实交易：TRON 转账、BSC 转账、x402 支付签名。

</details>

---

## 支持的链

所有网络都使用规范的 CAIP-2 标识：

| 链类型 | 网络 |
| :--- | :--- |
| **EVM** | `eip155:<chainId>` — Ethereum（`eip155:1`）、BSC（`eip155:56`）、Base（`eip155:8453`）及任何 EVM 兼容链，主网和测试网均支持 |
| **TRON** | `tron:<chainId>` — 主网（`tron:728126428`）、Nile 测试网（`tron:3448148188`）、Shasta 测试网（`tron:2494104990`） |

使用 `wallet_cli` 钱包时，请运行 `wallet-cli networks -o json` 查找已安装版本支持的网络，并将对应的 `id` 传给 Agent Wallet。[SDK 网络参数](./Developer/SDK-Guide.md#网络)

两种链类型共享同一套接口——学一次，到处用。

---

## 还有疑问？

| 我想知道… | 去这里 |
| :--- | :--- |
| AI 会不会把我钱包掏空？ | [常见问题](./FAQ.md) — 给代理单独开一个小额钱包 |
| 从来没写过代码？ | [快速开始](./QuickStart.md) |
| 更喜欢命令行？ | [CLI 命令行手册](./Developer/CLI-Reference.md) |
| 要自己写代理？ | [SDK 接入指南](./Developer/SDK-Guide.md) |
| 想找现成的代码？ | [完整代码示例](./Developer/SDK-Cookbook.md) |
