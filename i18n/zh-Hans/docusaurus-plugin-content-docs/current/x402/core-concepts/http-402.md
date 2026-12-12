---
title: 'HTTP 402'
description: '了解如何从 PAYMENT-REQUIRED 读取 x402 报价、通过 PAYMENT-SIGNATURE 提交支付授权，并从 PAYMENT-RESPONSE 核对结算回执。'
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# HTTP 402

## 什么是 HTTP 402？

HTTP 将 `402 Payment Required` 状态码保留供未来使用。x402 规定了服务端如何用它返回受保护资源的付款报价。[RFC 9110 第 15.5.3 节](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.3)

在 x402 协议中，我们重新激活了此状态码，用于：

- **告知**客户端（买家或代理）访问受限，需要支付。
- **传达**详细的支付要求，包括金额、代币类型及目标地址。
- **提供**构建程序化付款所需的必要元数据（用于构造待签名的载荷）。

## 为什么要使用 HTTP 402？

x402 采用 HTTP 402 的核心旨在为网络资源实现**无摩擦、API 原生**的支付体验，尤其适用于：

- **机器对机器 (M2M) 支付**：如 AI 代理 (AI Agents) 之间的自主交易。
- **按量付费 (Pay-per-use)**：如 API 调用计费或付费墙内容解锁。
- **微支付 (Micropayments)**：无需账户注册或绑定传统法币支付渠道的小额支付。
- **全球支付**：基于区块链网络的稳定币 (USDT) 结算，消除地域限制。

通过复用标准的 402 状态码，x402 保持了与原生 Web 协议的高度兼容性，能够轻松集成至任何基于 HTTP 的服务架构中。

## 支付标头

x402 定义了一组标准化 HTTP 标头用于支付通信：

- **`PAYMENT-REQUIRED`** 包含服务端给出的支付要求，内容为 Base64 编码的 JSON。首次访问付费资源且尚未付款时，服务端返回 HTTP `402` 并附上此标头。
  在默认 Express 路由上，请求的 `Accept` 包含 `text/html` 且 `User-Agent` 包含 `Mozilla` 时，响应正文为 HTML。只满足其中一项时，默认正文为 JSON。两者都通过该标头返回相同的 v2 报价。仅安装卖家快速入门列出的依赖时，浏览器看到的是静态提示页。安装 `@x402/paywall` 后，若 `accepts` 的首个报价使用 `exact` 且有对应的内置处理器，Core 2.32.0 可显示钱包支付界面。TRON 没有内置的浏览器支付处理器。
- **`PAYMENT-SIGNATURE`** 包含客户端生成的支付载荷，内容为 Base64 编码的 JSON。客户端从报价中选择一种支付方式并完成授权后，在下一次请求中携带此标头。
- **`PAYMENT-RESPONSE`** 随资源服务端的结算结果返回，内容为 Base64 编码的 JSON。收到重定向或错误响应时也要检查此标头。例如，Express 可以在 `302` 重定向中返回成功结算回执，在 `402` 中返回结算失败回执，也可以在业务处理函数返回的 `500` 中附上先前 `upfront` 付款的成功回执。TRON `exact` 返回 `settlement_pending` 和 `transaction` 时，该字段是已广播交易的哈希；再次付款前请先查询原交易回执。

Core 2.32.0 读取结算回执时优先使用非空的 `PAYMENT-RESPONSE`，也接受旧版标头 `X-PAYMENT-RESPONSE`。买家若在首次未签名请求的响应中看到任一回执标头，应先核对该回执的来源，再决定是否付款。

如为首次 `402` 自定义响应体，请将其控制在 1 MiB（1,048,576 字节）以内，以兼容 `@x402/fetch` 2.32.0。该客户端会先读取响应体，再解码 `PAYMENT-REQUIRED`。即使标头中的报价有效，响应体超限也会在签名前抛出 `ResponseBodyTooLargeError`。

携带 `PAYMENT-SIGNATURE` 的请求若也收到 `402`，其响应体同样受 1 MiB 限制。此时授权已发出，响应体超限仍会抛出同一个错误。此时 `PAYMENT-RESPONSE` 仍可能包含原交易信息。买家快速入门会在 SDK 读取正文前保存该标头，以便在报错时给出交易 ID 和网络。

## 支付要求结构

下列示例展示首次未付款请求收到的 `PAYMENT-REQUIRED` 标头解码后的内容。

<Tabs>
<TabItem value="TRON" label="TRON">

> 下面的 TRON 示例使用 Base58 表示资产和收款地址。`permit2Authorization` 内部的地址（`permitted.token`、`spender`、`witness.to`、`from`）使用 20 字节的 `0x` 十六进制格式进行 TIP-712 签名。从 SDK 2.1.4 起，资源服务端会在每条 TRON `exact` 报价中带上选定的 `extra.assetTransferMethod`。参见 [TRON 转账方式](/zh-Hans/x402/core-concepts/network-and-token-support/#tron-exact-transfer-method)。

```json
{
  "x402Version": 2,
  "error": "Payment required",
  "resource": {
    "url": "http://example.com/protected",
    "description": "",
    "mimeType": ""
  },
  "accepts": [
    {
      "scheme": "exact",
      "network": "tron:3448148188",
      "amount": "100",
      "asset": "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf",
      "payTo": "<SELLER_TRON_ADDRESS>",
      "maxTimeoutSeconds": 3600,
      "extra": {
        "assetTransferMethod": "permit2"
      }
    }
  ]
}
```

</TabItem>
<TabItem value="BSC" label="BSC">

服务端通过 `@x402/extensions` 的 `declareErc20ApprovalGasSponsoringExtension()` 在路由上声明扩展。下例中的 `schema` 描述买家在现有额度不足时可附带的预签名代币授权交易。独立版 Facilitator v2.3.6 广播这笔交易，链上发送方是买家。在 BSC 测试网上，买家需要测试 BNB 支付授权交易的 gas，后续结算交易的 gas 由 Facilitator 支付。

买家须将此 BSC 测试网 USDT 合约加入 `spendControls.allowedAssets` 才能选中该报价。若单笔限额为 0.0001 USDT，请将该条目的 `maxAmountPerPayment` 设为 `"100000000000000"`（18 位小数）。

```json
{
  "x402Version": 2,
  "error": "Payment required",
  "resource": {
    "url": "http://example.com/protected",
    "description": "",
    "mimeType": ""
  },
  "accepts": [
    {
      "scheme": "exact",
      "network": "eip155:97",
      "amount": "100000000000000",
      "asset": "0x337610d27c682E347C9cD60BD4b3b107C9d34dDd",
      "payTo": "<SELLER_BSC_ADDRESS>",
      "maxTimeoutSeconds": 3600,
      "extra": {
        "assetTransferMethod": "permit2"
      }
    }
  ],
  "extensions": {
    "erc20ApprovalGasSponsoring": {
      "info": {
        "description": "The facilitator broadcasts a pre-signed ERC-20 approve() transaction to grant Permit2 allowance.",
        "version": "1"
      },
      "schema": {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "type": "object",
        "properties": {
          "from": {"type": "string", "pattern": "^0x[a-fA-F0-9]{40}$", "description": "The address of the sender (token owner)."},
          "asset": {"type": "string", "pattern": "^0x[a-fA-F0-9]{40}$", "description": "The address of the ERC-20 token contract."},
          "spender": {"type": "string", "pattern": "^0x[a-fA-F0-9]{40}$", "description": "The address of the spender (Canonical Permit2)."},
          "amount": {"type": "string", "pattern": "^[0-9]+$", "description": "The amount approved (uint256). Always MaxUint256."},
          "signedTransaction": {"type": "string", "pattern": "^0x[a-fA-F0-9]+$", "description": "The RLP-encoded signed EIP-1559 transaction as a hex string."},
          "version": {"type": "string", "pattern": "^[0-9]+(\\.[0-9]+)*$", "description": "Schema version identifier."}
        },
        "required": ["from", "asset", "spender", "amount", "signedTransaction", "version"]
      }
    }
  }
}
```
</TabItem>
</Tabs>

**关键字段：**

| 字段                | 描述                                              |
| ------------------- | ------------------------------------------------- |
| `x402Version`       | 协议版本（当前为 2）                              |
| `error`             | 人类可读的错误提示                                |
| `resource`          | 关于请求资源的信息                                |
| `accepts`           | 接受的支付选项数组                                |
| `extensions` | 整份报价声明的可选扩展，例如首次授权赞助。 |
| `accepts[].scheme` | 当前 SDK 提供 `exact`、`upto`、`batch-settlement`、`exact_gasfree`（仅 TRON）和 `auth-capture`（仅 EVM）。 |
| `accepts[].network` | 此付款选项的具体 CAIP-2 网络标识，例如 Nile 的 `tron:3448148188` 或 Base 的 `eip155:8453`。资源服务端须注册该网络的方案，Facilitator 也须支持该网络与方案组合。 |
| `accepts[].amount` | 代币最小单位的整数字符串。同为 0.0001 USDT，Nile（6 位小数）填 `"100"`，BSC 测试网（18 位小数）填 `"100000000000000"`。 |
| `accepts[].asset` | 当前网络上的支付代币合约地址（TRON 为 TRC-20，EVM 为 ERC-20，包括 BSC 上的 BEP-20）。 |
| `accepts[].payTo`             | 卖家的钱包地址                              |
| `accepts[].maxTimeoutSeconds` | 本页的两种 `exact` 示例均从客户端构建 Permit2 授权时起算有效期，单位为秒。TRON SDK 2.1.6 单独计算 GasFree 许可的截止时间。 |
| `accepts[].extra` | 方案专用字段包括 `assetTransferMethod`（`eip3009` 或 `permit2`）、签名所需的代币 `name` 和 `version`，以及 `paymentFlow`。TRON 方案使用 `authorization`。EVM 的 `exact` 默认使用 `authorization`，也支持 `upfront`。EVM 的 `auth-capture` 默认使用 `escrow`，也支持 `authorization`，还可带上该方案的费用条款。 |

## 支付签名结构

客户端通过 `PAYMENT-SIGNATURE` 发送签名载荷。下面摘录两笔 `exact` 付款解码后的选中报价与签名载荷。每次生成新的 Permit2 授权时，SDK 都会生成随机 nonce。TRON SDK 2.1.6 将它编码为带 `0x` 前缀的 32 字节十六进制字符串，EVM SDK 2.32.0 将它编码为无符号整数的十进制字符串。请让 SDK 为新授权生成 nonce，避免复用示例值。

两个客户端都会将 `witness.validAfter` 设为 `"0"`。如果客户端构建授权时的 Unix 时间戳为 `1782864000`，报价指定的授权时长为 3600 秒，算出的 `deadline` 就是 `"1782867600"`。在 TRON 上，客户端会在请求钱包签名前确定截止时间。如果需要先批准代币额度，等待批准也会消耗这段有效期。Facilitator 验证 Permit2 授权时，剩余有效期至少要有 6 秒。

<Tabs>
<TabItem value="TRON" label="TRON">

```json
{
  "x402Version": 2,
  "accepted": {
    "scheme": "exact",
    "network": "tron:3448148188",
    "asset": "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf",
    "amount": "100",
    "payTo": "<SELLER_TRON_ADDRESS>",
    "maxTimeoutSeconds": 3600,
    "extra": { "assetTransferMethod": "permit2" }
  },
  "payload": {
    "signature": "0x...",
    "permit2Authorization": {
      "permitted": { "token": "0xeca9bc828a3005b9a3b909f2cc5c2a54794de05f", "amount": "100" },
      "spender": "0x3a2c916ce2b40f0ffc06cc80c0f72c0fc25be105",
      "nonce": "0x8a234ca09d011340f6cb003b32baf60d16820a105824c0ee3c1c233a832aa1ba",
      "deadline": "1782867600",
      "witness": { "to": "0x...", "validAfter": "0" },
      "from": "0x..."
    }
  }
}
```

</TabItem>
<TabItem value="BSC" label="BSC">

```json
{
  "x402Version": 2,
  "accepted": {
    "scheme": "exact",
    "network": "eip155:97",
    "asset": "0x337610d27c682E347C9cD60BD4b3b107C9d34dDd",
    "amount": "100000000000000",
    "payTo": "<SELLER_BSC_ADDRESS>",
    "maxTimeoutSeconds": 3600,
    "extra": { "assetTransferMethod": "permit2" }
  },
  "payload": {
    "signature": "0x...",
    "permit2Authorization": {
      "permitted": { "token": "0x337610d27c682E347C9cD60BD4b3b107C9d34dDd", "amount": "100000000000000" },
      "spender": "0x402085c248EeA27D92E8b30b2C58ed07f9E20001",
      "nonce": "105291673088887877543474532754970917085609687535829792782061180664864420198256",
      "deadline": "1782867600",
      "witness": { "to": "<SELLER_BSC_ADDRESS>", "validAfter": "0" },
      "from": "<CLIENT_BSC_ADDRESS>"
    }
  }
}
```
</TabItem>
</Tabs>


## 总结

HTTP 402 是 x402 协议的基石，它赋能服务端直接在 HTTP 响应层面对接支付逻辑。通过这一标准状态码，协议实现了：

- **发出支付信号**：明确标记资源为“付费访问”状态。
- **传递支付参数**：精准传达金额、代币合约及接收方地址等关键元数据。
- **HTTP 集成。** 客户端无需建立登录会话即可为请求付款。
- **程序化结算。** 支付方案决定资金何时在链上划转。例如，使用 TRON 的 `batch-settlement` 时，服务端可先记录多笔凭证对应的费用，再上链收款。

## 下一步

接下来，请深入探索：

- [客户端 / 服务器](./client-server.md) — 了解客户端和服务器的角色与职责
- [Facilitator](./facilitator.md) — 了解服务器如何验证并结算支付
