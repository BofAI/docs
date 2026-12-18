---
title: 'Facilitator'
description: 'x402 Facilitator 的付款验证、结算 API、自托管要求与 nonce 恢复机制。'
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Facilitator

Facilitator 是一项**可选但强烈推荐**的服务，旨在简化客户端（买家）与服务端（卖家）在区块链网络上的支付验证与结算流程。

## 什么是 Facilitator？

Facilitator 是一种中间件服务，主要负责：

- **验证载荷**：校验客户端提交的支付载荷的有效性。
- **执行结算**：代表服务端将交易提交至区块链进行结算。
- **代币转移。** Facilitator 根据支付方案提交 ERC-3009 `transferWithAuthorization`、通过 `x402ExactPermit2Proxy`（`exact`）或 `x402UptoPermit2Proxy`（`upto`）执行的 Permit2 转账，或向 GasFree 中继发起请求。`batch-settlement` 的 `claim` 在链上登记应付金额，后续的 `settle` 才把资金转给收款人。

通过引入 Facilitator，服务端无需维护与区块链节点的直连，也无需自行实现复杂的签名验证逻辑。这不仅降低了运维复杂度，还能确保交易验证的准确性与实时性。

## Facilitator 的职责

- **支付验证**：确认客户端提交的签名载荷严格符合服务端声明的支付要求。
- **支付结算**：将验证通过的交易提交至区块链网络，并监控上链状态。
- **结算记录**。服务按结算机制返回的结果记录每次尝试，已广播但尚待回执的交易也可能留下失败记录。请求体校验失败、赞助访问被拒、没有交易哈希的 Permit2 预检错误，以及结算调用抛出的内部错误会在写入前返回。当 `network`、`asset`、`payer`、`nonce` 均有值时，数据库仅允许这一组合保留一条成功记录。失败记录可以重复，批量结算的空 nonce 也允许多次记账。保存失败会写日志，调用方仍收到原始结算结果。
- **结果反馈**：将验证与结算结果返回给服务端，作为服务端决定是否交付资源的依据。

> **注意**：Facilitator **不持有资金**，也不充当托管方——它仅根据客户端签名的指令执行验证与链上操作。

## 为什么要使用 Facilitator？

集成 Facilitator 服务能带来显著优势：

- **降低运维门槛**：服务端无需直接处理区块链节点交互或 RPC 管理。
- **协议标准化**：确保跨服务的支付验证与结算流程保持一致。
- **快速集成**：服务端仅需极少的区块链开发工作即可开始接收支付。
- **资源费管理**：由 Facilitator 广播的结算交易消耗其钱包的 TRON 能量和带宽，或由该钱包支付 EVM gas 费。自 SDK 1.2.0 起，TRON 的 Facilitator 还可以选择启用 `trc20ApprovalResourceSponsoring` 扩展，向付款方临时委托自己的 Stake 2.0 能量（必要时还有带宽），使付款方的首笔 `approve(Permit2)` 无需 TRX。该能力需要主动启用：Facilitator 必须注册赞助 runtime，并配套有界的赞助策略与持久化的操作协调器。资源服务端在路由上声明该扩展，SDK 客户端据此在需要赞助时附上授权载荷。Facilitator 按已配置的策略校验收到的请求。使用 `BofAI/x402-facilitator` 自托管时，服务会为已配置的 EVM 网络自动注册 `erc20ApprovalGasSponsoring`。自行用 SDK 实现 Facilitator 时，需要注册该扩展才能为 Permit2 授权代付 gas。官方服务还为持有 API Key 的调用方提供 Nile USDT 授权资源赞助。详见[官方 Facilitator](./OfficialFacilitator.md)。

虽然开发者可以选择在本地自行实现验证与结算逻辑，但使用 Facilitator 能显著加速开发周期并确保协议实现的规范性。

---

## Facilitator 选项：该用哪种？

要使用 x402，您需要接入 Facilitator 服务。目前有两种方案：

| | 官方 Facilitator | 自托管 Facilitator |
|---|---|---|
| **适合人群** | 大多数卖家，特别是刚开始使用 x402 的用户 | 需要完全掌控结算钱包、RPC 节点以及注册哪些网络/方案的高级用户 |
| **是否需要维护服务器** | 不需要 | 需要 |
| **是否需要结算钱包** | 不需要 | 需要——通过 `@bankofai/agent-wallet` 解析的有余额钱包（用于支付网络手续费）|
| **上手难度** | 低（配置服务地址即可）| 中（需部署和配置服务）|
| **网络与方案控制** | 固定集合 | 在部署 YAML 中选择支持的网络和方案 |
| **推荐场景** | 测试、快速上线、中小规模应用 | 大规模生产、私有化或合规要求场景 |

---

## 方案一：使用官方 Facilitator（推荐）

官方托管的 Facilitator 服务已上线，您无需自行维护任何基础设施。

在卖家应用中使用 `new HTTPFacilitatorClient({ url: "https://facilitator.bankofai.io" })`。如果将地址保存在环境变量 `FACILITATOR_URL` 中，应用需要读取该值并传给 `url`。省略 `url` 或传入空字符串时，SDK 会使用默认地址 `https://x402.org/facilitator`。普通验签和结算可在每个 IP 的限额内匿名调用。需要更高限额、查询卖家收款记录流或使用官方 Nile USDT 授权资源赞助时，通过 `X-API-KEY` 发送服务已识别的有效密钥。

**官方服务涉及两个地址，用途不同，请注意区分：**

| 地址 | 用途 |
|------|------|
| [https://admin-facilitator.bankofai.io](https://admin-facilitator.bankofai.io) | **管理后台** — 用于注册账号、申请和管理 Facilitator API Key |
| `https://facilitator.bankofai.io` | **服务端点**，用于付款验证和结算 |

快速使用示例可参考 [官方 Facilitator](./OfficialFacilitator.md) 中示例。

---

## 方案二：自托管 Facilitator

如果您希望完全掌控结算钱包、RPC 节点、能量管理，或注册哪些网络与方案，又或有特定的隐私/合规要求，可以选择自己部署 Facilitator 服务。

从正式标签 **v2.3.7** 部署，或使用镜像 `bankofai/x402-tron-facilitator:v2.3.7`。源码安装要求 Node.js **24.22.1+（24.x）或 26.12.1+**，Docker 与 CI 使用 24.22.2。安装配置将 Zod 锁定在 **4.6.7**。[v2.3.7 部署说明](https://github.com/BofAI/x402-facilitator/blob/v2.3.7/README.md)。

应用可独立升级到 TRON SDK 2.1.6 和官方 Core 2.32.0。接入已有 Facilitator 时，请在其 `/supported` 响应中核对目标网络和付款方案。[SDK 版本对照](/zh-Hans/x402/sdk-features/#tron-sdk-2-1-6)。

v2.3.7 的锁文件将 TronWeb 解析为 **6.5.2**、Axios 解析为 **1.21.1**、follow-redirects 解析为 **1.16.3**、Hono Node Server 解析为 **2.1.6**。更新依赖时请保留安装配置中的版本覆盖。

本节部署说明针对完整的 `BofAI/x402-facilitator` 服务。SDK 的最小示例 `examples/typescript/facilitator/basic` 仅暴露 `/verify`、`/settle` 与 `/supported`，无需数据库；下述数据库与 DevCenter 要求适用于完整服务。

### 启动配置

将 `FACILITATOR_SERVICE_ENV` 设为 `dev` 或 `prod` 可选择对应的内置 YAML。使用自定义 YAML 时，将 `FACILITATOR_CONFIG_PATH` 设为进程或容器内可读取的文件路径。两个变量同时设置时，自定义路径优先。两者均未设置时，服务会在启动阶段报错。

| 内置配置 | 容器内的日志文件 | Nile USDT 授权资源赞助所需的 API Key |
| --- | --- | --- |
| `dev` | `/data/logs/facilitator/app.log` | 可选 |
| `prod` | `/app/logs/app.log` | 必填 |

要在宿主机保留日志，请把可写目录挂载到所选日志文件的父目录。镜像进程使用 UID/GID `1000:1000`。生产配置应挂载到 `/app/logs`，开发配置应挂载到 `/data/logs/facilitator`。

自定义 YAML 中，每个网络的 `schemes` 列表接受 `exact`、`upto` 和 `batch-settlement`，省略列表时启用全部三项。要启用 `exact_gasfree`，请在 Nile 或 TRON 主网上启用 `exact`，并提供该网络的 GasFree 中继 key 和 secret。直接把 `exact_gasfree` 填入 `schemes` 会导致启动校验失败。启动后，请在 `GET /supported` 响应的 `kinds` 中核对路由所需的网络和方案。

使用 `exact_gasfree` 时，服务会通过 `127.0.0.1` 和实际 API 端口访问自身代理。即使资源服务器通过私网接入，API 也需要接受 IPv4 回环连接。若镜像使用默认端口，可在容器内请求 `GET http://127.0.0.1:8001/nile/api/v1/config/provider/all`，验证能否访问 Nile 中继。主网使用 `/mainnet/api/v1/config/provider/all`。

### v2.3.7 版本变更 {#facilitator-237}

**恢复 TRON 待确认结算。** 重试 `POST /settle` 时，沿用原 `paymentPayload` 和 `paymentRequirements`（包括 `upto` 的实际扣款金额），并发往保留待确认记录的同一进程。轮换 API Key 后，须等服务识别出新 Key 属于原卖家，再用它重试。匿名提交的请求仍须匿名重试。若 TRON Permit2 的 nonce 已消耗，匹配的重试只查询原交易回执，不会重新签名或广播。找不到匹配的原交易时，仍返回 HTTP `200`、`success: false` 和 `permit2_nonce_consumed`。

在同一进程内，每条 TRON 网络上的各支付方案共享 2,048 个结算名额，最多同时处理 64 次结算或回执查询。待确认记录占用名额，保留原交易 ID 或 GasFree 追踪 ID。名额占满时，新付款会在提交前被拒绝，已有记录仍可在并发上限内恢复。进程退出后内存记录丢失。排查时查看 `tron_settlement_slots_used` 和 `tron_settlement_admission_rejections_total`。

**处理 HTTP `503`。** 以下响应都附带 `Retry-After: 15`。等待至少 15 秒后再重试原操作。若上一笔付款状态不明，先核对原交易。

- TRON `/settle` 返回 `settlement_store_unavailable` 时，检查 `transaction` 和 `extra.gasfreeTraceId`。两者都没有时，本次请求不新增付款记录。若有任一标识，服务会尝试保存结算结果，请先凭该标识查询进度。
- EVM `batch-settlement` 的授权签名请求（含退款）在 Wallet CLI 队列已满或等待超时时可返回 `wallet_cli_busy`。每个进程的所有网络和签名器共用一个队列，默认同时执行 1 项，最多另有 4 项各等待 30 秒。通过 `wallet_cli.max_concurrent` 调整并发数。可用 `wallet_cli_active_operations`、`wallet_cli_queued_operations` 和 `wallet_cli_admission_rejections_total` 查看运行、排队和拒绝情况。

**日志轮转。** 启用文件日志后，默认在下一行将使文件超过 50 MiB 时轮转，保留 5 个归档。可用 `logging.max_file_bytes` 和 `logging.max_archives` 调整。每个输出队列上限为 1 MiB，通过 `logging_dropped_lines_total` 查看丢弃的日志行数。[版本说明](https://github.com/BofAI/x402-facilitator/blob/v2.3.7/CHANGELOG.md)

### v2.3.6 版本变更 {#facilitator-236}

**确认部署版本。** 对 API 端口发送 `GET /health`，读取响应头 `X-Facilitator-Version`。当 `FACILITATOR_BUILD_REVISION` 为 40 位小写十六进制 Git 提交号时，服务还会返回 `X-Facilitator-Revision`。启动日志 `Facilitator initialized` 也包含这些构建信息。CI 为稳定版发布镜像 `bankofai/x402-tron-facilitator:v2.3.6`，为 TN 候选版同时发布对应的 `dev-v…` 标签和滚动标签 `dev`。

**定位 GasFree 请求失败。** 排查时可在请求中设置 `X-Request-ID`（1 至 80 个 ASCII 字母、数字、下划线或连字符），再在服务日志中按 `requestId` 查找 `GasFree HTTP request failed`。缺少有效 ID 时，Facilitator 为该日志生成 UUID。日志的 `method`、`handler`、`status` 对应 Prometheus 的 `http_requests_total` 标签，例如 `POST`、`/nile/*`、`4xx`。查看 `statusCode` 和 `source` 可区分本地请求体超限（`413`、`middleware`、`body_too_large`）与上游返回的 `413`（`upstream`）。代理生成的 `502` 仍向调用方返回 `code: "bad_gateway"`。更具体的原因（如 `upstream_timeout`）可在日志中查看。提交失败时，日志只摘录指定的交易字段，并对上游错误文本中识别出的凭据和签名脱敏。[版本说明](https://github.com/BofAI/x402-facilitator/blob/v2.3.6/CHANGELOG.md)

### v2.3.5 版本变更 {#facilitator-235}

`v2.3.5` 使用 TRON 机制包和资源扩展 `2.1.6`、官方 Core / EVM / extensions `2.32.0` 和 Agent Wallet `3.0.0`。锁文件中的 `ws` 为 `8.23.1`。[版本变更](https://github.com/BofAI/x402-facilitator/blob/v2.3.5/CHANGELOG.md)。

对于新的 TRON `batch-settlement` 协作退款，资源服务端发给 `/settle` 的载荷必须含有通道收款方授权者的 `refundAuthorizerSignature`。若 `claims` 非空，还需要 `claimAuthorizerSignature`。缺少所需签名时，结算返回 `success: false`、`errorReason: "invalid_batch_settlement_tron_refund_authorization_required"` 和空字符串 `transaction`。升级已有通道时，请使用创建该通道时绑定的授权者。独立的 `claim` 仍可由配置好的 Facilitator 授权者签名。[TRON 批量结算规范](https://github.com/BofAI/x402/blob/v2.1.6/specs/schemes/batch-settlement/scheme_batch_settlement_tron.md)。

<span id="facilitator-234-candidate" />

### v2.3.4 版本变更 {#facilitator-234}

正式标签 `v2.3.4` 对应提交 `46c07d9`。该版本将 TRON 机制包与资源扩展锁定为 `2.1.5`，官方 Core、EVM 与扩展锁定为 `2.32.0`，Agent Wallet 锁定为 `3.0.0`。较早的 `dev-v2.3.4` 标签尚未包含对 Permit2 十六进制输入的支持。[该标签的更新日志](https://github.com/BofAI/x402-facilitator/blob/v2.3.4/CHANGELOG.md)。

- **EVM `exact` 授权**。`/verify` 和 `/settle` 接受以 `0x` 开头的十六进制无符号 256 位整数字符串。EIP-3009 支持 `value`、`validAfter`、`validBefore`，Permit2 支持 `nonce`、`deadline`、`permitted.amount`、`witness.validAfter`。结算记录的 nonce 字段最多容纳 80 个字符。[支付记录查询](#支付记录查询)
- **验证和结算错误**。SDK 返回 `invalid_exact_evm_payload` 时，服务在 `/verify` 的 `invalidReason` 或 `/settle` 的 `errorReason` 中返回 `invalid_payload`。如果写入失败结算记录，其错误原因也是 `invalid_payload`。
- **Permit2 结算预检**。授权正被占用、存储不可用或无法检查 nonce 时，`/settle` 返回 HTTP `503` 和 `Retry-After: 15`。授权格式错误时返回 `400`。在 v2.3.4 中，nonce 已被消费时返回 `200` 且 `success: false`。有关 TRON 待确认交易的例外，见 [v2.3.7](#facilitator-237)。这些预检失败若没有交易哈希，就不会生成结算记录。
- **结算记录**。可选字段（如 `asset` 或 `payer`）超出数据库列长度时，仅该字段存为 SQL `NULL`，其余结算数据仍可保存。批量结算记录的 nonce 为 `NULL`。`payer` 优先取 SDK 返回的值，包括空字符串 `""`。SDK 未提供该字段时，服务尝试从付款载荷中读取付款方地址，读不到则存为 SQL `NULL`。

Docker 运行镜像基于 Debian 13 Distroless，以非 root 用户运行，TLS 使用 Node.js 内置的 OpenSSL。

镜像预设 `SERVER_PORT=8001`，其优先级高于挂载的 YAML 中的 `server.port`。本机测试若要通过宿主机的 8080 端口访问 API，可使用端口映射 `127.0.0.1:8080:8001`。要修改**容器内**的监听端口，请设置 `SERVER_PORT` 并映射相应端口。内置健康检查访问该端口的 `/health`。两份内置配置的 `monitoring.port` 均为 `9001`。API 使用默认端口 `8001` 时，监控独立监听。如果把 `SERVER_PORT` 也改为 `9001`，同一端口将同时提供 API 和 `/metrics`。[该版本的 Dockerfile](https://github.com/BofAI/x402-facilitator/blob/v2.3.7/Dockerfile)

### 运行时密钥配置

内置开发与生产配置现均使用 **1Password Connect**（`onepassword.mode: connect`）。运行时注入 `OP_CONNECT_HOST` 与 `OP_CONNECT_TOKEN`，令牌须有对应 vault 的读取权限，且容器须能访问 Connect 地址。使用 HTTPS；仅可信的私有连接可使用 HTTP。不要将凭据提交到配置文件。

1Password 引用使用 `vault/item/field` 格式。TronGrid 与 GasFree 凭据优先读取各自支持的环境变量；TronGrid 还会在查询 1Password 前检查 YAML 中的值。数据库配置使用独立规则：显式配置的 `onepassword.database_url` 优先于 `database.url`，解析失败会阻止启动，不会回退到 YAML URL。若通过独立的 1Password 字段提供数据库凭据，须同时配置 `onepassword.database_user` 与 `onepassword.database_password`，并保持 URL 不含凭据。

自定义配置仍可选择 `onepassword.mode: service_account`，使用 `OP_SERVICE_ACCOUNT_TOKEN` 或 `onepassword.token`；省略 `mode` 时默认仍为 `service_account`，两种模式不会互相回退使用凭据。

### DevCenter API Key 数据库

v2.3.2 要求单独配置用于读取 API Key 的 DevCenter PostgreSQL 连接：使用 `onepassword.api_key_database_url`，或在自定义配置中设置 `api_key_database.url`。前者优先，解析失败会阻止启动，不会回退到本地 URL。主数据库继续负责结算记录、PostgreSQL 赞助账本与 Permit2 advisory lock；Facilitator 不再创建 `sellers` / `api_keys_plus` 表，也不再从主数据库读取 Key。Key 的签发和撤销由 DevCenter 管理。

内置配置使用以下引用；升级前须在对应 vault 中备齐字段：

| 配置项 | 开发环境 | 生产环境 |
|--------|----------|----------|
| `onepassword.api_key_database_url` | `x402-facilitator-dev/psql/devcenter-url` | `x402-facilitator/psql/devcenter-url` |
| `onepassword.sponsoring_owner` | `x402-facilitator-dev/sponsoring/owner` | `x402-facilitator/sponsoring/owner` |
| `onepassword.agent_wallet_password` | `x402-facilitator-dev/wallet/agent_wallet_password` | `x402-facilitator/wallet/agent_wallet_password` |

DevCenter DSN 必须指定数据库名和连接角色，支持 `postgresql://`、`postgres://` 和 `postgresql+asyncpg://`。完整 DSN 可自带凭据；不带凭据时复用成对配置的 `onepassword.database_user` 与 `onepassword.database_password`。为该角色授予数据库 `CONNECT`、schema `USAGE`，以及 `api_keys_plus` 的 `key`、`seller_id`、`is_active` 列的 `SELECT` 权限。保留每个 Key 原有的 `seller_id`，以便继续关联已有结算历史。

每个进程为 Key 读取建立最多一条连接，并强制只读事务。TLS 默认使用 `api_key_database.ssl_mode: verify-full`；私有 CA 可通过 `NODE_EXTRA_CA_CERTS` 加入 Node 信任库。本地测试可显式设置 `ssl_mode: disable`。DSN 不得包含 TLS 参数（如 `sslmode`、`sslrootcert`），也不得包含 `options`、`statement_timeout` 或 `query_timeout`；TLS 应通过 `api_key_database.ssl_mode` 配置。

### 赞助 Owner 与 wallet-cli 密码

内置配置的 Nile 赞助 Owner 改为通过 `onepassword.sponsoring_owner` 加载，并在启动时校验 TRON 地址。自定义配置可直接设置 `resource_sponsoring.owner`，或将它设为独立的 `vault/item/field` 引用。多网络配置最多允许一项省略 `owner` 并使用全局引用，其余项必须各自指定。

使用 `wallet_cli` provider 时，须提供兼容的 wallet-cli 可执行文件。在需要使用上述 1Password 密码的钱包条目中，将 `wallets_config.json` 的 `params.password` 设为字面值 `facilitator:1password`。所有使用该标记的条目共用 `onepassword.agent_wallet_password` 指定的密码缓存。

配置该引用后，Facilitator 在接受请求前加载密码；读取失败或密码为空会阻止启动。密码在进程内存中缓存至退出，不自动刷新，**修改密码后须重启 Facilitator**。后续签名使用一次性副本，经 stdin 传给 wallet-cli，使用后清除；子进程不会继承 `OP_*` 或 `AGENT_WALLET_PASSWORD` 环境变量。正常关闭会清除缓存与尚未释放的副本。旧的 `AGENT_WALLET_PASSWORD` 环境变量不再用于此密码加载流程。

### EVM nonce 恢复

v2.3.0 的 EVM 钱包桥按网络与钱包共享进程内 nonce 队列，保存未上链交易的哈希和原始签名字节。若交易被交易池丢弃或广播响应丢失，下一次发送会先按 nonce 顺序重播原交易；只有新交易被节点明确以余额不足、费用上限过低或 `transaction underpriced` 拒绝时，才释放该次预留。恢复失败会阻止新交易签名，直到原交易被接收或确认账户 nonce 已前进。此状态仅保存在内存中，不提供重启恢复或跨进程 nonce 协调。

> ⚠️ **自托管安全提示：**
> - 自托管 Facilitator 需要一个**有余额的专用钱包**来支付区块链手续费。该钱包通过 `@bankofai/agent-wallet` v3 解析：使用 `privy` 或 `wallet_cli` provider 时私钥留在服务进程之外；`raw_secret` provider 会把明文私钥存在配置中，仅适用于开发环境
> - **这个 Facilitator 钱包应与您的收款钱包分开**，请专门创建一个新钱包
> - 按目标网络为结算钱包准备所需资源：TRON 上准备能量和带宽或 TRX，BSC 上准备 BNB，Base 上准备 ETH。
> - 不要把原始私钥写进 `.env`、配置文件或命令行，**更不要提交到 Git 或分享给任何人**

快速使用示例可参考 [卖家快速入门](../getting-started/quickstart-for-sellers.md) 中示例。

---

## Facilitator API 端点

完整的 `x402-facilitator` 服务无论由官方托管还是私有部署，均提供以下 API 端点：

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/health` | 服务健康检查 |
| GET | `/supported` | 查询支持的支付能力和配置 |
| POST | `/verify` | 验证支付载荷有效性（**受限速保护**，见下文） |
| POST | `/settle` | 提交付款进行结算（**受限速保护**）。预检阶段拒绝的请求可能在写入付款记录前就返回。 |
| GET | `/payments/tx/{tx_hash}` | 按结算交易哈希查询支付记录（认证后仅返回当前卖家的记录） |
| GET | `/payments?network={network}&nonce={nonce}` | 按链上授权身份查询支付记录（认证后仅返回当前卖家的记录） |
| GET | `/payments` | 已认证卖家的结算记录流（`?limit=&offset=`；`limit` 默认 `50`、上限 `200`——超过 `200` 会被静默压到 `200`，不会报错；`offset` 默认 `0`） |
| GET | `/sponsoring/ready` | 查询 TRON 授权资源赞助的就绪状态。查 Nile 用 `?network=tron:3448148188`，省略参数则检查全部已配置的赞助网络。至少查到一个网络且全部就绪时返回 `200`，否则返回 `503`。显式传空值或指定未配置的网络时，`mode` 为 `"DISABLED"`。 |
| GET | `/metrics` | Prometheus 指标（运维用途；仅当监控与主端口共用时才在主端口暴露） |
| GET | `/{profile}/api/v1/config/provider/all` · `/{profile}/api/v1/config/token/all` | GasFree 服务商和代币列表 |
| GET | `/{profile}/api/v1/address/{address}` · `/{profile}/api/v1/gasfree/{traceId}` | 查询 GasFree 账户或已提交请求的状态 |
| POST | `/{profile}/api/v1/gasfree/submit` | 提交已签名的 GasFree 请求 |

在 TRON 批量结算中，通道管理器直接向 `POST /settle` 提交领取（`claim`）和向收款方转账（`settle`）请求。这两种请求的 `paymentPayload.accepted` 和 `paymentRequirements` 均使用 `amount: "0"` 和 `maxTimeoutSeconds: 0`。若单独向 `POST /verify` 提交这两种操作，响应为 HTTP `200`，其中 `isValid: false`，`invalidReason` 为 `invalid_batch_settlement_tron_payload_type`。

按授权查询时，`network` 和 `nonce` 都须有值。查不到匹配记录时返回 `404 not_found`。如果至少一个身份筛选项有值，但缺少必需的两个值之一，则返回 `400 invalid_identity_query`。空字符串按未提供处理。例如，带有效 Key 访问 `/payments?network=&nonce=` 会得到卖家记录列表，匿名访问则返回 `400 missing_identity_or_auth`。

支付错误的原因在 `/verify` 的 `invalidReason` 或 `/settle` 的 `errorReason` 中。两种 HTTP 错误使用其他字段。请求体超过大小限制（默认 1 MiB）时返回 HTTP `413` 和 `{"code":"body_too_large","message":"Request body too large"}`。触发限流时返回 HTTP `429`、`{"error":"rate_limit_exceeded"}` 和 `Retry-After` 响应头。

| HTTP 状态码 | Facilitator 返回的原因 |
| --- | --- |
| `200` | 若 Permit2 nonce 已被使用，且无法匹配原卖家的 TRON 待确认交易，`/settle` 返回 `permit2_nonce_consumed`。受赞助的授权若已用于其他付款，返回 `approval_transaction_reused`；若有效期超过 630 秒，返回 `sponsor_approval_lifetime_exceeded`。`/settle` 还可能返回 `sponsor_existing_delegation`。 |
| `400` | 无法解析 JSON 时返回 `invalid_json`，请求体未通过结构校验时返回 `missing_parameters`。`/settle` 收到格式错误的 Permit2 授权时返回 `permit2_invalid_authorization`。 |
| `403` | 携带 `trc20ApprovalResourceSponsoring` 的请求可能返回 `sponsor_auth_required`、`sponsor_network_disabled` 或 `sponsor_pay_to_invalid`。 |
| `503` | `sponsor_owner_busy`、`sponsor_recovery_in_progress` 和 `sponsor_storage_unavailable` 均附带 `Retry-After: 15`。`/settle` 返回 `permit2_authorization_busy`、`permit2_storage_unavailable` 或 `permit2_nonce_check_unavailable` 时也会附带此头。[v2.3.7](#facilitator-237) 中的 `settlement_store_unavailable` 和 `wallet_cli_busy` 也附带该头。若 API Key 缓存已过期，带 Key 的请求会收到 `api_key_auth_unavailable`，没有重试响应头。 |
| `500` | 验证或结算出现未预期的错误时返回 `internal_error`。 |

若赞助请求在访问检查阶段被拒，`/settle` 的 HTTP `403` 响应也会附带 `Retry-After: 15`。请根据 `errorReason` 更正 API Key、网络或收款地址后再重试。`/verify` 对应的 `403` 响应不带此标头。

表中 GasFree 路径的 `{profile}` 取 `mainnet` 或 `nile`。例如，`GET /nile/api/v1/config/provider/all` 成功时返回上游的 HTTP `200`，服务商列表在 `data.providers`。代理已初始化时，未支持的方法或路径组合返回 HTTP `404` 和 `{"error":"route_not_found","message":"Unsupported GasFree method or path"}`。代理拒绝上游重定向，返回 `502 bad_gateway`。连接失败、超时、响应不可读或超出 16 MiB 也返回 `502`。可读取且未超限的上游错误（如 `429`）保留原状态。缺少代理配置或所选网络的凭据时返回 `503`，响应体含 `detail`。[代理实现](https://github.com/BofAI/x402-facilitator/blob/v2.3.7/src/gasfree-proxy.ts)。

> **不存在** `/fee/quote` 端点，各方案也完全不收取 facilitator 费用。支付记录的查询条件见[支付记录查询](#支付记录查询)。

### TRON `exact` 错误 {#tron-exact-errors}

这些 TRON `exact` 校验适用于 Facilitator 2.3.3 至 2.3.7。下表中的 SDK 错误通过 HTTP `200` 响应返回。`/verify` 响应包含 `isValid: false` 与 `invalidReason`。`/settle` 响应包含 `success: false` 与 `errorReason`，广播前拒绝时 `transaction` 为空字符串。

| 错误码 | 触发条件 |
|--------|----------|
| `invalid_exact_tron_asset` | 资产地址格式无效，或指向已知的基础设施合约。 |
| `invalid_exact_tron_amount` | 金额超出 `uint256` 的正数范围，或格式不是十进制整数字符串。 |
| `invalid_exact_tron_asset_transfer_method` | 资产不支持指定的转账方式，或授权格式与所选方式不匹配。 |
| `invalid_exact_tron_payload_authorization` | 载荷缺少完整的授权，或同时包含两种授权格式。 |
| `chain_read_failed` | 必需的余额或 Permit2 额度读取失败。SDK 会在广播新的结算交易前拒绝该笔付款。 |

例如，TRON 主网付款金额为零时，可能收到以下 HTTP 200 响应。

`POST /verify`

```json
{"isValid":false,"invalidReason":"invalid_exact_tron_amount"}
```

`POST /settle`

```json
{"success":false,"errorReason":"invalid_exact_tron_amount","network":"tron:728126428","transaction":""}
```

这些错误码由支付方案返回。服务层的请求校验和 Permit2 防重放检查也可能先返回各自的错误。参见 [TRON 转账方式](/zh-Hans/x402/core-concepts/network-and-token-support/#tron-exact-transfer-method)。

---

## API Key 缓存与认证不可用

启动时必须成功从 DevCenter 读取一次活动 Key，否则服务不会开始监听。运行后按 `rate_limit.api_key_refresh_interval`（单位秒，默认 `60`；内置生产配置为 `5`）刷新内存快照。Key 的创建和撤销在下一次成功刷新后才会反映到认证结果，**并非即时生效**。每个进程独立维护缓存，多副本不保证同时生效；刷新间隔也不包含数据库读取耗时。

缓存未过期时，未被快照识别的 Key（包括拼写错误、尚未同步的新 Key，以及已同步撤销的旧 Key）会按匿名请求处理，**不会统一返回 401**：验证与结算使用匿名限额，要求认证的赞助请求会被拒绝，按标识查询记录时不加卖家过滤，仅列出本人记录的 `/payments` 请求返回 `400 missing_identity_or_auth`。因此，请求成功不能单独证明 Key 已被识别。

刷新失败时，最后一次成功快照最多保留三个刷新间隔（按内置生产配置为 `15` 秒，自上次成功读取起算）。达到期限后，携带非空 `X-API-KEY` 的以下请求返回 HTTP `503`，直到刷新成功；不会静默降为匿名请求：

| 接口 | HTTP 503 响应体 |
|------|----------------|
| `POST /verify` | `{"isValid":false,"invalidReason":"api_key_auth_unavailable"}` |
| `POST /settle` | `{"success":false,"errorReason":"api_key_auth_unavailable"}` |
| `GET /payments`、`GET /payments/tx/{tx_hash}` | `{"code":"api_key_auth_unavailable","message":"API key authentication is temporarily unavailable"}` |

这些认证错误不带 `Retry-After`，也不会触发结算或写入结算记录。客户端应保留 API Key 并退避重试；不要通过删除请求头绕过错误。不带 Key 的请求继续遵循原有匿名策略；`/health`、`/supported` 与 `/sponsoring/ready` 不受该认证闸门阻断，因此 `/health` 成功不代表 Key 认证可用。

---

## 限速策略

`/verify` 与 `/settle` 端点根据调用方的认证状态动态执行限速，两个端点各自独立计数：

| 模式 | 限速 | 认证方式 |
|------|------|----------|
| **已认证** | 官方服务：每个 API Key 每分钟最多 1000 次，`/verify` 与 `/settle` 分别计数；自建部署未配置 `rate_limit.authenticated` 时采用相同默认值（可自行调整） | 请求头携带 `X-API-KEY: <your_key>` |
| **匿名** | 官方服务：每个 IP 每分钟最多 10 次，`/verify` 与 `/settle` 分别计数；这也是自建部署未配置 `rate_limit.anonymous` 时的默认值（可自行调整） | 不携带 API Key |

其他端点（`/supported`、`/payments/*`、`/sponsoring/ready`、`/health`）不限速。超出限额时返回 HTTP `429` `{"error":"rate_limit_exceeded"}`，并带 `Retry-After` 头。

自建服务默认按 TCP 对端 IP 统计匿名请求。若所有请求都经同一个反向代理到达，它们会共享该代理的额度。只有在直接连接 Facilitator 的对端均为可信代理、且代理会写入客户端地址时，才设置 `TRUST_PROXY_FOR_RATELIMIT=true`。此时服务使用 `X-Forwarded-For` 中最右侧的非空地址。

> **计数按实例进行。** 官方生产配置使用 `rate_limit.store: memory`，每个 facilitator 实例各自维护计数器；落到不同实例上的请求不会累计到同一个总数里。自建部署默认同样使用内存存储——如需在多个副本间共享计数，请设置 `rate_limit.store: redis`（并配置 `redis_url`）。

> **提示**：任何生产级别的工作负载都建议通过[管理后台](https://admin-facilitator.bankofai.io)申请 API Key，以解锁更高的限速配额。

---

## 支付记录查询

按交易哈希查询可用 `GET /payments/tx/{tx_hash}`。按授权查询则须同时提供 `network` 和 `nonce`，可加 `asset`、`payer` 缩小范围。单独请求 `GET /payments` 返回已认证卖家的记录。数据库对成功记录按 `network`、`asset`、`payer`、`nonce` 四项去重，四项均非 SQL `NULL` 时才限制重复。`scheme` 记录支付方案，不参与去重。

只有 `/settle` 会写入付款记录。`status` 的取值为 `"success"` 或 `"failed"`。若 SDK 返回 `settlement_pending`，该次记录的 `status` 为 `"failed"`，`errorReason` 为 `"settlement_pending"`。

部分请求会在写入前返回。例如，Permit2 nonce 已被消耗且无法匹配原卖家的 TRON 待确认交易时，接口返回 HTTP `200`、`permit2_nonce_consumed` 和空交易 ID，这次请求不会新增记录。若写入失败，`/settle` 仍返回原结算结果，按交易哈希查询可能得到 `404`，卖家列表也可能缺少该笔记录。若原回执带有交易 ID，请先在对应网络核对交易结果，再决定是否重试付款。

使用 `GET /payments/tx/{tx_hash}` 时，原样复制回执的 `transaction`，保留大小写以及可能存在的 `0x` 前缀。更改格式后，即使已有记录也可能返回 `404`。

授权查询按数据库中保存的字符串精确匹配。请沿用结算时的网络标识和 nonce 原文。按 `asset` 或 `payer` 筛选时，地址格式和大小写也要与记录一致。例如，Nile 记录若保存为 `tron:3448148188`，用 `tron:0xcd8690dc` 查询会漏掉该记录。

查询 Nile USDT 的 Permit2 示例时，使用签名付款中的 `accepted.network` 和 `payload.permit2Authorization.nonce` 原文，保留 nonce 的 `0x` 前缀。如需用 `asset` 缩小范围，传入 `accepted.asset` 中的 Base58 合约地址。该 SDK 成功付款的 `payer` 则是 `permit2Authorization.from` 中的 20 字节十六进制地址。若用 `permitted.token` 的十六进制地址筛选代币，或用 Base58 钱包地址筛选付款方，都可能漏掉已有记录。

`status` 是本次结算调用写入的结果。若记录为 `failed`、`errorReason` 为 `settlement_pending` 且带有 `txHash`，请先在该记录的 `network` 上查询原交易回执，再决定是否重新付款。重新读取记录不会刷新链上状态。

`exact_gasfree` 的 nonce 取自签名账户。在同一网络上向同一卖家付款的两个买家都可能使用 nonce `"0"`。查询参数的值取自签名付款。`network` 取 `accepted.network`，`asset` 取 `accepted.asset`，`payer` 取 `payload.gasfree.user`，`nonce` 取 `payload.gasfree.nonce`。`payload.gasfreeAddress` 是另一个派生钱包地址。即便四项都匹配，重试也可能留下多条记录。请核对各次尝试的交易哈希和结果，再把付款对应到订单。

使用 `exact_gasfree` 时，中继可能已接受付款，但查询状态超时时仍未返回交易哈希。这时 `/settle` 返回 HTTP `200`，响应包含 `success: false`、`errorReason: "settlement_pending"`、`transaction: ""` 和 `extra.gasfreeTraceId`。请从这次响应保存追踪 ID。这次尝试可能被记为 `failed`，且 `txHash` 为 `null`。若 GasFree 代理连接的是接受该请求的中继，请在原付款网络通过 `GET /{profile}/api/v1/gasfree/{traceId}` 查询状态。响应中出现 `data.txnHash` 后，用它查询原链上回执。若状态仍不明确，请在再次授权前凭追踪 ID 向服务方核对。如果中继提交请求的响应丢失，Facilitator 可能连追踪 ID 都没收到。此时请用原付款网络、`gasfree.user` 和签名中的 nonce 与中继服务方核对。再次调用 `/settle` 可能重新提交同一份授权。[GasFree 结算实现](https://github.com/BofAI/x402/blob/v2.1.6/typescript/packages/mechanisms/tron/src/gasfree/facilitator/scheme.ts)。

EVM Permit2 的 nonce 原文不超过 80 个字符时，用付款网络和提交时的 nonce 原文查询，保留原有的 `0x` 前缀和前导零。十六进制 nonce 补零后即使超过 80 个字符，其数值仍可能是有效的 uint256。此时结算记录中的 nonce 字段存为 SQL `NULL`，按 nonce 查不到这笔记录。如果结算已返回交易哈希，可用 `GET /payments/tx/{tx_hash}` 查询。

Facilitator 按 `POST /settle` 时识别到的 API Key 确定记录归属。即使 `payTo` 是卖家的地址，匿名结算的记录也不会进入该卖家的列表。卖家带 Key 按哈希或 nonce 查询时，如果自己名下没有匹配记录，会收到 `404`。

只有卖家列表支持 `limit` 和 `offset`。结果是 JSON 数组，翻过最后一条记录时返回 `200` 和 `[]`。按哈希或授权查询会返回当前查询范围内的全部匹配记录。`batch-settlement` 记录没有逐笔授权 nonce，链上操作可按交易哈希查询。TRON 资源服务器在本地记录凭证扣款时会跳过 Facilitator 的 `/settle`，逐笔对账应查资源服务器的通道记录和回执。

:::danger 匿名的标识符查询不做卖家过滤
当前的访问行为如下：

- **携带有效 `X-API-KEY`**——查询结果按该 Key 对应的卖家过滤。
- **匿名调用 `tx_hash` 或 `network` + `nonce` 查询接口**——当前实现**不添加卖家过滤**，返回结果可能包含已绑定卖家的记录。
- **`/payments` 列表接口**——仍要求身份验证：所有身份筛选项均省略或为空时，须提供有效的 API Key，否则返回 `400`。
- **这两个查询接口没有限流**——官方服务的匿名限流只作用于 `/verify` 与 `/settle`，记录查询接口没有单独限流。

结算交易哈希是链上公开数据。广播前失败的结算如果已写入记录并保存了 nonce，也可以用 `network` 和 `nonce` 查到。持有匹配标识符的人即可查询相应的结算元数据。响应中省略卖家 ID。

**以上描述的是当前实现行为，不代表推荐的访问控制策略。** 请勿依赖它做设计：绝不要把结算 tx hash 或授权 nonce 当作秘密；希望查询限定在自己账户范围内时，请带上 API Key。该行为在后续版本中可能收紧。
:::

---

## 费用

独立 Facilitator 2.3.3 至 2.3.7 注册的方案均不收取服务费。使用官方客户端支付 `exact` 时，付款金额为报价金额。使用 `upto` 时，付款人签署金额上限，服务端按实际用量指定最终金额，可以低于上限。完成校验后，TRON 上实际金额为零的 `upto` 结算会返回成功，`amount` 为 `"0"`，`transaction` 为空字符串。[TRON upto 结算实现](https://github.com/BofAI/x402/blob/v2.1.6/typescript/packages/mechanisms/tron/src/upto/facilitator/permit2.ts)。

实际存在的成本只有：

- **网络费用。** Facilitator 用自己的钱包签署结算交易，消耗 TRON 资源（或 TRX）、BSC 上的 BNB 或 Base 上的 ETH。EVM Permit2 授权由买家签名，即使由 Facilitator 广播，授权交易的 gas 仍从买家的 BNB 或 ETH 余额扣除。TRON 买家自行承担授权费用时，使用自己的资源或 TRX。
- **GasFree 中继费**：即中继方代付网络能量所收的服务费（每笔转账费，新 GasFree 账户首笔另加一次性激活费），TRON `exact_gasfree` 下由中继方自行定价，在付款金额之外从支付代币中扣除——客户端应显式设置上限。

---

## 信任模型

x402 协议的设计核心在于**最小化信任假设**：

- **授权签名**：Facilitator 仅能划转客户端签名授权范围内的资金。
- **资金流向。** `exact` 和 `upto` 的结算款直接付给卖家。TRON 与 EVM 上的 `batch-settlement` 由付款方先把资金存入通道合约，认领时记录应付金额，结算时再付给收款方。EVM SDK 还支持 `auth-capture`，其默认流程把资金锁在托管合约中。配置该方案前，请核对 Facilitator 的 `/supported` 响应。
- **链上验证**：所有交易记录均在区块链上公开可查。

即使是**恶意的 Facilitator** 也无法执行以下操作：

- 划转超过客户端授权限额的资金。
- 将资金转移给非签名指定的接收方。
- 篡改任何已签名的支付条款。

---

## 总结

在 x402 协议体系中，**Facilitator** 充当了区块链链上的独立验证与结算层。它赋能服务端在无需部署完整区块链基础设施的情况下，安全地确认支付并完成链上结算。

---

## 下一步

- [官方 Facilitator](./OfficialFacilitator.md) — 如何申请和配置官方 Facilitator 的 API Key（详细图文步骤）
- [卖家快速入门](../getting-started/quickstart-for-sellers.md) — 完整的服务端接入流程
- [钱包](./wallet.md) — 了解如何管理用于支付的钱包
- [网络与代币支持](./network-and-token-support.md) — 了解支持的网络和代币
