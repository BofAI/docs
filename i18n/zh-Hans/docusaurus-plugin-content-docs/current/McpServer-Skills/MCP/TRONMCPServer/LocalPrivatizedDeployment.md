# 本地私有化部署

:::info 源码与 npm 版本不同
本页的 npm 示例固定使用 **1.1.7**。方式 B 从 **v1.1.11** 源码标签构建，该标签包含下文所述的主网 RPC 覆盖、依赖覆盖、输入限制及 Docker 变更。
:::

## 什么是本地私有化部署？

本地 TRON MCP Server 可以只提供链上查询。转账、质押和合约写入需要启用写入工具，并为服务进程配置签名钱包。[官方云服务](./OfficialServerAccess.md)提供只读查询。

在 `main` 分支上，stdio 默认注册写入工具，`--readonly` 可切换到只读模式。Streamable HTTP 默认只读。使用该版本启用 HTTP 写入时，须配置 `MCP_HTTP_WRITE_TOKEN`，以 `--allow-write` 启动，并在每次 `POST /mcp` 请求中发送匹配的 Bearer 令牌。请按对应版本操作。[HTTP 写入配置](#unreleased-http-write)。

选择 `local_secure` 钱包或通过环境变量提供密钥时，Agent Wallet 在本机签名。Agent Wallet 2.4.0 也支持已有的 Privy 钱包。此时服务端将交易摘要交给 Privy 签名，再将已签名交易广播到 TRON 网络。[Agent Wallet 2.4.0 的 Privy 配置](https://github.com/BofAI/agent-wallet/blob/v2.4.0/doc/how-to-add-privy-wallet.md)。

### 本地部署能做什么？

启用写入工具后，本地服务支持以下操作。

- **转账**：发送 TRX 和 TRC20 代币
- **智能合约**：部署新合约、调用状态变更函数、管理合约设置
- **质押与委托**：冻结 TRX 获取能量/带宽、将资源委托给其他地址
- **治理**：为超级代表投票、创建和审批提案
- **钱包管理**：多钱包切换、消息签名、账户权限更新
- **交易构建**：创建未签名交易、广播已签名交易

当然，所有只读查询能力同样完整保留。

---

## 开始之前

### 环境要求

| 要求 | 说明 |
| :--- | :--- |
| **Node.js** | 源码 v1.1.11 要求 **22.23.4+（22.x）或 24.22.1+（24.x）**（[下载](https://nodejs.org/)）；20.x、23.x、25.x 与 26.x 不在其声明范围内。npm 1.1.7 声明 `>=20`，两种方式均请使用上述 22.x/24.x 安全基线。 |
| **TronGrid API Key** | 可选但推荐（[申请地址](https://www.trongrid.io/)） |

验证 Node.js 版本：

```bash
node --version  # 推荐：v22.23.4+ 或 v24.22.1+
```

这一要求写在 `package.json` 的 `engines` 字段里：在源码检出中用其他 Node.js 版本执行 `npm install`，会打印 `EBADENGINE` 警告但仍会完成安装；服务端运行时也不会检查 Node.js 版本。

### 安全原则

在配置钱包之前，请务必理解以下安全原则：

:::danger 安全警告
**切勿**将私钥或助记词直接保存在 MCP 配置文件中。这些文件通常未加密，可能被意外分享或提交到 Git。请务必使用系统环境变量或加密钱包。
:::

---
## 安装步骤
### 第一步：配置钱包

只读链上查询可以直接进入第二步。要使用需要签名的工具，请先为服务进程配置 [Agent Wallet](../../../Agent-Wallet/Intro.md)。这些工具会在调用时解析钱包。[钱包故障排查](./FAQ.md#write-tools-wallet-error)。

#### Agent Wallet

| Agent Wallet 配置方式 | 服务端如何取得签名凭证 |
| :--- | :--- |
| 路径 1 · `local_secure` | 私钥加密保存在磁盘上，签名时由 Agent Wallet 使用主密码解锁密钥库。启用写入工具后，可用 `select_wallet` 切换已配置的钱包。 |
| 路径 2 · 环境变量 | Agent Wallet 从服务进程的环境变量读取明文私钥或助记词。能读取该值的人就能取得签名凭证。这种方式只使用一个活动钱包。 |

> TRON MCP Server 依赖 Agent Wallet **2.x**（源码 v1.1.11 使用 `@bankofai/agent-wallet ^2.4.0`，锁定为 2.4.0；npm 1.1.7 使用 `^2.3.0`）。[Agent-Wallet 文档](../../../Agent-Wallet/Intro.md)描述的是 3.x，本服务端尚未使用该版本——请按本页的 2.x 命令操作。

#### 路径 1：生成新钱包（推荐新用户使用）

为新的 MCP 钱包选择一个空目录。在终端运行以下命令，按提示设置主密码并选择生成钱包。这个命令通过 `npx` 运行 Agent Wallet 2.4.0，可以与已安装的 3.x CLI 并用。

```bash
export AGENT_WALLET_DIR="$HOME/.agent-wallet-tron-mcp"
npx --yes @bankofai/agent-wallet@2.4.0 start local_secure --save-runtime-secrets
```

`--save-runtime-secrets` 会将主密码以明文保存到所选目录的 `runtime_secrets.json`。如果只希望在进程运行期间提供密码，请在首次设置时省略该参数，通过服务端环境传入 `AGENT_WALLET_PASSWORD`。[在 Bash 中输入主密码](./FAQ.md#wallet-error-messages)

如果已有 2.x 加密钱包，请直接使用现有目录和原主密码。服务进程必须使用同一个 `AGENT_WALLET_DIR`。从图形客户端启动时，在服务配置的 `env` 中填写目录的绝对路径。重启服务后，调用 `get_wallet_address`，确认返回的 `base58` 与预期地址一致，再使用签名工具。

#### 路径 2：从环境变量读取已有私钥 {#路径-2导入已有私钥}

如果你已经有想使用的私钥，通过 `AGENT_WALLET_PRIVATE_KEY` 环境变量设置（Agent Wallet 也接受别名 `TRON_PRIVATE_KEY`，以及通过 `AGENT_WALLET_MNEMONIC` 或 `TRON_MNEMONIC` 设置助记词）。注意优先级：只有在**解析不到任何密码**（既没有 `runtime_secrets.json`，也没有 `AGENT_WALLET_PASSWORD`）**且**钱包目录里一个钱包都没有时，才会走到这条环境变量路径。如果你已经执行过「路径 1」、保存过运行时密码，或跑过 Openclaw 安装器，密钥库路径会优先生效，这些变量会被静默忽略。

在启动服务的 Bash 会话中运行下面这一行。看到提示后再粘贴私钥并按回车。输入不会回显，私钥也不会写入命令历史。

```bash
IFS= read -r -s -p 'Private key: ' AGENT_WALLET_PRIVATE_KEY && export AGENT_WALLET_PRIVATE_KEY && printf '\n'
```

:::tip
只验证变量是否存在，不要打印其值。需要持久化存储时，使用路径 1 的加密 Agent Wallet，不要把私钥写入 shell 启动配置文件。

```bash
node -e 'console.log(Boolean(process.env.AGENT_WALLET_PRIVATE_KEY))'
```
:::

---

### 第二步：配置网络（可选）

#### TronGrid API Key

在源码 v1.1.11 中，未设置 `MCP_MAINNET_RPC_URL` 时，API Key 决定默认主网节点。对于频繁的链上查询，建议配置一个免费的 TronGrid API Key：

```bash
# 在启动服务的 Bash 会话中执行。
IFS= read -r -s -p 'TronGrid API key: ' TRONGRID_API_KEY && export TRONGRID_API_KEY && printf '\n'
```

在 [trongrid.io](https://www.trongrid.io/) 免费注册即可获取。未覆盖主网 RPC 时，默认选择如下：

| 网络 | 已设置 `TRONGRID_API_KEY` | 未设置 `TRONGRID_API_KEY` |
| :--- | :--- | :--- |
| **Mainnet** | `https://api.trongrid.io`，并以 `TRON-PRO-API-KEY` 请求头携带你的 Key（使用你自己的配额） | 源码 v1.1.11：回退到 `https://hptg.bankofai.io`。npm `1.1.7`（`npx` 运行的版本）：不带 Key 访问 `https://api.trongrid.io` |
| **Nile** | `https://nile.trongrid.io`（同样携带 Key 请求头） | `https://nile.trongrid.io` |
| **Shasta** | `https://api.shasta.trongrid.io`（同样携带 Key 请求头） | `https://api.shasta.trongrid.io` |

不配置 Key 也能正常使用，但不带 Key 发往 TronGrid 的请求（npm `1.1.7` 的主网，以及 Nile / Shasta）共用 TronGrid 的公共限流，高频使用时可能遇到限流错误。如果希望主网请求走 TronGrid 并使用你自己的配额，再配置即可。

#### 覆盖主网 RPC（源码 v1.1.11）

在服务端部署环境设置 `MCP_MAINNET_RPC_URL`，可以同时覆盖主网的 full node、solidity node 和 event server。它优先于 `TRONGRID_API_KEY`，适用于 `mainnet`、`tron`、`trx`，不影响 Nile 和 Shasta，也不能通过 MCP 工具参数设置。

例如，测试部署可以显式使用以下主网 RPC：

```bash
export MCP_MAINNET_RPC_URL="https://tg.ops.sunpump.xyz"
```

请选用提供主网数据的节点。服务端按网络名称从本地映射表中取链 ID。若要用 `get_account_transactions` 查询账户交易历史，这个节点还须提供 TronGrid 的 `/v1/accounts/{address}/transactions` 接口。

留空即可沿用上表的默认选择。请填写绝对 HTTP 或 HTTPS URL，可以包含基础路径，但不能包含凭据、查询串或片段。RPC 客户端有缓存，修改后须重启服务。Docker 部署可将该变量写入 `.env.docker`，或在 `docker run` 中传入 `-e MCP_MAINNET_RPC_URL=https://tg.ops.sunpump.xyz`。

源码 v1.1.11 仅当所配置 RPC URL 的源为官方 HTTPS TronGrid（`https://api.trongrid.io`、`https://nile.trongrid.io` 或 `https://api.shasta.trongrid.io`）时附加 `TRON-PRO-API-KEY`。其他 RPC 源即使设置了 `TRONGRID_API_KEY` 也不会收到该 Key。

---

### 第三步：本地私有化部署

需要本次核对的 v1.1.11 源码及安全更新时，使用方式 B。方式 A 运行的是较早发布的 npm 包。

#### 方式 A：使用 npx 运行已发布包

在客户端的 stdio 启动配置中使用下面的命令，运行文档已核对的 npm 1.1.7。[配置说明](#配置说明)

```bash
npx -y @bankofai/mcp-server-tron@1.1.7
```

#### 方式 B：从源码克隆

使用本次核对的源码 tag、锁文件和安全覆盖配置构建：

```bash
git clone --branch v1.1.11 --depth 1 https://github.com/BofAI/mcp-server-tron.git
cd mcp-server-tron
npm ci
npm run build
```

源码 v1.1.11 固定使用 **TronWeb 6.5.2**，依赖 MCP SDK **^1.32.2** 与 Zod **^4.6.7**，Agent Wallet 仍为 **2.x**。根级覆盖修复 TronWeb 的 Axios，并将 Agent Wallet 的解析器统一到服务端的 Zod 4；请保留 `package-lock.json` 与覆盖配置。npm 1.1.7 包不包含这些源码项目的覆盖。

#### 方式 C：以 HTTP 模式运行

以只读 HTTP 模式启动服务，再通过 HTTP 端点连接 MCP 客户端。使用已发布的 npm 包时，可在同一个命令中传入两个参数。

```bash
npx -y @bankofai/mcp-server-tron@1.1.7 --http --readonly
```

:::caution `-h`是启动 HTTP 模式，不是显示帮助
启动器把 `-h` 当作 `--http` 的简写，把 `-r` 当作 `--readonly` 的简写。它没有帮助参数——输入 `-h` 会直接启动 HTTP 服务器。
:::

如果已经按「方式 B」检出了源码，也可以用脚本：

```bash
npm run start:http -- --readonly
```

将 MCP 客户端连接到 `http://localhost:3001/mcp`。服务使用无状态 Streamable HTTP，对 `/mcp` 的 `GET` 和 `DELETE` 返回 `405`，在 `GET /` 返回服务信息。npm 1.1.7 和 v1.1.11 标签源码通过 `--readonly` 隐藏写工具。将 `MCP_HOST` 设为 `127.0.0.1` 可将监听限制在本机。

源码 v1.1.11 的 HTTP 入口只接受 **1 MiB 以内的未压缩 JSON**；压缩请求体返回 **415**，超大请求体返回 **413**。stdio 与 HTTP 两种模式下，工具参数中的**数组元素与对象键合计最多 10,000 个**，在 schema 校验前检查。这些是源码 v1.1.11 的限制，不能直接套用于 npm 1.1.7 或尚未核实版本的云部署。

你可以通过环境变量自定义端口和主机：

```bash
export MCP_PORT=3001      # 默认：3001
export MCP_HOST=0.0.0.0   # 默认：0.0.0.0
```

`npx` 和 `npm run start:http` 会将日志写到进程的标准输出和标准错误。`MCP_LOG_DIR` 由日志启动脚本读取。源码中的 `start.sh` 通过 PM2 写入该目录（默认 `./logs`），Docker 入口脚本的默认目录为 `/app/logs`。

##### `main` 分支的 HTTP 写入模式 {#unreleased-http-write}

`main` 分支的 Streamable HTTP 默认以只读模式启动，启用写入时必须使用 Bearer 令牌。截至 2026 年 11 月 26 日，最新源码标签为 `v1.1.11`，npm 最新发布版为 `1.1.7`，两者均早于这次改动。[已合并的 PR #21](https://github.com/BofAI/mcp-server-tron/pull/21)。

方式 B 检出的 `v1.1.11` 会忽略 `--allow-write` 和 `MCP_HTTP_WRITE_TOKEN`。在该版本执行下方写入命令会启用写工具，服务端却不会校验令牌。请在单独目录检出以下指定提交。

```bash
git clone https://github.com/BofAI/mcp-server-tron.git mcp-server-tron-write &&
  cd mcp-server-tron-write &&
  git checkout --detach 510df91abad70b3ab7b68e265fcb66f00ffd1908 &&
  npm ci
```

通过服务进程的环境变量提供高熵随机令牌 `MCP_HTTP_WRITE_TOKEN`。在新检出的目录中一起运行下面两行。只有当前提交与核对过的版本一致时，服务才会启动。

```bash
test "$(git rev-parse --verify HEAD)" = 510df91abad70b3ab7b68e265fcb66f00ffd1908 &&
  MCP_HOST=127.0.0.1 npm run start:http -- --allow-write
```

示例中的服务只监听本机回环地址。需要远程访问时，在同一台主机上配置 HTTPS 反向代理，并在每次转发 `POST /mcp` 时保留客户端的 `Authorization: Bearer <token>` 请求头。有效的 MCP POST 在令牌缺失或错误时返回 HTTP `401`。服务只有在令牌有效时才会启动写入模式。`--readonly` 或 `-r` 优先于 `--allow-write`。

连接到同一服务进程的客户端共用一个活跃钱包。一个客户端调用 `select_wallet` 后，该进程上所有客户端后续发起的转账都会使用选中的钱包。需要分别使用独立签名钱包时，请运行多个服务进程，并为每个进程单独配置钱包。

从这个提交构建的 Debian 13 Distroless 镜像也默认以只读 HTTP 模式启动，运行身份为 UID/GID `1000:1000`，运行镜像省去 npm，服务仍可写入 `/app/logs`。[已核对的 MCP 源码](https://github.com/BofAI/mcp-server-tron/tree/510df91abad70b3ab7b68e265fcb66f00ffd1908)。

#### 方式 D：Docker 部署

在 Docker 容器中运行 TRON MCP Server，适合隔离、可重现的环境。Docker 镜像始终以**只读 HTTP 模式**运行：`docker-start.sh` 固定传入 `--readonly`，没有关闭它的开关。

用文本编辑器创建 `.env.docker`，将占位符换成自己的 TronGrid Key，并把该文件排除在版本控制之外。

```dotenv
TRONGRID_API_KEY=你的key
```

```bash
# 构建镜像
docker build -t mcp-server-tron .   # 需要「方式 B」的源码检出——Dockerfile 不包含在已发布的 npm 包里

mkdir -p logs
# 确保宿主机日志目录可由 UID/GID 1000:1000 写入。

# 使用 --env-file 运行容器
docker run -d \
  -p 3001:3001 \
  -v "$(pwd)/logs:/app/logs" \
  --env-file .env.docker \
  mcp-server-tron
```

:::warning
使用 `--env-file`，并将文件排除在版本控制之外（把 `.env.docker` 加入 `.gitignore`），避免把密钥值直接写在命令行中。Docker 管理员仍可检查容器环境变量；env 文件不会让密钥从 `docker inspect` 中隐藏。
:::

v1.1.11 镜像以 **`node`（UID/GID 1000:1000）** 运行，应用文件归 root 所有；服务在 `/app` 内只可写 `/app/logs`。bind mount 会覆盖镜像目录权限，因此启动前须准备宿主机日志目录的属主与写权限。不要挂载宿主机凭据目录或 Docker socket；宿主机日志采集器也须避免跟随链接读取凭据文件。

可通过 `http://localhost:3001/health` 检查 HTTP 服务。v1.1.11 容器将标准输出追加到挂载目录 `logs/` 下的 `mcp-server-tron-YYYY-MM-DD-combined.log`，将标准错误追加到 `mcp-server-tron-YYYY-MM-DD-error.log`。文件名采用容器启动当天的日期。跨过零点后，新日志仍写入原文件，直到容器重启。

:::tip
Docker 镜像适用于只读部署。如需在本地转账或质押，请使用方式 A 或 B 的 stdio 模式，并配置 Agent Wallet。
:::

#### 配置说明

以下项目级配置通过 stdio 启动方式 A 的 npm 1.1.7，只启用查询工具。在已有配置中添加 `tron-local` 条目即可，保留其他服务设置。

**Codex** 使用项目的 `.codex/config.toml`。

```toml
[mcp_servers.tron-local]
command = "npx"
args = ["-y", "@bankofai/mcp-server-tron@1.1.7", "--readonly"]
```

**Claude Code** 使用项目的 `.mcp.json`，**Cursor** 使用项目的 `.cursor/mcp.json`。两者的 JSON 条目相同。

```json
{
  "mcpServers": {
    "tron-local": {
      "command": "npx",
      "args": ["-y", "@bankofai/mcp-server-tron@1.1.7", "--readonly"]
    }
  }
}
```

使用方式 B 时，将 `command` 设为 `node`，并将 `args` 改为 `["/absolute/path/to/mcp-server-tron/build/index.js", "--readonly"]`，填写已构建入口的绝对路径。如需使用写工具，请先按步骤 1 配置签名钱包，再移除 stdio 参数中的 `--readonly`。使用 HTTP 或 Docker 时，将客户端连接到运行中服务的 URL，例如 `http://127.0.0.1:3001/mcp`。

如果你的 MCP 客户端不继承系统环境变量，则需要在客户端设置中显式配置它们。**请确保任何存储凭证的配置文件不会被分享或提交到版本控制系统**。

---

### 第四步：验证接入是否成功

重启 MCP 客户端后，调用 `get_supported_networks`，确认客户端可以调用工具。服务端返回内置的网络列表。使用 HTTP 部署时，`/health` 可检查 HTTP 服务是否启动。即使节点离线，这两项检查也可以成功。

```json
{ "supportedNetworks": ["mainnet", "nile", "shasta"] }
```

要验证节点连接，调用 `get_chain_info` 并传入 `{"network":"nile"}`。若要验证自定义主网节点，传入 `{"network":"mainnet"}`。成功时，结果中包含节点返回的十进制字符串区块高度 `blockNumber` 和配置的 `rpcUrl`。RPC 请求失败时，工具结果会标记 `isError: true`。这些检查都无需钱包。

如果配置了签名钱包，可调用 `get_wallet_address` 核对 Base58 和 Hex 地址。要在 Nile 测试转账，还需要启用写入模式，并在转出钱包中准备足够的测试 TRX。

:::info 获取测试 TRX
可以从 TRON 水龙头免费获取 Nile 测试网的测试 TRX。访问 [nile.tronscan.org](https://nile.tronscan.org) 查找水龙头入口，或在网上搜索"TRON Nile 水龙头"。
:::

---

## 下一步

- 想了解每个工具的详细参数和用法？ → [完整能力清单](./ToolList.md)
- 遇到问题？ → [常见问题](./FAQ.md)
