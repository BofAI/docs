---
title: 'BANK OF AI x402：面向 AI 智能体的稳定币支付方案'
description: '从 HTTP 402 的挑战—响应流程，到 exact / exact_gasfree / upto / batch-settlement 四种支付方案的取舍，以及一个基于 TRON 的端到端付费推理案例。'
---

# BANK OF AI x402：面向 AI 智能体的稳定币支付方案

## 1. 当 AI 智能体开始需要支付

AI 智能体不只是读取公开信息。它会检索数据、调用模型、购买专业工具，甚至把一个任务交给另一个 Agent。在这些场景里，服务的消费者不再总是坐在浏览器前的人，而是会根据任务、价格和预算自行作出调用决策的软件。

传统收费方式为人工操作而设计：先注册账户、保存 API Key、购买套餐或预充值。它们仍然适合长期客户关系，却不擅长处理一次性的、跨服务的、金额很小的机器调用。调用方必须预先开户和授信，服务方又要维护账户、额度和账单；一项临时需要的能力也可能因此无法被 Agent 自主购买。

x402 把支付协商放回 HTTP 请求本身。服务先说明「这个资源需要什么付款」，客户端在理解条件后签署付款凭证并重试请求。于是，按次付费可以与 API 调用处于同一交互闭环：没有预先建立账户关系，也不需要把支付页面塞进 Agent 的执行路径。

## 2. BANK OF AI x402 与 TRON

### 2.1 x402 是什么

HTTP `402 Payment Required` 长期保留为「需要支付」的状态码。x402 将它变成一次可机器处理的挑战—响应流程：

1. 客户端请求受保护的资源。
2. Resource Server 返回 `402`，并在 `PAYMENT-REQUIRED` 头中提供一个或多个可接受的 Payment Requirements，例如网络、资产、金额、收款方、有效期和支付方案。
3. 客户端选择自己能够满足的一项要求，使用钱包签署 Payment Payload，并在重试请求中通过 `PAYMENT-SIGNATURE` 头携带它。
4. 服务端验证付款；必要时由 Facilitator 验证签名和链上可结算性，并在结算后向客户端返回资源与 `PAYMENT-RESPONSE`。

Payment Requirements 是服务端的报价与约束，Payment Payload 是客户端对其中一项条件的签名响应。两者必须一起被验证：不能只验证「有一笔转账」，还必须确认网络、Token、金额、收款地址、有效期及所选 scheme 与最初的报价一致。

### 2.2 为什么优先支持 TRON

TRON 为 x402 提供了面向稳定币的结算环境。对于以美元计价的 API、模型推理和数据服务，TRC-20 稳定币使报价与用户的成本预期更直接；网络也适合需要频繁、小额支付的应用。当前 SDK 支持 TRON Nile、Shasta 测试网及主网，开发时应先在测试网完成全链路验证。

但「低成本」不是「零成本」。普通 TRON 交易仍涉及带宽、能量或 TRX；确认时间、RPC 可用性、Token 合约支持及 Facilitator 的流动性与风控策略都会影响真实体验。BANK OF AI x402 的价值在于以统一的 HTTP 支付协议接入这些稳定币能力，而不是保证任何 Token、钱包或网络条件下都能自动付款。

### 2.3 BANK OF AI x402

BANK OF AI x402 完全兼容 Coinbase x402 的核心 HTTP 支付协议与交互模型：服务端以 `402 Payment Required` 发布支付要求，客户端签署支付凭证后重试请求，并通过标准化的验证与结算流程完成交付。因此，支持 x402 的 Agent、Resource Server 和 Facilitator 可以复用相同的协议模型。BANK OF AI 的扩展重点位于多网络、稳定币资产以及相应的签名和结算实现层；TRON 则是本文重点展开的结算网络。

在 TRON 生态中，[BANK OF AI](/zh-Hans/BANK-OF-AI/Intro/) 将自身定位为「你的 Web3 AI 门户」，为 Agent 提供付款、身份、行动与认知能力。产品矩阵采用三层架构：**应用层**是 Agent 运行和被使用的地方——Agent Harness、Agent 应用与 Marketplace；**中间层**是 BANK OF AI 提供的服务与开发工具——Agent 集成与 Skills、Agent Wallet、x402 支付服务、MCP 服务，以及 x402 SDK、8004 SDK 与各类 CLI；**基础设施与标准层**则是协议标准与所依赖的链上、模型基座——MCP / x402 / 8004 协议，链上合约与资产，以及 LLM 服务与基础模型。

![BANK OF AI 产品矩阵](/img/devnotes/bankofai-product-matrix.svg)

在这套分层中，x402 是基础设施与标准层里的开放支付协议，与负责 Agent 身份和信誉的 8004 并列；MCP 则定义 Agent 与工具之间的上下文交互方式。x402 Facilitator、x402 Recharge Server、Agent Wallet、Skills 及各类 MCP Server 位于中间层，将这些协议转化为可直接调用的能力。各层可独立使用，也可按场景组合：需要支付时使用 x402，需要验证身份或信誉时使用 8004，需要连接工具或链上服务时通过 MCP。

## 3. BANK OF AI x402 的架构与支付流程

### 3.1 核心参与方

- **AI Agent 与 Agent Wallet**。客户端按 Agent 的预算和已批准的收款方核对报价。Agent Wallet 通过配置的签名后端签署所选方案的付款授权。Resource Server 和 Facilitator 收到的是签名后的载荷。
- **Resource Server**。资源服务器提供报价、处理受保护的请求并返回支付结果。业务处理与结算的先后顺序取决于支付流程。
- **Facilitator**：按网络和 scheme 验证支付凭证、模拟或提交链上结算，并返回可审计的结果。它可以独立部署，也可以由服务端承担相同的逻辑职责。
- **区块链网络与支付合约**：承载资产、授权及结算交易；不同 scheme 可能依赖不同的合约或代理。本文的支付流程图以 TRON 和 TRC-20 资产为例。

### 3.2 一次完整的 x402 支付

下图以 Express 默认流程中一笔成功的 TRON `exact` 支付为例。

![一次完整的 BANK OF AI x402 支付](/img/devnotes/tron-x402-payment-flow.svg)

1. Agent 向付费端点发送普通 HTTP 请求。
2. Resource Server 返回 `402 Payment Required`，公布可接受的支付选项。
3. 签名前，买家的报价策略核对网络、资产、支付方案、金额和收款方，并检查报价中的 `maxTimeoutSeconds` 是否在买家批准的时限内。
4. 钱包为所选要求签署 Payment Payload，Agent 带着 `PAYMENT-SIGNATURE` 重试原请求。
5. Resource Server 将付款要求与签名载荷交给 Facilitator 验证。验证通过后，Express 中间件执行路由处理函数并暂存响应，然后请求结算。
6. 结算成功后，中间件发送暂存的资源，并通过 `PAYMENT-RESPONSE` 返回结算回执。这笔链上支付的回执包含交易哈希。

同一笔订单的重试应沿用原订单号。若已发出签名请求却没收到回执，先按原授权查询结算结果。重新发起一次 `exact` 付款会生成新的 nonce，服务端单靠 nonce 无法识别这是同一笔订单。

### 3.3 核心协议数据

- **`PAYMENT-REQUIRED`**：402 响应中的支付报价，`accepts` 至少包含一个支付选项。每项描述一种可支付的组合，而非笼统地说「请转账」。
- **`PAYMENT-SIGNATURE`**：重试请求中的已编码支付响应，包含客户端接受的要求和 scheme 特定的签名 payload。
- **`PAYMENT-RESPONSE`** 携带结算结果。即使收到重定向或 HTTP 错误，也要检查这个响应头。链上支付的回执可以包含交易哈希，链下凭证的回执则可以返回通道状态，`transaction` 为空字符串。[支付标头](/zh-Hans/x402/core-concepts/http-402/#支付标头)。
- **Payment Requirements / Payload**：前者是报价，后者是对报价的可验证承诺。安全实现必须校验它们的绑定关系，并拒绝过期、篡改、重复使用或超额结算的凭证。

## 4. BANK OF AI x402 的支付方案

### 4.1 Exact：固定金额支付

`exact` 用于价格在调用前就确定的服务。服务端报价 0.01 USDT，客户端签署这笔确定金额，Facilitator 验证后一次性结算。它的心智模型最简单，适合单篇报告、固定价格的数据查询、文件下载或一次性工具调用。

它的限制同样明确：实际成本若在执行后才知道，服务端不能把 `exact` 当作一张可随意加价的空白支票。对价格不确定的推理、带宽或计算任务，应改用 `upto`，或先把价格拆成可预先报价的阶段。

### 4.2 Exact Gasfree：TRON 网络的无 TRX 支付

`exact_gasfree` 是 TRON 专用的固定金额方案。付款人可使用 USDT 或 USDD 支付，而无需在自己的普通钱包中持有 TRX；官方 GasFree Proxy/中继路径负责提交交易并支付相应的链上资源费用。

这不是普适的「免成本」付款。该方案要求钱包、Token、GasFree 服务与 Facilitator 都支持相应流程；其成本体现为 GasFree **中继费**：由客户端估算，并在付款金额之外从支付代币中扣除——支付要求本身不含任何费用对象。生产部署应显式检查可用资产、GasFree 账户状态、费用配置和失败回退路径，不能仅根据主钱包的 TRX 余额判断是否可付。

### 4.3 Upto：按实际用量支付

`upto` 让客户端授权一个最大金额，而不是预先确定最终金额。Resource Server 在完成工作后，依据可审计的计量结果提交一个不超过上限的实际结算金额。例如，Agent 可以授权「最多 0.10 USDT」，模型服务按实际输入/输出 Token、推理时长或带宽使用量收取 0.063 USDT。

以 Nile USDT 为例，0.063 USDT 等于 63,000 个最小单位。要收取这笔费用，从 `@x402/express` 导入 `setSettlementOverrides`，在发送响应前调用 `setSettlementOverrides(res, { amount: "63000" })`。省略这一步时，中间件会按报价上限 0.10 USDT 提交结算。

上限是对付款人的保护，不是服务端的建议值：最终结算必须小于或等于授权上限。服务方也应公开计量单位、价格、舍入规则和失败时的收费政策，否则「按量」会变成不可解释的账单。

### 4.4 Batch Settlement：高频微支付的通道方案

`batch-settlement` 面向连续、高频且单笔金额较小的服务调用。付款方先创建通道并 Deposit，之后每次消费由链下签名的累积 Voucher 表示；服务端验证 Voucher 后即可交付服务，再按请求数量、累计金额或时间窗口批量 Claim/Settle。首次开通道和追加存款需要等待链上入金；现有余额足够时，服务端可以在本地完成凭证扣费。

它并非单笔支付的简单替代。通道资金会被预先占用，客户端和服务端都需要管理 Voucher 状态、待处理请求的超时、重放防护、失败重试与最终对账。因此，它适合持续检索、行情订阅、多轮推理和 Agent 工作流；偶发的单次调用通常仍以 `exact` 或 `upto` 更为直接。

### 4.5 支付方案选择

| 业务条件 | 优先方案 | 原因与前提 |
| --- | --- | --- |
| 固定价格 API、下载、一次性结果 | `exact` | 条件和金额可在执行前确定。 |
| 付款钱包没有 TRX，但使用受支持资产和服务 | `exact_gasfree` | 依赖 GasFree Proxy、中继与 Facilitator 的共同支持。 |
| 价格取决于实际 Token、时长或带宽 | `upto` | 先授权上限，后按实际用量结算。 |
| 高频、小额、连续调用 | `batch-settlement` | 以通道与链下 Voucher 减少每次调用都上链的需要。 |

## 5. Batch Settlement：面向高频智能体调用的批量结算

### 5.1 为什么需要 Batch Settlement

`exact` 和 `upto` 都按请求逐笔结算。在 TRON 上，如果 `upto` 实际收费为零且授权通过校验，Facilitator 会跳过链上转账，返回 `success: true`、`amount: "0"` 和 `transaction: ""`。对于付费请求，单笔网络成本可能超过服务本身的价格，链上确认会拉长 HTTP 响应，持续检索、行情订阅或多轮 Agent 编排也可能产生过多交易。

`batch-settlement` 的核心是将「访问授权」与「最终价值转移」解耦。Agent 在每次请求时提交一份可验证的支付承诺，服务端验证通过后立即交付；真正的资金领取则在稍后按批次进行。客户端得到的结算结果可以是通道状态或凭证标识，而不必是每次调用的一笔交易哈希。

在 BANK OF AI x402 中，Batch Settlement 可在不同网络上采用相应的通道实现。以 TRON 为例，它表现为一个资金的单向支付通道：资金先锁定在通道中，链下 Voucher 覆盖多次消费，最终由 Facilitator 代表服务方批量提交链上领取。它降低的是每次调用的链上交互频率，不会消除资金占用、状态存储、对账和争议处理的工程成本。

### 5.2 核心机制

- **Deposit**：付款方以不可变的 `ChannelConfig` 创建或识别通道，并存入可支付资产。配置绑定付款方、付款方授权人、收款方、收款方授权人、Token、提现等待期与一个盐值（SDK 默认全零）；通道 ID 由该配置、网络和合约地址确定性派生。
- **Voucher**：每次调用由 Agent 签署一张累积凭证，核心字段是 `maxClaimableAmount`。它表示「截至这次调用，服务方最多可领取多少」，而不是一笔孤立的小额转账。
- **Claim**：服务方提交一张或多张最新 Voucher，将可领取金额登记到链上 `totalClaimed`。这一步确认债权，但不一定立即转出 Token。
- **Settle**：将同一收款方、同一 Token 下已登记的金额合并转出。一次 `settle` 可以覆盖多个通道和大量请求，这才是 batch 的主要成本优势。
- **Refund / Withdraw**：在 TRON SDK 2.1.6 中，协作退款需要通道收款方授权者的退款签名。退款附带领取操作时，还需领取签名。付款方也可发起单方提款，等待通道约定的期限后取回未领取的余额。[退款要求](/zh-Hans/x402/core-concepts/facilitator/#facilitator-235)。

每张 Voucher 的签名上限等于已确认的累计费用加本次报价。如果下次报价变低，新签上限可能低于上一张。资源服务器记录实际累计费用，并在处理请求时为该通道保留一个待处理位置。链上领取则按已领取总额记账。客户端在继续签署前应核对 `chargedAmount`、累计金额、通道余额和 `channelId`，不一致时停止签署并进入恢复或提现流程。

### 5.3 完整流程

![Batch Settlement 支付通道与累积凭证](/img/devnotes/batch-settlement-channel.svg)

图中的流程可分为三个阶段。前两阶段分别解决「如何建立可支付余额」与「如何在不等待链上确认的情况下连续调用」；第三阶段才把累积的消费正式结算。

#### 阶段一：为通道存款

1. **客户端提交 Deposit 载荷**：首次使用或可用余额不足以覆盖下一次报价时，Agent Wallet 发送 `ChannelConfig`、首张 Voucher 与 Token 存款授权。`ChannelConfig` 固定付款方、收款方、Token、授权方、提现等待期与 salt，并派生确定性的 `channelId`。
2. **验证并向通道存款。** 资源服务器先将存款载荷发往 `POST /verify`。业务处理成功后，再请求 `POST /settle`，其中 `paymentPayload.payload.type` 为 `"deposit"`。Facilitator 提交存款交易并等待确认。
3. **通道准备就绪**：链上通道保存资金与初始状态。此后付款方不必为每次调用再提交链上交易；Facilitator 负责该次链上操作的资源费用。

Nile USDT 使用 Permit2。若额度为零，自付资源的买家还需要先签署并广播一笔代币授权交易，之后 Facilitator 才能提交通道存款。

#### 阶段二：高频请求（本地签名，链下执行）

1. **客户端签署新的累积 Voucher**：每次请求，Agent Wallet 将 `maxClaimableAmount` 更新为「历史已计费累计金额 + 本次可接受的最高费用」，并只在本地完成签名。
2. **验证凭证并执行业务**。链上状态缓存仍然有效，且付款授权者为非零地址时，资源服务器可以本地验证凭证、通道配置、累计上限和余额。缓存缺失或过期时，服务器通过 Facilitator 核验最新链上状态，验证通过后再执行推理或检索。
3. **保存结算状态。** 服务端原子保存最新签名凭证和实际累计费用。链上 Claim 只领取尚未登记的差额。Voucher 签名绑定 `channelId` 与 `maxClaimableAmount`，没有逐次请求的 nonce 或到期时间。
4. **返回计费快照。** 业务成功且凭证已记账后，服务端随响应返回回执。客户端在下次签名前核对 `extra.chargedAmount` 和 `extra.channelState` 中的累计费用、余额及通道 ID。

#### 阶段三：批量结算（按策略上链）

1. **选择结算时机**：服务端可按固定周期、尚未领取的费用金额或付款方发起提现来触发结算，并取出多个通道的最新 Voucher。
2. **登记领取金额。** 通道管理器将多个通道的最新凭证发往 `POST /settle`，其中 `paymentPayload.payload.type` 为 `"claim"`。Facilitator 调用 `claimWithSignature` 将累计领取金额登记上链，资金此时仍在通道合约中。
3. **向收款方转账。** 管理器再次请求 `POST /settle`，将 `paymentPayload.payload.type` 设为 `"settle"`。Facilitator 发起一笔转账，把该收款方在该代币下已领取、尚未支付的款项转给收款方。
4. **退出与退款。** 双方可以协作退回未用资金。单方提款时，付款方调用 `initiateWithdraw(config, amount)`，以代币最小单位指定提款金额。服务方仍可在 `withdrawDelay` 内领取。等待期结束后，付款方调用 `finalizeWithdraw(config)`，实际取回金额取申请金额与通道剩余未领取金额中的较小值。

### 5.4 批次结算策略

结算可按三种策略触发：定期结算使网络成本和账务节奏可预测；金额阈值限制服务方的未领取风险敞口；仅在付款方提现时结算最省 Gas，却让服务方承担最大的「未及时领取」风险。生产系统通常会将阈值与最长等待时间结合，而不是只依赖一种策略。

必须区分「请求成功」「Voucher 已接受」「Claim 已上链」和「Token 已 Settle」四种状态。服务端需以 `channelId` 与累计金额为索引，原子保存最新状态；链上重试则应依据交易哈希、事件和幂等键判断。对付款方而言，风险上限是已签 Voucher 的 `maxClaimableAmount`；对服务方而言，关键风险是付款方开始提现后未能在 `withdrawDelay` 内完成 Claim。

### 5.5 Batch Settlement 的收益与代价

通道余额足够时，每次凭证扣费都可省去等待链上交易确认的时间。首次入金和后续补款仍需等待存款交易确认。它适合单笔价值接近或低于网络成本、需要低延迟响应，且同一付款方会持续调用同一服务方的场景。

代价也很具体：付款方资金会预先占用；服务端需要持久化并正确恢复通道状态；客户端需要核对每次的计费快照；双方还要处理离线凭证、重试、通道关闭与退出窗口。对偶发的单次调用，`exact` 或 `upto` 往往更简单；对高价值且需要协议级退款保障的交易，也应评估更适合的托管/捕获模型。建议直接使用 SDK 提供的通道管理与恢复逻辑，而不要自行拼装 Voucher 和结算状态机。

## 6. 端到端应用案例：AI 智能体调用付费推理服务

本章以 **TRON Nile 测试网**为例，展示 Agent 如何使用 TRC-20 稳定币，通过 BANK OF AI x402 的 `batch-settlement` 方案调用付费推理服务。生产环境可将同一流程切换到 TRON 主网；协议交互、通道状态和 Voucher 机制保持不变。

### 6.1 案例场景

设想一个研究 Agent 正在完成一项跨来源的分析任务。它需要连续调用同一个推理服务：先摘要一批文档，再做多轮追问、抽取结构化结论，最后生成报告。每次调用的金额很小，但整个任务可能在几十分钟内产生数十到数百次请求。

如果每次推理都单独在 TRON 上结算，服务响应会被链上交互拖慢，网络成本也会吞噬微支付的经济性。这里采用 `batch-settlement`：Agent 首次调用时在 **TRON Nile** 上以 TRC-20 USDT 或 USDD 打开并充值支付通道；通道可用余额足够时，每次推理签署一张累积 Voucher；推理服务即时返回结果，并在后台把多次消费合并领取。

### 6.2 推理服务的计费模型

与固定价格天气查询不同，推理成本取决于模型、上下文长度和生成长度。服务端应在 402 要求中明确 `network: "tron:3448148188"`（SDK 常量 `TRON_NILE`）、可接受的 TRC-20 资产（如 USDT 或 USDD）和本次调用的**最高费用**，并将输入 Token 单价、输出 Token 单价、模型等级和最小计费单位写清楚。Agent 的预算策略据此决定是否签署 Voucher；服务完成后，实际费用必须不超过该次上限。

首次存款和追加存款的回执用顶层 `amount` 表示本次存入通道的金额，用 `transaction` 返回存款交易哈希。余额足够时，链下 Voucher 的 `transaction` 为空字符串。两条路径都从 `extra.chargedAmount` 读取本次服务费。Nile USDT 金额是最小单位的整数字符串，1 USDT 等于 1,000,000 个最小单位。模型结果和用量明细由推理服务在响应正文中提供。

| 返回字段 | 推理服务中的含义 | Agent 的核对动作 |
| --- | --- | --- |
| `extra.chargedAmount` | 本次实际收费 | 不得超过本次签署的最高费用。 |
| `extra.channelState.chargedCumulativeAmount` | 该通道历次请求的累计消费 | 必须等于上次累计值加本次实际收费。 |
| `extra.channelState.balance` | 用于核对下次签名上限的通道余额 | 余额减去累计费用不足以覆盖下次报价时，向该通道追加存款或停止调用。 |
| 使用量明细 | 输入/输出 Token、模型版本、计费规则版本 | 用于账单解释、成本分析和异常审计。 |

这样，Batch Settlement 只负责把多次已授权的消费聚合结算；「本次推理究竟为什么收费」仍由推理服务的计量系统负责，并应随结果一同公开给付款方。

### 6.3 一次研究任务的计费实例

假设 Agent 在 TRON Nile 上获得 5 USDT 的研究预算，要对 40 份材料做摘要、交叉提问和报告生成。服务将单次推理的上限设为 0.10 USDT，实际价格按输入/输出 Token 计算。支付过程可以这样理解：

1. **任务开始**：Agent 使用 TRON 钱包在首次调用时打开通道并 Deposit 5 USDT。它不需要预先知道每次推理的精确成本，只需确认每次最高不超过 0.10 USDT、总任务不超过 5 USDT。
2. **第 1 次摘要**：Agent 签署最高 0.10 USDT 的 Voucher；服务实际使用 12,000 输入 Token 和 800 输出 Token，计费 0.042 USDT。响应返回摘要、`extra.chargedAmount="42000"` 以及 `extra.channelState.chargedCumulativeAmount="42000"`。
3. **后续推理**：第 2 次调用前，Agent 以已确认的 `0.042` 为基础签署新的累积上限。随着多轮检索、比较和改写进行，服务持续返回 Token 用量与新的累计值；Agent 发现任何金额、通道或计量规则不一致时立即停止签署。
4. **达到领取阈值。** 单个通道尚未领取的费用达到 1 USDT 时，服务端发起领取。例如累计扣费 1.10 USDT，其中已领取 1 USDT，计入下一次领取阈值的只有 0.10 USDT。服务端也每 10 分钟领取一次阈值以下的欠款，再按收款方和代币分别转账。
5. **任务结束**：报告生成完成时，假设 80 次调用实际消费 3.16 USDT。协作退款可以在同一笔交易中领取尚未在链上领取的费用，并将未消费的 1.84 USDT 退给 Agent。要让已领取的费用到达服务方钱包，还需单独提交结算交易。付款方也可按第 5.3 节的流程发起单方提款。

这个案例中，推理计量、Agent 预算和支付通道各自有明确边界：计量系统决定实际费用，Agent 决定是否接受下一次上限，Batch Settlement 则把已经发生的多次消费合并结算。

### 6.4 最小参考实现

下列代码对应 [v2.1.6 的批量结算示例](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript/servers/batch-settlement)。示例的 `GET /weather` 固定收取 0.001 Nile USDT。推理服务若按用量收费，需将路由报价设为单次上限。Express 处理函数返回正文前，调用从 `@x402/express` 导入的 `setSettlementOverrides(res, { amount: actualFee.toString() })`。其中 `actualFee` 是按本次用量算出的费用，以代币最小单位计。第 1 次摘要为 42,000 个最小单位，即 0.042 USDT。省略覆盖时按报价结算。

运行上游天气示例时，使用下方的默认买家配置。要复现第 6.3 节的按量推理案例，请在自己的服务上提供 `GET /inference`，将报价设为 0.10 Nile USDT，并返回摘要 `summary` 和本次用量 `usage.inputTokens`、`usage.outputTokens`。本例约定每千个输入和输出 Token 分别收取 3,000 和 7,500 个 USDT 最小单位，合计后向上取整，最多收取报价金额。买家将 `resource.url` 指向该路由，设置 `quoteAmount: "100000"` 和 `metered: true`。买家签名前核对报价，收到结果后按约定单价复算回执中的实收金额。

官方 Facilitator 同时服务 TRON 主网和 Nile。生产配置对匿名请求按每个 IP 每分钟 10 次限流，持有效 API Key 时按每个 Key 每分钟 1,000 次限流；`/verify` 与 `/settle` 在每个实例上分别计数。

```ts
import { HTTPFacilitatorClient, x402ResourceServer } from "@x402/core/server";

const apiKey = process.env.FACILITATOR_API_KEY?.trim();
const facilitator = new HTTPFacilitatorClient({
  url: "https://facilitator.bankofai.io",
  timeoutMs: 120_000,
  ...(apiKey && {
    createAuthHeaders: async () => {
      const headers = { "X-API-KEY": apiKey };
      return { verify: headers, settle: headers, supported: headers };
    },
  }),
});
const resourceServer = new x402ResourceServer(facilitator);
```

在 v2.1.6 源码的 `examples/typescript` 目录运行以下命令，按锁文件安装依赖，并构建服务端和买家共用的本地 TRON SDK。

```bash
pnpm install --frozen-lockfile
pnpm --filter @bankofai/x402-tron build
test -e .env-batch || cp .env-batch.example .env-batch
```

在 `.env-batch` 中将 `TRON_ADDRESS` 设为卖家的 Nile 收款地址。使用托管 Facilitator 时，将 `FACILITATOR_URL` 从 `http://localhost:4042` 改为 `https://facilitator.bankofai.io`。在同一目录运行 `pnpm dev:batch-server` 启动服务。

将下方买家代码保存为 `examples/typescript/clients/batch-settlement/buyer.mts`。在买家终端配置 Nile 钱包，设置以下变量后，进入该文件所在目录运行 `pnpm exec tsx buyer.mts`。将 `X402_EXPECTED_PAY_TO` 设为卖家的 Nile 收款地址。对于这个示例服务，从可信 Facilitator 的 `GET /supported` 中找到 `tron:3448148188` 网络的 `batch-settlement` 条目，将 `extra.receiverAuthorizer` 的原值设为 `X402_EXPECTED_RECEIVER_AUTHORIZER`。买家在签名前核对这两个地址、900 秒的提款等待期和 Permit2 存款方式。更换授权地址或等待期会产生不同的通道 ID，可能需要再次存款。

首次存款为报价的 5 倍，天气示例存入 0.005 USDT，推理示例存入 0.50 USDT。要像第 6.3 节那样首次存入 5 USDT，将 `depositMultiplier` 设为 `50`，并在创建客户端后调用 `client.setSpendControls({ maxAmountPerPayment: "$5" })`。SDK 的这个上限按单次付款计算，也适用于当次存款。

天气示例可不设置 `CHANNEL_SALT`，沿用 SDK 的默认通道。为隔离不同任务，按用量计费的推理示例要求显式设置 `CHANNEL_SALT`。运行 `buyer.mts` 前，在买家终端执行下方命令，**每个新任务只执行一次**，将输出值和任务一起保存。

```bash
CHANNEL_SALT=$(node -p '"0x" + require("node:crypto").randomBytes(32).toString("hex")') && export CHANNEL_SALT
printf '%s\n' "$CHANNEL_SALT"
```

恢复任务时，将之前保存的值导出为 `CHANNEL_SALT`。如果旧版示例中的任务使用了 SDK 默认通道，将 `CHANNEL_SALT` 设为 `0x` 后接 64 个零。重新生成会切换通道，可能触发另一笔存款。

如果存款后通道余额将超过 5 USDT，买家会在 `depositStrategy` 中抛出错误。返回 `false` 仍会让 SDK 签署凭证。即使通道已有足够资金，买家也会在签署每张凭证前检查累计授权上限。每次扣费 0.10 USDT，扣满 50 次后，下一次请求会在签名前停止。任务横跨多个通道或进程时，需要统一记录和扣减剩余预算。

本例买家只接受 30 至 300 秒的整数授权时长（`maxTimeoutSeconds`）。首次存款或补充存款时，SDK 用这个时长计算 Permit2 存款授权的截止时间。等待额度授权后，买家会再检查已签名的截止时间，仅在有效期还剩至少 6 秒时发送存款请求。通道余额足以付款时，买家只签署凭证中的通道 ID 和累计可领取上限。凭证没有签名到期时间，30 至 300 秒的窗口不限制服务方领取这张凭证的时间。

如果需要先授权 USDT 额度，钱包会在 SDK 发送存款请求前签署这笔授权交易。广播或等待确认时若中断，请用报错中的授权交易 ID 在 Nile 上查回执，并核对钱包授予 Permit2 的 USDT 额度。

如果回执包含 `totalClaimed`，这个值应至少等于该通道上次已知的链上累计领取额，且不能超过本次扣费后的累计金额。本例假设只有一个买家按顺序发起请求，期间没有其他存款、退款或提款。链下凭证只更新累计扣费额，`balance` 保持不变。存款时，`balance` 应增加本次存款额。例如通道原有 1.10 USDT，追加 0.50 USDT 后，回执应显示 1.60 USDT。若余额不符，请先在 Nile 上查询通道状态并与卖家核对，再继续签名。

连续调用时应复用买家的 `BatchSettlementTronScheme` 实例。同一通道上，应核对本次回执和业务结果后再发起下一笔请求。并发请求可能根据同一个累计扣费额签署凭证。它默认将通道状态保存在内存中。若要在进程重启后接着使用同一通道，请向该实例传入持久化的 `storage`。存储为空时，SDK 从链上已领取总额开始计算。例如卖家已扣费 0.042 USDT、尚未上链领取，买家此时读到的是零。卖家可在纠正状态的 HTTP 402 响应中返回先前已签名的凭证。示例会检查首次报价和纠正报价是否符合 v2 格式。收到纠正报价时，还会核对首个批量支付选项与原通道的条款。恢复成功后，`wrapFetchWithPayment` 会重新签名并重试一次。如果卖家已扣费，但上一次响应在途中丢失，重新发起付费请求可能让同一次业务再执行、再扣费。请先把通道 ID 和签名上限交给卖家，核对原扣费并找回结果。

已签名的付款请求或授权交易需要核对时，`payForResource()` 会暂停本进程中的后续调用。先核对原付款并找回缺失的业务结果，再恢复调用。暂停状态只保存在内存中。买家进程可能重启时，还要单独持久化待核对的请求。

```ts
import { resolveWallet, type Wallet, type Eip712Capable } from "@bankofai/agent-wallet";
import { x402Client } from "@x402/core/client";
import type { PaymentRequirements } from "@x402/core/types";
import { PaymentRequiredV2Schema } from "@x402/core/schemas";
import { decodePaymentRequiredHeader, decodePaymentSignatureHeader, decodePaymentResponseHeader } from "@x402/core/http";
import { wrapFetchWithPayment } from "@x402/fetch";
import { createClientTronSigner, normalizeAddressForSigning, tronNetworksEqual, TRON_NILE } from "@bankofai/x402-tron";
import { BatchSettlementTronScheme, InMemoryClientChannelStorage } from "@bankofai/x402-tron/batch-settlement/client";
import { isBatchSettlementDepositPayload, isBatchSettlementVoucherPayload } from "@bankofai/x402-tron/batch-settlement";

const payTo = process.env.X402_EXPECTED_PAY_TO?.trim();
if (!payTo) throw new Error("Set X402_EXPECTED_PAY_TO to the seller's Nile payout address");
const receiverAuthorizer = process.env.X402_EXPECTED_RECEIVER_AUTHORIZER?.trim();
if (!receiverAuthorizer) throw new Error("Set X402_EXPECTED_RECEIVER_AUTHORIZER for the Nile channel");
const wallet = await resolveWallet({ network: TRON_NILE });
function supportsTypedData(w: Wallet): w is Wallet & Eip712Capable {
  return "signTypedData" in w && typeof w.signTypedData === "function";
}
if (!supportsTypedData(wallet)) throw new Error("The Nile wallet must support typed-data signing");
function transactionId(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const hash = value.replace(/^0x/i, "").toLowerCase();
  return /^[0-9a-f]{64}$/.test(hash) && !/^0+$/.test(hash) ? hash : undefined;
}

const resource = { url: "http://localhost:4041/weather", quoteAmount: "1000", metered: false };
const inferenceBudget = 5_000_000n; // Nile USDT, in atomic units
function isChannelSalt(value: string): value is `0x${string}` {
  return /^0x[0-9a-fA-F]{64}$/.test(value);
}
const salt = process.env.CHANNEL_SALT?.trim() || undefined;
if (salt !== undefined && !isChannelSalt(salt)) {
  throw new Error("CHANNEL_SALT must be 0x followed by 64 hex digits");
}
if (resource.metered && !salt) {
  throw new Error("Set CHANNEL_SALT for this inference task");
}

let approvalTxId: string | undefined;
const signer = await createClientTronSigner({
  getAddress: () => wallet.getAddress(),
  signTypedData(data) {
    if (resource.metered && data.primaryType === "Voucher") {
      const cap = data.message.maxClaimableAmount;
      if (typeof cap !== "bigint" || cap > inferenceBudget) {
        throw new Error("Invalid voucher cap or inference budget exceeded");
      }
    }
    return wallet.signTypedData(data);
  },
  async signTransaction(transaction) {
    const signed = await wallet.signTransaction(transaction);
    if (signed.family === "tron") approvalTxId = transactionId(signed.transaction.txID);
    return signed;
  },
}, {
  network: TRON_NILE, apiKey: process.env.TRON_GRID_API_KEY,
});
const client = new x402Client();
const channelStorage = new InMemoryClientChannelStorage();
client.register(TRON_NILE, new BatchSettlementTronScheme(signer, {
  storage: channelStorage,
  salt,
  depositPolicy: { depositMultiplier: 5 },
  depositStrategy({ currentBalance, depositAmount }) {
    if (resource.metered && BigInt(currentBalance) + BigInt(depositAmount) > inferenceBudget) {
      throw new Error("Deposit would exceed the inference budget");
    }
    return depositAmount;
  },
}));
const minAuthorizationSeconds = 30;
const maxAuthorizationSeconds = 300;
function acceptsQuote(offer: PaymentRequirements) {
  return offer.scheme === "batch-settlement" && offer.network === TRON_NILE &&
    (offer.extra?.paymentFlow === undefined || offer.extra.paymentFlow === "authorization") &&
    offer.asset === "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf" &&
    offer.payTo === payTo && offer.amount === resource.quoteAmount &&
    Number.isSafeInteger(offer.maxTimeoutSeconds) &&
    offer.maxTimeoutSeconds >= minAuthorizationSeconds &&
    offer.maxTimeoutSeconds <= maxAuthorizationSeconds &&
    offer.extra?.receiverAuthorizer === receiverAuthorizer &&
    offer.extra?.withdrawDelay === 900 && offer.extra?.assetTransferMethod === "permit2";
}
client.onBeforePaymentCreation(async ({ paymentRequired }) => {
  if (!PaymentRequiredV2Schema.safeParse(paymentRequired).success) {
    return { abort: true, reason: "Invalid v2 PAYMENT-REQUIRED header" };
  }
});
client.registerPolicy((_version, offers) => offers.filter(acceptsQuote));

function matchesPayer(payer: unknown, expected: string): boolean {
  if (typeof payer !== "string") return false;
  try {
    return normalizeAddressForSigning(payer) === normalizeAddressForSigning(expected);
  } catch {
    return false;
  }
}

function settlementHeader(headers: Headers): string | null {
  const current = headers.get("PAYMENT-RESPONSE");
  if (current) return current;
  return headers.get("X-PAYMENT-RESPONSE") ?? current;
}

async function sendResourceRequest(request: Request, remember: (reference: string) => void) {
  const signature = request.headers.get("PAYMENT-SIGNATURE");
  if (!signature) {
    const result = await fetch(request);
    const header = settlementHeader(result.headers);
    if (header !== null) {
      let receipt;
      try {
        receipt = decodePaymentResponseHeader(header);
      } catch {
        throw new Error(`HTTP ${result.status}: invalid settlement receipt before signing`);
      }
      const state = receipt?.extra?.channelState;
      const channelId = typeof state === "object" && state !== null && "channelId" in state
        && typeof state.channelId === "string" && /^0x[0-9a-f]{64}$/i.test(state.channelId)
        ? state.channelId : undefined;
      const reported = {
        network: typeof receipt?.network === "string" ? receipt.network : undefined,
        transaction: transactionId(receipt?.transaction) ? receipt.transaction : undefined,
        channelId,
      };
      throw new Error(`Received a settlement receipt before sending a signed payment (HTTP ${result.status}). Ask the seller to trace the reported identifiers: ${JSON.stringify(reported)}`);
    }
    return result;
  }

  const payment = decodePaymentSignatureHeader(signature);
  const payload = payment.payload;
  const isDeposit = isBatchSettlementDepositPayload(payload);
  if (!isDeposit && !isBatchSettlementVoucherPayload(payload)) {
    throw new Error("Expected a signed deposit or voucher");
  }
  const channel = await channelStorage.get(payload.voucher.channelId.toLowerCase());
  if (channel?.balance === undefined) {
    throw new Error("Missing channel balance. Check the channel before sending the payment.");
  }
  const expectedBalance = BigInt(channel.balance) + (isDeposit ? BigInt(payload.deposit.amount) : 0n);
  if (isDeposit) {
    const permit = payload.deposit.authorization.permit2Authorization;
    if (!permit) throw new Error("Expected a Permit2 deposit. This deposit request was not sent.");
    if (BigInt(permit.deadline) < BigInt(Math.floor(Date.now() / 1000) + 6)) {
      throw new Error("Permit2 deposit has fewer than 6 seconds left. This deposit request was not sent.");
    }
  }
  const reference = `channel ${payload.voucher.channelId}, signed cap ${payload.voucher.maxClaimableAmount}`;
  remember(reference);
  const result = await fetch(request);
  const header = settlementHeader(result.headers);
  if (header === null) {
    const required = result.headers.get("PAYMENT-REQUIRED");
    if (result.status === 412 && required !== null) return result;
    if (result.status === 402 && required !== null) {
      let correction;
      try {
        correction = decodePaymentRequiredHeader(required);
      } catch {
        throw new Error("HTTP 402 (invalid PAYMENT-REQUIRED header)");
      }
      if (correction.error === "invalid_batch_settlement_tron_cumulative_amount_mismatch" ||
          correction.error === "invalid_batch_settlement_tron_cumulative_below_claimed") {
        if (!PaymentRequiredV2Schema.safeParse(correction).success) {
          throw new Error("HTTP 402 (invalid corrective v2 payment requirements)");
        }
        // SDK 2.1.6 uses the first batch offer in the corrective response.
        const firstBatch = correction.accepts.find(offer => offer.scheme === "batch-settlement");
        if (!firstBatch || !acceptsQuote(firstBatch)) {
          throw new Error("Corrective offer differs from the agreed Nile payment terms");
        }
      }
      return result;
    }
    throw new Error(`HTTP ${result.status} without a settlement receipt`);
  }
  const receipt = decodePaymentResponseHeader(header);
  if (receipt.success !== true) {
    throw new Error(`HTTP ${result.status}, settlement receipt ${JSON.stringify(receipt)}`);
  }
  const sameNetwork = typeof receipt.network === "string" && tronNetworksEqual(receipt.network, payment.accepted.network);
  const depositTx = isDeposit && sameNetwork ? transactionId(receipt.transaction) : undefined;
  if (result.status === 402) {
    remember(`${reference}, HTTP 402 with settlement receipt ${JSON.stringify(receipt)}`);
  } else if (depositTx && depositTx !== approvalTxId) {
    remember(`${reference}, reported deposit transaction ${receipt.transaction} on ${TRON_NILE}`);
  }
  const state = receipt.extra?.channelState;
  const charged = receipt.extra?.chargedAmount;
  if (typeof charged !== "string" || !/^(0|[1-9][0-9]{0,38})$/.test(charged) ||
      BigInt(charged) > BigInt(payment.accepted.amount) ||
      (!resource.metered && charged !== payment.accepted.amount)) {
    throw new Error("Receipt charge differs from the agreed price or exceeds the signed quote");
  }
  if (!sameNetwork ||
      typeof state !== "object" || state === null || !("channelId" in state) ||
      typeof state.channelId !== "string" ||
      state.channelId.toLowerCase() !== payload.voucher.channelId.toLowerCase()) {
    throw new Error("Receipt network or channel ID differs from the signed payment");
  }
  if (receipt.payer !== undefined && !matchesPayer(receipt.payer, payload.channelConfig.payer)) {
    throw new Error("Receipt identifies a different or invalid channel payer");
  }
  if (isDeposit) {
    if (!depositTx || receipt.amount !== payload.deposit.amount) {
      throw new Error("Invalid deposit amount or transaction ID in receipt");
    }
    if (depositTx === approvalTxId) {
      throw new Error(`Deposit receipt contains the Permit2 approval ID ${depositTx}. Ask the seller for the deposit transaction.`);
    }
  } else if (receipt.transaction !== "" || receipt.amount !== "") {
    throw new Error("An off-chain voucher receipt must have empty transaction and amount fields");
  }
  const expectedTotal = BigInt(payload.voucher.maxClaimableAmount) - BigInt(payment.accepted.amount) + BigInt(charged);
  const balance = "balance" in state ? state.balance : undefined;
  if (typeof balance !== "string" || !/^[0-9]{1,39}$/.test(balance) ||
      BigInt(balance) >= 2n ** 128n || BigInt(balance) < expectedTotal ||
      BigInt(balance) !== expectedBalance) {
    throw new Error("Unexpected channel balance in receipt. Reconcile the channel before paying again.");
  }
  if ("totalClaimed" in state) {
    const claimed = state.totalClaimed;
    if (typeof claimed !== "string" || !/^[0-9]{1,39}$/.test(claimed) ||
        BigInt(claimed) < BigInt(channel.totalClaimed ?? "0") || BigInt(claimed) > expectedTotal) {
      throw new Error("Invalid on-chain claim total in receipt");
    }
  }
  if (!("chargedCumulativeAmount" in state) || state.chargedCumulativeAmount !== String(expectedTotal)) {
    throw new Error("Unexpected cumulative charge in receipt");
  }
  return result;
}

async function fetchSettledResource(paidFetch: typeof fetch) {
  const response = await paidFetch(resource.url, { redirect: "manual" });
  const header = settlementHeader(response.headers);
  if (!header) {
    const required = response.headers.get("PAYMENT-REQUIRED");
    let detail = "";
    if (required) {
      try {
        const { error } = decodePaymentRequiredHeader(required);
        if (typeof error === "string" && error) detail = ` (${error})`;
      } catch {
        detail = " (invalid PAYMENT-REQUIRED header)";
      }
    }
    throw new Error(`GET ${resource.url} returned HTTP ${response.status}${detail} without a settlement receipt`);
  }
  return { response, receipt: decodePaymentResponseHeader(header) };
}

let requestInFlight = false;
let needsReview = false;
async function payForResource() {
  if (needsReview) throw new Error("Reconcile the previous payment before resuming this channel");
  if (requestInFlight) throw new Error("Wait for the previous Nile channel request to finish");
  requestInFlight = true;
  let signedReference: string | undefined;
  try {
    const paidFetch = wrapFetchWithPayment((input, init) =>
      sendResourceRequest(new Request(input, init), reference => { signedReference = reference; }), client);
    const { response, receipt } = await fetchSettledResource(paidFetch).catch((cause: unknown) => {
      if (!approvalTxId && !signedReference) throw cause;
      const details = [cause instanceof Error ? cause.message : String(cause)];
      if (approvalTxId) {
        details.push(`The wallet signed Permit2 approval ${approvalTxId} on ${TRON_NILE}. Check its receipt and the USDT allowance before retrying.`);
      }
      if (signedReference) details.push(`Check the original request for ${signedReference} before retrying.`);
      throw new Error(details.join(" "), { cause });
    });
    const charge = JSON.stringify({
      network: receipt.network,
      depositTransaction: receipt.transaction || undefined,
      chargedAmount: receipt.extra?.chargedAmount,
      channelState: receipt.extra?.channelState,
    });
    if (!response.ok) {
      throw new Error(`GET ${resource.url} returned HTTP ${response.status}. The receipt reports a fee of ${receipt.extra?.chargedAmount} atomic units. Ask the seller for the result using ${charge} before paying again.`);
    }
    const body = await response.json().catch(() => undefined);
    if (resource.metered) {
      const input = body?.usage?.inputTokens;
      const output = body?.usage?.outputTokens;
      if (typeof body?.summary !== "string" || !body.summary.trim() ||
          !Number.isSafeInteger(input) || input < 0 || !Number.isSafeInteger(output) || output < 0) {
        throw new Error(`Missing inference result or invalid usage. Contact the seller with ${charge} before paying again.`);
      }
      const usageFee = (BigInt(input) * 3000n + BigInt(output) * 7500n + 999n) / 1000n;
      const cap = BigInt(resource.quoteAmount);
      const expectedFee = usageFee < cap ? usageFee : cap;
      if (receipt.extra?.chargedAmount !== expectedFee.toString()) {
        throw new Error(`Usage does not match the receipt. Contact the seller with ${charge} before paying again.`);
      }
      console.log(body.summary);
    } else {
      if (typeof body?.report?.weather !== "string" || !body.report.weather.trim() || !Number.isFinite(body.report.temperature)) {
        throw new Error(`Already charged, but the weather report is missing or invalid. Contact the seller with ${charge}. Do not pay again.`);
      }
      console.log(body.report);
    }
  } catch (cause) {
    if (signedReference || approvalTxId) needsReview = true;
    throw cause;
  } finally {
    approvalTxId = undefined;
    requestInFlight = false;
  }
}

await payForResource();
```

服务端从 `/batch-settlement/server` 导入 scheme。即使路由报价使用 USDD，`scheme.createChannelManager(facilitator, TRON_NILE)` 创建的管理器仍会按 Nile USDT 结算。它每 60 秒检查可领取的凭证，每 120 秒处理本管理器已标记为待转账的款项。下例筛选未领取费用达到 1 USDT 的通道，每 10 分钟也会一并领取阈值以下的欠款。若要在付款方发起提现时领取，应用还需监测链上提现请求。默认通道存储在进程内。要在重启后保留未领取的凭证，应向服务端 scheme 传入持久化的 `storage`。

对于 Nile USDD 路由，从同一服务端包导入 `BatchSettlementChannelManager`，用 `new BatchSettlementChannelManager({ scheme, facilitator, network: TRON_NILE, receiver: payTo, token: "TGjgvdTWWrybVLaVeFqSyVqJQWjxqRYbaK" })` 创建管理器。每个管理器使用按网络、收款方和代币区分的通道存储，使领取任务和最终转账对应同一组通道。

定时转账会处理本管理器单独领取的费用。退款附带的领取不会设置待转账标记，服务重启也会清空该标记。遇到这两种情况，请读取通道合约的 `receivers(payTo, token)`。若 `totalClaimed > totalSettled`，先核对此前已提交、仍待确认的转账。若仍有欠款，用同一收款地址和代币的管理器调用 `await manager.settle()`，确认交易后再核对链上总额。

下例使用 Facilitator 公布的收款方授权地址办理领取。要支持协作退款，请将 `{ receiverAuthorizerSigner }` 作为构造函数的第二个参数，并把买家的 `X402_EXPECTED_RECEIVER_AUTHORIZER` 设为该签名器的地址。已有通道必须使用开户时绑定的 `receiverAuthorizer` 签名。如果卖家无法取得该授权者的签名，付款方仍可按第 5.3 节发起限时等待的单方提款。

```ts
import { BatchSettlementTronScheme } from "@bankofai/x402-tron/batch-settlement/server";
import { TRON_NILE } from "@bankofai/x402-tron";

const payTo = process.env.TRON_ADDRESS?.trim();
if (!payTo) throw new Error("Set TRON_ADDRESS to the Nile payout address");
const scheme = new BatchSettlementTronScheme(payTo);
resourceServer.register(TRON_NILE, scheme);

const manager = scheme.createChannelManager(facilitator, TRON_NILE);
const sweepIntervalMs = 10 * 60_000;
let nextSweepAt = Date.now() + sweepIntervalMs;
manager.start({
  claimIntervalSecs: 60,
  settleIntervalSecs: 120,
  maxClaimsPerBatch: 100,
  selectClaimChannels(channels, { now }) {
    if (now >= nextSweepAt) {
      nextSweepAt = now + sweepIntervalMs;
      return channels;
    }
    return channels.filter(channel =>
      BigInt(channel.chargedCumulativeAmount) - BigInt(channel.totalClaimed) >= 1_000_000n);
  },
  onError: error => console.error("Batch settlement job failed", error),
});
```

## 7. 总结

BANK OF AI x402 让 API 能用 HTTP 原生的挑战—响应方式报价和收款，令 Agent 可以在受控预算内按需购买数字服务。TRON 为其中的 TRC-20 稳定币结算提供了重点支持；`exact` 适合固定报价，`exact_gasfree` 面向满足 GasFree 条件的无 TRX 钱包，`upto` 将实际用量限制在预先授权的上限内，`batch-settlement` 则为高频微支付降低链上结算频率。

真正可靠的 Agent 支付系统仍需把协议能力与产品规则一起实现：最小权限的钱包、明确的资产和服务白名单、金额上限、短有效期与防重放、可恢复的幂等流程、可审计的计量，以及测试网到主网的逐步验证。这样，支付才会成为 Agent 可安全组合的一项能力，而不是新的不可控风险来源。

---

## 相关文档

- [x402 支付协议](/zh-Hans/) —— 协议总览与核心概念
- [Wallet CLI 指引](/zh-Hans/wallet-cli/) —— 在终端里支付与自建付费端点
- [SDK 功能](/zh-Hans/x402/sdk-features/) —— 各支付方案的 SDK 支持情况
