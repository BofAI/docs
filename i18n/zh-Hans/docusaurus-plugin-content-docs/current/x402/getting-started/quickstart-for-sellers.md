---
title: '卖家快速入门'
description: '使用官方 Core、Express 与 TRON 或 EVM 机制为 API 接入 x402 付款。'
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 卖家快速入门

> **测试前请确认网络。** TRON Nile 示例收取 1 枚测试 USDT。Base 示例使用 Base 主网，买家付款时会支付 1 枚真实 USDC。第五步的普通 curl 请求可以查看两种报价。

## 您将实现什么

完成本指南后，您将拥有一个**对 API 调用收费的服务**：

- 当用户或 AI 代理调用您的 API 时，系统自动要求支付指定代币
- 示例对每次 `/credit` 请求给出固定报价
- 付款验证与链上结算全自动完成——资金直接进入您的钱包

:::info SDK（仅 TypeScript）
BANK OF AI 的 TRON SDK 使用 TypeScript。TRON 机制以 `@bankofai/x402-tron` 发布，运行在官方 `@x402/*` Core、EVM 与框架包之上。本指南展示如何基于已发布的 npm 包开发。
:::

---

## 前置准备

### 确认运行环境

本指南的命令使用 Bash。Windows 用户请打开 WSL 中的 Bash，在其中完成安装、启动和测试。先在该终端确认所需工具可用。

```bash
node --version    # 需要 Node.js 24.22.1+（24.x）或 26.12.1+
pnpm --version    # 本教程使用 11.1.1
git --version     # 版本控制工具
```

如果提示"command not found"，请先安装：
- Node.js：前往 [nodejs.org](https://nodejs.org/zh-cn/download) 下载安装程序（包含 `npm`）
- pnpm：安装 Node.js 后运行 `npm install -g pnpm@11.1.1`
- Git：前往 [git-scm.com](https://git-scm.com/) 下载

---

### 创建收款钱包

您需要一个区块链钱包地址来接收用户的代币。根据所选网络，按以下步骤操作：

<Tabs>
<TabItem value="TRON" label="TRON（推荐）">

**创建 TronLink 钱包（约 3 分钟）：**

1. 在浏览器中安装 [TronLink 扩展](https://www.tronlink.org/)（支持 Google Chrome 和 Microsoft Edge），或在手机上下载 TronLink App
2. 打开扩展，点击"创建钱包"
3. 设置登录密码（用于解锁钱包，仅本地存储）
4. **重要：** 系统会显示一组助记词（12 个英文单词）——**请抄写在纸上并妥善保管**，以便日后恢复钱包
5. 按提示验证助记词，完成钱包创建
6. 在主界面复制您的钱包地址（以字母 **`T`** 开头，例如 `TXyz1234...`）

将此地址填入 Nile 路由的 `payTo`。测试付款时，买家需要 Nile USDT，以及首次 Permit2 授权所需的资源或测试 TRX。

</TabItem>
<TabItem value="BSC" label="BSC">

**创建 MetaMask 钱包（约 3 分钟）：**

1. 在浏览器中安装 [MetaMask 扩展](https://metamask.io/)（支持 Chrome/Firefox/Edge）
2. 打开扩展，点击"创建新钱包"
3. 设置密码，然后**将助记词（12 个英文单词）抄写在纸上并妥善保管**
4. 按提示验证助记词，完成创建
5. 在主界面复制您的钱包地址（以 **`0x`** 开头，例如 `0xAbc123...`）

配置 BSC 路由时，将此地址填入 `payTo`，并在价格中指定代币合约和以最小单位表示的金额。下文的完整示例使用 Nile 和 Base。

</TabItem>
<TabItem value="BASE" label="Base">

**创建 Base 钱包（约 3 分钟）：**

1. 安装 [Coinbase Wallet](https://www.coinbase.com/wallet) 或 [MetaMask](https://metamask.io/)
2. 创建专用钱包并妥善保存助记词
3. 切换到 Base 主网
4. 复制用于接收 USDC 的 `0x` 钱包地址

将此公开地址填入 `payTo`，收款地址的初始 USDC 余额可以为零。买家持有 USDC 并签署 EIP-3009 授权。

</TabItem>
</Tabs>

> ⚠️ **钱包安全提醒：**
> - 助记词和私钥是您钱包的"总钥匙"——**任何人（包括平台客服）都不应向您索要**
> - 将助记词抄写在纸上，存放在安全的物理位置——不要保存在手机相册或云存储中
> - 测试付款请选择 Nile。Base 示例在主网结算，即使为本教程新建钱包，付款时也会转移真实 USDC。

---

### 配置参数速查

| 配置项 | 说明 | 获取方式 |
|--------|------|----------|
| **TRON 钱包地址** | 以 `T` 开头的钱包地址（您的收款地址） | 从 TronLink 复制 |
| **BSC 钱包地址** | 以 `0x` 开头的钱包地址（您的收款地址） | 从 MetaMask 复制 |
| **Base 钱包地址** | 以 `0x` 开头的钱包地址（您的收款地址） | 从 Coinbase Wallet 或 MetaMask 复制 |
| **Nile 测试资金** | 买家支付 1 枚测试 USDT，首次 Permit2 授权需要资源或测试 TRX。自托管 Facilitator 结算也需要资源或测试 TRX。 | [Nile 水龙头](https://nileex.io/join/getJoinPage) |
| **Base 主网 USDC** | 买家向卖家的 `payTo` 地址支付 1 枚 USDC。 | `eip155:8453` 上的官方 USDC |

**测试网 vs. 主网：**

- **测试网**：使用免费测试代币，不涉及真实资金，适合开发调试。网络标识：`tron:3448148188` / `eip155:97` / `eip155:84532`（Base Sepolia，USDC——上 Base 主网前先在这里测）
- **主网**：涉及真实支付，上线时使用。网络标识：`tron:728126428` / `eip155:56` / Base `eip155:8453`

---

## 第一步：安装 SDK 包

请在包含 `package.json` 的项目目录中安装依赖。如果从一个新建的空目录开始，先运行 `npm init -y`。示例使用 Express 4 和对应的 TypeScript 类型声明。

```bash
pnpm add --save-exact express@4.22.3 @x402/core@2.32.0 @x402/express@2.32.0 @bankofai/x402-tron@2.1.6 @x402/evm@2.32.0 tronweb@6.5.2 ethers@6.17.0
pnpm add -D --allow-build=esbuild tsx@4.22.4 typescript@5.9.3 @types/node@24 @types/express@4.17.25
```

`--allow-build=esbuild` 会写入 pnpm 项目的构建配置，允许 `tsx` 使用的 esbuild 执行安装脚本。该选项仅适用于 pnpm。

请根据服务框架选择对应包（`@x402/express`、`@x402/hono`、`@x402/fastify` 或 `@x402/next`），并使用 `2.32.0` 版本。TRON SDK `2.1.6` 要求 Core 的版本恰好为 `2.32.0`。`@x402/evm` 仅在使用 BSC/Base 路由时需要。

使用 npm 时，两条安装命令分别使用 `npm install --save-exact` 和 `npm install -D`。使用 Yarn 时，分别使用 `yarn add --exact` 和 `yarn add -D`。

业务项目还需自行配置 TronWeb 的 HTTP 依赖覆盖，见[依赖安全](/zh-Hans/x402/sdk-features/#dependency-security)。

升级现有应用时，请同步升级所有官方 `@x402/*` 传输包；若使用 `@x402/core/schemas`，需迁移到 Zod 4，并将 `error.errors` 改为 `error.issues`。详见 [SDK 功能矩阵](/x402/sdk-features/)。

如果开发者想要一个更完整的 client → server → facilitator 例子，可以参考仓库中的 [examples](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript)；应用开发仍应依赖已发布的 npm 包，而不是链接 monorepo 源码。

---

## 第二步：准备配置值

最小接入只需要两个值：

| 配置 | 说明 | 示例 |
|------|------|------|
| `HTTPFacilitatorClient` 构造参数 `url` | 付款验证与结算服务地址 | `https://facilitator.bankofai.io` |
| `payTo` | 所选网络上的收款地址 | TRON：`T...`；BSC/Base：`0x...` |

下面两个 `exact` 路由只需要卖家的公开收款地址（`payTo`）。买家签署付款授权，facilitator 提交结算。

> ⚠️ **安全提醒：** 私钥仅保存在本地环境文件或环境变量中。**切勿将含私钥的文件提交到 Git 或分享给任何人。**

---

## 第三步：创建付费 API 服务器

从下方选择 TRON 或 Base 示例，保存为 `src/server.ts`（如有需要先创建 `src` 目录），然后把 `payTo` 占位值替换为所选网络上的公开收款地址。示例会在监听端口前校验地址，TRON 使用 `tronweb`，Base 使用 `ethers`。

<Tabs>
<TabItem value="TRON" label="TRON">

```typescript
import express from "express";
import { HTTPFacilitatorClient, x402ResourceServer } from "@x402/core/server";
import { x402HTTPResourceServer } from "@x402/core/http";
import { paymentMiddlewareFromHTTPServer } from "@x402/express";
import { TRON_NILE } from "@bankofai/x402-tron";
import { ExactTronScheme } from "@bankofai/x402-tron/exact/server";
import { TronWeb } from "tronweb";

const payTo: string = "T...";
if (
  !payTo.startsWith("T") || !TronWeb.isAddress(payTo) ||
  TronWeb.address.toHex(payTo) === "41" + "0".repeat(40)
) {
  throw new Error("Set payTo to your TRON Base58 receiving address");
}

const server = new x402ResourceServer(
  new HTTPFacilitatorClient({
    timeoutMs: 120_000,
    // 若使用第四步的本机 TRON Facilitator，请改用 http://127.0.0.1:4022。
    url: "https://facilitator.bankofai.io",
  })
);

server.register(TRON_NILE, new ExactTronScheme());

express()
  .disable("etag")
  .all("/credit", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.method !== "GET") {
      res.set("Allow", "GET, OPTIONS").status(req.method === "OPTIONS" ? 204 : 405).end();
      return;
    }
    if (req.get("If-None-Match") !== undefined || req.get("If-Modified-Since") !== undefined) {
      res.status(400).json({ error: "Send an unconditional GET /credit" });
      return;
    }
    next();
  })
  .use(
    paymentMiddlewareFromHTTPServer(
      new x402HTTPResourceServer(server, {
        "GET /credit": {
          accepts: [
            {
              scheme: "exact",
              network: TRON_NILE,
              payTo,
              price: "1 USDT",
            },
          ],
        },
      })
    )
  )
  .get("/credit", (_req, res) =>
    res.json({
      status: "success",
      credit: 1000000,
    })
  )
  .listen(4021, () => console.log("Resource server on http://localhost:4021"));
```

</TabItem>
<TabItem value="BASE" label="Base 主网">

```typescript
import express from "express";
import { HTTPFacilitatorClient, x402ResourceServer } from "@x402/core/server";
import { x402HTTPResourceServer } from "@x402/core/http";
import { paymentMiddlewareFromHTTPServer } from "@x402/express";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import { isAddress, ZeroAddress } from "ethers";

const payTo: string = "0x...";
if (!payTo.startsWith("0x") || !isAddress(payTo) || payTo.toLowerCase() === ZeroAddress) {
  throw new Error("Set payTo to your Base receiving address");
}

const server = new x402ResourceServer(
  new HTTPFacilitatorClient({
    timeoutMs: 120_000,
    // 自托管 Facilitator 需要在 eip155:8453 上支持 exact。
    url: "https://facilitator.bankofai.io",
  })
);

server.register("eip155:8453", new ExactEvmScheme());

express()
  .disable("etag")
  .all("/credit", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.method !== "GET") {
      res.set("Allow", "GET, OPTIONS").status(req.method === "OPTIONS" ? 204 : 405).end();
      return;
    }
    if (req.get("If-None-Match") !== undefined || req.get("If-Modified-Since") !== undefined) {
      res.status(400).json({ error: "Send an unconditional GET /credit" });
      return;
    }
    next();
  })
  .use(
    paymentMiddlewareFromHTTPServer(
      new x402HTTPResourceServer(server, {
        "GET /credit": {
          accepts: [
            {
              scheme: "exact",
              network: "eip155:8453",
              payTo,
              price: "1 USDC",
            },
          ],
        },
      })
    )
  )
  .get("/credit", (_req, res) =>
    res.json({
      status: "success",
      credit: 1000000,
    })
  )
  .listen(4021, () => console.log("Resource server on http://localhost:4021"));
```

</TabItem>
</Tabs>

**关键配置参数：**

| 参数 | 说明 | 示例 |
|------|------|--------|
| `payTo` | 您的收款钱包地址 | TRON：`T...`；Base：`0x...` |
| `accepts[].price` | 每次请求价格——这是**配置**字段；SDK 会把它转换成链路上的 `amount` + `asset`（以及 `extra`） | TRON：`"1 USDT"`；Base：`"1 USDC"` |
| `accepts[].network` | 使用的网络 | TRON Nile：`tron:3448148188`；Base 主网：`eip155:8453` |
| `accepts[].scheme` | 付款方式 | `"exact"` |
| `routes` | `"METHOD /path"` → `{ accepts }` 的映射 | `"GET /credit"` |

TRON 示例中的 `"1 USDT"` 会使用 Permit2。Base 示例的官方 USDC 报价省略 `extra.assetTransferMethod`，EVM `exact` 客户端默认使用 EIP-3009。若通过 `{ asset, amount, extra }` 为自定义代币定价，请按代币最小单位填写正整数金额，并根据合约能力设置 `price.extra.assetTransferMethod`。在 TRON 上，价格通过校验后，若路由还指定了 `accepts[].extra.assetTransferMethod`，以该字段为准。详见 [TRON 转账方式](/zh-Hans/x402/core-concepts/network-and-token-support/#tron-exact-transfer-method)。

这两个路由的代币都只有六位小数，配置价格时最多写六位。使用这里的 `exact` 方案时，TRON 的价格解析器会拒绝 `"0.0010009 USDT"`，Base 的解析器会把 `"0.0010009 USDC"` 截断为 `"1000"` 个最小单位，即 0.001 USDC。请核对 `PAYMENT-REQUIRED` 中实际返回的 `accepts[].amount`。

每次付费请求 `GET /credit` 都应取得当次的业务响应。示例发送 `Cache-Control: no-store`。请求带有 `If-None-Match` 或 `If-Modified-Since` 时，路由在要求付款前直接返回 HTTP `400`。如果沿用 Express 的默认缓存行为，就可能在响应为 `304 Not Modified`、正文为空时仍然发起结算。 查看报价请发送未付款的 GET。示例在进入支付流程前对 HEAD 返回 HTTP `405`。Core 默认会将 HEAD 匹配到对应的 GET 付费路由；带有效付款授权的 HEAD 可能完成结算，而 Express 不会返回业务正文。

首次以未付款的普通 GET 请求 `/credit` 时，中间件返回 HTTP `402` 和报价。买家签署付款授权并重发请求。在上面两个 `exact` 路由中，Express 会在验证通过后执行业务处理函数，并缓冲业务响应。如果状态码小于 `400`（包括 `302` 重定向），中间件会先请求结算，再发送响应。如果处理函数返回 `4xx` 或 `5xx`，中间件会跳过结算，返回业务错误。

示例处理函数返回固定的 `credit` 值。如果把它改成直接写入账户余额，随后发生的结算失败不会回滚已经写入的余额。实际发放额度时，可先记录待结算订单，确认结算后再给每笔订单入账一次。

---

## 第四步：接入结算服务（Facilitator）

### 什么是 Facilitator？

Facilitator 是一个**自动结算服务**：当有人为您的 API 付款时，Facilitator 验证付款是否真实并将其结算到链上，确保资金到达您的收款钱包。您在第三步构建的 server 仅通过 `HTTPFacilitatorClient` 指向 Facilitator——它不自行结算。

如果启动时请求 `/supported` 超时或返回空的 `kinds` 数组，Express 仍可能开始监听。首次访问受保护资源的 GET 请求会报告初始化失败，下次访问会重试。如果 `kinds` 非空，但缺少路由需要的网络与方案组合，启动校验会以退出码 1 结束进程。确认 Facilitator 支持所配置的路由后再重启。

### 两种接入方式，如何选择？

| | 官方 Facilitator（推荐） | 自托管 Facilitator |
|---|---|---|
| **是否需要维护** | 否——官方托管 | 是——您自行运行 |
| **卖家是否需要提供结算签名账户** | 否 | 是（用于链上结算） |
| **难度** | 低（配置服务地址即可） | 中（运行示例 facilitator） |
| **适合** | 快速部署、大多数用户 | 需要完全掌控结算钱包、RPC 节点与注册的网络/方案 |

<Tabs>
<TabItem value="official" label="✅ 官方 Facilitator（推荐）">

官方托管的 Facilitator 服务**无需维护基础设施**。完整步骤请参见 [官方 Facilitator](../core-concepts/OfficialFacilitator.md)。

#### 4.1 配置服务端点

第三步的两个示例都已使用 `https://facilitator.bankofai.io`。测试普通付款可直接进入第五步。官方服务允许每个 IP 每分钟匿名调用 `/verify` 和 `/settle` 各 10 次。需要提高限额或查询卖家收款记录时，请完成 4.2 和 4.3。

若要赞助 Nile USDT 授权所需的链上资源，请配置已获识别的 API Key，在卖家路由声明赞助扩展，并在买家客户端注册该扩展。第三步示例使用常规的 Permit2 授权流程。[Nile USDT 赞助配置](/zh-Hans/x402/sdk-features/#extensions)。

#### 4.2 申请 API Key

1. 在浏览器中打开[管理后台](https://admin-facilitator.bankofai.io)，使用钱包登录
2. 在 Dashboard 上点击 **"Create API Key"**
3. 确认后，在 Dashboard 点击 **View** 查看并复制您的 API Key

配置 API Key 后，官方服务允许**每个 API Key 每分钟 `/verify` 与 `/settle` 各 1,000 次**。

#### 4.3 将 API Key 接入您的 server

服务端通过 `X-API-KEY` 请求头调用 Facilitator。部署时由密钥管理系统设置 `FACILITATOR_API_KEY`。本地测试请在 Bash 中执行下行命令，在提示出现后粘贴 Key，按回车，再从同一终端启动服务端。

```bash
IFS= read -r -s -p 'Facilitator API key: ' FACILITATOR_API_KEY && export FACILITATOR_API_KEY && printf '\n'
```

将第三步创建 `server` 的代码替换为以下内容，再注册对应网络的方案。

```typescript
const apiKey = process.env.FACILITATOR_API_KEY?.trim();
if (!apiKey) throw new Error("Set FACILITATOR_API_KEY before starting the server");

const apiKeyHeaders = { "X-API-KEY": apiKey };
const server = new x402ResourceServer(
  new HTTPFacilitatorClient({
    timeoutMs: 120_000,
    url: "https://facilitator.bankofai.io",
    createAuthHeaders: async () => ({
      verify: apiKeyHeaders,
      settle: apiKeyHeaders,
      supported: apiKeyHeaders,
    }),
  }),
);
```

> **Key 刷新与重试：** 新建或删除 Key 在 Facilitator 下一次成功刷新缓存后才生效（内置生产配置每 5 秒刷新，各进程独立维护）。缓存仍有效时，未识别的 Key 按匿名请求处理，成功调用不代表认证成功。在缓存过期且无法刷新时，对带 Key 的验证和结算请求返回 `503 api_key_auth_unavailable`。请保留认证头并退避重试，详见[认证可用性说明](../../core-concepts/facilitator#api-key-缓存与认证不可用)。

> ⚠️ **安全提醒：** API Key 是服务凭据——**像密码一样保管，切勿提交到 Git**。

> ✅ **完成！** 官方 Facilitator 已配置——**无需启动本地服务**。直接进入第五步测试。

</TabItem>
<TabItem value="selfhost" label="自托管 Facilitator">

本例的 TRON `exact` 支付没有 Facilitator 服务费。它运行示例 facilitator（`examples/typescript/facilitator/basic`），通过 HTTP 暴露 `/verify`、`/settle`、`/supported`，并按付款的 `network` 字段分发。

仓库自带的 `facilitator/basic` 示例只注册 TRON 网络。BSC 和 Base 卖家可使用官方服务，也可部署独立的 `x402-facilitator`。独立服务的生产配置已在 BSC 主网、BSC 测试网、Base 主网和 Base Sepolia 启用 `exact`。部署后，用 `GET /supported` 确认服务实际注册的方案和网络。[独立 Facilitator 部署说明](/zh-Hans/x402/core-concepts/facilitator/)

> ⚠️ **安全提醒——请先阅读：**
> - 自托管 Facilitator 使用您的钱包提交链上结算交易——**此钱包应与您的收款钱包分开**
> - 为示例的 TRON 结算钱包准备能量和带宽，或足够支付链上费用的 TRX。
> - 若在 `.env-exact` 中配置测试私钥，请仅将该文件保存在本机，并排除在版本控制之外。

#### 4.1 自托管 Facilitator 的工作原理

在 v2.1.6 的源码中打开 `examples/typescript/facilitator/basic/src/index.ts`，用下方代码替换现有的 `const facilitator = …` 声明。原示例的异常钩子会把包含付款签名的整个上下文写入日志。

```typescript
function settlementReference({ accepted, payload }: PaymentPayload) {
  const auth = payload.permit2Authorization;
  if (typeof auth !== "object" || auth === null ||
      !("nonce" in auth) || typeof auth.nonce !== "string" || !/^0x[0-9a-f]{64}$/i.test(auth.nonce) ||
      !("from" in auth) || typeof auth.from !== "string" || !/^0x[0-9a-f]{40}$/i.test(auth.from)) {
    return { network: accepted.network };
  }
  return { network: accepted.network, asset: accepted.asset, payer: auth.from, nonce: auth.nonce };
}

const facilitator = new x402Facilitator()
  .onBeforeSettle(async ({ paymentPayload }) => {
    console.info("[settle] before", settlementReference(paymentPayload));
  })
  .onAfterSettle(async ({ paymentPayload, result }) => {
    console.info("[settle] result", {
      ...settlementReference(paymentPayload),
      success: result.success,
      transaction: result.transaction,
    });
  })
  .onSettleFailure(async ({ paymentPayload }) => {
    console.error("[settle] exception", settlementReference(paymentPayload));
  });
```

只要结算机制返回结果，Core 就会调用 `onAfterSettle`，其中也包括 `success: false`。请查看 `success` 判断结果，并保留返回的交易 ID 以便对账。若结算机制抛出异常，Core 会调用 `onSettleFailure`。

在同一文件末尾，用下方代码替换现有的 `app.listen(…)`，使本机测试只监听 IPv4 回环地址。保留文件中已有的 `/verify`、`/settle` 和 `/supported` 处理函数。

```typescript
app.listen(PORT, "127.0.0.1", () => {
  console.log(`Facilitator on http://127.0.0.1:${PORT}  (tron=${tron})`);
});
```

对每个 TRON 网络，`registerTron` 都会解析 Agent Wallet，用 `createFacilitatorTronSigner(wallet, { network, apiKey })` 创建签名器，并注册 `ExactTronScheme`。采用环境变量凭据时，由 Agent Wallet 读取测试私钥。

#### 4.2 启动 Facilitator

在 x402 仓库的 `v2.1.6` 源码中，从 `examples/typescript` 目录运行以下命令。首次启动需要先构建工作区中的 TRON 包并准备环境文件。[示例源码与安装说明](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript)。

```bash
pnpm install --frozen-lockfile
pnpm --filter @bankofai/x402-tron --filter @bankofai/x402-tron-extensions build
test -e .env-exact || cp .env-exact.example .env-exact
```

本机测试时，在第三步 TRON 示例的 `HTTPFacilitatorClient` 构造函数中传入 `url: "http://127.0.0.1:4022"`。

从 `examples/typescript` 目录启动示例，使用 Nile 专用结算钱包。Agent Wallet 会优先选用钱包配置中的钱包，然后才会尝试环境变量。

- **已有 Agent Wallet 配置。** 在该配置中将测试钱包选为活动钱包，删除 `.env-exact` 中的 `AGENT_WALLET_PRIVATE_KEY` 占位行，然后运行 `FACILITATOR_PORT=4022 pnpm dev:facilitator`。
- **在 `.env-exact` 中配置测试私钥。** 将文件中的 `AGENT_WALLET_PRIVATE_KEY` 设为测试钱包的私钥。以下命令为本次启动指定空钱包目录，并清除该进程继承的签名凭据，使示例从文件读取测试私钥。

```bash
nile_wallet_dir=$(mktemp -d) &&
  env -u AGENT_WALLET_PRIVATE_KEY -u AGENT_WALLET_MNEMONIC \
    FACILITATOR_PORT=4022 AGENT_WALLET_DIR="$nile_wallet_dir" pnpm dev:facilitator
```

**启动成功后，应看到类似输出：**

```
[tron] facilitator registered tron:3448148188 (T…)
[tron] facilitator registered tron:2494104990 (T…)
[tron] facilitator registered tron:728126428 (T…)
Facilitator on http://127.0.0.1:4022  (tron=true)
```

付款前，核对启动日志中 `tron:3448148188` 一行的地址是否与 Nile 专用结算钱包一致。示例也会尝试注册 Shasta 和主网，同一私钥在这三个网络上对应相同的地址。若 Nile 地址不符，请停止进程并检查钱包配置。核对无误后，保持服务运行，继续第五步。

</TabItem>
</Tabs>

---

## 第五步：启动并测试您的 API

### 5.1 启动 API 服务器

在 API 项目目录中启动服务。如果选择了带认证的接入方式，请在运行 API 的终端设置 `FACILITATOR_API_KEY`。如果使用自托管方式，请让 Facilitator 在另一个终端持续运行。

```bash
pnpm exec tsx src/server.ts
```

使用 npm 时运行 `npm exec -- tsx src/server.ts`，使用 Yarn 时运行 `yarn tsx src/server.ts`。

**启动成功后，应看到：**

```
Resource server on http://localhost:4021
```

这条日志表示 Express 已开始监听端口。下一步检查受保护路由能否返回报价。

### 5.2 测试未付款访问（应被拒绝）

另开一个 Bash 终端，发送未付款请求。

```bash
curl -i http://localhost:4021/credit
```

预期 HTTP 状态码为 `402`，JSON 响应体为 `{"error":"Payment required"}`。在 API 项目目录中运行以下命令，检查状态码，并验证 `PAYMENT-REQUIRED` 中的 v2 报价格式。使用 Yarn Plug’n’Play 的项目请以 `yarn node` 开头，以便加载项目依赖。

```bash
node --input-type=module <<'JS'
import { decodePaymentRequiredHeader } from "@x402/core/http";
import { PaymentRequiredV2Schema } from "@x402/core/schemas";

const response = await fetch("http://localhost:4021/credit", { redirect: "manual" });
if (response.status !== 402) throw new Error(`Expected HTTP 402, got ${response.status}`);
if (response.headers.has("PAYMENT-RESPONSE") || response.headers.has("X-PAYMENT-RESPONSE")) {
  throw new Error("Unpaid GET /credit returned a settlement receipt. Check the original request before paying.");
}
const header = response.headers.get("PAYMENT-REQUIRED");
if (!header) throw new Error("Missing PAYMENT-REQUIRED header");
const offer = PaymentRequiredV2Schema.parse(decodePaymentRequiredHeader(header));
console.log(JSON.stringify(offer.accepts, null, 2));
JS
```

付款测试前，请将 `payTo` 与钱包显示的收款地址核对，并确认 `scheme`、`network`、`asset` 和 `amount` 符合预期。v2 报价结构只要求 `payTo` 为非空字符串。连接出错、状态码不符、首次响应已带结算回执、缺少报价或报价未通过 v2 结构校验时，命令都会以非零状态退出。

### 5.3 测试完整付款流程

Nile 路由可以直接使用[买家快速入门](./quickstart-for-human.md)中的客户端访问 `http://localhost:4021/credit`。Base 主网路由需要使用已在 `eip155:8453` 注册 `exact` 的 EVM 客户端，买家钱包需持有 USDC。如果准备用 0.001 USDC 测试，请先[修改并核对主网报价](#5-确认并做小额真实测试)，再运行客户端。使用 Nile 时，买家客户端会打印结算回执中的交易 ID。两种路由的 `/credit` 业务响应体如下。

```json
{ "status": "success", "credit": 1000000 }
```

---

## 故障排查

| 问题 | 原因 | 解决方案 |
|---------|-------|----------|
| `Failed to fetch` / connection refused | facilitator 或 server 未运行 | 先启动 facilitator，再运行您的 API server 入口文件 |
| 客户端选不出付款选项 | 客户端选择的网络或代币与 server 公布的选项不匹配 | 检查 server 的 `accepts`（网络 + 代币），例如 `TRON_NILE` + `USDT` |
| `No network/scheme registered for x402 version: 2 …` | 客户端选择的网络没有注册的 scheme | 确保 client 注册了目标网络，例如 `TRON_NILE` |
| 余额或授权额度错误 | 买家缺少报价指定的代币，或 Nile USDT 的 Permit2 额度不足。 | 在报价指定的网络上核对买家余额。Nile 客户端可用资源或测试 TRX 提交首次授权。Base USDC 示例使用 EIP-3009，无需 Permit2 授权。 |
| Facilitator 请求超时（HTTP `502`） | Express 在设定的 120 秒内未收到完整的 Facilitator 响应。TRON SDK 默认最多用 90 秒等待交易打包。 | 检查是哪一步超时。若为 `/settle`，先用原交易 ID 或授权信息核对付款结果，再决定是否重试。 |

在默认 Express 路由上，即使 Facilitator 返回 `429` 或 `503`，买家也可能收到 HTTP `402`。验证错误见 `PAYMENT-REQUIRED` 解码后的 `error`，结算错误见 `PAYMENT-RESPONSE` 解码后的 `errorReason`。若 `/verify` 被限流，解码后的 `error` 为 `Facilitator verify failed (429): {"error":"rate_limit_exceeded"}`。买家收到的响应中没有 Facilitator 的 `Retry-After` 头。`/settle` 返回 `503 api_key_auth_unavailable` 时，失败回执可能同时省略 `network` 和 `transaction`。请用原授权核对请求。服务在写入结算记录前执行鉴权和限流检查，因此这些检查拒绝的请求没有付款记录。

若 Facilitator 的结算结果为 `settlement_pending` 且带有非空 `transaction`，Core 2.32.0 会用同一份已签载荷再调用一次 `/settle`。两次调用各有自己的 120 秒超时。排查时可用原 nonce 关联两次调用；买家无需为这次重试重新签名。

买家收到第二次调用的结果。独立版 Facilitator v2.3.7 在同一进程内找到原卖家的 TRON 待确认交易后，即使 Permit2 nonce 已消耗，也只核对原交易回执。请保留原付款载荷、结算条件和卖家身份。若重试落到其他进程或原进程已重启，可能收到 `permit2_nonce_consumed` 和空 `transaction`。用原网络和 nonce 查询 `/payments`，或查结算日志。核对原交易后再决定是否请买家重新付款。

TRON `/settle` 若返回 `503 settlement_store_unavailable`，Core 不会自动重试该错误。先核对原交易并遵循 Facilitator 的 `Retry-After: 15`。即使本次响应没有交易 ID、付款列表也未新增记录，之前的尝试仍可能已广播。[重试条件](/zh-Hans/x402/core-concepts/facilitator/#facilitator-237)

---

## 在主网运行

在测试网充分验证后，只需几步即可上线并接受真实付款：

### 1. 将 client 和 server 指向主网

- 买家脚本中，将导入的 `TRON_NILE` 替换为 `TRON_MAINNET`，设置 `const network = TRON_MAINNET`。将 `expectedAsset` 改为主网 USDT（`TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t`），并将 `X402_EXPECTED_PAY_TO` 设为卖家的主网收款地址。将测试用的 `EnvWalletProvider` 替换为 [SDK 指南中的指定钱包选择示例](/zh-Hans/Agent-Wallet/Developer/SDK-Guide/#resolve-a-wallet)。向 `resolveWalletProvider` 传入 `{ network }`，按钱包 ID 选择已配置的主网付款钱包，付款前核对地址。钱包解析、签名器配置、方案注册、回执校验和交易输出都会使用 `network`。
- TRON 资源服务端导入 `TRON_MAINNET`，在 `server.register()` 和 `accepts[].network` 两处使用它，并将 `payTo` 设为主网收款地址。

Base 示例已经使用主网。

### 2. 设置可靠的 EVM RPC

独立 Facilitator 从 `src/network.ts` 读取 RPC 端点。要使用私有 RPC 节点，请修改该网络配置表并重新构建服务。部署 YAML 用于选择网络和支付方案。BSC 主网使用 `bsc-dataseed.bnbchain.org` 作为主节点，查询回执时可回退至 `bsc-dataseed-public.bnbchain.org`。Base 主网使用 `mainnet.base.org`。如果自行构建 signer，请在该 signer 上配置 RPC 连接。[Facilitator v2.3.7 网络配置表](https://github.com/BofAI/x402-facilitator/blob/v2.3.7/src/network.ts)

### 3.（自托管）将 Facilitator 切换到主网

主网使用独立 Facilitator 服务和专用结算钱包。将 API 端口的访问范围限定为资源服务器。两个进程直接运行在同一台主机时，将 `server.host` 设为 `127.0.0.1`。分开部署时，使用私有网络，并用防火墙只放行资源服务器对该端口的访问。服务默认接受匿名请求。[自托管 Facilitator 部署说明](/zh-Hans/x402/core-concepts/facilitator/)

将上述内部地址传给 `HTTPFacilitatorClient` 构造函数的 `url` 参数，通过 `GET /supported` 确认目标网络支持 `exact`。使用 TRON 主网时，为结算钱包准备能量或 TRX，并配置自己的 TronGrid API Key。

### 4.（官方 Facilitator）无需本地改动

若使用官方 facilitator，保持 `HTTPFacilitatorClient` 的 `url` 为 `https://facilitator.bankofai.io`，并继续使用您的 `FACILITATOR_API_KEY`。请将路由的 `network`、方案注册和 `payTo` 一起切换到目标主网。

### 5. 确认并做小额真实测试

第三步的路由在 **TRON 收取 1 USDT，在 Base 收取 1 USDC**。在测试网验证付款、收款和错误处理后，先核对主网报价再签名。

1. 要用 0.001 枚代币测试，将 `/credit` 路由的 `accepts[].price` 改为 `"0.001 USDT"`（TRON 主网）或 `"0.001 USDC"`（Base 主网），然后重启资源服务器以加载新价格。
2. 按第 5.2 步发送未付款的 `GET /credit` 并解码 `PAYMENT-REQUIRED`。在准备支付的报价中，核对 `network` 是否为目标主网、`asset` 是否为目标代币合约、`payTo` 是否为自己的收款地址。同时核对转账方式，TRON USDT 使用 Permit2，Base USDC 默认使用 EIP-3009。两种代币都是六位小数，本次测试的 `amount` 应为 `"1000"`。若仍为 `"1000000"`，实际报价仍是 1 枚代币。
3. 在买家端加入[小额付款策略](#small-payment-policy)，再发起一次付款请求。在对应网络的区块浏览器查询交易，并确认收款钱包到账。[TronScan](https://tronscan.org) · [BaseScan](https://basescan.org)
4. 将路由设为正式价格，重启资源服务器，再次核对未付款请求返回的报价后开放 API。

#### 在买家端限定本次报价 {#small-payment-policy}

自动付款客户端会重新请求 `/credit`。在买家进程里将 `X402_EXPECTED_PAY_TO` 设为第三步配置的卖家收款地址。使用 TRON 买家快速入门时，沿用已有的策略，将 `network` 改为 `TRON_MAINNET`、`expectedAsset` 改为下方的主网 USDT 地址，并将本次测试的 `expectedAmount` 设为 `"1000"`。如果客户端还没有报价策略，将下面的 `import` 放在文件顶部，其余代码放在创建 `client` 之后、调用 `fetchWithPay` 之前。

示例使用 TRON 主网 USDT。测试 Base 主网 USDC 时，将 `expectedNetwork` 改为 `eip155:8453`，`expectedAsset` 改为 `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`，并将 `X402_EXPECTED_PAY_TO` 设为 Base 路由的收款地址。这两种资产在 SDK 中的默认转账方式分别是 TRON USDT 的 Permit2 和 Base USDC 的 EIP-3009。报价可省略转账方式，显式指定时必须与所选路由一致。对于 Base 主网 USDC，买家还要核对报价中的 EIP-712 签名域。`extra.name` 必须为 `"USD Coin"`，`extra.version` 必须为字符串 `"2"`。SDK 会使用这两个值签署授权。

本次测试使用第 3 步的默认 `authorization` 流程，买家只接受未指定流程或显式指定该流程的报价。Base 的 `upfront` 报价会在业务处理前结算。买家接受的授权时长为 30 至 300 秒，既为签名和网络传输预留时间，也限制授权的有效期。

```typescript
import { PaymentRequiredV2Schema } from "@x402/core/schemas";

const expectedNetwork = "tron:728126428";
const minAuthorizationSeconds = 30;
const maxAuthorizationSeconds = 300;
const expectedAsset = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t";
const expectedMethod = expectedNetwork.startsWith("tron:") ? "permit2" : "eip3009";
const expectedPayTo = process.env.X402_EXPECTED_PAY_TO?.trim();
if (!expectedPayTo) throw new Error("Set X402_EXPECTED_PAY_TO to the seller's payout address");

function sameAddress(value: unknown, expected: string): boolean {
  if (typeof value !== "string") return false;
  return expectedNetwork.startsWith("eip155:")
    ? value.toLowerCase() === expected.toLowerCase()
    : value === expected;
}

client.onBeforePaymentCreation(async ({ paymentRequired }) => {
  if (!PaymentRequiredV2Schema.safeParse(paymentRequired).success) {
    return { abort: true, reason: "Invalid v2 PAYMENT-REQUIRED header" };
  }
});
client.registerPolicy((_version, offers) => offers.filter(offer =>
  offer.scheme === "exact" &&
  offer.network === expectedNetwork &&
  (offer.extra?.paymentFlow === undefined || offer.extra.paymentFlow === "authorization") &&
  sameAddress(offer.asset, expectedAsset) &&
  sameAddress(offer.payTo, expectedPayTo) &&
  (offer.extra?.assetTransferMethod === undefined || offer.extra.assetTransferMethod === expectedMethod) &&
  (expectedMethod !== "eip3009" || (offer.extra?.name === "USD Coin" && offer.extra.version === "2")) &&
  offer.amount === "1000" &&
  Number.isSafeInteger(offer.maxTimeoutSeconds) &&
  offer.maxTimeoutSeconds >= minAuthorizationSeconds &&
  offer.maxTimeoutSeconds <= maxAuthorizationSeconds
));
```

---

## 下一步

- TRON 批量付款的 2.1.6 示例服务默认定时领取并结算。启用协作退款需要配置该通道的 `receiverAuthorizerSigner`。要自动退款，请在已有的 `manager.start({...})` 调用中同时设置大于零的 `refundIntervalSecs` 和 `selectRefundChannels` 回调，让回调返回符合业务退款条件的通道。管理器运行期间再次调用 `start()` 会沿用原配置。[批量结算服务配置](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript/servers/batch-settlement)。
- 如果开发者想要一个更完整的例子，可以参考仓库中的 [examples](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript)，其中包含 client → server → facilitator 循环，以及 `gasfree`、`upto`、`batch-settlement` 场景
- 阅读[核心概念](../core-concepts/http-402.md)了解 x402 协议的工作原理
- 想了解两种 Facilitator 选项的详细配置？参见 [Facilitator 文档](../core-concepts/facilitator.md)
- 从[用户视角](./quickstart-for-human.md)体验调用付费 API，或配置 [AI 代理](./quickstart-for-agent.md)自动调用您的服务

---

## 完成总结

恭喜 🎉！您已完成卖家快速入门。以下是您完成的所有内容：

| 步骤 | 您做了什么 |
|------|----------|
| **前置准备** | 准备所选网络的收款地址 |
| **第一步** | 安装 x402 SDK 包 |
| **第二步** | 准备 facilitator 地址与收款地址 |
| **第三步** | 运行无密钥 Express 资源服务器（带付款保护） |
| **第四步** | 接入 Facilitator（官方或自托管）进行结算 |
| **第五步** | 验证付款保护与完整的 client → server → facilitator 付款流程 |

您的 API 现在已准备好通过 x402 协议接受区块链付款！
