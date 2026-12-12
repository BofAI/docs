---
title: 'TRON 上的 x402 支付：首次授权与资源赞助'
description: '只持有 USDT 的 Agent 钱包首次通过 Permit2 付款时，如何由 Facilitator 赞助 approve 所需的能量和带宽，以及如何在 Facilitator 中实现这项扩展。'
---

# TRON 上的 x402 支付：首次授权与资源赞助

在 TRON 上用 USDT 付款，第一步可能是先给 Permit2 做一次链上授权。这笔交易需要能量和带宽。对于只持有 USDT 的 Agent 钱包，支付往往就卡在这里。

TRC-20 授权资源赞助让服务方承担这次授权所需的资源，付款钱包无需预先持有 TRX。前提是账户已经激活，使用的代币和支付方案受支持，服务端与 Facilitator 已开启赞助，赞助方也有足够的资源和额度。账户激活仍需单独完成。

下面从首次支付讲起，再看 Facilitator 如何实现资源赞助。本文不涉及生产部署和安全评估，这部分请参阅 [Security considerations](https://github.com/BofAI/x402/blob/v2.1.6/specs/extensions/trc20_approval_resource_sponsoring.md#security-considerations)。

## 1. 首次支付前的资源准备

假设一个研究 Agent 要购买一份 0.05 USDT 的数据。它的钱包已经激活，有 10 USDT、0 TRX，也从未授权过 Permit2。报价在预算内，但钱包缺少执行 approve 所需的能量和带宽，暂时还付不了款。

这里有两笔不同的开销：买数据花的是 USDT，执行链上授权消耗的是能量（Energy）和带宽（Bandwidth）。USDT 余额够用，并不能解决授权交易的资源问题。

如果由用户手动准备 TRX 或补充资源，Agent 就得停下来等。开启资源赞助后，Facilitator 可以在支付过程中安排资源，钱包仍负责签署授权交易和付款凭证。

## 2. 从 Permit2 授权到实际付款

要通过 Permit2 支付，钱包需要先调用代币合约的 `approve`，给指定的 Permit2 合约设置代币使用额度。之后每次付款，钱包还要签署单独的付款凭证，约定金额、收款方等条件。

读流程时，需要区分以下几个概念：

| 概念 | 在流程中的含义 |
| --- | --- |
| TRC-20 授权 `approve` | 一笔链上交易，为指定的 Permit2 合约设置代币使用额度 |
| 授权额度 `allowance` | 代币合约记录的可用授权额度，用来判断是否还需要 approve |
| 付款凭证 | 钱包对本次支付条件的签名，例如金额、收款方与有效期 |
| 结算 | 根据有效的付款凭证执行链上付款或通道存款 |

approve 成功后，代币还没有付出去，要等结算完成才算付款成功。以后再调用服务，只要 allowance 足够，就不必重复 approve。

## 3. 授权资源的赞助与回收

这项扩展在 SDK 中叫 `trc20ApprovalResourceSponsoring`。服务端通过 x402 支付要求告诉客户端：这次授权可以获得资源赞助。客户端发现需要 approve 时，会签好授权交易，连同付款凭证一起交给 Facilitator，不自行广播。

Facilitator 检查授权交易和付款凭证，再协调 **Resource Owner**（资源账户）按付款账户的实际缺口临时委托能量或带宽。等资源可用，就广播钱包签好的原始 approve。确认 allowance 生效后，才继续结算。

![首次 Permit2 支付对比：自行准备授权资源，与由 Facilitator 协调资源赞助](/img/devnotes/trc20-sponsoring-before-after.svg)

*图 1：Facilitator 负责协调资源，付款钱包负责签署授权交易和付款凭证。*

Resource Owner 的资源来自 Stake 2.0 质押。它把资源使用额度委托给付款账户，质押本金仍留在自己名下。这里的 Resource Owner 指提供链上资源的账户，提供数据或模型服务的业务服务端则叫 Resource Server。

授权确认后，Facilitator 会先记录需要撤回的资源并发起撤回，随后即可继续付款结算。后台任务负责跟踪撤回确认并重试未完成的操作。赞助方承担了资源成本，因此会自行设定支持哪些资产、赞助多少额度等条件。

## 4. 一笔 0.05 USDT 支付的完整过程

回到前面购买数据的例子。使用 `exact` 固定金额付款时，从 Agent 发起请求到拿到数据，流程如下：

![首次支付五步流程：获取报价、钱包签名、只读校验、委托资源并完成授权与结算、返回服务结果](/img/devnotes/trc20-sponsoring-payment-flow.svg)

*图 2：客户端沿用 x402 请求流程，不需要另行调用资源准备接口。*

Agent 接受 0.05 USDT 的报价，服务方按约定赞助首次授权所需的资源。假设没有额外代币费用，也没有其他并发交易，成功付款后，钱包和请求的状态会这样变化：

| 项目 | 支付前 | 授权与结算成功后 |
| --- | --- | --- |
| 付款账户 USDT | 10 USDT | 9.95 USDT |
| 付款账户 TRX | 0 TRX | 0 TRX，授权资源由赞助方提供 |
| Permit2 allowance | 0，需要 approve | 已建立，后续付款时检查剩余额度即可 |
| 付款凭证 | 本次调用尚未签署 | 已签署，并用于本次 0.05 USDT 结算 |
| 数据结果 | 尚未取得 | 已返回，Agent 继续任务 |

*上表为流程示例，未经实测；实际费用以服务方说明为准。*

## 5. 适用范围与接入条件

这个扩展用于以下三种 TRON Permit2 支付方案中的 approve：

| 支付方案 | 资源赞助作用的位置 |
| --- | --- |
| `exact` | 固定金额付款需要 approve 时 |
| `upto` | 按实际用量结算正数金额、且需要授权时。结算金额为零时跳过赞助与授权。 |
| `batch-settlement` | Permit2 通道存款或补款需要 approve 时；后续 Voucher、Claim 等操作不重复使用本扩展 |

目前支持的付款账户是已激活、使用默认 owner 权限的单签普通账户。接入时，客户端要能签署扩展要求的交易，服务端和 Facilitator 也要支持同一组网络、资产和支付方案。`exact_gasfree` 使用另外的 GasFree 账户与中继流程，不在这里讨论的范围内。

SDK 2.1.6 的赞助授权交易会向规范指定的 Permit2 合约授予 `MaxUint256` 额度，每笔付款或存款仍需单独签名。采用默认的 `zero-first` 策略时，已有额度为零才申请授权，额度充足则直接复用。如果已有额度大于零但不足以付款，客户端会报 `approval_reset_required`。详见[扩展规范](https://github.com/BofAI/x402/blob/v2.1.6/specs/extensions/trc20_approval_resource_sponsoring.md)。

## 6. Facilitator 的实现与扩展

在 Facilitator 内，协议层负责检查授权交易和付款凭证，资源赞助的具体执行交给 runtime。runtime 负责安排资源、广播 approve、跟踪执行结果；Resource Owner 提供资源，并签署委托和撤回交易。在默认的 `exact` 流程中，`/verify` 只做校验。业务处理成功后，`/settle` 才按需委托资源、广播授权并完成付款。

![Facilitator 内的 runtime 架构：verify、sponsor、reconcile，与 Resource Owner 和后台任务的关系](/img/devnotes/trc20-sponsoring-runtime-architecture.svg)

*图 3：runtime 连接支付流程、资源账户和后台恢复任务。*

| runtime 入口 | 职责 |
| --- | --- |
| `verify()` | 只读检查账户、allowance、资源需求与赞助条件，不委托资源、不广播交易 |
| `sponsor()` | 预留并委托资源，广播原始 approve，确认授权生效，记录并发起回收 |
| `reconcile()` | 由后台任务调用，处理结果未知的交易以及未完成的资源撤回与恢复 |

下面的示例为 Nile USDT 的 `exact` 支付注册赞助扩展。传入 Nile 结算签名器，以及包含资源签名器 `resourceOwnerSigner`、持久化协调器 `coordinator` 和 Active 权限编号 `permissionId` 的配置。通过 `maxReplacementCost` 设置单次赞助成本上限。

```typescript
import { x402Facilitator } from "@x402/core/facilitator";
import { TRON_NILE, type FacilitatorTronSigner } from "@bankofai/x402-tron";
import { ExactTronScheme } from "@bankofai/x402-tron/exact/facilitator";
import {
  createTrc20ApprovalResourceSponsoringExtension,
  createTrc20ResourceSponsoringRuntime,
  type CreateTrc20ResourceSponsoringRuntimeOptions,
} from "@bankofai/x402-tron-extensions";

export async function createNileFacilitator(
  settlementSigner: FacilitatorTronSigner,
  options: Omit<CreateTrc20ResourceSponsoringRuntimeOptions, "network" | "allowedAssets">,
) {
  const runtime = await createTrc20ResourceSponsoringRuntime({
    ...options,
    network: TRON_NILE,
    allowedAssets: ["TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf"],
  });
  const facilitator = new x402Facilitator()
    .register(TRON_NILE, new ExactTronScheme(settlementSigner))
    .registerExtension(createTrc20ApprovalResourceSponsoringExtension(runtime));
  return { facilitator, runtime };
}
```

启动时调用返回的 `runtime.reconcile()`，并安排后台任务定期调用。

这里的 `permissionId` 是 Resource Owner 的非零 Active Permission ID，须允许资源委托与撤回操作。它与付款账户使用的默认 owner 权限无关。

自托管时，可以按需要替换赞助策略 `policy`、资源协调器 `coordinator`、链交互层 `chain` 和资源账户签名器 `resourceOwnerSigner`。上述高层工厂支持配置 `coordinator` 和 `resourceOwnerSigner`；如需自定义 `policy` 或 `chain`，请使用底层的 `createTrc20ApprovalResourceSponsoringRuntime()`。持久化、恢复、远程签名与 HSM 接入见 [SDK Facilitator 接入文档](https://github.com/BofAI/x402/blob/v2.1.6/typescript/packages/extensions/src/trc20-approval-resource-sponsoring/README.md#facilitator)与[模块接口](https://github.com/BofAI/x402/blob/v2.1.6/typescript/packages/extensions/src/trc20-approval-resource-sponsoring/runtime/types.ts)。多资源池调度和第三方能量供应商接入则需要自行实现。

示例里的高层工厂默认要求付款授权在开始赞助时至少还剩 285 秒。期限不足会返回 `payment_deadline_too_short`。如果只有 300 秒的付款窗口，签名和转发就会消耗其中一部分。两笔资源委托、授权确认和最终付款都可能需要等待，请为自托管服务的 HTTP 请求和网关留够时间。[耗时与配置](https://github.com/BofAI/x402/blob/v2.1.6/typescript/packages/extensions/src/trc20-approval-resource-sponsoring/README.md#settlement-latency)

## 7. Nile 体验与自托管开发

官方 Facilitator 的生产配置为 TRON Nile（`tron:3448148188`）的 USDT 启用了首次 Permit2 授权资源赞助。由官方提供资源，卖家需要有效的 Facilitator API Key。[官方服务说明](/zh-Hans/x402/core-concepts/OfficialFacilitator/)

### 接入官方 Nile 服务

1. 准备已激活、使用默认 Owner 权限的单签 Nile 钱包。转入 Nile USDT，并确认它对 Permit2 的授权额度为零。
2. 从卖家服务查询 `GET /sponsoring/ready?network=tron:3448148188`。`200` 表示就绪，`503` 表示当前无法赞助。仅在 `/supported` 中看到扩展名称不足以判断就绪状态。
3. 在卖家服务的 `HTTPFacilitatorClient` 中为 `/verify`、`/settle` 配置 `X-API-KEY`。在 Nile Permit2 路由的 `extensions` 中展开 `declareTrc20ApprovalResourceSponsoringExtension()`。买家使用 Nile 签名器调用 `client.registerExtension(createTrc20ApprovalResourceSponsoringClientExtension(signer))`。这两个辅助函数都来自 `@bankofai/x402-tron-extensions`。[接入示例](/zh-Hans/x402/sdk-features/#extensions)
4. 在服务就绪时请求示例中的 0.05 USDT 资源。钱包签署授权交易和付款凭证。分别核对链上授权和付款结果。只有付款交易转移这 0.05 USDT。

### 搭建自己的 Facilitator

如果要自己管理资源账户和赞助策略，可以按 [SDK Facilitator 接入说明](https://github.com/BofAI/x402/blob/v2.1.6/typescript/packages/extensions/src/trc20-approval-resource-sponsoring/README.md#facilitator)，在 Nile 配置 Resource Owner 和 runtime。

首次授权、付款和资源回收该怎么验证，可以参考[公开的 Nile 集成测试源码](https://github.com/BofAI/x402/blob/v2.1.6/typescript/packages/extensions/test/integrations/trc20-approval-resource-sponsoring.nile.test.ts)，在自己的环境中运行检查。

## 8. 参考文档

这项扩展在 SDK 1.2.0 中引入。本文示例使用 `@x402/core@2.32.0`、`@bankofai/x402-tron@2.1.6` 和 `@bankofai/x402-tron-extensions@2.1.6`。[SDK 2.1.6 发布说明](https://github.com/BofAI/x402/releases/tag/v2.1.6)

- [BANK OF AI x402：面向 AI 智能体的稳定币支付方案](./x402-stablecoin-payments-for-agents.md)：协议背景与支付方案。
- [TRC-20 Approval Resource Sponsoring 规范](https://github.com/BofAI/x402/blob/v2.1.6/specs/extensions/trc20_approval_resource_sponsoring.md)：支持范围与授权约束。
- [SDK 接入说明](https://github.com/BofAI/x402/blob/v2.1.6/typescript/packages/extensions/src/trc20-approval-resource-sponsoring/README.md)：客户端、服务端和 Facilitator 接入。
- [Security considerations](https://github.com/BofAI/x402/blob/v2.1.6/specs/extensions/trc20_approval_resource_sponsoring.md#security-considerations)：生产安全评估需要考虑的协议边界。
