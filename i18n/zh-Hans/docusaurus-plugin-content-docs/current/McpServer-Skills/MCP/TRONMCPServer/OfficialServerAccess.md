# 官方云服务接入

## 什么是官方云服务？

官方云服务是由 **BANK OF AI** 托管的 TRON MCP Server 实例，用于为 AI 客户端提供 **TRON 区块链的只读查询能力**。

在传统方式下，如果你想让 AI 助手读取链上数据，通常需要：

- 在本地安装 Node.js 和相关依赖
- 克隆代码仓库并完成构建
- 配置环境变量和网络参数
- 自行维护服务器版本更新

这些准备工作对于"只是想查个余额"的用户来说过于繁重。

**官方云服务的核心作用，就是将这些基础设施工作全部托管。** 你只需要在 AI 客户端的配置中添加一行服务地址，即可开始与 TRON 区块链对话。

### 使用官方云服务的主要优点

**1. 查询公开数据无需签名钱包**

查余额、交易或合约状态时，提供公开地址或交易 ID 即可。`generate_account` 在服务端离线生成新密钥对，也被归入只读工具。新私钥会直接出现在 MCP 客户端收到的结果中。需要签名钱包时，请按[本地部署](./LocalPrivatizedDeployment.md)中的钱包配置步骤操作。

**2. 官方维护与持续升级**

云服务由官方统一维护。要确认实际部署版本，请用 MCP 客户端连接 `https://tron-mcp-server.bankofai.io/mcp`，读取 `initialize` 响应中的 `result.serverInfo.version`。要检查服务是否在线，可向同一主机发送 `GET /health`。维护内容包括：

- 新工具和功能的更新
- 底层 TRON 网络升级的适配
- 性能和稳定性的持续优化

你无需关心版本号，也不需要手动执行 `npm install` 或重新构建。

**3. 覆盖绝大部分真实场景**

日常中最常用的操作——查地址余额、分析交易详情、读取合约状态、查看超级代表列表、监控链上事件——全部属于只读查询，通过云服务就能完整覆盖。只有当你需要实际转移资产（转账、质押、合约写入等）时，才需要切换到[本地私有化部署](./LocalPrivatizedDeployment.md)。

> 简单来说：**官方云服务就像 TRON 区块链的"只读 API 网关"**，AI 客户端只需要知道服务地址，就可以查询链上的一切公开数据。

:::warning 重要说明
官方云服务仅提供**只读访问**。**不支持**转账、合约写入、质押以及任何其他写操作。如需完整功能，请使用[本地私有化部署](./LocalPrivatizedDeployment.md)。
:::

---

## 如何接入官方云服务？

如果客户端可以直接添加远程 MCP 地址，在 MCP 设置里选择 Streamable HTTP，填入 `https://tron-mcp-server.bankofai.io/mcp` 即可。以下项目级配置示例使用 Node.js、`npx` 和 `add-mcp` 2.6.1。

### 方式一：对话式安装（最简单）

在需要接入的项目中，把以下指令交给助手。

```text
在当前项目运行 npx --yes add-mcp@2.6.1 list -a codex。
如果已经注册 https://tron-mcp-server.bankofai.io/mcp，展示现有条目。
需要新增条目时使用下方命令。如果名称 tron-mcp-server 已被占用，先在命令末尾加上 --name 和一个未使用的名称。
npx --yes add-mcp@2.6.1 https://tron-mcp-server.bankofai.io/mcp -a codex -y
安装后再列出 Codex 服务，展示保存的名称和 URL。
```

如果使用 Claude Code，请在各条命令中将 `codex` 换成 `claude-code`；使用 Cursor 则换成 `cursor`。请在该客户端将要打开的项目目录内运行。

### 方式二：一键自动安装（命令行）

先在项目目录运行 `npx --yes add-mcp@2.6.1 list -a codex`。如果已有名为 `tron-mcp-server` 的条目，下方安装命令会替换整条配置，包括原有的本地启动命令或自定义请求头。如果目标 URL 已经注册，直接使用现有条目。如果该名称属于另一台服务，可在确认 `tron-cloud` 未被使用后，为安装命令加上 `--name tron-cloud`。

```bash
npx --yes add-mcp@2.6.1 https://tron-mcp-server.bankofai.io/mcp -a codex -y
npx --yes add-mcp@2.6.1 list -a codex
```

`-a` 明确指定要配置的客户端。如果只传 `-y`，安装器会按项目目录里的标记选择客户端，可能选中多个。目录没有标记时，它会把所有支持项目级配置的客户端都列为安装目标。下表中的路径均相对于运行命令的目录。

| 目标客户端 | `-a` 使用的名称 | 项目配置文件 |
| --- | --- | --- |
| Codex | `codex` | `.codex/config.toml` |
| Claude Code | `claude-code` | `.mcp.json` |
| Cursor | `cursor` | `.cursor/mcp.json` |

列表命令读取已写入的配置。在目标客户端打开或重新加载项目，再执行下方的查询以验证连接。

一次安装到多个客户端时，请逐个核对结果。出现 `Installed with errors` 且退出码为 1 时，部分客户端可能已经写入配置。分别列出各客户端的服务，修复失败的配置后，用 `-a` 单独重试该客户端。

### 方式三：交互式安装（最精细控制）

在终端中运行以下命令，可以手动选择目标客户端并在保存前核对配置。

```bash
npx --yes add-mcp@2.6.1 https://tron-mcp-server.bankofai.io/mcp
```

:::tip 提示
本文档以在终端中运行命令为例展示安装过程。
:::

#### 安装过程详解

安装器会引导你完成以下几步，照着做就行：

**1️⃣ 识别服务来源**

安装器会自动识别远程 MCP 服务地址，并为其生成服务名称：

```
◇  Source: https://tron-mcp-server.bankofai.io/mcp (remote)
│
●  Server name: tron-mcp-server
```

**2️⃣ 选择要安装到哪些 AI 工具**

安装器会根据当前目录里的标志性文件夹和文件（如 `.claude`、`.cursor`、`.vscode`、`.mcp.json`）检测 AI 工具，例如 Claude Code、Cursor。用空格键勾选你要用的：

```
◇  Detected 1 agent
│
◇  Select agents to install to
│  Claude Code
```

**3️⃣ 确认安装信息**

如果勾选的工具都同时支持项目级和全局配置，安装器会先问 **Installation scope**（`Project` / `Global`），下面的摘要对应 `Project`。随后安装器会展示安装摘要，确认无误后选择 `Yes` 开始安装：

```
◇  Installation Summary ────╮
│                           │
│  Server: tron-mcp-server  │
│  Type: remote             │
│  Scope: Project           │
│  Agents: Claude Code      │
│                           │
├───────────────────────────╯
│
◇  Proceed with installation?
│  Yes
```

**4️⃣ 安装完成！**

看到类似以下输出，说明 TRON MCP Server 已经成功安装到你选择的 AI 工具中：

```
◇  Installation complete
│
◇  Installed to 1 agent ──────────────────╮
│                                         │
│  ✓ Claude Code: ~/my-project/.mcp.json  │
│                                         │
├─────────────────────────────────────────╯
│
└  Done!
```

安装完成后，即可使用 TRON MCP Server 开始与 TRON 区块链交互。

---

## 验证接入是否成功

接入完成后，你可以直接向 AI Agent 提出以下问题来测试：

```
查询 TRON 主网当前的区块高度
```

如果收到正常响应（例如显示当前区块高度），说明接入成功。

如遇到问题，请查阅[常见问题](./FAQ.md)进行排查。

---

## 可用能力一览

通过官方云服务连接时，可以使用全部**只读**工具，包括但不限于：

| 分类 | 示例能力 |
| :--- | :--- |
| 余额查询 | 查询地址的 TRX 余额、指定 TRC20 的余额，或列出 TronGrid 返回的 TRC20 持仓 |
| 交易查询 | 查询交易详情、收据、资源消耗 |
| 区块数据 | 按区块号、按哈希查询，最新区块，批量查询 |
| 账户信息 | 账户详情、资源情况、委托信息、带宽/能量 |
| 智能合约读取 | 调用 view/pure 函数、获取 ABI、合约元数据 |
| 事件查询 | 按交易、按合约地址、按区块号查询事件 |
| 网络状态 | 链信息、资源价格、支持的网络列表 |
| 治理 | 超级代表列表、提案、奖励查询 |
| 地址工具 | 格式转换、地址验证 |

完整能力清单请参阅 [完整能力清单](./ToolList.md)。

---

## 下一步

- 需要转账、质押或合约写入？ → [本地私有化部署](./LocalPrivatizedDeployment.md)
- 想看所有 97 个工具的详细说明？ → [完整能力清单](./ToolList.md)

