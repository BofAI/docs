# 本地私有化部署

:::info 源码与 npm 版本不同
本页的 npm 示例固定使用 **1.1.7**。方式 B 从 **v1.1.11** 源码标签构建，该标签包含下文所述的主网 RPC 覆盖、依赖覆盖、输入限制及 Docker 变更。
:::

## 什么是本地私有化部署？

本地 TRON MCP Server 可以只提供链上查询。转账、质押和合约写入需要启用写入工具，并为服务进程配置签名钱包。[官方云服务](./OfficialServerAccess.md)提供只读查询。

在 `main` 分支上，stdio 默认注册写入工具，`--readonly` 可切换到只读模式。Streamable HTTP 默认只读。使用该版本启用 HTTP 写入时，须配置 `MCP_HTTP_WRITE_TOKEN`，以 `--allow-write` 启动，并在每次 `POST /mcp` 请求中发送匹配的 Bearer 令牌。请按对应版本操作。[HTTP 写入配置](#unreleased-http-write)。

选择 `local_secure` 钱包或通过环境变量提供密钥时，Agent Wallet 在本机签名。Agent Wallet 2.4.0 也支持链类型为 `tron` 的已有 Privy 钱包。此时服务端将交易摘要交给 Privy 签名，再将已签名交易广播到 TRON 网络。[Agent Wallet 2.4.0 的 Privy 配置](https://github.com/BofAI/agent-wallet/blob/v2.4.0/doc/how-to-add-privy-wallet.md)。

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

源码通过 `package.json` 的 `engines` 声明支持的版本。版本不匹配时，npm 默认会发出 `EBADENGINE` 警告，开启 `engine-strict` 后可能会拒绝安装。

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
| 路径 1 · `local_secure` | Agent Wallet 在加载钱包时解密私钥。即使处于只读模式，调用 `get_wallet_address` 获取加密钱包的地址也需要主密码。查询公开链上数据无需密码。 |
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

Agent Wallet 2.4.0 会先检查服务进程的 `AGENT_WALLET_DIR`。只有该目录中没有已配置的钱包，且 `runtime_secrets.json` 和 `AGENT_WALLET_PASSWORD` 都没有提供非空密码时，才会读取环境变量中的密钥。若要从已有钱包配置切换到这种方式，请为服务指定另一个空目录，并取消设置密码环境变量。

私钥使用 `AGENT_WALLET_PRIVATE_KEY`（别名 `TRON_PRIVATE_KEY`），助记词使用 `AGENT_WALLET_MNEMONIC`（别名 `TRON_MNEMONIC`），两者选一。使用助记词时，服务端按 TRON 路径派生地址，账户索引默认为 `0`。如需其他索引，请将 `AGENT_WALLET_MNEMONIC_ACCOUNT_INDEX`（别名 `TRON_ACCOUNT_INDEX`）设为对应的非负整数。重启服务后，先通过 `get_wallet_address` 核对地址再签名。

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

不带 Key 的 TronGrid 请求共用公共限流额度。查询失败时，请确认所选节点支持对应的接口。[排查查询返回 404 的原因](./FAQ.md#query-404)。

#### 覆盖主网 RPC（源码 v1.1.11）

在服务端部署环境设置 `MCP_MAINNET_RPC_URL`，可以同时覆盖主网的 full node、solidity node 和 event server。它优先于 `TRONGRID_API_KEY`，适用于 `mainnet`、`tron`、`trx`，不影响 Nile 和 Shasta，也不能通过 MCP 工具参数设置。

例如，测试部署可以显式使用以下主网 RPC：

```bash
export MCP_MAINNET_RPC_URL="https://tg.ops.sunpump.xyz"
```

请选择提供主网数据的节点。`get_chain_info` 按网络名称映射链 ID。查询索引数据时，节点还需支持相应的 TronGrid 接口，例如账户历史使用的 `/v1/accounts/{address}/transactions` 和合约事件使用的 `/v1/contracts/{address}/events`。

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

在准备存放源码的父目录中一起运行以下命令。构建和 HTTP 启动脚本需要开发依赖 `typescript` 和 `tsx`，即使设置了 `NODE_ENV=production` 也要安装。

```bash
git clone --branch v1.1.11 --depth 1 https://github.com/BofAI/mcp-server-tron.git &&
  cd mcp-server-tron &&
  npm ci --include=dev &&
  npm run build
```

源码 v1.1.11 固定使用 **TronWeb 6.5.2**，依赖 MCP SDK **^1.32.2** 与 Zod **^4.6.7**，Agent Wallet 仍为 **2.x**。根级覆盖修复 TronWeb 的 Axios，并将 Agent Wallet 的解析器统一到服务端的 Zod 4；请保留 `package-lock.json` 与覆盖配置。npm 1.1.7 包不包含这些源码项目的覆盖。

#### 方式 C：以 HTTP 模式运行

以只读 HTTP 模式启动服务，再通过 HTTP 端点连接 MCP 客户端。使用已发布的 npm 包时，可在同一个命令中传入两个参数。

```bash
MCP_HOST=127.0.0.1 npx -y @bankofai/mcp-server-tron@1.1.7 --http --readonly
```

:::caution `-h`是启动 HTTP 模式，不是显示帮助
启动器把 `-h` 当作 `--http` 的简写，把 `-r` 当作 `--readonly` 的简写。它没有帮助参数——输入 `-h` 会直接启动 HTTP 服务器。
:::

如果已经按「方式 B」检出了源码，也可以用脚本：

```bash
MCP_HOST=127.0.0.1 npm run start:http -- --readonly
```

将客户端连接到 `http://127.0.0.1:3001/mcp`。上面两个示例都只监听本机回环地址。服务使用无状态 Streamable HTTP，对 `/mcp` 的 `GET` 和 `DELETE` 返回 `405`，在 `GET /` 返回服务信息。使用 npm 1.1.7 和源码标签 v1.1.11 时，请保留 `--readonly`。省略该参数会默认注册写工具，且服务端无需 Bearer 令牌就会接受请求。

源码 v1.1.11 的 HTTP 入口只接受 **1 MiB 以内的未压缩 JSON**；压缩请求体返回 **415**，超大请求体返回 **413**。stdio 与 HTTP 两种模式下，工具参数中的**数组元素与对象键合计最多 10,000 个**，在 schema 校验前检查。这些是源码 v1.1.11 的限制，不能直接套用于 npm 1.1.7 或尚未核实版本的云部署。

你可以通过环境变量自定义端口和主机：

```bash
export MCP_PORT=3001      # 默认：3001
export MCP_HOST=127.0.0.1   # 默认：0.0.0.0
```

`npx` 和 `npm run start:http` 会将日志写到进程的标准输出和标准错误。`MCP_LOG_DIR` 由日志启动脚本读取。源码中的 `start.sh` 通过 PM2 写入该目录（默认 `./logs`），Docker 入口脚本的默认目录为 `/app/logs`。

##### `main` 分支的 HTTP 写入模式 {#unreleased-http-write}

[PR #21 的 HTTP 写入改动](https://github.com/BofAI/mcp-server-tron/pull/21)已合入 `main`。下方提交和标签 `v1.1.11` 在 `initialize` 和 `GET /` 中都返回版本号 `1.1.11`。请核对 Git 提交来区分两者。

npm 1.1.7 和方式 B 检出的 `v1.1.11` 都会忽略 `--allow-write` 和 `MCP_HTTP_WRITE_TOKEN`。要启用带令牌验证的 HTTP 写入，请在单独目录检出下方指定提交。

```bash
git clone https://github.com/BofAI/mcp-server-tron.git mcp-server-tron-write &&
  cd mcp-server-tron-write &&
  git checkout --detach 510df91abad70b3ab7b68e265fcb66f00ffd1908 &&
  npm ci --include=dev
```

通过服务环境变量 `MCP_HTTP_WRITE_TOKEN` 提供高熵随机令牌。服务端只接受英文字母、数字和 `._~+/=-` 中的字符。在新检出的目录中一起运行下面两行。只有提交号匹配时，服务才会启动。

```bash
test "$(git rev-parse --verify HEAD)" = 510df91abad70b3ab7b68e265fcb66f00ffd1908 &&
  MCP_HOST=127.0.0.1 npm run start:http -- --allow-write
```

示例中的服务只监听本机回环地址。需要远程访问时，在同一台主机上配置 HTTPS 反向代理，并在每次转发 `POST /mcp` 时保留客户端的 `Authorization: Bearer <token>` 请求头。有效的 MCP POST 在令牌缺失或错误时返回 HTTP `401`。服务只有在令牌有效时才会启动写入模式。`--readonly` 或 `-r` 优先于 `--allow-write`。

`select_wallet` 成功后，该进程的所有客户端都会使用新选中的签名钱包。Agent Wallet 2.4.0 还会将选择写入 `wallets_config.json`。需要隔离签名钱包时，请分别启动服务进程，并为各进程指定不同的 `AGENT_WALLET_DIR`。

从这个提交构建的 Debian 13 Distroless 镜像也默认以只读 HTTP 模式启动，运行身份为 UID/GID `1000:1000`，运行镜像省去 npm，服务仍可写入 `/app/logs`。[已核对的 MCP 源码](https://github.com/BofAI/mcp-server-tron/tree/510df91abad70b3ab7b68e265fcb66f00ffd1908)。

#### 方式 D：Docker 部署

两个版本的 Docker 入口都固定使用**只读 HTTP 模式**。在 v1.1.11 中，`docker-start.sh` 直接传入 `--readonly`。在上面的指定提交中，脚本先启动 `docker-start.cjs`，再由它传入同一参数。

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
  -p 127.0.0.1:3001:3001 \
  -v "$(pwd)/logs:/app/logs" \
  --env-file .env.docker \
  mcp-server-tron
```

:::warning
使用 `--env-file`，并将文件排除在版本控制之外（把 `.env.docker` 加入 `.gitignore`），避免把密钥值直接写在命令行中。Docker 管理员仍可检查容器环境变量；env 文件不会让密钥从 `docker inspect` 中隐藏。
:::

v1.1.11 镜像以 **`node`（UID/GID 1000:1000）** 运行，应用文件归 root 所有；服务在 `/app` 内只可写 `/app/logs`。bind mount 会覆盖镜像目录权限，因此启动前须准备宿主机日志目录的属主与写权限。不要挂载宿主机凭据目录或 Docker socket；宿主机日志采集器也须避免跟随链接读取凭据文件。

可通过 `http://127.0.0.1:3001/health` 检查 HTTP 服务。v1.1.11 容器将标准输出追加到挂载目录 `logs/` 下的 `mcp-server-tron-YYYY-MM-DD-combined.log`，将标准错误追加到 `mcp-server-tron-YYYY-MM-DD-error.log`。文件名采用容器启动当天的日期。跨过零点后，新日志仍写入原文件，直到容器重启。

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

使用 stdio 时，需要让启动服务的进程取得相应环境变量。例如，使用路径 1 并通过环境变量提供主密码时，在 [Codex](https://developers.openai.com/codex/mcp/) 的 `[mcp_servers.tron-local]` 下添加 `env_vars = ["AGENT_WALLET_DIR", "AGENT_WALLET_PASSWORD"]`，然后从已导出这些变量的终端启动 Codex。使用 HTTP 时，在服务端配置钱包。请勿将密码、私钥或助记词写入项目文件。

---

### 第四步：验证接入是否成功

重启 MCP 客户端后，调用 `get_supported_networks`，确认客户端可以调用工具。服务端返回内置的网络列表。使用 HTTP 部署时，`/health` 可检查 HTTP 服务是否启动。即使节点离线，这两项检查也可以成功。

```json
{ "supportedNetworks": ["mainnet", "nile", "shasta"] }
```

要验证节点连接，调用 `get_chain_info` 并传入 `{"network":"nile"}`。若要验证自定义主网节点，传入 `{"network":"mainnet"}`。成功时，结果中包含节点返回的十进制字符串区块高度 `blockNumber` 和配置的 `rpcUrl`。RPC 请求失败时，工具结果会标记 `isError: true`。这些检查都无需钱包。

如果配置了签名钱包，可调用 `get_wallet_address` 核对 Base58 和 Hex 地址。要在 Nile 测试转账，还需要启用写入模式，并在转出钱包中准备足够的测试 TRX。

:::info 获取测试 TRX
打开 [Nile 水龙头](https://nileex.io/join/getJoinPage)，填入测试钱包的 Base58 公开地址，领取测试 TRX。其他领取方式见 [TRON 测试代币指南](https://developers.tron.network/docs/getting-testnet-tokens-on-tron)。
:::

---

## 下一步

- 想了解每个工具的详细参数和用法？ → [完整能力清单](./ToolList.md)
- 遇到问题？ → [常见问题](./FAQ.md)
