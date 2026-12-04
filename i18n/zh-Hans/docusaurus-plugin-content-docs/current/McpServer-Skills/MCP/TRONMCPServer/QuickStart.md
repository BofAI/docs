# 快速开始

[TRON MCP 官方云服务](./OfficialServerAccess.md)支持通过公开地址或交易 ID 查询链上数据，无需钱包或 API Key。

## 准备工作

使用支持 Streamable HTTP 远程 MCP 的客户端。下方的命令行安装方式还需要 Node.js 和 `npx`。

## 安装

如果客户端支持直接添加远程 MCP 服务，可在 MCP 设置中填入 `https://tron-mcp-server.bankofai.io/mcp`，然后执行下方的查询。也可以把下面的指令交给能运行终端命令的助手，在当前项目配置服务。示例以 Codex 为目标。

```text
在当前项目运行 npx --yes add-mcp@2.6.1 list -a codex。
如果已经注册 https://tron-mcp-server.bankofai.io/mcp，展示现有条目。
需要新增条目时使用下方命令。如果名称 tron-mcp-server 已被占用，先在命令末尾加上 --name 和一个未使用的名称。
npx --yes add-mcp@2.6.1 https://tron-mcp-server.bankofai.io/mcp -a codex -y
安装后再列出 Codex 服务，展示保存的名称和 URL。
```

如果使用 Claude Code，请在各条命令中将 `codex` 换成 `claude-code`；使用 Cursor 则换成 `cursor`。请在该客户端将要打开的项目目录内运行。

## 试用一下

在对话框中输入：

```text
用 get_chain_info 查询 TRON 主网，告诉我当前区块高度和 RPC 地址。
```

成功时，结果包含 `network: "mainnet"`、以十进制字符串表示的区块高度 `blockNumber`，以及节点的 `rpcUrl`。这条查询无需钱包或账户地址。

:::info 云服务的能力范围
云服务支持公开数据查询，包括读取合约状态。要签署转账或提交合约写入交易，请在[本地部署](./LocalPrivatizedDeployment.md)中配置签名钱包。
:::

---

## 继续探索

接入成功后，不妨多试几个问法，感受一下 TRON MCP Server 的能力范围：

| 试试这样说 | 它会做什么 |
| :--- | :--- |
| 查询主网第 65000000 个区块，显示它的区块 ID。 | 按区块高度查询 |
| 查询主网能量和带宽的单价。 | 读取以 SUN 为单位的链参数 |
| 把 41eca9bc828a3005b9a3b909f2cc5c2a54794de05f 转为 Base58。 | 返回 Nile USDT 合约地址 `TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf` |
| 查询主网 USDT 合约 TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t 最近五条已确认的 Transfer 事件，最新的排在前面。 | 按合约查询，传入 `eventName: "Transfer"`、`onlyConfirmed: true`、`limit: 5` 和 `orderBy: "block_timestamp,desc"`。 |
| 如果查到了事件，用第一条事件的交易 ID 在主网查询回执。 | 将该事件的 `transactionId` 作为 `txHash` 传给 `get_transaction_info`。 |

这些只是冰山一角。完整的 97 个工具和 6 个提示词模板（只读云服务提供其中 68 个读取工具和 4 个提示词模板），请查阅 [完整能力清单](./ToolList.md)。

---

## 下一步

你已经完成了第一次链上交互。接下来取决于你想做什么：

- 需要转账、合约调用等写操作？ → [本地私有化部署](./LocalPrivatizedDeployment.md)
- 想深入了解云服务的连接方式？ → [官方云服务接入](./OfficialServerAccess.md)（TronGrid API Key 通过 `TRONGRID_API_KEY` 环境变量作用于自建实例，对托管服务无效——详见[本地私有化部署](./LocalPrivatizedDeployment.md)）
- 想看所有可用工具的详细说明？ → [完整能力清单](./ToolList.md)
