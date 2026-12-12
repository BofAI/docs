---
title: '欢迎使用 x402'
slug: /
description: >-
  本指南将帮助您了解 x402 区块链上的开放支付标准，并帮助您开始构建或集成 x402 服务。
---

import ThemedImage from '@theme/ThemedImage';

# 欢迎使用 x402

x402 是一种基于 HTTP `402 Payment Required` 状态码的区块链开放支付标准。它允许 Web 服务通过“先付费后响应”的机制直接对 API 或内容进行收费，无需依赖传统的账户或会话体系。本指南介绍 **TRON**、**BNB Smart Chain（BSC）** 和 **Base** 上的付款流程。

**有意参与文档共建？** 欢迎在 [GitHub 仓库](https://github.com/BofAI/docs)提交 PR！我们唯一的原则是保持文档的中立性：除必要的资源链接外，请避免包含任何品牌推广内容。

**使用 x402 开发？** 请在您的 TypeScript 应用中安装已发布的 [`@bankofai/x402-tron`](https://www.npmjs.com/package/@bankofai/x402-tron) 等包，并搭配官方 `@x402/*` 包。[`x402` 仓库](https://github.com/BofAI/x402) 在 `examples/typescript/` 下提供完整 client → server → facilitator 可运行示例，用于参考——`exact`、`gasfree`、`upto`、`batch-settlement`。

## 为什么要使用 x402？

x402 旨在解决现有支付体系的核心痛点：

- 传统信用卡及法币支付渠道存在的**高昂手续费与繁琐流程**
- **难以适配机器对机器（M2M）支付**，例如 AI 代理之间的自动交易
- **缺乏对微支付的有效支持**，导致基于使用量的服务难以变现
- 充分发挥区块链**极速且低成本的交易优势**

## x402 适用于谁？

- **卖家 (Sellers)：** 希望实现 API 或内容变现的服务提供商。通过 x402，只需极简配置，即可接收来自客户端的直接、程序化支付。
- **买家 (Buyers)：** 寻求无需注册账户或人工介入即可访问付费服务的开发者及 AI 代理。

买卖双方通过 HTTP 协商付款。使用 `exact` 时，每笔成功付款都会在链上转账。使用 TRON `batch-settlement` 时，已入金的通道可以在链下记录多笔消费，再由收款方在链上批量领取并结算。

## 你可以构建什么？

x402 支持广泛的应用场景，包括：

- **按请求计费的 API 服务**
- **可自主支付 API 费用的 AI 代理**
- **数字内容付费墙**
- **基于微交易变现的微服务与工具**
- **聚合并不转售 API 能力的代理服务**

## 工作原理

以下以一笔成功的 `exact` 付款为例，采用默认的 `authorization` 流程。

1. **发起请求**：买家向服务端请求受保护的资源。
2. **支付要求**：若该资源需要付费，服务端返回 `402 Payment Required` 状态码及支付指引。
3. **发送付款授权。** 买家签署付款载荷，并随请求一同重发。
4. **校验支付**：服务端调用 Facilitator 的 `/verify` 接口，校验签名载荷的有效性。
5. **处理请求并结算。** 服务端先执行业务处理函数，再调用 Facilitator 的 `/settle` 接口，将付款交易提交上链。
6. **交付资源**：结算成功后，服务端交付请求的资源。

<ThemedImage
  alt="x402 支付流程：从第一次请求到资源交付"
  sources={{
    light: '/img/diagrams/x402-payment-flow.zh.light.svg',
    dark: '/img/diagrams/x402-payment-flow.zh.svg',
  }}
/>

如需深入了解，请参考：

- [客户端 / 服务端](./x402/core-concepts/client-server)
- [Facilitator](./x402/core-concepts/facilitator)
- [HTTP 402](./x402/core-concepts/http-402)

我们的目标是：在区块链上打造一个低门槛、无许可且开发者友好的程序化商业层。

## 网络支持

本指南涵盖的 SDK 和 Facilitator 网络如下：

- **TRON 主网** (`tron:728126428`)
- **TRON Shasta 测试网** (`tron:2494104990`)——仅 SDK/CLI 可用，官方 facilitator 不结算
- **TRON Nile 测试网** (`tron:3448148188`)
- **BSC 主网** （`eip155:56`）
- **BSC 测试网** （`eip155:97`)
- **Base 主网**（`eip155:8453`）
- **Base Sepolia 测试网**（`eip155:84532`）

本指南的 Base 主网示例使用官方 USDC，通过 `exact` 方案和 EIP-3009 授权完成支付。

付款报价和方案注册均使用十进制 TRON 链 ID。迁移含十六进制链 ID 的旧配置时，可用 `@bankofai/x402-tron` 的 `normalizeTronNetwork()` 转换。[TRON 网络标识](/zh-Hans/x402/core-concepts/network-and-token-support/)

> **SDK（仅 TypeScript）**：BANK OF AI 的 TRON SDK 使用 TypeScript。TRON 机制与 TRON 资源赞助扩展以 `@bankofai/x402-tron` 和 `@bankofai/x402-tron-extensions` 发布，构建在官方 `@x402/*` 包（`core`、`evm`、`fetch`、`express`、`hono`、`fastify`、`next`、`axios`、`mcp`、`extensions`）之上。源码由 pnpm/turbo monorepo 维护，但应用开发应安装已发布的包。本指南涵盖 TRON 和 EVM 包提供的五种支付方案：`exact`（ERC-3009 / Permit2）、`upto`、`batch-settlement`、`exact_gasfree`（TRON），以及由官方 EVM 包提供客户端、服务端和 Facilitator 的 `auth-capture`。上一代 Python + TypeScript SDK 归档已在 x402 v2.0.0 中移除，`typescript/packages/legacy/` 下的兼容 npm 包也已在 v2.1.0 中移除。完整对比详见 [SDK 功能特性](./x402/sdk-features)。


## 快速开始

准备好开始构建了吗？请从这里入手：

- [卖家快速入门](./x402/getting-started/quickstart-for-sellers)
- [Agent 快速入门](./x402/getting-started/quickstart-for-agent)
- [Http 402](./x402/core-concepts/http-402)
