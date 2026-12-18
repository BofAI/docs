# 完整能力清单

TRON MCP Server 提供 **97 个工具**、**6 个提示词模板**和 **1 个资源定义**。这个页面是完整的能力清单——当你想知道"它到底能做什么"或者"某个工具叫什么名字"时，来这里查就对了。

## 先了解两个概念

下方示例中的 `TXyz...`、`abc123...` 等是占位符。使用时请替换为所选网络上的完整地址或 64 位十六进制交易 ID。

:::info 读取 vs 写入
每个工具都标记了**模式**——"读取"或"写入"：

- **读取工具**可查询链上数据、转换地址或读取服务端的钱包信息。只读模式也会注册这些工具。能否取得钱包信息取决于服务端的钱包配置。
- **写入工具**包括转账、质押和合约写入。需要签署交易的工具在执行时必须有可用钱包。[钱包配置](./LocalPrivatizedDeployment.md)

在**只读模式**下（官方云服务或带 `--readonly` 启动的本地服务），客户端可见 68 个读取工具和 4 个提示词模板。写入模式还会注册 29 个写入工具和 2 个提示词模板（`prepare_transfer` 和 `interact_with_contract`）。如果列表里有转账工具，但调用时返回钱包错误，请检查签名钱包。[钱包故障排查](./FAQ.md#write-tools-wallet-error)
:::

:::info 源码 v1.1.11 输入限制
全部工具参数中的数组元素与对象键**合计最多 10,000 个**，在 schema 校验前检查；较大的 ABI 与 multicall 参数也计入此限制。HTTP 入口另外只接受 **1 MiB** 以内的未压缩 JSON。这些限制针对源码 v1.1.11；截至 2026-12-17，npm `latest` 仍为 1.1.7。
:::

:::tip network 参数
大多数工具都有一个可选的 `network` 参数，用于指定目标网络（`mainnet`、`nile` 或 `shasta`；`tron` / `trx` 等同于 `mainnet`，`testnet` 等同于 `nile`）。不指定时默认走主网。在测试阶段，建议每次都明确指定 `nile`，避免意外操作主网。
:::

---

## 工具（共 97 个）

### 钱包与地址

管理钱包身份和地址格式转换。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `get_wallet_address` | 获取当前已配置钱包的地址（Base58 和 Hex 格式） | - | 读取 |
| `list_wallets` | 逐个读取已配置钱包的地址。任一钱包加载失败都可能导致整个查询失败。通过环境变量提供密钥时，可用钱包的 ID 为 `single`。 | - | 读取 |
| `select_wallet` | 切换当前进程所有客户端共用的活跃钱包，并将选择保存在钱包目录中。通过环境变量提供密钥时无法切换钱包。[切换失败时的处理方法](./FAQ.md#wallet-switch-error) | `walletId` | 写入 |
| `sign_message` | 签署 `message` 的 UTF-8 文本。使用 Agent Wallet 2.4.0 的 TRON 适配器时，返回值虽标为 `personal_sign`，签名时却没有加上 TronWeb `signMessageV2` 使用的消息前缀。[TRON 适配器](https://github.com/BofAI/agent-wallet/blob/v2.4.0/packages/typescript/src/core/adapters/tron.ts) | `message` | 写入 |
| `convert_address` | 在 Base58（`T...`）与 TRON 十六进制（`41...`）间转换。输入带 `0x` 前缀的 20 字节地址时，工具可以算出 Base58 地址，但 `hex` 原样返回输入，`isValid` 为 `false`。将得到的 Base58 地址再传入一次，即可得到 `41...` 格式。 | `address` | 读取 |

**试试这样说：** "我配置的钱包地址是什么？" · "把地址 41eca9bc828a3005b9a3b909f2cc5c2a54794de05f 转换成 Base58 格式" · "列出我所有可用的钱包"

---

### 网络与链

查询网络级别的基础信息。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `get_chain_info` | 返回区块高度（十进制字符串）、RPC 地址和服务端映射的链 ID。 | `network` | 读取 |
| `get_chain_parameters` | 读取 `energy_price_sun`、`bandwidth_price_sun` 和 `all_parameters`。若节点没有返回 `chainParameter`，工具会给出空列表并省略两个单价字段。此时无法确定单价。 | `network` | 读取 |
| `get_supported_networks` | 列出所有支持的 TRON 网络 | - | 读取 |

`get_chain_info` 的 `chainId` 由服务端按传入的网络名称映射。例如，`nile` 返回 `20191029`，别名 `testnet` 同样连接 Nile，但该字段返回 `0`。配置 x402 支付时请使用 [x402 网络标识](/zh-Hans/x402/core-concepts/network-and-token-support/)。

**试试这样说：** "TRON 主网当前的区块高度是多少？" · "现在能量和带宽价格是多少？" · "TRON MCP Server 支持哪些网络？"

---

### 区块

按区块号或哈希查询区块内容。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `get_block` | 按高度查询时传十进制字符串，按 ID 查询时传不带 `0x` 的 64 位十六进制值。只含数字的 ID 可能被当作高度，请核对返回的 `blockID`。 | `blockIdentifier`, `network` | 读取 |
| `get_latest_block` | 获取最新区块信息 | `network` | 读取 |

**试试这样说：** "查看 TRON 区块 3000000 的详情" · "最新的 TRON 区块里有什么？"

---

### 交易

获取交易的完整信息和执行结果。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `get_transaction` | 按哈希获取完整交易详情 | `txHash`, `network` | 读取 |
| `get_transaction_info` | 获取交易收据，包括资源消耗（能量/带宽） | `txHash`, `network` | 读取 |

**试试这样说：** "查一下交易 abc123... 的详情" · "这笔交易消耗了多少能量？"

---

### 余额

查询地址的 TRX 和代币持仓。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `get_balance` | 查询已固化的 TRX 余额。返回零时，核对账户记录中的地址及节点错误。[账户查询说明](./FAQ.md#账户不存在或账户未激活) | `address`, `network` | 读取 |
| `get_token_balance` | 查询 TRC20 余额。精确金额使用整数字符串 `balance.raw` 和精度 `balance.decimals` 计算。展示字段 `balance.formatted` 在数值较大时可能舍入。 | `address`, `tokenAddress`, `network` | 读取 |

`get_token_balance` 依次调用 `balanceOf`、`decimals` 和 `symbol`。即使已读到余额，后两项中任一调用失败，工具也会返回错误。要单独读取原始余额，请在同一网络调用 `read_contract`，将 `contractAddress` 设为代币合约地址，`functionName` 设为 `"balanceOf"`，`args` 数组中只填持币地址。如果节点没有提供 ABI，请传入该函数的 ABI。若 ABI 中唯一的 `uint256` 返回值没有名称，读取 `result`。若有名称，读取 `result[0]`。两者都是以代币最小单位表示的整数字符串，换算前请确认代币精度。

TRX 余额超过 9,007,199,254,740,991 SUN 时，如果节点将余额作为 JSON 数字返回，`get_balance` 在生成字符串 `balance.sun` 之前就可能丢失精度。需要逐 SUN 对账时，用能保留 64 位整数的 JSON 解析器读取 `walletsolidity/getaccount` 的原始响应。[TRON 已固化账户查询](https://developers.tron.network/reference/walletsolidity-getaccount)

**试试这样说：** "查一下 TXyz... 的 TRX 余额" · "地址 TXyz... 在 TRON 主网上持有多少 USDT（TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t）？"

---

### 转账

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `transfer_trx` | 发送 TRX。例如，转 1.5 TRX 时传 `amount: "1.5"`。 | `to`, `amount`, `network` | 写入 |
| `transfer_trc20` | 按代币最小单位发送 TRC-20。例如，代币为 6 位小数时，转 1.5 枚传 `amount: "1500000"`。 | `tokenAddress`, `to`, `amount`, `network` | 写入 |

`transfer_trc20` 的入参 `amount` 是以最小单位表示的整数字符串。读取到代币元数据后，返回的 `amount` 是换算后的展示金额，可能有舍入。精确核对时请保留原始入参。

**npm 1.1.7 和源码 v1.1.11。** `transfer_trc20` 先广播，再读取代币符号和精度。即使节点已经接受交易，后续读取失败仍可使工具返回 `isError: true`，且不带 `txHash`。再次转账前，请在同一网络的付款地址历史中按代币、收款地址和最小单位金额查找原交易，再核对回执。

**此行为已合入 `main`，尚待 npm 发布。** 广播成功后，`transfer_trc20` 最多等待两秒读取用于展示的代币元数据。读取失败或超时时，结果仍会返回 `txHash`，并包含 `amount: null`、按最小单位表示的 `rawAmount` 和 `warning`。考虑再次转账前，先查询原 `txHash`。读取 TRC20 元数据时也会校验 `decimals` 是否为 0 到 255 的整数。参见 [源码部署说明](./LocalPrivatizedDeployment.md#unreleased-http-write)。

**试试这样说：** "向地址 TXyz... 转账 50 TRX" · "在 Nile 测试网上向 TXyz... 发送 100 USDT"

:::warning
直接调用 `transfer_trx` 或 `transfer_trc20` 时，服务端可以立即签名并广播。若需在签名前逐笔核对，请在支持逐次审批的 MCP 客户端中开启该设置。`prepare_transfer` 提示词也会要求助手先展示转账详情，取得确认后再调用工具。
:::

---

### 智能合约

从读取合约状态到部署新合约，覆盖智能合约交互的全流程。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `read_contract` | 调用智能合约的只读（`view`/`pure`）函数 | `contractAddress`, `functionName`, `args`, `abi`, `network` | 读取 |
| `write_contract` | 调用修改合约状态的函数。随调用转入 TRX 时，`value` 以 SUN 为单位。 | `contractAddress`, `functionName`, `args`, `abi`, `value`, `network` | 写入 |
| `deploy_contract` | 部署合约。`feeLimit` 传以 SUN 为单位的正整数。省略或传 `0` 时，上限均为 1,000,000,000 SUN（1,000 TRX）。成功时返回 `txID` 和 `contractAddress`。 | `abi`, `bytecode`, `args`, `name`, `network`, `feeLimit` | 写入 |
| `estimate_energy` | 以指定调用方模拟合约调用，估算能量。 | `address`, `functionName`, `args`, `abi`, `ownerAddress`, `network` | 读取 |
| `multicall` | 读取多个合约函数，并逐项返回结果。 | `calls`, `multicallAddress`, `version`, `allowFailure`, `network` | 读取 |
| `get_contract` | 读取节点返回的合约元数据，包括字节码和已保存的 ABI。 | `contractAddress`, `network` | 读取 |
| `get_contract_info` | 查询合约元数据。工具整理的 `abi` 和 `functions` 列表可能为空。可用 `fetch_contract_abi` 单独查询 ABI。 | `contractAddress`, `network` | 读取 |
| `fetch_contract_abi` | 从全节点读取合约链上元数据中保存的 ABI 条目。 | `contractAddress`, `network` | 读取 |
| `update_contract_setting` | 合约创建者设置调用方承担的能量比例，传入 0 至 100 的整数百分比。[能量分摊规则](https://developers.tron.network/docs/set-feelimit) | `contractAddress`, `consumeUserResourcePercent`, `network` | 写入 |
| `update_energy_limit` | 合约创建者设置每次调用最多承担的能量，单位为能量点。 | `contractAddress`, `originEnergyLimit`, `network` | 写入 |
| `clear_abi` | 清除合约的链上 ABI 元数据（仅创建者） | `contractAddress`, `network` | 写入 |

调用 `write_contract` 时，`functionName` 填函数名，`abi` 数组只传目标函数的条目。服务端会选取第一个名称匹配且 `type: "function"` 的条目，即使同名重载的参数个数不同也如此。若 `fetch_contract_abi` 返回 `type: "Function"`，请在传入的条目中将该字段改为小写，保留原函数名和输入类型。

`estimate_energy` 使用 `ownerAddress` 作为模拟调用方。省略时，服务端使用固定的只读地址 `T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb`。估算受余额或权限影响的调用时，请传入实际发送方的公共地址。若 ABI 里有同名、参数个数也相同的重载，只传目标函数的 ABI 条目，`functionName` 填函数名。

模拟的总能量看 `energyUsed`，其中已包含罚能量 `energyPenalty`。MCP 的 `totalEnergy` 会把罚能量再加一次。这个工具模拟时随调用转入的 TRX 为零。如果实际调用要附带 TRX，请在同一网络用 `wallet/triggerconstantcontract` 模拟，将 `call_value` 设为实际金额（SUN）。同时检查原始响应的 `transaction.ret[0].ret` 是否为 `FAILED`。模拟执行失败但节点未附错误消息时，工具仍可能给出能量数值。[TRON 合约模拟接口](https://developers.tron.network/reference/triggerconstantcontract)

使用 `deploy_contract` 传入构造参数时，请使用编译器生成的 ABI，确保构造函数条目为小写的 `type: "constructor"`，并包含 `inputs` 和 `stateMutability`。若写成 `"Constructor"`，即使结果中的 `constructorArgs` 回显了参数，TronWeb 6.5.2 也可能没有把参数编码到部署字节码中。

广播后，`deploy_contract` 最多轮询 30 次回执。如果提示 `Transaction <id> not confirmed after 60000ms`，请先将报错中的交易 ID 作为 `txHash` 传给同一网络的 `get_transaction_info`，核对结果后再决定是否重新部署。

`multicall` 的每个子调用都需要 `address`、`functionName` 和 `abi`。省略 `multicallAddress` 时，服务端并行发出独立的只读请求，可能读到不同区块的状态。提供已部署的 Multicall 地址时，服务端会先尝试聚合调用。每项请传入目标函数的 ABI，并使用小写的 `type: "function"`。聚合调用会选取首个同名的函数条目。如果只有大写开头的 `"Function"` 条目，服务端会退回独立读取。

默认版本 `"3"` 允许子调用单独设置 `allowFailure`，覆盖顶层的设置（默认 `true`）。版本 `"2"` 只使用顶层设置。聚合调用抛错时，即使设置了 `allowFailure: false`，服务端也会退回独立读取。按输入顺序检查 `results` 中每项的 `success`，失败原因在该项的 `error` 字段中。

**试试这样说：** "调用合约 TXyz... 的 `balanceOf` 函数" · "获取合约 TXyz... 的 ABI" · "预估调用 `transfer` 函数需要多少能量" · "把这个合约部署到 Nile 测试网"

---

### 账户管理

查询账户的完整信息，包括余额、资源、权限和委托关系。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `get_account` | 获取完整账户信息（余额、资源、权限） | `address`, `network` | 读取 |
| `get_account_balance` | 查询历史余额时，传入 Base58 账户地址及同一区块的哈希和高度。返回的 `balance` 以 SUN 计。如果节点返回 `Error`，工具可能仍未设置 `isError`，此时余额未知。 | `address`, `blockHash`, `blockNumber`, `network` | 读取 |
| `get_account_net` | 查询剩余带宽。节点仅返回 `Error` 时，工具也可能显示 `bandwidth: 0`。判断带宽是否耗尽前，用 `get_account_resource` 核对额度与用量。 | `address`, `network` | 读取 |
| `get_account_resource` | 查询账户资源用量和上限，包括能量和带宽。 | `address`, `network` | 读取 |
| `get_delegated_resource` | 查询两个账户之间的委托资源情况 | `fromAddress`, `toAddress`, `network` | 读取 |
| `get_delegated_resource_index` | 查询账户的资源委托索引 | `address`, `network` | 读取 |
| `generate_account` | 离线生成密钥对，工具结果中含 `address.base58` 和新生成的 `privateKey`。服务不会保存密钥或激活链上账户。 | - | 读取 |
| `validate_address` | 验证 TRON 地址并检测其格式 | `address` | 读取 |
| `create_account` | 激活新地址。签名账户支付账户创建费，并承担该交易的带宽成本。[TRON 账户激活费用](https://developers.tron.network/docs/account#activating-an-account) | `address`, `network` | 写入 |
| `update_account` | 设置签名账户的名称。目标网络的链参数 `getAllowUpdateAccountName` 为 `0` 时，名称必须唯一，且只能设置一次。值为 `1` 时，账户可以改名。[TRON 账户名称更新规则](https://tronprotocol.github.io/documentation-en/mechanism-algorithm/system-contracts/#accountupdatecontract) | `accountName`, `network` | 写入 |
| `account_permission_update` | 整体替换签名账户的权限。提交 `ownerPermission` 和需要保留的全部 `activePermissions`。已注册为见证人的账户还必须传 `witnessPermission`，其他账户须省略该字段。[节点校验规则](https://github.com/tronprotocol/java-tron/blob/develop/actuator/src/main/java/org/tron/core/actuator/AccountPermissionUpdateActuator.java) | `ownerPermission`, `activePermissions`, `witnessPermission`, `network` | 写入 |

**试试这样说：** "查看地址 TXyz... 的完整账户详情" · "这个地址有多少能量和带宽？" · "帮我生成一个新的 TRON 地址" · "验证一下这个地址是否合法"

---

### 账户数据（TronGrid API）

这些工具通过 TronGrid 索引 API 提供更丰富的账户数据——交易历史、代币持仓等需要索引的数据都在这里。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `get_account_info` | 从 TronGrid 获取综合账户信息 | `address`, `onlyConfirmed`, `network` | 读取 |
| `get_account_transactions` | 获取账户的交易历史 | `address`, `limit`, `fingerprint`, `onlyConfirmed`, `onlyUnconfirmed`, `orderBy`, `minTimestamp`, `maxTimestamp`, `network` | 读取 |
| `get_account_trc20_transactions` | 查询账户的代币转账与授权记录。 | `address`, `contractAddress`, `limit`, `fingerprint`, `onlyConfirmed`, `onlyUnconfirmed`, `orderBy`, `minTimestamp`, `maxTimestamp`, `network` | 读取 |
| `get_account_internal_transactions` | 获取账户的内部交易历史 | `address`, `limit`, `fingerprint`, `onlyConfirmed`, `onlyUnconfirmed`, `orderBy`, `minTimestamp`, `maxTimestamp`, `network` | 读取 |
| `get_account_trc20_balances` | 列出 TronGrid 返回的代币合约地址及余额。 | `address`, `onlyConfirmed`, `network` | 读取 |

在 `get_account_transactions` 和 `get_contract_transactions` 的历史列表中，汇总转账前先看 `type`。统计直接转账的 TRX 时，只加总 `TransferContract` 记录的 `amount_trx`。对于 `TransferAssetContract`（TRC10），工具也会将原始数量除以一百万，填入 `amount_trx`。要得到代币数量，用 `get_transaction` 读取 `raw_data.contract[0].parameter.value.amount`，再按该代币的 `precision` 换算。[TRON 交易类型及金额单位](https://developers.tron.network/docs/tron-contracttype)

若要查智能合约调用随附的 TRX，用 `get_transaction` 读取 `raw_data.contract[0].parameter.value.call_value`（SUN）。已回滚的调用也可能显示 `confirmed: true`，缺少费用数据时 `fee_trx` 会显示为零。用同一交易 ID 调用 `get_transaction_info`，核对 `receipt.result` 和实际手续费 `fee`（SUN）。

两个内部交易工具都请求 `/v1/accounts/{address}/internal-transactions`，传入合约地址时也一样。如果交易 ID、地址或 `callValueInfo` 为空，请在[账户接口](https://developers.tron.network/reference/get-internal-transactions-by-address)的原始响应中核对 `tx_id`（父交易 ID）、`internal_tx_id`、`from_address`、`to_address` 和 `data.call_value`。TronGrid 另有独立的[合约接口](https://developers.tron.network/reference/get-internal-transactions-by-contract-address)。

统计某种 TRC20 代币的转账额时，用 `contractAddress` 指定代币合约，只计入 `type` 为 `Transfer` 的记录。`Approval` 表示授权额度。将 `value_raw` 作为整数按最小单位求和。索引缺少代币精度时，工具把 `token_decimals` 填为 `0`，`value` 会显示原始整数。此时请先查询合约的 `decimals()`，再换算成代币数量。[TronGrid 交易历史说明](https://developers.tron.network/docs/get-trc20-transaction-history)

**试试这样说：** "显示地址 TXyz... 最近的交易" · "这个地址持有哪些 TRC20 代币？" · "查看这个地址的 USDT 转账历史"

:::info 分页
查询交易历史时，`onlyConfirmed: true` 和 `onlyUnconfirmed: true` 只能选一个。要查询两种状态的交易，省略这两个参数。时间戳使用 Unix 毫秒。翻页时传入上一页的 `fingerprint`，保持筛选条件和 `limit` 不变。TRC20 余额列表支持 `onlyConfirmed`，返回 `balances` 和 `count`，没有分页游标。
:::

---

### 合约数据（TronGrid API）

查询合约级别的交易历史和代币持有者信息。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `get_contract_transactions` | 获取合约的交易历史 | `address`, `limit`, `fingerprint`, `onlyConfirmed`, `onlyUnconfirmed`, `orderBy`, `minTimestamp`, `maxTimestamp`, `network` | 读取 |
| `get_contract_internal_transactions` | 按合约地址查询内部交易，与 `get_account_internal_transactions` 共用账户接口。 | `address`, `limit`, `fingerprint`, `onlyConfirmed`, `onlyUnconfirmed`, `orderBy`, `minTimestamp`, `maxTimestamp`, `network` | 读取 |
| `get_trc20_token_holders` | 分页查询持有者。要查余额最高的五个地址，传入 `orderBy: "balance,desc"` 和 `limit: 5`。`count` 表示本页记录数。翻页时传入返回的 `fingerprint`，保留相同的筛选条件和每页条数。[TronGrid 持有者查询](https://developers.tron.network/reference/get-trc20-token-holder-balances) | `address`, `limit`, `fingerprint`, `orderBy`, `network` | 读取 |

**试试这样说：** "这个 TRC20 代币的前几大持有者是谁？" · "显示这个合约的最近交易"

---

### 资源委托（Stake 2.0）

将质押获得的能量或带宽委托给其他地址，或查询委托关系。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `delegate_resource` | 向另一个已激活的非合约账户委托 `ENERGY` 或 `BANDWIDTH`。可委托的质押金额至少为 1 TRX。`amount` 传以 SUN 为单位的数字，例如 500 TRX 传 `500000000`。 | `receiverAddress`, `amount`, `resource`, `lock`, `lockPeriod`, `network` | 写入 |
| `undelegate_resource` | 撤回委托。指定 `ENERGY` 或 `BANDWIDTH`，`amount` 传以 SUN 为单位的数字。 | `receiverAddress`, `amount`, `resource`, `network` | 写入 |
| `get_can_delegated_max_size` | 查询最多可委托的质押金额，`maxSizeSun` 以 SUN 为单位。 | `address`, `resource`, `network` | 读取 |
| `get_delegated_resource_v2` | 获取两个地址之间的委托资源详情 | `fromAddress`, `toAddress`, `network` | 读取 |
| `get_delegated_resource_account_index_v2` | 获取委托资源账户索引 | `address`, `network` | 读取 |

委托默认不锁定。设置 `lock: true` 时，`lockPeriod` 以区块数计。省略或传 `0` 时，即使工具回显 `lockPeriod: 0`，节点也会按默认的 86,400 个区块锁定。[TRON 委托规则](https://developers.tron.network/docs/delegation)

上表两个返回委托列表的 `_v2` 工具可能将节点的 `Error` 转成空数组。核对两个地址间的委托时，在同一网络调用 `get_delegated_resource`，检查响应中的 `Error`。核对账户索引时，`get_delegated_resource_account_index_v2` 读取节点最新状态，`get_delegated_resource_index` 读取已固化状态并保留节点错误。新委托可能稍后才出现在已固化索引里。

**试试这样说：** "向地址 TXyz... 委托价值 500 TRX 的能量" · "我最多可以委托多少资源？" · "显示我所有的资源委托情况"

---

### 质押（Stake 2.0）

冻结 TRX 获取能量或带宽，解冻释放 TRX。这是 TRON 资源模型的核心操作。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `freeze_balance_v2` | 质押 TRX。例如，质押 1000 TRX 获取能量，传入以 SUN 计的 `amount: "1000000000"` 和 `resource: "ENERGY"`。省略 `resource` 时默认为 `BANDWIDTH`。 | `amount`, `resource`, `network` | 写入 |
| `unfreeze_balance_v2` | 按 SUN 金额解除质押。解除能量质押时传入 `resource: "ENERGY"`，默认值为 `BANDWIDTH`。若剩余投票权不足以维持已有票数，网络会按比例削减投票。[解质押规则](https://developers.tron.network/docs/unstaking) | `amount`, `resource`, `network` | 写入 |
| `withdraw_expire_unfreeze` | 将已到期的解冻余额提取回可用 TRX | `network` | 写入 |
| `cancel_all_unfreeze_v2` | 工具已注册，但配合 TronWeb 6.5.2 使用时会在签名前报错。详见[取消解质押失败](./FAQ.md#cancel-unfreeze-error)。 | `network` | 写入 |
| `get_available_unfreeze_count` | 获取剩余解冻操作次数（最多同时 32 个） | `address`, `network` | 读取 |
| `get_can_withdraw_unfreeze_amount` | 查询已到期金额。`timestampMs` 接受十进制字符串，单位为 Unix 毫秒。省略时使用 MCP 服务器当前时间，传 `"0"` 时使用节点最新区块的时间。 | `address`, `timestampMs`, `network` | 读取 |

**试试这样说：** "质押 1000 TRX 换取能量" · "解除 500 TRX 的带宽质押" · "我有已到期可提取的解冻余额吗？"

:::info 关于 Stake 2.0
解质押等待期可在 `get_chain_parameters` 中查看 `getUnfreezeDelayDays`。可提取金额、剩余解质押次数或可委托金额为零时，节点可能返回 `{}`。缺少对应的 `amount`、`count` 或 `max_size` 字段时，这些工具会报 `Unexpected response`。遇到此错误，先核对账户与网络，再查看节点原始响应。[可提取金额](https://developers.tron.network/reference/getcanwithdrawunfreezeamount-1) · [剩余次数](https://developers.tron.network/reference/getavailableunfreezecount-1) · [可委托金额](https://developers.tron.network/reference/getcandelegatedmaxsize)
:::

---

### 治理与超级代表

查看超级代表列表、投票、管理奖励和佣金。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `list_witnesses` | 列出所有已注册的候选人。筛选 `isJobs: true` 的记录即可得到当前负责出块的超级代表。[TRON 见证人列表](https://developers.tron.network/reference/listwitnesses) | `network` | 读取 |
| `get_paginated_witnesses` | 按 `offset` 和 `limit` 从完整见证人列表中取一页，列表包含候选人。 | `offset`, `limit`, `network` | 读取 |
| `get_next_maintenance_time` | 查询计划维护时间。返回字段的单位见表后说明。 | `network` | 读取 |
| `get_reward` | 查询已固化状态下可提取的奖励，`reward` 以 SUN 计。[奖励单位](https://developers.tron.network/reference/wallet-getreward) | `address`, `network` | 读取 |
| `get_brokerage` | 查询代表保留的奖励百分比，其余部分由投票人分享。 | `witnessAddress`, `network` | 读取 |
| `create_witness` | 申请成为超级代表候选人。注册费用以目标网络的链参数 `getAccountUpgradeCost` 为准，单位为 SUN。 | `url`, `network` | 写入 |
| `update_witness` | 更新超级代表的网站 URL | `url`, `network` | 写入 |
| `vote_witness` | 投票成功后会**替换原有的全部投票分配**。在 `votes` 数组中列出所有要保留的候选人，每项包含 `address` 和正整数 `voteCount`。同一地址重复出现时，服务端只使用最后一次填写的票数。[TRON 投票规则](https://developers.tron.network/docs/voting-for-srs) | `votes`, `network` | 写入 |
| `withdraw_balance` | 将奖励提取到签名账户的可用余额。两次提取至少间隔 24 小时。[奖励提取规则](https://tronprotocol.github.io/documentation-en/mechanism-algorithm/sr/) | `network` | 写入 |
| `update_brokerage` | 设置代表保留的奖励百分比，`brokerage` 传入 0 至 100 的整数。 | `brokerage`, `network` | 写入 |

在使用 TronWeb 6.5.2 的源码 v1.1.11 中，`nextMaintenanceTime.secondsUntilNextMaintenance` 实际返回计划维护时刻的 Unix 时间戳，单位为**秒**。服务把该值当作剩余时长，加到当前时间来计算 `nextMaintenanceTimestamp` 和 `nextMaintenanceDate`，因此后两个字段的时间有误。若需要**毫秒**时间戳，请读取节点直接返回的 `num`。[TRON 维护时间接口](https://developers.tron.network/reference/getnextmaintenancetime)

**试试这样说：** "按 `isJobs` 字段列出 TRON 主网当前负责出块的超级代表" · "我有多少未领取的投票奖励？" · "先查我在 Nile 的现有投票，再列出给候选人 TXyz... 分配 1000 票后的完整方案，等我确认。"

---

### 提案

可以通过提案修改 TRON 的网络参数。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `list_proposals` | 查询治理提案。节点未返回 `proposals` 时，工具也会返回空数组。可检查 `wallet/listproposals` 的原始响应中是否有错误。 | `network` | 读取 |
| `get_proposal` | 按 ID 获取提案详情 | `proposalId`, `network` | 读取 |
| `create_proposal` | 超级代表、超级代表合伙人和已注册的超级代表候选人均可发起提案。`parameters` 对象以链参数编号的字符串为键，以提议的数值为值。[TRON 治理规则](https://tronprotocol.github.io/documentation-en/mechanism-algorithm/sr/) | `parameters`, `network` | 写入 |
| `approve_proposal` | 传入 `approve: true` 表示赞成，传入 `false` 撤回已有的赞成票。提案到期结算时，只计算当选的 27 名超级代表的赞成票。[TRON 提案投票规则](https://tronprotocol.github.io/documentation-en/mechanism-algorithm/sr/) | `proposalId`, `approve`, `network` | 写入 |
| `delete_proposal` | 提案人可在提案到期前取消待表决的提案。取消后仍可用 `get_proposal` 查询，状态为 `CANCELED`。[TRON 提案取消规则](https://github.com/tronprotocol/java-tron/blob/develop/actuator/src/main/java/org/tron/core/actuator/ProposalDeleteActuator.java) | `proposalId`, `network` | 写入 |

**试试这样说：** "显示所有 TRON 活跃治理提案" · "提案 #42 的详细内容是什么？"

---

### 事件

查询智能合约触发的事件日志——监控链上活动的核心能力。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `get_events_by_transaction_id` | 获取特定交易触发的事件 | `transactionId`, `onlyConfirmed`, `network` | 读取 |
| `get_events_by_contract_address` | 获取特定合约触发的事件 | `contractAddress`, `eventName`, `limit`, `fingerprint`, `onlyConfirmed`, `orderBy`, `network` | 读取 |
| `get_events_by_block_number` | 获取特定区块中触发的事件 | `blockNumber`, `limit`, `fingerprint`, `onlyConfirmed`, `network` | 读取 |
| `get_events_of_latest_block` | 查询事件索引提供的最新区块事件。要核对指定高度，请用 `get_events_by_block_number`。 | `onlyConfirmed`, `network` | 读取 |

`totalEvents` 是当前页的事件数。按合约或指定区块高度查询时，保持筛选条件一致，将返回的 `fingerprint` 传入下一次请求即可翻页。按最新区块或交易 ID 查询的工具没有游标参数。

一笔交易可以产生多条事件，共用同一个 `transactionId`。MCP 返回时会省略事件序号，也会过滤以数字位置为键的参数，因此带有未命名参数的事件可能显示 `params` 为空。要逐条核对已确认交易的日志，在同一网络调用 `get_transaction_info`，按 `log` 数组中的位置区分各条日志，并用发出事件的合约 ABI 解码 `topics` 和 `data`。[TRON 事件日志](https://developers.tron.network/docs/event)

**试试这样说：** "交易 abc123... 触发了哪些事件？" · "显示 USDT 合约最近的 Transfer 事件" · "最新区块里发生了哪些事件？"

---

### 内存池

查看尚未被打包的待处理交易。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `get_pending_transactions` | 获取内存池中的待处理交易 ID | `network` | 读取 |
| `get_transaction_from_pending` | 查询待处理交易。`txId` 须传完整的 64 位十六进制交易 ID，省略 `0x` 前缀。 | `txId`, `network` | 读取 |
| `get_pending_size` | npm 1.1.7、v1.1.11 和已核对的 `main` 构建均读取 `pendingTransactionSize`，节点返回的字段是 `pendingSize`，因此有待处理交易时也可能显示 0。查询节点的队列长度，请读取 `wallet/getpendingsize` 的 `pendingSize`。[TRON 待处理交易计数](https://developers.tron.network/reference/getpendingsize) | `network` | 读取 |

`get_pending_transactions` 的 `pendingCount` 是本次返回的交易 ID 个数。每次查询只反映该节点当时的内存池。若 `get_transaction_from_pending` 返回 `{}`，用同一交易 ID 调用 `get_transaction` 查询是否已打包，再用 `get_transaction_info` 查询已固化回执。[TRON 待处理交易查询](https://developers.tron.network/reference/gettransactionfrompending)

**试试这样说：** "列出这个节点当前待处理的交易 ID，并统计返回了多少条。" · "交易 abc123... 还在待处理中吗？"

---

### 节点

查询 TRON 网络节点信息。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `list_nodes` | 列出所有已连接的节点地址 | `network` | 读取 |
| `get_node_info` | 获取已连接全节点的详细信息（版本、资源等） | `network` | 读取 |

---

### 全节点查询 API

区块批量查询等工具访问全节点。按交易 ID 查询回执的 `get_transaction_info_by_id` 与 `get_transaction_info` 使用同一已固化交易查询接口，两者的入参名不同。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `get_block_by_num` | 按区块高度查询区块 | `num`, `network` | 读取 |
| `get_block_by_id` | 传入不带 `0x` 的 64 位十六进制区块 ID。带前缀或只含数字的 ID 都可能被当作高度查询，请核对返回的 `blockID`。 | `value`, `network` | 读取 |
| `get_block_by_latest_num` | 查询最近 1 至 99 个区块。MCP 参数校验也允许 `num: 100`，但此时[全节点接口](https://developers.tron.network/reference/wallet-getblockbylatestnum)返回 `{}`。`block` 数组按高度升序排列，可能包含尚未固化的区块。 | `num`, `network` | 读取 |
| `get_block_by_limit_next` | 每次读取 `[startNum, endNum)` 内的 1–100 个区块。查询高度 500 至 599 时，传 `startNum: 500` 和 `endNum: 600`。 | `startNum`, `endNum`, `network` | 读取 |
| `get_now_block` | 获取当前最新区块 | `network` | 读取 |
| `get_transaction_by_id` | 按哈希查询交易 | `value`, `network` | 读取 |
| `get_transaction_info_by_id` | 用 `value` 传交易 ID，查询已固化交易的回执。 | `value`, `network` | 读取 |
| `get_transaction_info_by_block_num` | 获取某区块中所有交易的收据 | `num`, `network` | 读取 |
| `get_energy_prices` | 查询能量单价历史数据 | `network` | 读取 |
| `get_bandwidth_prices` | 查询带宽单价历史数据 | `network` | 读取 |
| `get_burn_trx` | 查询交易手续费累计销毁的 TRX 总量 | `network` | 读取 |
| `get_approved_list` | 查询签名账户。`transaction` 参数须传已签名交易的 JSON 字符串。 | `transaction`, `network` | 读取 |
| `get_block_balance` | 读取节点记录的 TRX 余额变动，单位为 SUN。传入同一区块的哈希和高度。 | `hash`, `number`, `network` | 读取 |

如果 `get_block_balance` 返回 `Error`，先用 `get_block_by_num` 核对高度和区块 ID。即使区块存在，节点也可能缺少该区块的余额变动记录。要查询这些变动，请使用处理该区块时已开启 `storage.balance.history.lookup` 的节点。[TRON 区块余额历史](https://developers.tron.network/reference/getblockbalance)

分段扫描时，先核对返回的 `block` 数组及其中的区块高度，再推进到下一段。起止高度相同、顺序颠倒或跨度超过 100 时，MCP 可能正常返回 `{}`。节点错误也可能出现在响应正文的 `Error` 字段中。遇到缺失高度时，从首个缺失高度按有效区间重查。[java-tron 区间校验](https://github.com/tronprotocol/java-tron/blob/develop/framework/src/main/java/org/tron/core/services/http/GetBlockByLimitNextServlet.java) · [全节点响应格式](https://developers.tron.network/reference/getblockbylimitnext)

---

### 广播与交易构建

手动构建和广播交易——适合需要离线签名或自定义交易流程的高级场景。

| 工具名称 | 描述 | 关键参数 | 模式 |
| :--- | :--- | :--- | :--- |
| `broadcast_transaction` | 将已签名交易序列化为 JSON 字符串。在 JavaScript 中可传 `transaction: JSON.stringify(signedTx)`。 | `transaction`, `network` | 写入 |
| `broadcast_hex` | 广播已签名的交易（十六进制编码的 protobuf 格式） | `transaction`, `network` | 写入 |
| `create_transaction` | 创建未签名的 TRX 转账，金额以 SUN 为单位。例如，转 1.5 TRX 时传整数 `amount: 1500000`。 | `ownerAddress`, `toAddress`, `amount`, `network` | 写入 |

使用任一广播工具时，先检查 `isError`。例如，`broadcast_transaction` 收到格式错误的 JSON 字符串时，会返回纯文本错误。工具正常返回时，再将 `content[0].text` 解析为 JSON 并检查节点返回的 `result`。即使 MCP 未标记工具错误，内容也可能是 `{"result":false,"code":"SIGERROR"}`，表示节点拒绝广播。`result: true` 表示节点已接受广播，交易固化后可用 `get_transaction_info` 查询回执和执行结果。

**试试这样说：** "创建一个从我的地址向 TXyz... 转 10 TRX 的未签名交易" · "广播这个已签名的交易"

---

## 提示词模板（共 6 个）

提示词返回供助手执行的操作步骤。写入模式会提供全部 6 个模板，签名钱包在助手调用相应写入工具时才会使用。

| 提示词名称 | 描述 | 关键参数 | 可用模式 |
| :--- | :--- | :--- | :--- |
| `prepare_transfer` | 指导助手检查余额、预估费用并向用户确认转账 | `tokenType`, `recipient`, `amount`, `network`, `tokenAddress` | 仅写入模式 |
| `interact_with_contract` | 指导助手校验合约参数、预估费用并向用户确认 | `contractAddress`, `functionName`, `args`, `value`, `network` | 仅写入模式 |
| `diagnose_transaction` | 分析交易状态，识别失败原因，提供调试建议 | `txHash`, `network` | 两种模式 |
| `explain_tron_concept` | 通过示例解释 TRON 和区块链概念（能量、带宽、质押等） | `concept` | 两种模式 |
| `analyze_wallet` | 查询 TRX 余额，以及 `tokens` 中指定的 TRC20 合约余额。多个合约地址用逗号分隔。交易活动需另查账户交易历史。 | `address`, `network`, `tokens` | 两种模式 |
| `check_network_status` | 检查当前网络健康状况、出块情况和资源价格 | `network` | 两种模式 |

`prepare_transfer` 的 `tokenType` 只接受小写的 `"trx"` 或 `"trc20"`。准备 TRC20 转账时，请将代币合约地址传给 `prepare_transfer` 的 `tokenAddress`。省略该参数也能取得提示词，但其中会出现 `tokenAddress=undefined`。调用 `transfer_trc20` 时，把提示词的 `recipient` 填入工具的 `to`，沿用同一 `network`，并将显示金额换算为代币最小单位。

`interact_with_contract` 会按每个逗号拆分 `args` 字符串，例如 `[1,2]` 会被拆成两个字符串。函数只有一个 `uint256[]` 参数时，向工具传结构化参数 `args: [[1, 2]]`。含逗号的一段文本也应完整放在一个数组元素中。若合约调用附带 TRX，先将提示词里的金额换算为 SUN，再填入 `write_contract.value`（1 TRX = 1,000,000 SUN）。

在支持 MCP 提示词的客户端中选择模板。例如，选择 `explain_tron_concept`，在 `concept` 中填入 `Energy`。直接使用 MCP 协议时，可以用 `prompts/list` 列出模板，再用下面的请求获取该模板。

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "prompts/get",
  "params": { "name": "explain_tron_concept", "arguments": { "concept": "Energy" } }
}
```

`result.messages` 包含给助手的说明。普通对话如何处理由客户端决定，需要查询或执行操作时再单独调用工具。[MCP 提示词规范](https://modelcontextprotocol.io/specification/2025-11-25/server/prompts)

---

## 资源（共 1 个）

资源是静态参考数据，AI 可以随时查询以获取上下文信息。

| 资源名称 | URI | 描述 |
| :--- | :--- | :--- |
| `supported_networks` | `tron://networks` | 以 JSON 返回支持的 TRON 网络标识：`{"supportedNetworks": ["mainnet", "nile", "shasta"]}`，不包含 RPC 地址或浏览器链接 |
