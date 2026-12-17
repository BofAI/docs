---
title: 'SDK 功能矩阵'
description: 'x402 TypeScript SDK 的功能支持矩阵：基于官方 @x402/* Core 的 @bankofai/x402-tron 与 @bankofai/x402-tron-extensions 包。'
---

# SDK 功能矩阵

本页跟踪 x402 SDK 的功能支持情况。

> **SDK（仅 TypeScript）**：BANK OF AI 的 TRON SDK 使用 TypeScript。TRON 机制与 TRON 资源赞助扩展以 `@bankofai/x402-tron` 与 `@bankofai/x402-tron-extensions` npm 包发布，Core、EVM、HTTP/MCP 集成和通用扩展则直接使用 x402 Foundation 官方的 `@x402/*` 包。源码由 pnpm/turbo monorepo 维护，但应用应依赖已发布的包。上一代 Python + TypeScript SDK 的 `legacy/` 归档已在 2.0.0 中从仓库移除，`typescript/packages/legacy/` 下的兼容包也已在 2.1.0 中移除。
>
> **稳定版 2.1.6**（2026-12-02）。TRON 机制使用官方 `@x402/core@2.32.0`。根据应用选择同版的 HTTP 或 MCP 适配器。EVM 使用 `@x402/evm@2.32.0`，通用扩展使用 `@x402/extensions@2.32.0`。从 2.0 升级时，需要将旧版 Core 和适配器的导入迁移到官方包。SDK 要求 Node.js **24.22.1+（24.x）或 26.12.1+**。发行版仓库中的钱包示例使用 `@bankofai/agent-wallet@3.1.0-beta.1`。[TRON 2.1 迁移指南](https://github.com/BofAI/x402/blob/v2.1.6/docs/migrations/tron-2.1.md)。

> **2.1.1 Schema 迁移**：官方 Core 现使用原生 **Zod 4.6.6+**。应用若组合 `@x402/core/schemas` 中的 Schema，须使用 Zod 4，并通过 `error.issues` 读取校验详情；Zod 3 的 `error.errors` 别名已移除。付款选项数组（`accepts`）最多 **1,024 项**，超长集合会在逐项校验前被拒绝。升级两个 TRON 包时，同时升级精确版本的 Core peer 及对应传输包。

<span id="unreleased-tron-sdk" />

## TRON SDK 2.1.6 {#tron-sdk-2-1-6}

两个 TRON 包均已发布 2.1.6 正式版。机制包要求精确版本的官方 Core，资源赞助扩展也锁定同版本的机制包。[2.1.6 发行说明](https://github.com/BofAI/x402/blob/v2.1.6/RELEASE_NOTES.md)。

| TRON 发行版本 | `@bankofai/x402-tron` 与 `@bankofai/x402-tron-extensions` | 要求的 `@x402/core` 版本 |
| --- | --- | --- |
| npm 稳定版（`latest`） | `2.1.6` | `2.32.0` |
| npm 预发布版（`beta`） | `2.1.6-beta.0` | `2.32.0` |
| 上一稳定版 | `2.1.5` | `2.32.0` |

独立 Facilitator `v2.3.5` 至 `v2.3.7` 均使用 TRON SDK `2.1.6`，`v2.3.4` 使用 `2.1.5`。独立服务从 `v2.3.7` 起为每条 TRON 网络设置待确认记录和并发上限。[结算恢复与容量限制](/zh-Hans/x402/core-concepts/facilitator/#facilitator-237)

第一条命令安装稳定版机制包。仅在使用 TRON 资源赞助时执行第二条命令。[机制包](https://registry.npmjs.org/@bankofai/x402-tron/2.1.6) · [资源扩展](https://registry.npmjs.org/@bankofai/x402-tron-extensions/2.1.6)。

```bash
npm install --save-exact @bankofai/x402-tron@2.1.6 @x402/core@2.32.0
npm install --save-exact @bankofai/x402-tron-extensions@2.1.6
```

- **核对回执。** 使用 Core 客户端钩子时，SDK 会自动传入原支付载荷。手动处理时，TRON 的 `processPaymentResponse(storage, getHeader, paymentPayload)` 仅读取 `PAYMENT-RESPONSE`。若要兼容旧服务，用 `headers.get("PAYMENT-RESPONSE") || headers.get("X-PAYMENT-RESPONSE")` 取得回执。若两者均为空，先核对原请求；取得回执后，用 `@x402/core/http` 的 `decodePaymentResponseHeader` 解码，再调用 `await scheme.processSettleResponse(settle, paymentPayload)`。更新本地通道状态需要原请求的支付载荷。
- **恢复通道。** 客户端按原支付的网络及通道核对成功回执。对于充值和凭证付款，累计扣款须处于此前已记账金额与本次凭证及本地授权上限之间。旧缓存缺少可信上限时，客户端会在再次签名前从链上恢复状态。多个进程共用同一存储时，应在存储后端实现原子的 `updateChannel`。默认锁只协调同一进程内共用该存储实例的操作。
- **协作退款。** 资源服务端须取得通道收款方授权者的退款签名。退款同时包含领取操作时，还须附上领取签名。买家调用 `await scheme.refund(url, options)` 时，HTTP `200` 也可能带回失败回执。若 `success` 为 `false`，请查看 `errorReason`。退款成功后，将网络和 `extra.channelState.channelId` 与原入金通道核对，再按回执顶层的 `amount` 记入实际退款，单位为代币最小单位。例如，买家申请退还 2 Nile USDT，扣除已领取金额后只剩 1.84 USDT 可退，回执会返回 `amount: "1840000"`。[退款签名与升级说明](/zh-Hans/x402/core-concepts/facilitator/#facilitator-235)。
- **选择退款通道。** `scheme.refund(url, options)` 会重新发起一次未付款的 GET 请求，并选择新报价中的第一个 TRON `batch-settlement` 选项。若服务端随后因累计金额不一致而返回校正用的 `402`，SDK 2.1.6 会取该响应中的第一个 `batch-settlement` 选项，即使它属于其他网络。校正响应须将原通道排在所有批量结算选项的首位。两次报价的网络、代币、收款地址、收款方授权者和 `withdrawDelay` 均须与原通道一致。买家须沿用建通道时的钱包、付款方授权者和 salt。[SDK 退款实现](https://github.com/BofAI/x402/blob/v2.1.6/typescript/packages/mechanisms/tron/src/batch-settlement/client/refund.ts)。
- **赞助入金后的退款。** 退款路由应复用原服务端 scheme 和通道存储，并从报价中省略 `trc20ApprovalResourceSponsoring`。SDK 2.1.6 会把报价里的这个字段复制到已签名的退款请求，即使其中没有授权交易。官方 Facilitator 可能先对匿名请求返回 `sponsor_auth_required`。即使通过赞助访问检查，TRON 批量结算模块仍会返回 `approval_extension_invalid`。

**在 Node.js 中追踪待确认的退款。** 当 HTTP `402` 带有失败的 `PAYMENT-RESPONSE` 时，`scheme.refund` 会抛出异常，报错文本可能没有交易 ID。每笔退款都单独创建 `const trace = createRefundTrace()`，再调用 `await scheme.refund(url, { amount, fetch: trace.fetch })`。下面的封装会在 SDK 处理响应前保存已签名请求的回执标头，并通过手动处理重定向保留第一跳响应。如果未签名的探测请求就发生跳转，请使用服务方提供的最终受保护地址。

```typescript
export function createRefundTrace() {
  const receipts: string[] = [];
  const fetchRefund: typeof fetch = async (input, init) => {
    const request = new Request(input, { ...init, redirect: "manual" });
    const response = await fetch(request);
    if (request.headers.has("PAYMENT-SIGNATURE")) {
      const header = response.headers.get("PAYMENT-RESPONSE") || response.headers.get("X-PAYMENT-RESPONSE");
      if (header) receipts.push(header);
    }
    return response;
  };
  return { fetch: fetchRefund, receipts };
}
```

如果调用抛出异常，检查 `trace.receipts.at(-1)`。标头非空时，使用 `@x402/core/http` 的 `decodePaymentResponseHeader` 解码。若回执中有 `transaction`，请先在原网络核对这笔交易再决定是否重试。若回执缺失或无法解码，请与卖家核对原请求。

### 2.1.5 引入的支付校验 {#tron-sdk-2-1-5}

- TRON 的 `exact`、`upto`、`exact_gasfree` 和 `batch-settlement` 对缺失或格式无效的支付字段返回结构化验证或结算错误。Exact 的支付要求中收款地址无效时，返回 `invalid_exact_tron_pay_to`。
- GasFree 的内层支付载荷缺失或不是对象时，返回 `missing_gasfree_payload`，诊断信息为 `Missing or invalid GasFree payload`。如果缺少 `gasfree.receiver` 等必填字段，错误码相同，诊断信息会指明字段名。验证时诊断信息位于 `invalidMessage`，结算时位于 `errorMessage`。载荷通过上述检查后，若金额校验发现 `requirements.amount` 无效，或签名金额低于要求金额，则返回 `gasfree_amount_mismatch`。
- GasFree 中继以 JSON 数字接收签名许可中的 `deadline`、`version` 和 `nonce`。这些字段须为无符号整数字符串，且数值不超过 `Number.MAX_SAFE_INTEGER`。超限时返回 `missing_gasfree_payload`，诊断信息会指明字段。
- 批量结算按合约的 ECDSA 规则校验凭证签名。若验证后取消付款、业务处理失败或结算预检失败，资源服务端会释放该请求的通道预留。当校正用的 HTTP 402 报告累计金额不一致，或累计金额低于链上已领取金额时，客户端会校验响应中的金额和凭证签名。如果缺少 `chargedCumulativeAmount`、`signedMaxClaimable` 或 `signature` 中的任一项，客户端会读取链上通道，将本地累计扣款额设为链上的 `totalClaimed`。如果字段齐全但校验失败，则保留原有本地状态。

2.1.5 发布时，旧版 `@bankofai` HTTP 适配器也提高了依赖下限。`@bankofai/x402-axios` 的包版本为 `1.1.2`，Express、Fastify、Hono 和 Next.js 的 `@bankofai` 适配器版本为 `1.1.4`，其中 Next.js 适配器要求 Next.js **16.4.1+**。从源码测试时使用工作区锁文件。[适配器源码](https://github.com/BofAI/x402/tree/v2.1.6/typescript/packages/http)。

## 依赖安全 {#dependency-security}

SDK **2.1.6** 仓库的锁文件将两个 TRON 包及 TypeScript 示例解析到 **TronWeb 6.5.2**。该版本加强了对节点交易响应和广播确认的校验。机制包声明 `tronweb: ^6.5.2`，资源扩展固定使用 `6.5.2`。实际安装版本以应用的锁文件为准。参见 [2.1.6 发布说明](https://github.com/BofAI/x402/blob/v2.1.6/RELEASE_NOTES.md)。

2.1.6 源码工作区将 TronWeb 的 Axios 锁定为 **1.21.0**，将 follow-redirects 锁定为 **1.16.2**。这些版本对应发布源码的检出。通过 npm 包接入时，请检查应用自己的锁文件，并在应用根目录按需配置依赖覆盖。参见 [2.1.6 工作区锁文件与依赖覆盖](https://github.com/BofAI/x402/tree/v2.1.6/typescript)。

---

## 包

| 包 | 用途 |
|---------|---------|
| `@bankofai/x402-tron` | TRON 机制：`exact`、`upto`、`batch-settlement`、`exact_gasfree`；TRON signer 工厂、`/rpc` 与 `/transactions` 工具、TRON logger |
| `@bankofai/x402-tron-extensions` | TRON 授权资源赞助（`trc20ApprovalResourceSponsoring`）：声明、client 预签名扩展、facilitator runtime 与协调器——2.1.0 起移入此包 |
| `@x402/core`（官方） | 协议类型、client/facilitator/server 引擎、`HTTPFacilitatorClient` |
| `@x402/evm`（官方） | EVM 付款方案：`exact`、`upto`、`batch-settlement` 与 `auth-capture` |
| `@x402/fetch`（官方） | 包装 `fetch` 的 client（`wrapFetchWithPayment`） |
| `@x402/express`（官方） | Express server 中间件 |
| `@x402/hono`（官方） | Hono server 中间件 |
| `@x402/fastify`（官方） | Fastify server 中间件 |
| `@x402/next`（官方） | Next.js server 中间件 |
| `@x402/axios`（官方） | Axios client 包装 |
| `@x402/mcp`（官方） | 面向 AI 代理的 MCP 传输（client + server） |
| `@x402/extensions`（官方） | 通用扩展：EVM gas 赞助（`eip2612GasSponsoring`、`erc20ApprovalGasSponsoring`）、payment-identifier、bazaar、sign-in-with-x、offer-receipt、builder-code |

---

## 核心组件

| 组件 | 状态 |
|------------|--------|
| 资源服务器（Resource Server） | ✅ |
| 客户端（Client） | ✅ |
| Facilitator | ✅ |

### HTTP 框架集成

| 角色 | 框架 |
|------|------------|
| Server | Express、Fastify、Hono、Next.js |
| Client | `fetch`（包装）、Axios、MCP |

---

## 网络

| 网络 | SDK 常量 | 状态 |
|-----------|----------|--------|
| `tron:728126428` | `TRON_MAINNET` | ✅ |
| `tron:3448148188` | `TRON_NILE` | ✅ |
| `tron:2494104990` | `TRON_SHASTA` | ✅ |
| `eip155:56`（BSC 主网） | - | ✅（仅显式资产） |
| `eip155:97`（BSC 测试网） | - | ✅（仅显式资产） |
| `eip155:8453`（Base 主网） | - | ✅ |
| `eip155:84532`（Base Sepolia） | - | ✅（CLI/SDK 测试） |

> 报价和方案注册请使用上表中的十进制标识。通过 Core 直接注册时，先用 `normalizeTronNetwork()` 转换旧配置中的十六进制 TRON 标识。[TRON 网络标识](/zh-Hans/x402/core-concepts/network-and-token-support/)。

> EVM 支持来自官方 `@x402/evm` 2.32.0。其默认资产注册表覆盖 Base、Base Sepolia、Ethereum、Polygon、Arbitrum One/Sepolia、Avalanche、Celo、Sei、MegaETH、Monad、Stable、XDC、Flare、Mezo、Radius、ADI、HPP、Igra 等链，但**不包括 BSC**。在 BSC 上，路由价格须写成显式的 `{ asset, amount, extra }` 对象（写 `$` 价格会报 `No default asset configured for network eip155:56`），客户端也须把该资产加入 `spendControls.allowedAssets`，并在该条目中以最小单位设置 `maxAmountPerPayment` 才能限制单笔金额。Base Sepolia 保留用于 CLI/SDK 测试。

---

## 付款方案

下表列出五种付款方案及各自支持的链。

| 方案 | EVM | TRON | 说明 |
|--------|-----|------|-------------|
| `exact` | ✅ | ✅ | 支付精确金额。ERC-3009 `transferWithAuthorization`（无 gas）或使用 Permit2 转移普通 ERC-20，所需授权额度须覆盖报价。 |
| `upto` | ✅ | ✅ | 买家通过 Permit2 签署扣款上限。Express 处理函数通过 `setSettlementOverrides` 指定实际费用，省略时按报价上限结算。 |
| `batch-settlement` | ✅ | ✅ | 付款人存入通道资金，按请求签署链下累计凭证。`claim` 将凭证金额记入应付余额，随后单独的 `settle` 交易向收款方转账。支持退款。 |
| `exact_gasfree` | ❌ | ✅ | 仅 TRON。用 USDT/USDD 付款**无需持有 TRX 支付 gas**——由 relayer 通过 GasFree API 支付链上 energy。 |
| `auth-capture` | ✅ | ❌ | Base Commerce Payments。官方 EVM 包提供客户端、资源服务端和 Facilitator，支持扣款、撤销授权和退款。 |

SDK 2.1.6 会在客户端签名前校验 TRON `exact` 的资产地址、正整数最小单位金额与转账方式。Facilitator 还会核对授权格式是否匹配选定方式，并在结算前读取付款方余额及适用的 Permit2 额度。 [TRON 转账方式](/zh-Hans/x402/core-concepts/network-and-token-support/#tron-exact-transfer-method) · [Facilitator 错误](/zh-Hans/x402/core-concepts/facilitator/#tron-exact-errors)

### 付款流程（1.1.0 新增）

每种付款方案按资产转账方式声明支持的流程。`extra.paymentFlow` 可指定流程。若省略该字段，则使用方案为该转账方式声明的默认值。

| 流程 | 含义 |
|------|------|
| `authorization` | 处理付费资源请求时，服务端先验证授权，再执行业务处理函数，结算成功后向客户端返回结果。 |
| `upfront` | 客户端签署付款授权，资源服务端先请求 facilitator 结算，再执行受保护的业务处理函数。 |
| `escrow` | 服务端先锁定资金，再执行业务处理函数。EVM 的 `auth-capture` 默认使用 `sync` 模式，在业务成功后扣款。选择 `deferred` 时可以稍后扣款。 |

对于 TRON 的 `batch-settlement` 凭证，如果资源服务器保存了仍在有效期内的通道快照，且通道的 `payerAuthorizer` 为非零地址，就可以在本地验证签名。缺少这些条件时可交由 Facilitator 验证。业务处理成功后，服务端在本地记录本次凭证对应的费用，结算结果为 `success: true`、`transaction: ""`。收款随后在链上完成。

将自定义 `SchemeNetworkServer` 迁移到 Core 2.32.0 时，请声明 `defaultAssetTransferMethod`，并为每种支持的转账方式填写 `paymentFlows`。若某种转账方式只使用授权流程，对应条目应为 `{ supported: ["authorization"], default: "authorization" }`。缺少流程表会导致服务端生成付款报价失败。

TRON 的四种方案及 EVM 的 `upto`、`batch-settlement` 仅支持 `authorization`。EVM 的 `exact` 默认使用 `authorization`，在 `eip3009` 和 `permit2` 下也可以显式选择 `upfront`。EVM 的 `auth-capture` 对这两种转账方式均默认使用 `escrow`，也支持显式选择 `authorization`。

> **与 x402 Foundation v2 的兼容性**。TRON 和 EVM 的 `exact` 使用相同的 v2 消息格式。付款客户端仍须注册报价所用网络的方案，并支持该代币和转账方式。[网络与代币支持](./core-concepts/network-and-token-support.md#exact-scheme)。

---

## 扩展（Extensions） {#extensions}

通用协议扩展——`bazaar`、`sign-in-with-x`、`offer-receipt`、`payment-identifier`、`eip2612-gas-sponsoring`、`erc20-approval-gas-sponsoring` 与 `builder-code`——来自官方 `@x402/extensions` `2.32.0`：大多通过 `@x402/extensions/bazaar` 这类子路径导入，两个 EVM gas 赞助扩展从包根导入。TRON 的 `trc20-approval-resource-sponsoring` 单独发布在 `@bankofai/x402-tron-extensions` 中，从包根及 `/trc20-approval-resource-sponsoring`（其下另有 `/client`、`/facilitator`、`/resourceService`）导出。资源服务端在 `PaymentRequired.extensions` 中声明赞助类扩展或 `payment-identifier` 后，对应扩展才会生效。

使用 `builder-code` 时，将 `declareBuilderCodeExtension(appCode)` 放在路由的 `extensions["builder-code"]` 下，402 报价才会包含应用归属码。仅注册 `builderCodeResourceServerExtension` 时，报价中没有应用归属码。客户端可独立注册 `BuilderCodeClientExtension`，在付款时附加自己的服务码。Facilitator 也可在构造结算交易时附加自己配置的归属码。

### TRON 授权资源赞助（1.2.0 新增，2.1.0 起为独立包）

`trc20ApprovalResourceSponsoring`（协议 schema 版本 `1`）让付款方在**不持有 TRX** 的情况下完成 TRON 上的**首笔** Permit2 付款或通道存入。client 不再自行广播那笔一次性的 `approve(Permit2, MaxUint256)`，而是签名后将已签名的交易字节随付款载荷一并上传；facilitator 严格解码并将其与本次付款绑定校验，临时向付款方委托其所缺的（Stake 2.0）能量——必要时还有带宽，原封不动地广播该交易，随后通过可恢复的状态机回收委托的资源。

| 角色 | 做什么 |
|------|--------|
| Resource server | **主动启用**——将 `declareTrc20ApprovalResourceSponsoringExtension()` 展开到路由的 `extensions` 里。所选报价须使用 Permit2。 |
| Client | 注册支付方案后，调用 `client.registerExtension(createTrc20ApprovalResourceSponsoringClientExtension(signer))`。路由声明版本 `1` 且需要 Permit2 授权时，支持 `signPermit2Approval` 的签名器可以附上已签名的授权交易。客户端漏注册扩展会触发 `trc20_approval_client_extension_not_registered`。 |
| Facilitator | **主动启用**——用 `createTrc20ResourceSponsoringRuntime({ ... })` 构造 runtime，再注册 `createTrc20ApprovalResourceSponsoringExtension(runtime)`，两者均来自 `@bankofai/x402-tron-extensions`。请求附带授权交易而 SDK 机制缺少 runtime 时，会返回 `sponsor_runtime_unavailable`。独立 HTTP 服务先检查访问权限。已认证请求在未启用赞助的网络上申请赞助时，收到 HTTP `403 sponsor_network_disabled`。 |

扩展声明对整个路由生效。客户端扩展会在签名前核对所选网络和签名器网络。如果同一 URL 还提供其他网络，注册了 Nile 扩展的客户端选中其他网络时会收到 `approval_signer_network_mismatch`。可为需要赞助的 Nile 路由使用独立 URL。

如果自定义签名器缺少 `signPermit2Approval`，已注册的扩展会在需要授权时调用 `ensureAllowance`。该方法返回 `true` 时，付款继续，载荷中没有附带的授权交易。返回 `false` 时报 `approval_allowance_insufficient`。若两种方法都未提供，则报 `approval_signing_capability_missing`。

适用于 TRON 的 `exact`（`assetTransferMethod: "permit2"`）、TRON 的 `upto`，以及 `batch-settlement` 的 Permit2 **存入/补充**路径；不用于 EIP-3009 转账，也不用于批量结算的凭证、claim、settle 与退款路径。它只赞助那一笔 `approve` 交易——付款金额、收款方、nonce、截止时间仍然只由 scheme 载荷决定，且这笔 `approve` 内部不会向用户收取任何费用。也没有新增接口：流程仍为 `402 Payment Required` → `PAYMENT-SIGNATURE` → `/verify` → `/settle`。

沿用 Nile 卖家快速入门中已导入的 `TRON_NILE` 和已校验的 `payTo`，将下列路由配置传给 `new x402HTTPResourceServer(server, routes)`，并使用已有的 `GET /credit` 处理函数。TRON 方案会把 `1 USDT` 解析为 Nile USDT 合约并选择 Permit2。

```typescript
import type { RoutesConfig } from "@x402/core/http";
import { declareTrc20ApprovalResourceSponsoringExtension } from "@bankofai/x402-tron-extensions";

const routes: RoutesConfig = {
  "GET /credit": {
    accepts: [
      {
        scheme: "exact",
        network: TRON_NILE,
        payTo,
        price: "1 USDT",
      },
    ],
    extensions: declareTrc20ApprovalResourceSponsoringExtension(),
  },
};
```

使用高层工厂 `createTrc20ResourceSponsoringRuntime` 自建服务时，默认要求发起赞助时付款授权至少剩余 285 秒。300 秒报价只留下约 15 秒用于签名、转发和业务处理。快速入门的 120 秒 HTTP 超时也可能早于链上确认。部署时分别配置付款授权窗口、HTTP 客户端和网关超时。[自建赞助服务说明](/zh-Hans/devnotes/trc20-approval-resource-sponsoring/)

:::caution 前提与限制
- 付款方必须是**已激活的单签名 TRON 外部账户（EOA）**，且使用默认的 owner 权限；不支持多签与自定义权限账户。
- 在默认的 `zero-first` 授权策略下，**非零但不足**的授权额度会直接报 `approval_reset_required`——SDK 不会自动插入一笔 `approve(0)`。现有额度足以支付本次付款或通道入金时，SDK 直接复用。若未注册的代币需要新增额度，可在 `createTrc20ApprovalPolicy` 中配置该代币，或将其注册为 Permit2 代币，否则客户端会报 `approval_asset_unsupported`。
- 生产环境的 facilitator 必须为 runtime 配备持久化的操作协调器，并在启动时及定时运行对账；导出的 `InMemoryTrc20SponsoringCoordinator` 仅用于测试和单进程开发。
- [官方 facilitator](./core-concepts/OfficialFacilitator.md) 已在 `/supported` 中声明该扩展，但其生产配置**只赞助 TRON Nile 上的 USDT**，且需要 API Key。要在 TRON 主网或为其他代币赞助，需要自建 facilitator，并准备一个有 Stake 2.0 资源量的资源持有钱包。
:::

---

## Signer

`@bankofai/x402-tron` 中的 TRON signer 工厂对钱包（例如由 [`@bankofai/agent-wallet`](https://github.com/BofAI/agent-wallet) 解析出的钱包）做适配，SDK 从不接触原始私钥；TronWeb 由工厂在内部构建。

| signer 工厂 | 角色 |
|----------|------|
| `createClientTronSigner` | Client（TRON） |
| `createFacilitatorTronSigner` | Facilitator（TRON） |
| `createAuthorizerTronSigner` | Authorizer（TRON，batch-settlement） |

EVM 签名使用官方 `@x402/evm` 的公开 signer 适配器（例如 `toClientEvmSigner`、`toFacilitatorEvmSigner`）。原 `@bankofai/x402-evm` 的 agent-wallet 工厂（`createClientEvmSigner`、`createFacilitatorEvmSigner`、`createAuthorizerEvmSigner`）已在 2.1.0 中退役，请参考[上游 EVM 示例](https://github.com/x402-foundation/x402/tree/main/examples/typescript)。

---

## Client 功能

| 功能 | 状态 |
|------------|--------|
| 自动处理 402（`wrapFetchWithPayment`） | ✅ |
| 自动 Permit2 / 代币授权 | ✅ |
| 授权额度检查 | ✅ |
| 签名（TRON，TIP-712） | ✅ |
| 签名（EVM，EIP-712） | ✅ |
| 按余额筛选报价（`filterAffordableRequirements`） | ✅ 仅 TRON，应用显式调用 |
| 选择最低价报价（`createCheapestTokenSelector`） | ✅ 仅 TRON，由应用启用 |
| GasFree（零 gas TRON 付款） | ✅ |
| 消费管控（默认资产白名单 + 单笔上限） | ✅ —— **1.1.0 起默认开启** |
| 按资产的原子单位上限（`allowedAssets[].maxAmountPerPayment`） | ✅ |
| 付款选择策略（`PaymentPolicy`） | ✅ |
| 生命周期钩子（`onBeforePaymentCreation`、`onAfterPaymentCreation`、`onPaymentCreationFailure`、`onPaymentResponse`） | ✅ |

`new x402Client()` 先筛选兼容报价并应用消费限制和付款策略。同一批候选中，它优先选择 `extra.paymentFlow` 为 `authorization` 或省略该字段的报价，然后按卖家给出的顺序选第一条。

TRON 的 `createCheapestTokenSelector()` 按已注册精度换算代币金额，对未知合约默认采用六位小数。比较自定义代币前请先注册其实际精度。选择器使用 JavaScript `Number`，数值相等时保留第一条。例如，Nile Permit2 USDD 的 `1000000000000000001` 和 `1000000000000000000` 个最小单位会被视为相等。同一种代币若需精确排序，请用 `BigInt` 比较最小单位金额。排序不计手续费和汇率。

调用 `await filterAffordableRequirements(scheme, offers)` 时，请传入与该方案及其签名器网络匹配的报价。即使报价指定另一条链，TRON `exact` 仍会在签名器所属网络读取余额。该辅助函数会剔除预计所需总额超过余额的报价。如果余额读取或费用估算失败，则保留该报价。两个辅助函数都从 `@bankofai/x402-tron` 导入。

:::caution 消费管控默认开启
自 1.1.0 起，客户端默认只接受默认资产，每笔上限为 `$1`（`DEFAULT_MAX_AMOUNT_PER_PAYMENT`）。`spendControls.maxAmountPerPayment` 用于调整默认资产的美元限额，设为 `false` 可取消该限额。

若代币匹配设置了 `maxAmountPerPayment` 的 `allowedAssets` 条目，Core 优先使用该条目的最小单位限额，默认代币也适用。例如，给 Nile USDT 设置 `"2000000"` 的条目后，即使全局沿用默认的 `$1`，单笔也可付到 2 USDT。每次调用 `setSpendControls` 都会替换原配置，需要保留的全局限额和代币条目应在同一次调用中传入。

非默认代币加入允许列表后，只有在其 `allowedAssets` 条目中按代币最小单位设置 `maxAmountPerPayment`，才有单笔上限。沿用买家快速入门中的 `client` 和 `TRON_NILE`，以下配置将 Nile 上用于 Permit2 的 USDD 合约（18 位小数）的单笔上限设为 **1 USDD**，Nile USDT 仍使用默认的 `$1` 上限。

```typescript
client.setSpendControls({
  allowedAssets: [
    {
      network: TRON_NILE,
      asset: "TGjgvdTWWrybVLaVeFqSyVqJQWjxqRYbaK",
      maxAmountPerPayment: "1000000000000000000",
    },
  ],
});
```

若要用买家快速入门支付 1 USDD，请同步将报价策略的 `expectedAsset` 改为上面的 USDD 合约，并将 `expectedAmount` 设为 `"1000000000000000000"`。卖家报价中的代币、收款地址和金额也须匹配。

`allowedAssets: true` 放行所有资产，此时非默认代币没有单笔上限。`spendControls: false` 关闭全部消费管控。
:::

---

## Server 功能

| 功能 | 状态 |
|------------|--------|
| 受保护路由集成 | ✅（`paymentMiddlewareFromHTTPServer`、`x402HTTPResourceServer`） |
| 多链 `accepts` 公布 | ✅ |
| EVM gas 赞助扩展（`eip2612GasSponsoring` / `erc20ApprovalGasSponsoring`） | ✅ |
| TRON 资源赞助扩展（`trc20ApprovalResourceSponsoring`） | ✅ —— 1.2.0 新增；用 `@bankofai/x402-tron-extensions` 的 `declareTrc20ApprovalResourceSponsoringExtension()` 声明 |
| 付款验证（通过 facilitator） | ✅ |
| 付款结算（通过 facilitator） | ✅ |

---

## Facilitator 功能

| 功能 | 状态 |
|------------|--------|
| `POST /verify` 端点 | ✅ |
| `POST /settle` 端点 | ✅ |
| `GET /supported` 端点 | ✅ |
| 提交链上交易 | ✅ |
| 确认交易（回执轮询） | ✅ |
| 扩展钩子（`onBeforeSettle` / `onAfterSettle` / `onSettleFailure`） | ✅ |
| EVM 智能账户——已部署账户、ERC-7702 委托、ERC-6492 反事实钱包 | ✅ —— 签名验证在 facilitator 侧；ERC-6492 需显式配置 `eip6492AllowedFactories` 白名单 |
| 待确认结算（`settlement_pending`） | ✅，2.0.0 新增。若 `transaction` 中有哈希，请到对应网络查询回执。使用 TRON `exact_gasfree` 时，中继可能已受理请求，但尚无链上哈希。若 `transaction` 为空且结算响应含 `extra.gasfreeTraceId`，请保存该追踪编号，凭它与服务方核对原请求。TRON 签名器等待链上回执的默认时间为 90 秒（`createFacilitatorTronSigner` 的 `confirmationTimeoutMs`）。 |
| 待确认结算恢复（TRON） | ✅ —— 2.1.0 新增。TRON 方案取得交易 ID 或 GasFree 中继追踪 ID 后，会在等待回执前记录它。重试同一笔付款时，SDK 可以恢复仍在记录中的交易。如果 GasFree 提交响应丢失，SDK 可能拿不到追踪 ID；再次结算可能重新向中继提交请求。请先与中继服务方核对原请求。默认的 `InMemoryTronPendingSettlementStore` 只覆盖单个进程；需要重启恢复或多副本部署时，通过构造参数 `pendingSettlementStore` 注入持久化、可共享的 `TronPendingSettlementStore`。广播后保存失败返回 `settlement_store_unavailable`（保留已知交易 ID）；结算回调未处理的异常返回 `settlement_execution_failed` |
| `upto` 预检读取（TRON） | ✅ —— 2.1.0 新增。授权额度/余额读取失败或返回格式异常时，在广播任何结算交易之前返回 `chain_read_failed` |

> 自托管示例 facilitator（`facilitator/basic`）暴露 `/verify`、`/settle`、`/supported`。官方托管 facilitator 额外提供结算记录查询 `GET /payments/tx/{tx_hash}` 与 `GET /payments`，以及 `/health`——详见[官方 Facilitator](./core-concepts/OfficialFacilitator.md)。独立服务的内置配置默认用 `8001` 提供 API、用 `9001` 提供 Prometheus 指标。API 与监控端口配置相同时，两者共用同一监听端口。上述服务均未提供 `/fee/quote` 端点。
>
> 自 2.1.0 起，`HTTPFacilitatorClient` 来自官方 `@x402/core` 包。2.32.0 版使用带类型的超时错误，默认超时为 90 秒。仓库示例显式设置了 `timeoutMs: 120_000`。使用 `exact_gasfree` 时，提交请求后，SDK 轮询中继状态的默认超时就有 120 秒。若 HTTP 超时也设为 120 秒，卖家可能在收到追踪 ID 前超时。配置 GasFree 路由时，应为校验、提交、轮询及返回响应都留出时间。遇到 HTTP `429` 时，`getSupported()` 总共最多请求 3 次，含首次请求和最多 2 次重试。`verify()` 和 `settle()` 会将首次收到的 `429` 直接报告给调用方。

---

## 支持的代币

| 代币 | 网络 | 状态 |
|--------|---------|--------|
| USDT（TRC-20） | `tron:728126428`、`tron:3448148188`、`tron:2494104990` | ✅ |
| USDD（TRC-20） | `tron:728126428`、`tron:3448148188` | ✅ |
| USDT（BEP-20） | `eip155:56`、`eip155:97` | ✅（显式资产） |
| USDC（BEP-20） | `eip155:56`、`eip155:97` | ✅（显式资产；`eip155:56` 的地址不在任何内置代币注册表中） |
| 官方 USDC（ERC-20，EIP-3009） | `eip155:8453`、`eip155:84532` | ✅ |
| 自定义 TRC-20 / BEP-20 | 任意 | ✅（通过 TRON 代币注册表 / 显式的 `{ asset, amount, extra }` 价格） |

> 其中只有一部分是**默认资产**：TRON 三个网络上的 USDT，以及 Base 与 Base Sepolia 上的 USDC。1.1.0 起，客户端消费管控会拒绝其余资产——USDD、所有 BSC 资产、自定义代币——除非通过 `spendControls.allowedAssets` 放行。详见[网络与代币支持](./core-concepts/network-and-token-support.md#supported-tokens)。

---

## 可观测性

TRON 机制通过 `@bankofai/x402-tron` 导出的进程级 logger 输出日志（2.1.0 起；此前来自 `@bankofai/x402-core`）。启动时调用一次 `setLogger(...)` 即可将日志重定向到文件、`pino`/`winston`，或用 `noopLogger` 静默。官方 `@x402/core` 与 `@x402/extensions` 不使用该 logger——需要记录它们的事件时，请注册生命周期钩子。

---

## 图例

- ✅ = 已实现
- ⚠️ = 部分实现（见说明列）
- ❌ = 不支持
