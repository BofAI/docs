# 常见问题与排查

遇到问题时，先来这里找找答案。本页按照你最可能遇到的顺序组织：先是连接问题（最常见），然后是认证与密钥、链上错误、AI 行为异常，最后是一些通用的常见问题。

---

## 连接问题

连接问题通常发生在首次配置阶段。如果 AI 客户端无法识别 TRON 工具，多半是这里出了问题。

### 你的 MCP 客户端提示"无法连接到 MCP 服务器"

先确认客户端连接的是官方远程服务，还是本机启动的进程。

1. **官方远程服务。** 在客户端选择 Streamable HTTP，核对地址 `https://tron-mcp-server.bankofai.io/mcp`。直接使用 URL 时无需本机运行 Node.js。[官方服务接入](./OfficialServerAccess.md)
2. **本地 stdio。** 使用 npm 1.1.7 时，将 `command` 设为 `npx`，查询用的 `args` 为 `["-y", "@bankofai/mcp-server-tron@1.1.7", "--readonly"]`。在启动客户端的环境中运行 `node --version` 和 `npx --version`。若使用已构建的 v1.1.11 源码，命令为 `node`，参数是 `build/index.js` 的绝对路径。该标签要求 Node.js 22.23.4+（22.x）或 24.22.1+（24.x）。[按客户端配置 stdio](./LocalPrivatizedDeployment.md#配置说明)
3. **项目配置。** 打开运行 `add-mcp` 时所在的项目。[Codex](https://developers.openai.com/codex/config-reference/) 会跳过未受信任项目中的 `.codex/config.toml`。使用 [Claude Code](https://code.claude.com/docs/en/mcp) 时，运行 `claude mcp list` 检查 `.mcp.json` 中的服务是否在等待批准。若显示 `Pending approval`，请启动交互式 `claude` 审核该条目。Cursor 读取 `.cursor/mcp.json`。在项目内执行 `npx --yes add-mcp@2.6.1 list -a codex` 可核对已保存的 URL。其他客户端请将 `codex` 换成 `claude-code` 或 `cursor`。
4. 重新连接服务，在客户端调用 `get_supported_networks`。如果连接失败，查看该客户端的 MCP 日志，核对它启动的命令或请求的 URL。

### HTTP 模式下"连接被拒绝"

在服务所在机器检查监听地址和端口。使用默认端口时，运行：

```bash
curl -fsS http://127.0.0.1:3001/health
```

健康端点返回的 JSON 包含 `"status": "ok"`。客户端的 Streamable HTTP 地址是 `http://127.0.0.1:3001/mcp`。如果端口被占用，可在另一个端口启动本机只读服务。

```bash
MCP_HOST=127.0.0.1 MCP_PORT=3002 npx -y @bankofai/mcp-server-tron@1.1.7 --http --readonly
```

此时健康检查和客户端地址都应改用端口 `3002`。从另一台机器连接时，请检查服务实际监听的接口、端口和防火墙。客户端的 `127.0.0.1` 指向客户端自己。

### 已经连上服务，为什么个别查询返回 404？ {#query-404}

如果 `initialize` 成功，工具返回 `isError: true` 并提示 `Request failed with status code 404`，说明 MCP 服务已收到调用。请核对 `network` 和该工具使用的上游接口。`/health` 只检查 MCP 服务是否在线，`get_supported_networks` 读取内置网络列表，两者都不会检查上游接口。

2026 年 12 月 17 日实测官方云服务的主网查询时，`get_chain_parameters`、`get_events_by_contract_address`、`get_transaction` 和 `get_contract_info` 返回了 404。同一连接下，`get_block`、`get_transaction_info` 和 `fetch_contract_abi` 可用。需要回执时，把交易 ID 作为 `txHash` 传给 `get_transaction_info`。需要 ABI 时，把 `contractAddress` 传给 `fetch_contract_abi`。

使用[自建服务](./LocalPrivatizedDeployment.md#覆盖主网-rpc源码-v1111)查询索引数据时，确认 RPC 提供方支持所需的 TronGrid 兼容 `/v1` 接口。例如，合约事件查询使用 `/v1/contracts/{address}/events`。

### HTTP 413 / 415 或工具参数过大

源码 v1.1.11 中，**413** 表示 JSON 请求体超过 **1 MiB**，请拆分请求；**415** 表示请求体被压缩，请发送未压缩 JSON。工具参数中的**数组元素与对象键合计超过 10,000 个**时，MCP SDK 也会在工具处理函数运行前拒绝。较大的 ABI 或 multicall 批次可能触发此限制，请缩小批次；这些拒绝发生在工具执行之前。

### 为什么 `cancel_all_unfreeze_v2` 会在签名前报错？ {#cancel-unfreeze-error}

配置好钱包后，npm 1.1.7、源码标签 `v1.1.11` 和已核对的 `main` 提交搭配 TronWeb 6.5.2 时，都会返回 `tronWeb.transactionBuilder.cancelAllUnfreezeV2 is not a function`。[服务端](https://github.com/BofAI/mcp-server-tron/blob/510df91abad70b3ab7b68e265fcb66f00ffd1908/src/core/services/staking.ts)调用的方法名和 SDK 实际提供的 [`cancelUnfreezeBalanceV2`](https://tronweb.network/docu/docs/API%20List/transactionBuilder/cancelUnfreezeBalanceV2/) 不一致。出现此错误时尚未签名或广播，原有解质押申请仍然有效。

[TRON 的取消解质押操作](https://developers.tron.network/docs/unstaking)会把等待期内的金额全部重新质押，并提取已到期的金额。解质押时失去的投票不会自动恢复。如果只想提取已到期的金额，使用 `withdraw_expire_unfreeze`。

### 写入工具出现但返回钱包错误 {#write-tools-wallet-error}

在写入模式下，即使尚未配置钱包，服务端也会注册转账和质押工具。这些工具在被调用时检查钱包是否可用。例如，转账可能返回 `Error transferring TRX: <原因>`，其中原因由 Agent Wallet 提供。[钱包错误信息](#wallet-error-messages)

签名时，服务端可以读取已有私钥的环境变量，也可以使用 Agent Wallet 2.x 钱包。按部署指南配置密钥来源，重启本地 MCP 服务，再调用 `get_wallet_address` 核对返回的 `base58` 地址。[本地私有化部署](./LocalPrivatizedDeployment.md)

:::info
官方云服务、使用 `--readonly` 启动的实例，以及已核对的 `main` 提交默认启动的 HTTP 服务都不会注册写工具。[核对启动模式](./LocalPrivatizedDeployment.md#unreleased-http-write)。
:::

---

## 认证与密钥问题

### 钱包错误信息 {#wallet-error-messages}

TRON MCP Server 使用 [Agent Wallet](../../../Agent-Wallet/Intro.md) 进行所有钱包管理。当写入工具（或 `get_wallet_address` / `sign_message`）拿不到钱包时，错误文本会告诉你属于哪种情况：

| 错误文本 | 含义 |
| :--- | :--- |
| `resolve_wallet could not find a wallet source in config or env` | 完全没有钱包：解析不到密码，钱包目录中没有任何钱包，且 `AGENT_WALLET_PRIVATE_KEY`、`TRON_PRIVATE_KEY`、`AGENT_WALLET_MNEMONIC`、`TRON_MNEMONIC` 都未设置。 |
| `Password required for local_secure wallets` | 服务端需要解锁 `local_secure` 钱包，但既未读到已保存的主密码，也未读到 `AGENT_WALLET_PASSWORD`。 |
| `No active wallet set.` | 解析到了密码，但钱包目录中没有任何钱包。此时私钥和助记词环境变量都会被忽略——请用 Agent Wallet 创建或导入钱包，或去掉密码以走环境变量私钥路径。 |
| `MAC mismatch — wrong password or corrupted file` | 使用解析到的密码验证密钥库时，完整性校验失败。密码错误或密钥库文件损坏都可能触发此错误。 |
| `Wallet not configured.` | Agent Wallet 连配置都无法加载——例如 `runtime_secrets.json` 或 `wallets_config.json` 格式错误。 |
| `Provide only one of AGENT_WALLET_PRIVATE_KEY or AGENT_WALLET_MNEMONIC` | 使用 agent-wallet 2.4.0（源码 v1.1.11 锁定的版本，npm 1.1.7 的 `^2.3.0` 也解析到此版本）时，走到了环境变量路径，且同时设置了私钥（`AGENT_WALLET_PRIVATE_KEY` 或 `TRON_PRIVATE_KEY`）和助记词（`AGENT_WALLET_MNEMONIC` 或 `TRON_MNEMONIC`）。服务端会原样透传这段文本，例如 `Error transferring TRX: Provide only one of …`，或 `get_wallet_address` 返回的 `Error: Provide only one of …`。去掉其中一个即可。 |

Agent Wallet 2.4.0 从 `AGENT_WALLET_PRIVATE_KEY` 或其别名 `TRON_PRIVATE_KEY` 读取私钥，从 `AGENT_WALLET_MNEMONIC` 或其别名 `TRON_MNEMONIC` 读取助记词。只有走到环境变量路径——解析不到任何密码**且**钱包目录里一个钱包都没有——时才会读取这些变量；否则它们会被静默忽略，上面的「同时设置」错误也不会出现。

前两种情况的解决方法：

1. **还没有钱包。** 按[本地私有化部署](./LocalPrivatizedDeployment.md)的路径 1，在单独的空目录中创建一个加密的 2.x 钱包。
2. **已有钱包**。若通过终端启动服务，在同一个 Bash 会话运行以下命令，并在提示出现后输入主密码。
   ```bash
   IFS= read -r -s -p 'Agent Wallet master password: ' AGENT_WALLET_PASSWORD && export AGENT_WALLET_PASSWORD && printf '\n'
   ```
   从图形客户端启动时，请通过服务进程的环境提供钱包目录和密码。如果该目录中已经保存了运行时密码，服务端会优先读取它。
3. 重启本地 MCP 服务，使其重新读取钱包配置。若客户端通过 stdio 启动服务，请重新启动该连接。

### 切换钱包失败后，为什么钱包 ID 和地址不一致？ {#wallet-switch-error}

`select_wallet` 会先保存新钱包 ID，再加载钱包。如果加载失败，`get_wallet_address` 可能返回新的 `walletId` 和进程缓存的旧钱包 `base58` 地址。此时请暂停该进程上所有客户端的签名操作。重新选择可用钱包，确认切换成功，再核对 ID 和地址都与目标钱包一致后恢复签名。

### "MAC mismatch — wrong password or corrupted file" 错误

先核对服务进程的 `AGENT_WALLET_DIR` 是否指向原来的 2.x 钱包目录，默认值为 `~/.agent-wallet`。Agent Wallet 2.4.0 优先读取该目录 `runtime_secrets.json` 中的非空密码，然后才读取 `AGENT_WALLET_PASSWORD`。如果已知正确密码，但文件里保存了旧值，可在原目录内临时重命名 `runtime_secrets.json`，按[上文的 Bash 示例](#wallet-error-messages)提供正确密码，重启服务并核对钱包地址。重命名后的文件仍含有明文密码。

保留原密钥库及其备份。如果丢失主密码但备有该地址的原私钥或助记词，可按[本地私有化部署](./LocalPrivatizedDeployment.md)的路径 1 指定另一个空目录，在交互流程中选择导入。使用助记词时请选择原来的派生方式和账户索引。核对恢复出的 TRON 地址与原地址一致，再让服务使用新目录。新生成的钱包拥有独立的地址，重置钱包无法恢复原密钥。

### TronGrid API Key 不生效

已配置了 API Key 但请求仍然受到限速，检查以下几点：

1. **变量名是否正确**。正确的变量名是 `TRONGRID_API_KEY`（不是 `TRON_API_KEY` 或其他变体）。

2. **Key 是否仍然有效**。登录 [trongrid.io](https://www.trongrid.io/) 确认 API Key 处于激活状态。

3. **TronGrid API Key 由服务端配置。** 服务端从进程环境读取 `TRONGRID_API_KEY`。源码 v1.1.11 仅向官方 HTTPS TronGrid 源发送 `TRON-PRO-API-KEY`。如需使用自己的配额，请在本地或自托管实例上设置该环境变量。`main` 分支 HTTP 写入模式的 `Authorization` 请求头用于验证 MCP 客户端身份。[HTTP 写入配置](/zh-Hans/McpServer-Skills/MCP/TRONMCPServer/LocalPrivatizedDeployment/#unreleased-http-write)。

4. **检查主网 RPC 覆盖。** 源码 v1.1.11 中，`MCP_MAINNET_RPC_URL` 优先于 Key。覆盖为其他 RPC 源时不会发送 TronGrid 凭据。取消覆盖可恢复自动选择，或在部署环境中配置所需端点；修改后须重启服务。详见[网络配置](./LocalPrivatizedDeployment.md#覆盖主网-rpc源码-v1111)。

---

## 链上错误

这些错误发生在交易执行阶段，通常与链上资源或合约逻辑有关。

### "带宽不足"

先用 `get_account_resource` 查看发送地址在目标网络上的带宽额度和已用量，包括免费带宽、质押或受委托所得的带宽。可用带宽不足时还可能消耗 TRX。在同一网络调用 `get_bandwidth_prices` 可查询带宽单价历史。

### "能量不足"

与智能合约交互（包括 TRC20 代币转账）需要消耗能量。如果质押的能量不够用，系统会燃烧 TRX 来弥补；如果 TRX 也不够，交易就会失败。

**怎么解决：**
- 调用附带的 TRX 为零时，向 `estimate_energy` 传入合约地址、函数名、ABI、实际参数和发送方的 `ownerAddress`。读取 `energyUsed` 作为估算值，其中已包含罚能量。调用附带 TRX 时，按实际金额设置 `call_value`（SUN）再模拟。[能量估算字段与模拟限制](./ToolList.md#智能合约)
- 质押 TRX 换取能量："质押 500 TRX 获取能量"
- `write_contract` 没有手续费上限参数，请确保钱包有足够 TRX 燃烧以补足能量缺口。只有 `deploy_contract` 接受 `feeLimit`（单位 Sun，默认 1,000,000,000 = 1000 TRX），部署大合约时可以让 AI 调高它

### "账户不存在"或"账户未激活"

先用 `validate_address` 核对地址格式，再在指定网络调用 `get_account`。核对返回地址，必要时先统一为十六进制或 Base58。结果只有 `network` 表示节点在已固化状态中未查到账户。结果含 `Error` 表示查询失败。这两种情况下，`get_balance` 都可能显示零。索引工具 `get_account_info` 收到空账户列表时，也可能显示 `address: ""` 和 `balance_trx: "0"`。[TRON 已固化账户查询](https://developers.tron.network/reference/walletsolidity-getaccount)

如果需要显式激活一个已生成的地址，请在配置了签名钱包的本地写入实例调用 `create_account`，明确提供目标 `address` 和 `network`。它会广播一笔交易。随后在同一网络将返回的 `txHash` 传给 `get_transaction_info` 核对执行结果。

### 能查到交易，但回执是 `{}`

`get_transaction` 从全节点读取交易，`get_transaction_info` 向已固化交易接口查询回执。后者返回 `{}` 表示该接口目前没有这笔交易的回执。保留原交易 ID，核对网络，稍后用同一个 `txHash` 再查。`get_transaction_info_by_id` 的参数名是 `value`，查询的是同一接口。等到回执里的 `id` 与原交易匹配，再核对执行结果。

### 交易显示"REVERT"状态

`REVERT` 表示合约执行已回滚。要确定原因，可在交易所在网络调用 `get_transaction_info`，查看回执以及节点返回的错误信息。

**怎么排查：**
1. 让 AI 诊断："诊断一下交易 [哈希] 为什么会 revert"
2. 常见原因包括：代币余额或授权额度不足、调用了没有权限的函数、传入了无效参数、合约特定的业务逻辑条件不满足
3. 使用 `read_contract` 查询合约状态，了解需要满足什么前置条件

---

## AI 行为问题

这些问题与 AI 模型本身的行为有关，而不是 TRON MCP Server 的 bug。

### AI 构造了无效地址

让用户提供完整地址。用 `validate_address` 检查 `isValid`。工具在本地调用 `TronWeb.isAddress`，返回的 `format` 仅根据前缀和长度判断，即使地址无效也可能显示 `base58`。

若需确认账户在指定网络上的状态，请调用 `get_account`，同时提供 `address` 和 `network`（例如 `nile`）。收款地址的归属仍需与收款方核对。

### AI 尝试调用不存在的工具

重新连接后使用 MCP 的 `tools/list` 查看该实例实际提供的工具，再从列表中选择。只读实例仅提供只读工具，诊断交易的 `diagnose_transaction` 属于 `prompts/list`。[完整能力清单](./ToolList.md)

### 响应速度较慢

几种常见原因和对策：

- **没有 TronGrid API Key**：未设置 `TRONGRID_API_KEY` 且未覆盖主网 RPC 时，源码 v1.1.11 中主网请求走 `https://hptg.bankofai.io`，npm `1.1.7`（`npx` 运行的版本）则不带 Key 访问 `https://api.trongrid.io`。配置免费的 API Key 后会使用你自己的 TronGrid 配额；源码 v1.1.11 需保持 `MCP_MAINNET_RPC_URL` 未设置，才会自动选择 TronGrid。
- **复杂的多工具工作流**：某些操作（如钱包全貌分析）需要多个串行调用，等待是正常的
- **确认查询的网络**。查询哪条链的数据，就在请求中指定对应的 `network`。切换到测试网会查询另一条链的数据。
- **提示词更明确**：减少 AI 的探索性调用——直接告诉它用哪个工具、查哪个网络

---

## 通用问题

### 主网、Nile 和 Shasta 有什么区别？

| 网络 | 用途 | 是否有真实价值 | 如何获取代币 |
| :--- | :--- | :--- | :--- |
| **主网** | 生产环境 | 是（真实 TRX） | 交易所购买 |
| **Nile** | 开发测试（推荐） | 否（测试代币） | 水龙头免费领取 |
| **Shasta** | 开发测试 | 否（测试代币） | 水龙头免费领取 |

建议始终先在 Nile 上开发和测试，确认无误后再在主网执行。

### 能否同时使用多个 TRON MCP Server 实例？

可以。给官方只读服务和本地实例分别取名，方便客户端选择连接。网络由工具调用中的 `network` 参数决定。`get_account`、`transfer_trx` 和 `create_account` 省略该参数时都使用主网。即使把本地实例命名为 `nile`，执行这些测试网操作时也要明确传入 `"network": "nile"`。

### 如何更新到最新版本？

先查询 npm 的发布标签，再将要使用的版本写入客户端的启动参数。下例使用文档已核对的 1.1.7。

```bash
npm view @bankofai/mcp-server-tron dist-tags.latest
npx -y @bankofai/mcp-server-tron@1.1.7
```

如需跟随 npm 的发布标签，可将包参数换为 `@bankofai/mcp-server-tron@latest`。重启 MCP 服务后，读取 `initialize` 响应中的 `result.serverInfo.version`。官方托管服务的 `/mcp` 也支持此方法。直连自建的 v1.1.11 HTTP 服务时，还可读取 `GET /` 返回的 `version`。

使用 HTTP 写入时，请按[指定提交和启动步骤](./LocalPrivatizedDeployment.md#unreleased-http-write)部署。标签 `v1.1.11` 和已核对的 `main` 构建都显示 `1.1.11`。将 HTTP 写入服务切换到该标签会失去 Bearer 令牌校验。

使用 stdio 或只读 HTTP（`--readonly`）时，在 `mcp-server-tron` 的上级目录一起运行以下命令，重新构建已核对的标签版本。

```bash
cd mcp-server-tron &&
  git fetch --tags origin &&
  git checkout --detach refs/tags/v1.1.11 &&
  npm ci --include=dev &&
  npm run build
```

### 支持哪个 MCP 协议版本？

协议版本由 `@modelcontextprotocol/sdk` 协商决定。源码 v1.1.11 依赖 `^1.32.2`，锁定为 **1.32.2**；npm 1.1.7 声明 `^1.22.0`，实际 SDK 版本取决于安装时的锁文件。MCP 协议版本 **2025-11-25** 需要 SDK 1.24.1 或更高版本——SDK 1.22.0–1.24.0 最高只支持 2025-06-18。初始化时，SDK 1.32.2 会接受支持列表中的版本（`2025-11-25`、`2025-06-18`、`2025-03-26`、`2024-11-05`、`2024-10-07`）。如果请求的版本不在列表内，服务端会返回 `2025-11-25`。客户端需要支持协商出的版本才能继续。


