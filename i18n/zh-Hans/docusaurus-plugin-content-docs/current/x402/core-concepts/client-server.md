---
title: '客户端与服务器'
description: '了解买家、资源服务器与 Facilitator 如何配合完成 x402 付款验证和结算，以及服务端何时返回付费资源。'
---

import ThemedImage from '@theme/ThemedImage';

# 客户端与服务器

深入理解这些角色，对于在区块链上设计、构建或集成基于 x402 的程序化支付服务至关重要。

> **注意**
>
> - **客户端 (Client)**：指发起 HTTP 请求的技术组件。在实际业务场景中，通常对应资源的**买家**。
> - **服务端 (Server)**：指响应请求的技术组件。在实际业务场景中，通常对应资源的**卖家**。

## 客户端角色 (Client Role)

客户端是发起请求以访问付费资源的实体。

客户端的形式多种多样，包括：

- 面向用户的应用程序
- 自主代理 (Autonomous Agents)
- 代表用户或系统执行操作的后台服务

### 核心职责

- **发起请求**：向资源服务器发送初始 HTTP 请求。
- **处理支付要求**：解析 `402 Payment Required` 响应，并提取支付详情。
- **核对代币授权额度。** 对于使用 Permit2 的 `exact` 和 `upto` 付款，额度须覆盖报价。在 TRON 上开通或续充 `batch-settlement` 通道时，额度须覆盖整笔存款。例如单次报价 0.10 USDT，按默认的 5 倍金额开通通道，需要 0.50 USDT 的授权额度。之后通道余额足以支付的凭证无需新增代币授权。需要增加额度时，TRON 钱包适配器可在 `"auto"` 模式下提交授权，也可以通过已配置的代付扩展交给 Facilitator 广播。EVM SDK 可将已签名的 permit 或授权交易交给 Facilitator。Base 官方 USDC 的 `exact` 示例使用 EIP-3009，无需 Permit2 额度。EVM 的 `upto` 付款使用 Permit2，即使代币支持 EIP-3009 也需要相应额度。[钱包授权路径](/zh-Hans/x402/core-concepts/wallet/#代币授权)
- **准备支付载荷**：根据服务端的要求，构建并签署支付载荷。
- **携带支付凭证重发请求**：在请求头中附加 `PAYMENT-SIGNATURE` 并重新发送请求。

客户端随 HTTP 请求发送已签名的支付载荷。x402 协议本身无需客户端在资源服务器上建立登录会话。

## 服务端角色 (Server Role)

服务端是要求付费才能访问其资源的提供者。

服务端的形态多种多样，包括：

- API 服务
- 数字内容提供商
- 任何可通过 HTTP 访问且寻求变现的资源

### 核心职责

- **定义支付要求**。首次未付款的 API 请求会收到 HTTP `402`。默认 JSON 响应体为 `{"error":"Payment required"}`，完整报价位于 Base64 编码的 `PAYMENT-REQUIRED` 响应头中。
- **验证支付。** 在 `exact` 的默认流程中，服务端在执行业务处理函数前调用 `/verify` 校验授权。`upfront` 和 `escrow` 流程在这一步调用 `/settle`，分别完成付款结算和锁定资金。对于 TRON 批量结算凭证，服务端可根据通道状态在本地验证签名。
- **结算付款。** 按所选方案处理款项。例如，TRON 的 `batch-settlement` 先在链下记录凭证对应的费用，之后再上链收款。
- **交付资源。** 在付款流程允许时向客户端返回所请求的资源。

使用 TRON 的 `batch-settlement` 时，资源服务器需要跨 HTTP 请求保存每个通道的累计费用、凭证签名和待处理请求。默认的内存存储会在进程重启时丢失这些记录。如需在重启后保留记录，应使用持久化存储。多个服务实例处理同一通道时，必须共享存储，并保证每个通道的更新是原子的。

## 通信流程

以下以 `exact` 方案的默认 `authorization` 流程为例，展示一次成功付款的请求。

1.  **客户端发起请求**：向服务端发送针对付费资源的请求。
2.  **服务端要求付费**：响应 `402 Payment Required` 状态码，并在 `PAYMENT-REQUIRED` 标头中包含支付要求（Base64 编码）。
3.  **客户端发送付款授权。** 客户端签署付款载荷，将其编码为 Base64 JSON，放入 `PAYMENT-SIGNATURE` 请求头后重发请求。
4.  **服务端验证支付**：调用 Facilitator 服务对接收到的支付载荷进行验证。
5. **执行并结算。** 服务端先执行业务处理函数，再请求结算。结算成功后返回业务响应，并在 `PAYMENT-RESPONSE` 响应头中附上结算结果。

<ThemedImage
  alt="x402 中客户端、服务端与 Facilitator 的通信流程"
  sources={{
    light: '/img/diagrams/x402-payment-flow.zh.light.svg',
    dark: '/img/diagrams/x402-payment-flow.zh.svg',
  }}
/>

EVM `exact` 选择 `upfront` 时，服务端先请求结算，再执行业务处理函数。EVM `auth-capture` 默认使用 `escrow`，会在执行处理函数前通过首次结算锁定资金。默认的 `sync` 模式在业务成功后扣款；使用 `deferred` 时可以稍后扣款。

## 总结

在 x402 协议体系中：

- **客户端 (Client)**：发起资源请求，并负责提供经过签名的支付载荷。
- **服务端 (Server)**：执行支付策略，验证交易有效性，并在确认支付成功后交付资源。

## 下一步

接下来，请深入探索：

- [Facilitator](./facilitator.md) — 了解服务器如何验证并结算支付
- [钱包(Wallet)](./wallet.md) — 了解如何管理用于支付的钱包
