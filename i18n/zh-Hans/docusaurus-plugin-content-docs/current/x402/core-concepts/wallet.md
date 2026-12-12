---
title: '钱包'
description: '了解 x402 买家如何签署 exact 付款、卖家如何收款，以及何时需要为 Permit2 授权。'
---

# 钱包

买家用钱包签署支付授权，资源服务器在报价的 `payTo` 中指定收款地址，Facilitator 按报价验证已签名的支付载荷。公开地址用于识别账户，签名用于证明买家授权了这笔付款。

## 钱包的角色

### 对于买家

买家利用钱包作为交互锚点，主要负责：

- **资产托管**：安全存储 USDT、USDC 或其他 TRC-20 / BEP-20 / ERC-20 代币。
- **签名授权**：使用钱包对支付授权数据签名。
- **程序化支付**：以代码形式授权链上资金转移（特别适用于自主 AI 代理）。
- **管理授权额度。** 走 Permit2 路径时，先核对代币授予 Permit2 的链上额度。每笔付款还需要单独签署支付授权。

> x402 付款本身无需买家登录。资源服务器仍可要求应用自己的访问凭据。卖家使用 Nile USDT 授权代付等功能时，也需要向 Facilitator 提供自己的 API Key。[官方 Facilitator 接入](/zh-Hans/x402/core-concepts/OfficialFacilitator/)

### 对于卖家

卖家使用钱包作为收款终端：

- **接收结算资金。** 使用报价所在网络中能够接收指定代币的地址。
- **配置目标**：在服务端配置中明确定义收款地址。

卖家的钱包地址会直接包含在 `HTTP 402` 响应的支付要求 (Payment Requirements) 中，确保资金流向透明。

## TRON 地址格式

TRON 报价使用以 `T` 开头的 Base58Check 地址。构造 TIP-712 签名数据时，TRON SDK 会将其转换为 `0x` 开头的 20 字节地址。所属链仍由 `network` 字段标识。

以 Nile USDT 为例，报价中的 `asset` 是 `TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf`，同一合约在 Permit2 支付授权中写作 `0xeca9bc828a3005b9a3b909f2cc5c2a54794de05f`。

## BSC 地址格式
BSC 网络使用 Hexadecimal (十六进制) 编码格式的地址，且固定以字符 0x 开头。此格式与 Ethereum（以太坊）完全兼容。

例如，BSC 主网 USDT 合约地址是 `0x55d398326f99059fF775485246999027B3197955`。`payTo` 填卖家的收款地址，`asset` 填代币合约地址。

## 支付签名

使用 `exact` 付款时，钱包在 TRON 上按 TIP-712、在 EVM 上按 EIP-712 签署类型化数据。具体签署哪些字段，取决于代币和报价所选的转账方式。

### 核心优势

- **所见即所签 (Human-readable)**：签名前，支持类型化数据的钱包界面可以展示代币、金额、收款地址和有效期。
- **签名域 (Domain separation)** 标识链和验证合约。使用 TRON Permit2 时，签名消息还指定代币、金额、支出方和收款地址。HTTP 资源 URL 单独存放在 v2 支付载荷中，应用应在授权付款前核对请求的 URL。
- **防重放机制 (Replay protection)**：签名数据中内嵌了随机数 (nonce) 和过期时间，有效防止恶意重复提交。

### 签名流程

1. 客户端接收服务端返回的支付要求。
2. 客户端构建符合规范的类型化数据结构 (TypedData)。
3. 客户端使用私钥对该数据进行签名。
4. 客户端将完整的 v2 支付载荷序列化为 JSON，再做 Base64 编码后放入 `PAYMENT-SIGNATURE` 请求头。载荷包括已选报价、已签名的支付授权，以及适用的扩展字段。[HTTP 支付请求头](/zh-Hans/x402/core-concepts/http-402/)

## 代币授权

进行 `exact` 支付前，先核对所选报价的转账方式。走 Permit2 时，只要该代币在链上授予 Permit2 的额度足以覆盖报价，就可沿用。额度不足时，按下表处理。

| 付款路径 | 买家签署什么 | 谁提交上链 |
| --- | --- | --- |
| EIP-3009，例如 Base 官方 USDC | 按报价金额签署 `TransferWithAuthorization`，无需 Permit2 额度。 | Facilitator 提交已授权的转账。 |
| TRON Permit2，付款方自付资源 | 受支持代币的额度为零且钱包能签署交易时，标准适配器在默认 `allowanceMode: "auto"` 下先签署 `approve(Permit2, MaxUint256)` 交易，再签署本次付款。 | 客户端用付款方的资源或 TRX 广播授权交易。使用 `"skip"` 模式时，由应用另行准备额度。 |
| TRON Permit2，启用 `trc20ApprovalResourceSponsoring` | 需要授权且签名器支持 `signPermit2Approval` 时，已注册的客户端扩展准备一笔签名后的 `approve(Permit2, MaxUint256)` 交易。 | Facilitator 补足所缺的能量或带宽并广播。付款方须是已激活、使用默认 Owner 权限的单签 TRON 账户。 |
| EVM Permit2，启用 `eip2612GasSponsoring` | 代币支持 EIP-2612 时，钱包签署 permit，授予 Permit2 的额度是**本次报价金额**。 | Facilitator 在结算时提交该 permit。 |
| EVM Permit2，启用 `erc20ApprovalGasSponsoring` | 支持交易签名的钱包可签署 ERC-20 `approve(Permit2, MaxUint256)` 交易。 | Facilitator 广播已签名的授权交易。 |

TRON 默认采用 `zero-first` 策略。已有额度大于零但不足时，会返回 `approval_reset_required`。重新申请授权前，需在所选网络上将该代币授予 Permit2 的额度清零。若路由声明了 TRON 授权代付，买家还需在客户端注册 `createTrc20ApprovalResourceSponsoringClientExtension(signer)`。官方 Facilitator 为 Nile USDT 提供这项服务，卖家需使用已识别的 API Key。[扩展配置](/zh-Hans/x402/sdk-features/#extensions)

EVM Permit2 路由没有可用的代付扩展时，付款方需在付款前另行在链上授予足够额度。[代币与扩展选择](/zh-Hans/x402/core-concepts/network-and-token-support/)

## 网络节点端点

### TRON RPC 端点

各 TRON 网络环境的全节点 / API 访问端点如下：

| 网络环境 (Network)  | RPC 端点 (Endpoint)              |
| :------------------ | :------------------------------- |
| **Mainnet** (主网)  | `https://api.trongrid.io`        |
| **Nile** (测试网)   | `https://nile.trongrid.io`       |
| **Shasta** (测试网) | `https://api.shasta.trongrid.io` |


### BSC RPC 端点

各 BSC 网络环境的全节点 / API 访问端点如下：

| 网络环境 (Network)  | RPC 端点 (Endpoint)              |
| :------------------ | :------------------------------- |
| **Mainnet** (主网)  | `https://bsc-dataseed.binance.org`        |
| **Testnet** (测试网)   | `https://bsc-testnet-rpc.publicnode.com`       |

---

### Base RPC 端点

| 网络 | RPC 端点 |
| :------- | :------------ |
| **Mainnet** (主网)（`eip155:8453`） | `https://mainnet.base.org` |
| **Sepolia** (测试网)（`eip155:84532`） | `https://sepolia.base.org` |

以上为公共 RPC 示例。生产环境应按所选客户端的配置方式设置 RPC；SDK 应用将 RPC 显式传入签名器或客户端工厂。Base USDC 的 `exact` 示例使用 EIP-3009，无需 Permit2 授权。



## 安全最佳实践

- **严禁暴露私钥**：官方 CLI 的账户与签名由 [wallet-cli](/zh-Hans/wallet-cli/quickstart/)管理；现有 SDK 集成可使用 [Agent Wallet](/zh-Hans/Agent-Wallet/Intro/) 或其他受支持的签名器。不要将私钥写入源代码、命令参数或聊天。
- **优先使用测试网**：在部署至主网前，请务必在测试网完成开发与验证。
- **核对 Permit2 授权额度。** 签名前分别核对被授权方、代币合约、链上授权额度和付款价格。`MaxUint256` 授权在结算后仍可能有效。每笔 `exact` 支付授权另行限定本次金额、收款地址和截止时间。
- **实时监控交易**：利用 TronScan/BscScan 追踪支付状态及额度授权记录，确保资金安全。

## 总结

- **核心基础**：钱包是 x402 协议实现程序化、无许可支付的基础设施。
- **买家操作**：买家通过钱包生成签名，授权并支付服务费用。
- **卖家接收**：卖家利用钱包地址作为接收资金的终端。
- **支付身份。** `payTo` 指定收款地址，付款方的签名授权本次转账。
- **代币额度。** 使用 Permit2 时，`exact` 和 `upto` 的额度须覆盖报价，TRON 批量结算通道入金时的额度须覆盖整笔存款。可用的授权方式取决于网络、代币和扩展。

## 下一步

接下来，请深入探索：

- [网络与代币支持](./network-and-token-support.md) — 查看支持的网络环境及代币列表
- [SDK 功能](../sdk-features.md) — 探索 x402 SDK 的完整功能
