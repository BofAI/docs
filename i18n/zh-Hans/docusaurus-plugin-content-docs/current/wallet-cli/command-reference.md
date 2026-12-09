---
title: "Wallet CLI 命令参考"
sidebar_label: "命令参考"
description: "wallet-cli 命令与支付参数。"
---

# Wallet CLI 命令参考

以 **4.16.0** 发布包为准。通过命令 schema 查询可用参数。

```bash
wallet-cli --json-schema -o json
wallet-cli x402 pay --json-schema -o json
wallet-cli bai recharge --json-schema -o json
```

## TRON 交易执行 {#tron-transaction-execution}

- 支持 `--wait` 的 TRON 交易命令默认等待确认。使用 `--no-wait` 时，主交易提交后即返回。重复传入同一个不带值的标志，含义相同。混用两个标志，或写成 `--wait=false` 等带布尔值的形式，会返回 `invalid_option`。`x402 pay` 由 Facilitator 结算付款，传入任一等待标志都会返回 `invalid_option`。
- `--timeout <ms>` 为命令设置统一时限。授权交易、等待链上确认，以及通过 `--password-stdin` 等 `*-stdin` 参数读取输入，都计入时限。CLI 在交互终端显示提示并等待用户回答时，计时会暂停。默认 90,000 毫秒，可通过 `timeoutMs` 配置，设为 `0` 则取消时限。此前使用 `--wait-timeout` 的集成请改用 `--timeout`。
- 对于返回 `data.stage` 的交易命令，即使退出码为 `0`，也应检查该字段。对链上交易，`confirmed` 表示交易成功，`failed` 表示链上执行失败，`submitted` 表示结果仍待确认。用原交易 ID 在同一网络执行 `tx status` 查询。对于 `gasfree transfer`，用 `gasfree trace` 查询原 `traceId`。若返回 `error.details.outcome: "unknown"`，先核对已发起的操作再考虑重试。
- `tx status` 通过 `data.state` 报告状态。节点已看到交易但仍待确认时返回 `pending`，查不到交易时返回 `not_found`，两者都可能以 0 退出。请在原网络上限时轮询同一交易 ID。超时后将结果保留为未知，重发前先核对原交易。在 TRON 上用 `tx info` 查询未知 ID，则可能以 1 退出并返回 `rpc_error`。
- 对于已入块的 TRON 合约调用，即使回执中的执行结果缺失或为 `DEFAULT`，`tx status` 也可能显示 `confirmed`。请运行 `wallet-cli tx info --txid <id> --network <network> -o json`，检查 `data.info` 中的失败信息或明确的执行结果。回执尚无定论时，汇总字段 `data.status` 仍可能取自交易的 `contractRet` 而显示 `success`。
- SunSwap 或 SunPump 命令需要先发送授权交易时，即使设置 `--no-wait`，也会等授权确认后再提交主交易。成功时查 `data.approvalTxIds`，失败时查 `error.details.approvalTxIds`，可获得已提交的授权交易 ID。
- `sunswap swap` 的 `--min-out` 以输出代币的最小单位指定最低到账量，不能与 `--slippage` 或 `--quote` 同时使用。主网换币前，可用 `--dry-run` 查看最低到账量和所需授权。
- 对于含 TRX 的 SunSwap V3 池，wallet-cli 将交易对的 TRX 一侧按 WTRX 处理。添加流动性时指定 `TRX` 会支出 WTRX。移除流动性和领取手续费时，这一侧以 WTRX 返还。路由换币需支出代币，或 V4 添加流动性需新的 Permit2 签名时，使用 `--dry-run` 预览，这些调用会拒绝 `--build-only`。

使用 `config <key> --api-key-stdin` 从安全输入源写入服务凭据，例如网络的 `apiKey`。未配置 TronGrid API Key 时，请逐条执行命令。公共 TronGrid 节点限流可能表现为 `rpc_error`。参见 [wallet-cli Skill 机器接口说明](https://github.com/BofAI/skills/blob/v3.1.0/wallet-cli/references/machine-interface.md)。

## 支付参数

- `--network`：指定支付网络；TRON 主网使用 `tron:728126428`。
- `--account`：选择 wallet-cli 账户。
- `--token` 按已登记的代币符号筛选，`--asset` 按合约地址筛选。`--decimals` 必须与 `--asset` 一起使用，接受 0 到 18 的整数。已登记资产的精度必须与登记值一致。对未登记的资产使用 `--max-amount` 时，需明确提供合约地址和精度。
- `--scheme` 可选 `exact`（TRON 或 EVM）或 `exact_gasfree`（仅 TRON）。如果服务端只提供 `upto` 等其他方案，此版本 CLI 会返回 `no_matching_requirement`。
- `--max-amount` / `--max-raw-amount`：二选一，限制支付数量。`--max-raw-amount` 以最小单位计，必须同时指定 `--token` 或 `--asset`，因为原始数量本身没有单位。命令会对首条匹配网络及资产/方案筛选条件的路线检查显式上限；超限时在签名前以 `amount_exceeds_limit` 失败，`--dry-run` 也一样，不会继续寻找后续更便宜的报价。两个显式上限都不指定时，实际付款采用 SDK 内置的已知稳定币允许列表及每笔 1 美元上限。预览不应用这个内置上限，所以可能预览通过，实际付款仍以 `amount_exceeds_limit` 失败。
- `--dry-run` 会按所选方法、请求头和请求体发出首次 HTTP 请求。遇到匹配的 402 报价时，CLI 在 `data.selected` 中返回要求，无需签名。如果端点直接处理 POST，预览也可能产生服务端变更。实际付款会重新请求报价，并再次应用网络、代币、方案和金额筛选条件。wallet-cli 4.16.0 的 `x402 pay` 没有锁定预览收款地址 `payTo` 的参数。
- 默认方法 `--method GET` 遇到 `--body` 或 `--body-file` 时，会在发送请求前返回 `invalid_option`。发送文件时请显式选择 `POST` 等方法。`--body-file` 按原始字节读取，最多接受 1 MiB。端点要求的媒体类型用 `--header` 设置。`--body-file -` 从标准输入读取请求体。需要 `--password-stdin` 或其他读取标准输入的选项时，请将请求体保存为文件并传入路径。
- 图片、音视频、PDF、压缩包等二进制资源使用 `--out <path>` 保存。目标文件已存在时，CLI 会在首次请求前拒绝执行。预览收到匹配的 `402` 报价时不会留下文件；若接口在首次请求中直接返回资源，即使使用 `--dry-run` 也可能写入文件。CLI 按原始字节保存，不解析 JSON。请核对文件内容后再报告交付成功。响应超过 10 MiB 时返回 `response_too_large`。
- `--password-stdin`：实际签名所需主密码的安全输入通道。
- `-o json`：机器输出。

x402 v2 端点应在 `PAYMENT-REQUIRED` 响应头中返回 Base64 编码的报价。4.16.0 可以预览仅放在 JSON 正文中的报价，但实际支付会返回 `provider_error` 和 `error.details.paymentStatus: "not_sent"`。即使缺少 `payTo` 或 `maxTimeoutSeconds`，预览也可能返回 `data.selected`。批准付款前请核对收款地址和授权有效期。

## GasFree 支付 {#gasfree-payments-tron}

要通过 GasFree 支付 TRON 路线，请指定 `--scheme exact_gasfree`，并用 `--max-gasfree-fee`（或以最小单位计的 `--max-gasfree-fee-raw`）限制手续费。不指定 `--scheme` 时，会使用服务端给出的第一条匹配路线，这条路线可能就是 GasFree；如需排除，请指定 `--scheme exact`。支付金额上限不包含 GasFree 手续费。对已登记的代币，如果手续费上限必须为零，使用 `--max-gasfree-fee 0`。按最小单位填写的 `--max-gasfree-fee-raw` 只接受正整数，传 `0` 会返回 `invalid_amount`。

wallet-cli 4.16.0 在 `--dry-run` 阶段核对付款金额上限。实际付款时，生成许可中的 `maxFee` 后，CLI 才会核对单独设置的费用上限。如果 `maxFee` 超过 `--max-gasfree-fee`，即使预期实际扣费更低，CLI 也会在签名前返回 `fee_cap_exceeded`。

`--gasfree-relay` 选择 CLI 在签名前查询 GasFree 账户和服务商信息的数据源。默认值 `official` 无需配置 GasFree 凭据。选择 `gasfree` 直连 Open API 时，需要在 wallet-cli 中配置 `gasfreeApiKey` 和 `gasfreeApiSecret`。也可以指定自有 HTTPS 端点。付款仍由资源服务端配置的 Facilitator 提交结算。

## 结果处理

操作返回 `wallet-cli.result.v1`，包含 `success`、`command`、`data` 或 `error`。退出码 `0` 表示结果中 `command` 指定的命令成功，`1` 表示执行错误，`2` 表示用法错误。用法错误也可能发生在结算后，例如收到二进制响应时缺少 `--out`。考虑重试前请检查 `error.details.paymentStatus` 并保存已结算交易的哈希。schema 查询返回命令目录或输入 schema。

### 如何读取 x402 支付结果 {#x402-payment-result}

收到 HTTP 响应后，`data.delivered` 表示 HTTP 状态是否为 2xx。`data.settled` 表示端点是否返回了与所选网络匹配、带交易哈希的成功结算回执。需要独立确认到账时，按回执中的网络和哈希查询链上记录。

判断本次调用是否付款时，先看 CLI 自己记录的 `data.payer.address` 和 `data.payment`。即使没有使用 `--dry-run`，首次请求的非 402 响应也可能已带成功回执。这时 `data.settled` 可以为 `true`，但这两个字段都不存在，本次调用只发送了未签名请求。若在处理该响应正文时出错，`error.details.paymentStatus` 也可能为 `"settled"`，且没有 `error.details.payer`。保留哈希，向服务方核对回执属于哪次付款，再记账。

若首次 HTTP 402 响应同时携带匹配的报价和 `PAYMENT-RESPONSE` 回执，wallet-cli 4.16.0 会处理报价并忽略这份回执。预览会返回 `settled: false`，实际运行时仍可能发出新的签名付款请求。若上一次付款的结果未明，请先向服务方核对，再决定是否重新运行命令。

| 返回结果 | 如何处理 |
| --- | --- |
| `settled: true`，`delivered: true` | 保存 `data.paymentResponse.transaction` 和 `data.paymentResponse.network`。检查 `data.response` 的内容，使用 `--out` 时则检查 `data.output.path` 指向的文件。示例 `/credit` 应返回 `{"status":"success","credit":1000000}`。即使额度有误，HTTP 200 仍会使 `delivered` 为 `true`。 |
| `settled: true`，`delivered: false` | 端点返回了成功结算回执，同时返回 HTTP 错误。命令仍可能以 0 退出。使用 `--out` 时，即使 HTTP 状态为 503，`data.output.path` 指向的文件也可能保存了错误正文。保留该文件用于排查，凭原交易哈希联系服务方补交付，避免重复付款。 |
| `settled: false`，`delivered: true` | 免费端点可在首次请求就返回这个组合。付费请求缺少回执时也会出现。如果有 `data.payment`，它记录的是已授权的资产和金额。先向服务方核对原付款，再决定是否发起新的授权。 |

失败时读取 `error.details`。`paymentStatus: "settled"` 表示已有成功回执，即使正文无法读取也应保留 `txHash`。`"unknown"` 表示结果待核实，如有 `candidateTxHash` 和 `candidateNetwork`，去对应网络查询。缺少哈希时，请服务方追查原请求。`"not_sent"` 表示付费请求尚未发出，但单独的代币授权可能已广播。三种情况下都应遵守 `retryPayment: false`。

### `x402 pay` 的 TRON Permit2 授权

在使用 Permit2 的 `exact` 路线上，如果授权额度为零且端点未代付授权，CLI 可能先从付款账户广播 `approve(Permit2, MaxUint256)`。付款账户承担链上资源费用，并授予 Permit2 该代币的无限额度。CLI 会等授权确认并重新检查额度后，再签署付款。

| 结果 | 授权交易的查询方式 |
| --- | --- |
| 付款成功 | 本次需要授权时，交易 ID 在 `data.approval.txId`。`data.approval.status` 为 `confirmed` 表示 CLI 已确认授权上链，为 `exported` 表示 CLI 已签名，供代付方广播。 |
| 授权已确认或已导出，后续付款失败 | 查看 `error.details.approval.txId` 和 `error.details.approval.status`。 |
| CLI 已提交授权，等待确认时超时 | 重试前，在同一网络查询 `error.details.txId`。即使 `paymentStatus` 为 `not_sent`，授权仍可能上链。 |

### 常见错误码

| 错误码 | 退出码 | 出现场景 |
| --- | --- | --- |
| `missing_wallet_address` | 1 | 未选定账户。先用 `wallet-cli use` 选择账户，或传 `--account`。`x402 pay --dry-run` 可以直接指定公开地址。 |
| `auth_required` | 1 | 软件账户需要签署付款，但主密码不可用 |
| `invalid_option` | 2 | `--max-raw-amount` 没带 `--token` / `--asset`、`GET` 带请求体、二进制响应没带 `--out`，或同时传了互斥参数 |
| `output_exists` | 2 | `--out` 指定的文件已存在；未发出任何请求 |
| `no_matching_requirement` | 1 | 没有路线匹配 `--network` / `--token` / `--asset` / `--scheme`，或在未传 `--max-amount` / `--max-raw-amount` 时，没有路线使用内置支出控制允许的资产；`paymentStatus: "not_sent"` |
| `amount_exceeds_limit` | 1 | 路线价格高于 `--max-amount`、`--max-raw-amount` 或内置的 1 美元上限；`not_sent` |
| `permit2_allowance_required` | 1 | 当前 Permit2 授权额度不足以支付本笔金额 |
| `approval_reset_required` | 1 | 该代币要求先将已有的非零 Permit2 授权额度归零，才能重新授权 |
| `gasfree_insufficient_balance` / `fee_cap_exceeded` | 1 | GasFree 余额不足或 `--max-gasfree-fee` 过低 |
| `provider_error` / `provider_rate_limited` | 1 | 端点或 facilitator 出错或返回 429（有则带 `error.details.retryAfterSeconds`） |
| `invalid_x402_response` | 1 | 首次 402 报价或资源正文无法解码。已收到有效结算回执时，正文解码失败仍可能带 `paymentStatus: "settled"`。 |
| `invalid_settlement` | 1 | 端点返回的结算回执无法解码或内容无效。重试前先核对 `error.details.paymentStatus` 和可能返回的候选交易。 |

失败时可能在 `error.details` 中携带 `paymentStatus`，包括显式金额上限拒绝 `--dry-run` 预览时的 `not_sent`。部分更早的参数校验或请求失败可能没有这些详情。预览始终不签名、不付款；出现支付状态详情不代表已经发送付款。

## B.AI 充值

```bash
wallet-cli bai recharge 1 --network tron:728126428 --token USDT --dry-run -o json
wallet-cli bai recharge-orders --limit 20 --offset 0 -o json
```

通过安全输入源运行 `wallet-cli config baiApiKey --api-key-stdin` 可设置 `baiApiKey`。充值参数有效时，首个报错取决于账户选择和已保存的 Key。

- 没有当前账户，也未传 `--account` 时，`bai recharge` 返回 `missing_wallet_address`（退出码 1）。
- 已指定付款地址但缺少 Key 时，返回 `bai_credentials_missing`（退出码 2）。参数有效的 `bai report-recharge` 缺少 Key 时也返回这个错误。
- 配置 Key 后，即使是 `bai recharge --dry-run`，付款地址也要对应本地账户。若 `--account` 指定的地址不在本地账户列表中，返回 `account_not_found`（退出码 2）。

主网支持 TRON 的 USDT 或 USDD、BSC 的 USDT 和 Base 的 USDC。Base 默认使用 USDC，另外两个网络默认使用 USDT。发起新充值时，请输入正数，小数部分最多填六位。USDT 和 USDC 最低充值 1 枚。使用 Base USDC 或 TRON USDT 时，代币精度检查会把末尾的零也计入位数。例如，输入 `1.0000000` 会返回 `invalid_amount`，应填写 `1`。

省略 `--to` 或传入本次付款钱包在所选链上的地址，都会给 API Key 对应的账户充值。此时预览中的 `data.rechargeTarget` 为 `{ type: "self", walletAddress }`。代他人充值时，填写对方的 B.AI 邮箱或 EVM、TRON、Solana 地址，此时预览会返回 `data.rechargeTarget.confirmedTarget.targetId`。两种预览都会检查钱包绑定状态，不会创建订单或付款。实际充值可能先要求签署钱包绑定消息。代他人充值时，4.16.0 会重新解析收款账户，并用当次解析的 ID 创建订单和报送交易。后续补报请保存并使用实际充值时的收款信息。

`bai recharge` 默认使用 `exact`。在 TRON 上选择 `--scheme exact_gasfree` 时，实际从 GasFree 账户扣款。两种模式的预览字段 `data.balance` 都显示普通付款钱包的余额，以最小单位计，取不到时为 `null`。使用 GasFree 充值时需另查 GasFree 账户的代币余额，可用 `--max-gasfree-fee` 限制手续费。`bai recharge` 的两种手续费上限参数都要求填正数。预览中的 `data.estimatedFee` 为 `null`。

`bai recharge-orders` 列出 `baiApiKey` 所属账户的订单，无需钱包或签名密码。订单在 `data.orders`，实际每页上限在 `meta.pagination.limit`，默认 20 条。请求 101 至 200 条时，每页最多返回 100 条，并在 `meta.warnings` 中提示。翻页时，将实际每页上限加到 `--offset` 上。

### 补报已付款的充值 {#report-existing-recharge}

即使命令退出 0，也要检查 `data.creditStatus`。`credited` 表示 B.AI 已确认入账。`unconfirmed` 时保留 `data.txHash` 和原收款账户信息。如果结果提示付款人或链与预订单不符，先核实交易，再决定是否补报。

如果 CLI 没收到 `order.createOrder` 的有效响应，`error.details.outcome` 可能为 `"unknown"`，且没有 `paymentStatus`。此时付款尚未开始，但 B.AI 可能已创建待付款订单，可用 `bai recharge-orders` 核查。如果付款本身返回 `paymentStatus: "unknown"` 并提供了 `candidateTxHash`，应先在 `candidateNetwork` 上核实这笔交易，再用它补报。

如果处理付款响应失败，充值也可能在已结算后返回 `success: false`。当 `error.details.paymentStatus` 为 `"settled"` 时，`error.details` 中保留了 `txHash`、`chain`、`amount`，代他人充值时还保留 `rechargeTarget`。此分支尚未向 B.AI 报送哈希。请先核实原交易，再用原 B.AI API Key 补报。

以**在 Base 上为他人充值 1 USDC** 为例，`unconfirmed` 结果的字段在 `data` 中，上述已结算错误的字段在 `error.details` 中。从对应对象读取 `txHash`、`rechargeTarget.input.identifier` 和 `rechargeTarget.confirmedTarget.targetId`，分别作为下面的 `TX_HASH`、`RECIPIENT` 和 `TARGET_ID`。

```bash
wallet-cli bai report-recharge "$TX_HASH" --chain base --amount 1 \
  --to "$RECIPIENT" --target-id "$TARGET_ID" -o json
```

给自己充值时同时省略两个收款人参数。TRON 使用 `--chain tron`，交易 ID 填写 64 位十六进制数。BSC（`--chain bnb`）和 Base（`--chain base`）的交易哈希需要在这 64 位前保留 `0x` 前缀。知道原金额时可一并提供。补报使用原 API Key 和原交易信息，无需本地钱包或签名密码，只向 B.AI 发送补报请求。

即使 B.AI 拒绝已配置的 API Key 或对补报限流，`bai report-recharge` 也可能以退出码 0 返回 `data.creditStatus: "unconfirmed"`。请读取 `data.code`。`bai_auth_failed` 表示需要核对原 Key 及其权限。`provider_rate_limited` 表示应稍后用同一哈希补报，如果返回了 `data.error.details.retryAfterSeconds`，请按该秒数等待。`RECHARGE_TX_TOO_OLD` 表示已超过补报期限，请保留原哈希并联系 B.AI 支持。

[快速入门](/zh-Hans/wallet-cli/quickstart/) · [常见问题](/zh-Hans/wallet-cli/faq/)
