---
title: '常见问题'
description: 'x402 付款、SDK 安装与开发集成的常见问题。'
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 常见问题

### 常规

#### 一句话概括 x402 是什么？

x402 唤醒了长期闲置的 HTTP `402 Payment Required` 状态码，将其转化为一个基于区块链的功能完备的链上支付层，专为 API、网站及自主 AI 代理设计。本指南涵盖 TRON、BSC 和 Base。

#### x402 是商业产品吗？

**不是。** x402 是 x402 协议针对区块链的开源实现。[代码仓库](https://github.com/BofAI/x402)采用 MIT 许可协议，而已发布的 npm 包 `@bankofai/x402-tron` 与 `@bankofai/x402-tron-extensions` 在其 `package.json` 中声明的是 `Apache-2.0`（官方 `@x402/*` 包同样如此）。您无需购买任何商业产品即可自由使用。

#### 为什么要摒弃传统支付渠道或 API 密钥？

传统支付体系依赖于信用卡网络、用户账户以及繁琐的 UI 交互流程。x402 摒弃了这些依赖，充分利用区块链网络高速、低成本的交易优势，实现了程序化的、HTTP 原生的支付体验（这对 AI 代理尤为理想）。

#### x402 仅适用于加密原生项目吗？

并非如此。任何 Web API 或内容提供商——无论属于 Web3 原生还是传统 Web2——只要希望利用区块链获得低成本、无摩擦的支付通道，均可集成 x402。

### 语言与框架支持

#### 支持哪些语言和框架？

BANK OF AI 的 TRON SDK 使用 TypeScript。TRON 相关包以 `@bankofai/x402-tron` 与 `@bankofai/x402-tron-extensions` 发布，Core、EVM 与框架集成使用官方 `@x402/*` 包：

- **服务端中间件**：Express、Fastify、Hono、Next.js
- **客户端**：包装 `fetch`（`@x402/fetch`）、Axios、MCP 传输
- **Facilitator**：链无关引擎，按方案 verify + settle

x402 Foundation 也维护该协议的 Python 和 Go 实现。[Foundation SDK](https://github.com/x402-foundation/x402#installation)

BANK OF AI 已退役的 Python SDK 与旧的根目录 `legacy/` 归档已在 x402 v2.0.0 中移除，`typescript/packages/legacy/` 下的兼容 npm 包也已在 v2.1.0 中移除。

### Facilitator

#### 谁来运行 Facilitator ？

卖家可以接入官方托管的 Facilitator。在 TRON 主网自托管时，部署独立的 `BofAI/x402-facilitator` 服务，并将 API 端口的访问范围限定为资源服务器。[官方服务接入](/zh-Hans/x402/core-concepts/OfficialFacilitator/) · [主网部署步骤](/zh-Hans/x402/getting-started/quickstart-for-sellers/#3自托管将-facilitator-切换到主网)

本地测试可使用 SDK 示例 `examples/typescript/facilitator/basic`。该示例接受匿名结算请求，启动前请将监听地址设为 `127.0.0.1`。[本地启动步骤](/zh-Hans/x402/getting-started/quickstart-for-sellers/#42-启动-facilitator)

#### 如何防止恶意 Facilitator 窃取资金或伪造结算？

修改签名覆盖的字段会使验签失败。买家授权的金额以及资金划转的时点取决于付款方案。

- **`exact`。** 买家为指定收款人签署报价金额，结算时按该金额在链上转账。
- **`upto`。** 买家签署扣款上限，资源服务器按实际用量给出扣款金额，结算时会校验该金额未超过签名上限。在 TRON 上，扣款金额为零时可结算成功，`transaction` 为空字符串。
- **`batch-settlement`。** 买家为已存入资金的通道签署累计可扣金额上限。在 TRON 上，资源服务器可在链下记录本次凭证扣款并返回成功，此时 `transaction` 为空字符串。后续的链上认领交易记录应付金额，再由单独的结算交易向收款人转账。
- **`exact_gasfree`（TRON）。** 买家签署收款人、付款金额和单独的中继费上限，由中继方提交转账。
- **`auth-capture`（EVM）。** 在默认的托管流程中，授权时锁定资金，扣款时才划转，最多可扣当前仍锁定的金额。

需要独立核实链上付款时，可查询已确认的交易或合约状态。TRON 资源服务器在本地记录凭证扣款后，解码 `PAYMENT-RESPONSE`，可从 `extra.chargedAmount` 读取本次扣款，从 `extra.channelState.chargedCumulativeAmount` 读取累计扣款，单位都是代币最小单位。顶层的 `amount` 和 `transaction` 均为空字符串。后续向收款人实际划付的金额可凭链上结算交易核对。

### 定价策略与方案

#### 如何为端点制定价格？

常见的定价模式包括：

- **单次调用固定费率**：例如，每次请求收取 `1 USDT`。
- **分层定价**：为不同级别的端点（如 `/basic` 与 `/pro`）设定差异化价格。
- **`exact` 方案**：按公布的准确金额每次调用支付

#### x402 支持哪些支付方案？

本指南涵盖的五种付款方案支持不同的链和付款流程。

- **`exact`**：支付公布的准确金额。EIP-3009 代币（如 Base 官方 USDC）通过 `transferWithAuthorization` 无 gas 结算；普通 ERC-20/TRC-20 代币（如 BSC USDC/USDT、TRON USDT/USDD）通过 Permit2 结算，授权额度须覆盖本次报价。`exact` 的协议 payload 遵循 **x402 Foundation** 的 v2 规范。
- **`upto`**：买家通过 Permit2 授权最高金额。使用 Express 按量计费时，处理函数需在发送响应前调用 `setSettlementOverrides(res, { amount })` 指定实际费用。省略时，服务端按报价上限结算。
- **`batch-settlement`**：付款人向通道存入资金，随后按请求签署链下凭证。收款分两步：先批量认领凭证金额，再通过单独的结算交易转账。未使用的余额可以退款。
- **`exact_gasfree`**（仅限 TRON）：允许买家使用 USDT/USDD 付款而无需持有 TRX 来支付 gas。中继承担链上能量费用。在主网和 Nile，SDK 默认使用的代理会代买家向中继认证。relayer 会在付款金额之外，从支付代币中扣除自己的中继费。
- **`auth-capture`**（EVM）支持 Base Commerce Payments 的授权、扣款、撤销和退款。`@x402/evm@2.32.0` 已提供客户端、资源服务端和 Facilitator 三种实现。

#### 本 SDK 是否可以与 x402 Foundation（原 Coinbase）的 v2 参考实现互通？

**可以。** `exact` 支付方案（EVM 与 TRON）已遵循 **x402 Foundation** 公布的 v2 协议规范：

- v2 客户端注册了目标网络的 `exact` 方案，且支持报价中的代币与转账方式时，可以直接支付该报价。
- V2 结构中转账授权数据是结构化对象：EIP-3009 路径位于 `payload.authorization`，Permit2 路径位于 `payload.permit2Authorization`。
- BSC USDT/USDC 是普通 ERC-20（无 ERC-3009），在 `exact` 方案下通过 Permit2 结算，授权额度须覆盖本次报价。额度不足时，买家可以先在链上授权。如果路由声明了 `erc20ApprovalGasSponsoring`，支持交易签名的钱包也可以签署授权交易，由 Facilitator 广播。若额度仍不足且付款未附带可用的授权，验证会返回 `permit2_allowance_required`。
- Base 主网官方 USDC 在 `exact` 下使用 EIP-3009：付款方签署 EIP-712 消息 `TransferWithAuthorization`，无需 Permit2 授权。
- 原 `legacy/examples/bsc-testnet-smoke/` 互通烟雾测试已随根目录 `legacy/` 归档在 x402 v2.0.0 中移除。当前请以可运行的 [`examples/typescript`](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript) 工作区作为 client → server → facilitator 的参考；自 v2.1.0 起它只覆盖 TRON，EVM 请参考[上游示例](https://github.com/x402-foundation/x402/tree/main/examples/typescript)。

### 资产、网络及费用

#### 支持哪些资产与网络？

| 网络                          | 代币          | 状态        |
| ----------------------------- | ------------- | ----------- |
| TRON 主网 (`tron:728126428`)    | USDT (TRC-20) | **Mainnet** |
| TRON Nile (`tron:3448148188`)       | USDT (TRC-20) | **Testnet** |
| TRON Shasta (`tron:2494104990`)   | USDT (TRC-20) | **测试网**（仅 SDK/CLI 支持——官方 facilitator 不结算 Shasta，请用 Nile 或自建） |
| TRON Mainnet (`tron:728126428`) | USDD (TRC-20) | **Mainnet** |
| TRON Nile (`tron:3448148188`)       | USDD (TRC-20) | **Testnet** |
| BSC 主网 (`eip155:56`) | USDT (BEP-20) | **Mainnet** |
| BSC 主网 (`eip155:56`) | USDC（BEP-20；`0x8AC76a…`，不在任何内置代币注册表中——仅能作为显式资产） | **Mainnet** |
| BSC testnet (`eip155:97`)      | USDT (BEP-20) | **Testnet** |
| BSC testnet (`eip155:97`)      | USDC (BEP-20) | **Testnet** |
| Base 主网 (`eip155:8453`) | 官方 USDC（ERC-20，EIP-3009） | **Mainnet** |
| Base Sepolia (`eip155:84532`) | USDC（ERC-20，EIP-3009） | **Testnet** |

Core 2.32.0 按原字符串匹配具体的网络 ID。例如，客户端注册 `tron:3448148188` 后，无法选择写成 `tron:0xcd8690dc` 的 Nile 报价。请用 `@bankofai/x402-tron` 的 `normalizeTronNetwork()` 转换旧配置，让双方都使用十进制 ID。

其中只有一部分是**默认资产**（TRON 三个网络上的 USDT，Base 与 Base Sepolia 上的 USDC）。SDK 1.1.0 起，客户端消费管控会拒绝其他资产——包括 TRON USDD 和所有 BSC 资产——除非通过 `spendControls.allowedAssets` 放行。要限制已放行的非默认代币的单笔金额，须在对应条目中按代币最小单位设置 `maxAmountPerPayment`。

用代币符号为自定义 TRC-20 定价时，请在卖家进程初始化路由前调用 `registerToken`。普通 TRC-20 代币须指定 `assetTransferMethod: "permit2"`。BEP-20 代币在路由上使用显式的 `{ asset, amount, extra }` 价格。详见[自定义代币配置](/zh-Hans/x402/core-concepts/network-and-token-support/#添加自定义代币)。

#### 涉及哪些费用？

- **网络费用**：
  - Facilitator 在 TRON 上广播结算交易时使用自己钱包的能量和带宽，资源不足时消耗 TRX。自 SDK 1.2.0 起，启用了 `trc20ApprovalResourceSponsoring` 的 Facilitator 还可以为付款方的首笔 Permit2 `approve` 买单：向付款方临时委托自己质押所得的能量（必要时还有带宽），并在授权交易广播后回收。
  - 在 BSC 上，独立版 Facilitator v2.3.6 用 BNB 支付结算交易的 gas。它为已配置的 EVM 网络注册 `erc20ApprovalGasSponsoring`。卖家在 Permit2 路由上声明该扩展后，Facilitator 可广播买家预先签名的 ERC-20 授权交易。买家需要 BNB 支付这笔授权的 gas，测试网使用测试 BNB。已有额度足够时可直接结算。
  - 在 Base 上，Facilitator 用 ETH 支付结算交易的 gas。Base 官方 USDC 在 `exact` 下使用 EIP-3009，无需授权交易。如果 Permit2 路由转发了买家签名的 ERC-20 授权交易，这笔授权的 gas 由买家用 ETH 支付。
- **Facilitator 服务费**取决于方案。独立 Facilitator 2.3.3 至 2.3.6 支持的方案均不收服务费，SDK 1.0.1 已移除 `base_fee` 与 `/fee/quote`。EVM 的 `auth-capture` 可另行配置收款地址和费率范围。
- **TRON GasFree 中继费**以付款代币收取。使用 `wallet-cli x402 pay` 时，可用 `--max-gasfree-fee` 单独限制中继费，也可用 `--max-gasfree-fee-raw` 按代币最小单位设置。TypeScript SDK 2.1.6 在签名前检查付款金额与最高中继费之和是否超过本笔适用的 `maxAmountPerPayment`。例如，付款 1 USDT、最高中继费 0.1 USDT 时，单笔上限至少要覆盖 1.1 USDT。

### 安全性

#### 我必须将私钥暴露给后端吗？

**不需要。** 我们推荐采用以下安全模式：

1.  **买家（客户端/代理）**通过选定的钱包签署支付授权。使用 Agent Wallet 时，`wallet_cli` 和 `raw_secret` 在本机签名，`privy` 通过 Privy API 签名。
2. **卖家。** 在 `exact` 路由上，资源服务器将已签名的支付载荷和路由的支付要求交给 Facilitator 验证。买家私钥由签名端保管。
3.  **Facilitator**：使用自己的结算钱包提交交易，钱包通过 `@bankofai/agent-wallet` 解析——使用 `privy` 或 `wallet_cli` provider 时私钥留在 facilitator 进程之外（`raw_secret` 把明文私钥存在配置中，仅适用于开发环境）。

#### 退款机制如何运作？

- **`exact`。** 付款在链上结算后，卖家可通过一笔新的转账向买家退款。
- **`upto`。** 按实际用量结算，签名上限中未使用的部分仍在买家钱包中。
- **`batch-settlement`。** 在 TRON 上协作退回未用余额时，收款方需要用通道绑定的授权者签署退款。2.1.6 的示例服务默认只执行领取和结算。要自动退款，先在服务端 scheme 上配置 `receiverAuthorizerSigner`，再在启动通道管理器时同时传入 `refundIntervalSecs` 和 `selectRefundChannels`。只设置定时器时，管理器会跳过退款任务。付款方也可发起单方提款，等待通道约定的 `withdrawDelay` 后完成提款。[TRON 批量退款要求](/zh-Hans/x402/core-concepts/facilitator/#facilitator-235)。
- **`auth-capture`（EVM）。** 先通过 `/supported` 确认目标网络支持该方案。对于使用委托操作方且已保存的付款记录，资源服务器可调用 `@x402/evm@2.32.0` 的 `AuthCaptureLifecycleManager`。自定义操作方自行处理撤销和退款。
  - **释放托管余额。** 调用 `voidPayment(paymentInfoHash)` 释放仍锁定在托管合约中的金额，资金来自该合约已有的余额。
  - **退还已扣款项。** 在退款截止前调用 `refund(paymentInfoHash, { amount })`。`amount` 使用代币最小单位，以正整数字符串传入，最高为剩余可退金额。执行这项操作时，Facilitator 须启用 `refundFunding`，操作方须备足代币并授权退款收集合约扣款。

### AI 代理集成

#### 代理如何获知支付金额？

代理遵循与人类用户一致的交互流程：

1.  发起初始请求。
2.  解析响应中 `PAYMENT-REQUIRED` 标头包含的支付指令。
3.  使用 x402 客户端 SDK 对支付载荷进行签名。
4.  携带包含签名的 `PAYMENT-SIGNATURE` 标头再次发起请求。

#### 代理需要钱包吗？

**需要。** 程序化钱包（通过 x402 提供的签名器类实现）允许代理对支付载荷进行签名，且**无需直接暴露助记词**，从而确保资金安全。

### 开发指南

#### 如何在本地开发 x402？

在您的 TypeScript 应用中安装已发布的 npm 包并基于这些包开发，例如：

```bash
pnpm add --save-exact @x402/core@2.32.0 @x402/fetch@2.32.0 @bankofai/x402-tron@2.1.6 @x402/evm@2.32.0 @bankofai/agent-wallet
pnpm add --save-exact @x402/express@2.32.0
```

请根据服务框架选择对应包（`@x402/express`、`@x402/hono`、`@x402/fastify` 或 `@x402/next`），版本与 `@x402/core` 一致为 `2.32.0`——`@bankofai/x402-tron` 2.1.6 要求精确的 `@x402/core@2.32.0`。仅在使用 TRON 资源赞助时再安装 `@bankofai/x402-tron-extensions@2.1.6`。[`examples/typescript`](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript) 工作区是 client → server → facilitator 流程的可运行参考，不是应用开发的前置条件。

业务项目还需自行配置 TronWeb 的 HTTP 依赖覆盖，见[依赖安全](/zh-Hans/x402/sdk-features/#dependency-security)。

升级现有应用时，请同步升级所有官方 `@x402/*` 传输包；若使用 `@x402/core/schemas`，需迁移到 Zod 4，并将 `error.errors` 改为 `error.issues`。详见 [SDK 功能矩阵](/x402/sdk-features/)。

#### 推荐使用哪个测试网？

TRON 上推荐使用 **TRON Nile** 进行测试。该网络运行稳定，且测试币领取（水龙头）服务完善。

- **Nile 水龙头 (Faucet):** https://nileex.io/join/getJoinPage
- **Nile 区块浏览器:** https://nile.tronscan.org

BSC 上推荐使用 **BSC Testnet** 进行测试。该网络是 BSC 主网的镜像环境，完全兼容 EVM，且拥有成熟的浏览器和工具链支持。

- **BSC Testnet 水龙头 (Faucet):** https://www.bnbchain.org/en/testnet-faucet
- **BSC Testnet 区块浏览器:** https://testnet.bscscan.com

### 故障排查

#### 为何携带了 `PAYMENT-SIGNATURE` 仍收到 `402 Payment Required` 响应？

查看资源服务端返回的响应头，两个解码函数均来自 `@x402/core/http`。

- **有 `PAYMENT-RESPONSE` 时先读结算回执。** 用 `decodePaymentResponseHeader` 读取 `errorReason`、`network` 和 `transaction`。Core 2.32.0 结算未成功时默认返回 HTTP `402`，JSON 响应体为 `{}`。若 TRON `exact` 回执为 `settlement_pending` 并带有交易 ID，交易已经广播。请在回执所示网络查询原交易，等结果明确后再决定是否付款。
- **只有 `PAYMENT-REQUIRED` 时读付款要求。** 用 `decodePaymentRequiredHeader` 读取 `error` 和 `accepts`。首次未付款请求的默认 JSON 响应体为 `{"error":"Payment required"}`。已签名请求遇到签名无效、金额不匹配或余额不足时，查看 `error` 中的具体原因。浏览器可能收到 HTML 支付页面，路由也可以自定义响应体。

`exact` 或 `upto` 验证返回 `permit2_allowance_required` 时，资源服务端返回 HTTP `412`，原因在 `PAYMENT-REQUIRED` 的 `error` 字段中。TRON `batch-settlement` 存入时若验证发现 Permit2 额度不足，返回 HTTP `402`，错误码为 `invalid_batch_settlement_tron_permit2_allowance_required`。

#### 在 Nile 测试网运行正常，切换到主网后失败，常见原因有哪些？

- **配置未更新**：确保网络配置项已设为主网而非测试网。
- **资产类型错误**：确认您的钱包持有的是**主网真实 USDT**，而非测试币。
- **TRON 资源不足**。自托管 Facilitator 的主网结算钱包需要能量和带宽或足够的 TRX。在 TRON 网络上，官方服务仅为 Nile USDT 提供授权资源赞助。如果主网买家的 Permit2 额度不足，需为授权交易准备资源。
- **合约地址变更**：不同网络（Nile vs Mainnet）的代币合约地址是不同的，请检查是否已更新。

### 仍有疑问？

• 在 [x402 仓库](https://github.com/BofAI/x402) 中提交 GitHub Issue 反馈问题
• 参考 x402 仓库中的[可运行示例](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript)获取完整的 client → server → facilitator 循环
