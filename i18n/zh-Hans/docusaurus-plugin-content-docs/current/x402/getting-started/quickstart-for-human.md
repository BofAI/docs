---
title: '用户快速入门'
description: '使用官方 Core 与 TRON SDK 构建 x402 付款客户端。'
---

# 用户快速入门

## 本指南面向谁？

本指南面向希望**通过代码调用 x402 保护的 API 并自动完成付款**的开发者。完成后，您将拥有一个可工作的 TypeScript 脚本：它能检测 402 响应、为访问付费、并获取受保护的内容——全程无需手动操作。

> **测试网优先：** 本指南默认使用测试网，您可以安全地完成每一步而不花费真实资金。

:::info SDK（仅 TypeScript）
BANK OF AI 的 TRON SDK 使用 TypeScript。TRON 机制以 `@bankofai/x402-tron` 发布，运行在官方 `@x402/*` Core 与 HTTP 包之上。本指南展示如何直接集成已发布的 npm 包。
:::

---

## 前置准备

### 首先：私钥安全

> 🔴 **私钥安全警告——开始前请阅读：**
>
> - 您的**私钥**可以为本例的单密钥测试账户签署交易。任何获得私钥的人都可以动用该账户的资金。
> - 本指南要求您配置私钥。请严格遵守以下规则：
>   1. **切勿**将私钥直接写在代码文件中
>   2. **切勿**将含私钥的文件提交到 Git 或推送到 GitHub
>   3. **切勿**通过消息应用、邮件或聊天发送私钥
>   4. 在本示例中，请按第二步的提示隐藏输入私钥。
>   5. 测试时请创建一个**专用测试钱包**，仅持有少量测试代币——切勿使用持有真实资产的钱包

### 开始前清单

- [ ] 已安装 **Node.js 24.22.1+（24.x）或 26.12.1+**。下文命令使用 pnpm 11.1.1。
- [ ] 已创建专用**测试钱包**（见下文）
- [ ] 已领取测试代币（免费）
- [ ] 有一个目标 x402 保护的 API URL（例如按[卖家快速入门](./quickstart-for-sellers.md)启动的 `/credit` 接口）

### 创建测试钱包并领取测试代币

**创建测试钱包：**

1. 安装 [TronLink 浏览器扩展](https://www.tronlink.org/) 或手机 App
2. 点击"创建钱包"，设置密码，并**将助记词抄写在纸上并妥善保管**
3. 创建后，复制您的钱包地址（以 `T` 开头）

**领取免费测试代币：**

1. 前往 [Nile 测试网水龙头](https://nileex.io/join/getJoinPage)
2. 粘贴您的 TRON 测试钱包地址，领取测试 TRX 和测试 USDT
3. 在 TronLink 切换到"Nile 测试网"并确认余额

**导出私钥：**

1. 在 TronLink 中，前往 设置 → 账户管理 → 导出私钥
2. 输入密码确认
3. 复制 64 位十六进制字符串——下一步将用到

> 本例按 `1 USDT` 收费。如果当前 USDT 授权额度为零，客户端会先广播一笔独立交易，将 Permit2 的 USDT 额度设为最大值（`MaxUint256`）。钱包需要能量和带宽，或用测试 TRX 支付这笔交易的费用。1 USDT 报价只限定本次付款金额。

---

## 第一步：安装 SDK 包

在包含 `package.json` 的项目目录中安装以下依赖。如果从一个新建的空目录开始，先运行 `npm init -y`。

```bash
pnpm add --save-exact @bankofai/agent-wallet@3.0.0 @x402/core@2.32.0 @x402/fetch@2.32.0 @bankofai/x402-tron@2.1.6
pnpm add -D --allow-build=esbuild tsx@4.22.4 typescript@5.9.3 @types/node@24
```

`--allow-build=esbuild` 会写入 pnpm 项目的构建配置，允许 `tsx` 使用的 esbuild 执行安装脚本。该选项仅适用于 pnpm。

使用 npm 时，两条安装命令分别使用 `npm install --save-exact` 和 `npm install -D`。使用 Yarn 时，分别使用 `yarn add --exact` 和 `yarn add -D`。 TRON SDK `2.1.6` 要求 Core 的版本恰好为 `2.32.0`。

业务项目还需自行配置 TronWeb 的 HTTP 依赖覆盖，见[依赖安全](/zh-Hans/x402/sdk-features/#dependency-security)。

升级现有应用时，请同步升级所有官方 `@x402/*` 传输包；若使用 `@x402/core/schemas`，需迁移到 Zod 4，并将 `error.errors` 改为 `error.issues`。详见 [SDK 功能矩阵](/x402/sdk-features/)。

:::info 付款钱包的选择
本例使用 Agent Wallet 3.0.0 的 `EnvWalletProvider`，只传入第二步输入的测试私钥。机器上已配置的默认钱包或环境中已有的助记词都不会改变付款账户。如果应用需要使用配置中的指定钱包，请参考 [SDK 钱包选择示例](../../Agent-Wallet/Developer/SDK-Guide.md#resolve-a-wallet)。
:::

---

## 第二步：配置付款钱包和收款地址 {#第二步配置私钥}

在 Bash 中运行以下命令（Windows 用户请使用 WSL 中的 Bash）。看到提示后，粘贴 Nile 测试钱包的私钥并按回车。Bash 会隐藏输入，私钥也不会写入命令历史。后续请在同一个 Bash 会话中运行客户端。

```bash
IFS= read -r -s -p 'Nile private key: ' AGENT_WALLET_PRIVATE_KEY && export AGENT_WALLET_PRIVATE_KEY && printf '\n'
```

请从卖家的钱包或自己的服务配置中确认 Nile 收款地址，以 `T` 开头的 Base58 格式输入。买家会在签名前用它核对报价。

```bash
IFS= read -r -p 'Seller Nile receiving address: ' X402_EXPECTED_PAY_TO && export X402_EXPECTED_PAY_TO
```

> 本例在 Nile（`tron:3448148188`）上注册 `exact` 方案。第三步的 `network` 常量指定买家使用的 TRON 网络。

如有 TronGrid API Key，可在运行脚本的终端中设置。下一步的代码会将它传给 signer。

```bash
IFS= read -r -s -p 'TronGrid API key: ' TRON_GRID_API_KEY && export TRON_GRID_API_KEY && printf '\n'
```

> ⚠️ **安全提醒：** 私钥仅保存在环境变量或安全的密钥管理系统中。**切勿将含私钥的文件提交到 Git 或分享给任何人。**

---

## 第三步：编写并运行客户端代码

将下面的 Node.js 客户端保存为 `src/index.ts`，按需创建 `src` 目录。客户端收到 HTTP `402` 后先检查 v2 报价格式并核对支付条件，再签署付款授权并重新请求 `/credit`。首次响应已带结算回执时，客户端会在签名前停止，即使状态码为 `402` 且同时附有新报价。它使用 `redirect: "manual"`，以便直接读取重定向响应中可能附带的结算回执。

本例买家只选择显式指定 Permit2 或省略转账方式的 Nile USDT 报价。省略时，SDK 按代币注册表使用 Permit2。买家接受的 `maxTimeoutSeconds` 为 30 至 300 秒，示例服务端默认为 300 秒。TRON SDK 在构建 Permit2 授权时就确定了截止时间。如果首次付款需要先在链上授权 USDT，等待确认的时间也计入有效期。客户端在发送已签名的付款请求前检查有效期是否还剩至少 6 秒。Facilitator 收到请求后也会核对这个截止时间。

```typescript
import { EnvWalletProvider, type Wallet, type Eip712Capable } from "@bankofai/agent-wallet";
import { x402Client } from "@x402/core/client";
import { PaymentRequiredV2Schema } from "@x402/core/schemas";
import { decodePaymentRequiredHeader, decodePaymentResponseHeader, decodePaymentSignatureHeader } from "@x402/core/http";
import { wrapFetchWithPayment } from "@x402/fetch";
import { createClientTronSigner, normalizeAddressForSigning, tronNetworksEqual, TRON_NILE } from "@bankofai/x402-tron";
import { ExactTronScheme } from "@bankofai/x402-tron/exact/client";

function supportsTypedData(wallet: Wallet): wallet is Wallet & Eip712Capable {
  return "signTypedData" in wallet && typeof wallet.signTypedData === "function";
}

function matchesPayer(payer: unknown, address: string): boolean {
  if (typeof payer !== "string") return false;
  try {
    return normalizeAddressForSigning(payer) === normalizeAddressForSigning(address);
  } catch {
    return false;
  }
}

function settlementHeader(headers: Headers): string | null {
  const current = headers.get("PAYMENT-RESPONSE");
  if (current) return current;
  return headers.get("X-PAYMENT-RESPONSE") ?? current;
}

function transactionId(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const digits = value.replace(/^0x/i, "");
  return /^[0-9a-f]{64}$/i.test(digits) && !/^0+$/.test(digits) ? value : undefined;
}

async function main() {
  const network = TRON_NILE;
  const expectedAsset = "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf";
  const expectedAmount = "1000000";
  const minAuthorizationSeconds = 30;
  const maxAuthorizationSeconds = 300;
  const expectedPayTo = process.env.X402_EXPECTED_PAY_TO?.trim();
  if (!expectedPayTo) throw new Error("Set X402_EXPECTED_PAY_TO to the seller's payout address");
  const provider = new EnvWalletProvider({
    network,
    env: { AGENT_WALLET_PRIVATE_KEY: process.env.AGENT_WALLET_PRIVATE_KEY },
  });
  const wallet = await provider.getActiveWallet();
  if (!supportsTypedData(wallet)) {
    throw new Error("The selected wallet must support typed-data signing");
  }
  let approvalTxId: string | undefined;
  const signer = await createClientTronSigner({
    getAddress: () => wallet.getAddress(),
    signTypedData: data => wallet.signTypedData(data),
    async signTransaction(transaction) {
      const signed = await wallet.signTransaction(transaction);
      if (signed.family === "tron") approvalTxId = transactionId(signed.transaction.txID);
      return signed;
    },
  }, {
    network,
    apiKey: process.env.TRON_GRID_API_KEY,
  });
  const client = new x402Client();
  client.register(network, new ExactTronScheme(signer));
  client.onBeforePaymentCreation(async ({ paymentRequired }) => {
    if (!PaymentRequiredV2Schema.safeParse(paymentRequired).success) {
      return { abort: true, reason: "Invalid v2 PAYMENT-REQUIRED header" };
    }
  });
  client.registerPolicy((_version, offers) => offers.filter(offer =>
    offer.scheme === "exact" && offer.network === network &&
    (offer.extra?.paymentFlow === undefined || offer.extra.paymentFlow === "authorization") &&
    (offer.extra?.assetTransferMethod === undefined || offer.extra.assetTransferMethod === "permit2") &&
    offer.asset === expectedAsset && offer.payTo === expectedPayTo &&
    offer.amount === expectedAmount &&
    Number.isSafeInteger(offer.maxTimeoutSeconds) &&
    offer.maxTimeoutSeconds >= minAuthorizationSeconds &&
    offer.maxTimeoutSeconds <= maxAuthorizationSeconds
  ));
  let authorizationReference: string | undefined;
  let signedResponseHeader: string | null = null;

  function unconfirmed(message: string) {
    const details = [message];
    if (approvalTxId) {
      details.push(`The wallet signed Permit2 approval ${approvalTxId} on ${network}. Check its receipt and the token allowance.`);
    }
    if (authorizationReference) {
      details.push(`The client attempted the paid request (${authorizationReference}). Check the original request with the provider before paying again.`);
    }
    return new Error(details.join("\n"));
  }

  function readReceipt(header: string) {
    try {
      return decodePaymentResponseHeader(header);
    } catch {
      throw unconfirmed("Invalid PAYMENT-RESPONSE on GET /credit");
    }
  }

  function describeReceipt(header: string): string {
    try {
      const receipt = decodePaymentResponseHeader(header);
      const id = transactionId(receipt.transaction);
      const chain = typeof receipt.network === "string" ? ` on ${receipt.network}` : "";
      const reference = id ? ` for ${id}${chain}` : "";
      const reason = typeof receipt.errorReason === "string" ? ` (${receipt.errorReason})` : "";
      return `Received receipt${reference}${reason}`;
    } catch {
      return "Invalid PAYMENT-RESPONSE on GET /credit";
    }
  }

  const fetchWithPay = wrapFetchWithPayment(async (input, init) => {
    const request = new Request(input, init);
    const signature = request.headers.get("PAYMENT-SIGNATURE");
    if (signature) {
      const { accepted, payload } = decodePaymentSignatureHeader(signature);
      const auth = payload.permit2Authorization;
      if (!auth || typeof auth !== "object" ||
          !("from" in auth) || typeof auth.from !== "string" ||
          !("nonce" in auth) || typeof auth.nonce !== "string" ||
          !("deadline" in auth) || typeof auth.deadline !== "string" || !/^[0-9]+$/.test(auth.deadline)) {
        throw new Error("Missing Permit2 authorization details. No paid request was sent.");
      }
      if (BigInt(auth.deadline) < BigInt(Math.floor(Date.now() / 1000) + 6)) {
        throw new Error("Permit2 authorization has fewer than 6 seconds left. No paid request was sent.");
      }
      const query = new URLSearchParams({
        network: accepted.network, asset: accepted.asset, payer: auth.from, nonce: auth.nonce,
      });
      authorizationReference = `/payments?${query}`;
    }
    const response = await fetch(request);
    const header = settlementHeader(response.headers);
    if (!signature && header !== null) {
      throw new Error(`${describeReceipt(header)} without a payment authorization from this run. GET /credit returned HTTP ${response.status}. Check the original request with the provider.`);
    }
    if (signature) signedResponseHeader = header;
    return response;
  }, client);

  let response: Response;
  try {
    response = await fetchWithPay("http://localhost:4021/credit", { redirect: "manual" });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!authorizationReference && !approvalTxId) throw error;
    const detail = signedResponseHeader ? `. ${describeReceipt(signedResponseHeader)}` : "";
    throw unconfirmed(message + detail);
  }
  const header = settlementHeader(response.headers);
  if (!header) {
    if (response.ok) throw unconfirmed("Missing PAYMENT-RESPONSE on GET /credit");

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
    throw unconfirmed(`GET /credit returned HTTP ${response.status}${detail}`);
  }

  const receipt = readReceipt(header);
  const txId = transactionId(receipt.transaction);
  const sameNetwork = typeof receipt.network === "string" && tronNetworksEqual(receipt.network, network);
  if (txId && sameNetwork) {
    const hash = txId.replace(/^0x/i, "").toLowerCase();
    if (approvalTxId && hash === approvalTxId.replace(/^0x/i, "").toLowerCase()) {
      throw unconfirmed(`Receipt references this wallet's Permit2 approval ${txId} on ${network}. The payment still needs confirmation`);
    }
    if (receipt.payer !== undefined && !matchesPayer(receipt.payer, signer.address)) {
      throw unconfirmed(`Receipt for ${txId} on ${network} identifies a different or invalid payer`);
    }
  }
  if (receipt.success === false) {
    const reason = typeof receipt.errorReason === "string" ? receipt.errorReason : "Settlement failed";
    const failure = `GET /credit returned HTTP ${response.status} (${reason})`;
    if (txId && sameNetwork) {
      throw unconfirmed(`${failure}. Check transaction ${txId} on ${network}`);
    }
    const candidate = txId ? `. ${describeReceipt(header)}` : "";
    throw unconfirmed(failure + candidate);
  }
  if (!sameNetwork || receipt.success !== true) {
    const detail = sameNetwork ? "Invalid receipt success flag" : `Expected a receipt for ${network}`;
    throw unconfirmed(`${detail}. ${describeReceipt(header)}`);
  }
  if (!txId) {
    throw unconfirmed(`Invalid transaction ID in the settlement receipt for ${network}`);
  }
  if (receipt.amount !== undefined && (
    typeof receipt.amount !== "string" || !/^[0-9]+$/.test(receipt.amount) ||
    BigInt(receipt.amount) !== BigInt(expectedAmount)
  )) {
    throw unconfirmed(`Receipt for ${txId} on ${network} reports an invalid or different settlement amount`);
  }
  if (!response.ok) {
    throw new Error(
      `Settlement receipt reports success for ${txId} on ${network}. GET /credit returned HTTP ${response.status}. Contact the provider with this transaction ID. Do not pay again.`
    );
  }
  let credit: unknown;
  try {
    credit = await response.json();
  } catch {
    throw new Error(
      `Settlement receipt reports success for ${txId} on ${network}. The /credit body could not be read as JSON. Contact the provider with this transaction ID. Do not pay again.`
    );
  }
  if (
    typeof credit !== "object" || credit === null ||
    !("status" in credit) || credit.status !== "success" ||
    !("credit" in credit) || credit.credit !== 1_000_000
  ) {
    throw new Error(
      `Settlement receipt reports success for ${txId} on ${network}. GET /credit did not return the expected credit payload. Contact the provider with this transaction ID. Do not pay again.`
    );
  }
  console.log(`Transaction on ${network}: ${txId}`);
  console.log(JSON.stringify(credit));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
```

示例优先读取非空的 `PAYMENT-RESPONSE`，也识别兼容标头 `X-PAYMENT-RESPONSE`。若回执中的交易 ID 是本次钱包签署的 Permit2 授权交易，示例会保留原付款的 nonce，供服务方核对实际结算。

结算结果待确认时，请把错误信息中的原付款授权信息交给卖家。使用 BANK OF AI 托管或独立部署的 Facilitator 时，卖家可通过报错中的 `/payments` 路径，按网络、资产、付款人和 nonce 查询这笔 Nile USDT 付款。使用 SDK 的本地 `facilitator/basic` 示例时，卖家可在指南配置的 `[settle] result` 日志中，按相同的网络、资产、付款人和 nonce 找到该次授权，查看对应的交易 ID（如有）。拿到交易 ID 后，请先在 Nile 上核对回执，再决定是否重新付款。查不到付款记录时，结果仍待核实。[Facilitator 支付记录查询](/zh-Hans/x402/core-concepts/facilitator/#支付记录查询)

### 运行 client

首先确保资源服务器 + facilitator 正在运行（参见[卖家快速入门](./quickstart-for-sellers.md)），然后用同一组环境变量运行您的客户端应用：

```bash
pnpm exec tsx src/index.ts
```

使用 npm 时运行 `npm exec -- tsx src/index.ts`，使用 Yarn 时运行 `yarn tsx src/index.ts`。

**预期输出：**

```
Transaction on tron:3448148188: <回执中的交易 ID>
{"status":"success","credit":1000000}
```

> 第一行显示 `exact` 成功结算回执对应的网络和交易 ID，第二行是 `/credit` 的业务响应。请在输出所示网络的浏览器中查询该 ID，核对代币、收款地址和金额。[Nile TronScan](https://nile.tronscan.org) · [主网 TronScan](https://tronscan.org)

示例处理函数固定返回 `credit: 1000000`，没有维护账户积分余额。实际支付的代币金额见付款报价。接入其他接口时，请按该接口约定的响应格式检查交付结果。

> 要将 TRON 示例切换到主网，请在付款前按卖家指南切换网络和钱包。[主网配置步骤](/zh-Hans/x402/getting-started/quickstart-for-sellers/#在主网运行)

:::caution 默认资产和自定义代币的单笔付款上限
自 SDK 1.1.0 起，客户端默认只接受默认资产，并在运行 selector 前执行 `$1` 的单笔限额。卖家示例在 Nile 上收取 `1 USDT`，正好符合上限。如需把默认资产的上限提高到 `$5`，在 `main()` 中创建客户端后、发出请求前加入下面这行。

```typescript
client.setSpendControls({ maxAmountPerPayment: "$5" });
```

即使提高上限，本例仍然只接受向指定卖家支付 1 枚 Nile USDT 的报价。若约定了其他价格，请同时按代币最小单位更新 `expectedAmount`。[小额付款策略](/zh-Hans/x402/getting-started/quickstart-for-sellers/#small-payment-policy)

要用 Nile USDD 等非默认代币付款，须将网络和代币合约地址加入 `allowedAssets`，并按照约定的代币和价格设置 `expectedAsset`、`expectedAmount`。全局美元限额只适用于默认资产。要限制该代币的单笔付款金额，还须以代币最小单位设置 `allowedAssets[].maxAmountPerPayment`。参见 [Nile USDD 的 Permit2 配置示例](/zh-Hans/x402/sdk-features/#client-功能)。
:::

---

## 第四步：错误排查

| 问题 | 原因 | 解决方案 |
|---------|-------|----------|
| `filtered out by policies` | 通过消费限额检查的报价均与买家配置不符。 | 核对卖家的收款地址、代币和价格。此次请求尚未签署付款授权。 |
| `different settlement amount` | `exact` 回执给出的最小单位金额无效或与本次授权不符。 | 保存交易 ID，核对链上转账金额和原报价。该回执字段可省略。 |
| `different or invalid payer` | 回执中的 `payer` 无效或与本次签名地址不符。 | 保留交易 ID，请服务方核对付款人和原请求。 |
| `without a payment authorization from this run` | 首次请求就返回了结算回执，本次调用没有创建付款授权。 | 保存回执中的交易 ID，向服务方核对它属于哪次付款。 |
| `resolve_wallet could not find a wallet source in config or env` | 测试私钥未设置或为空 | 在运行该客户端的 Bash 会话中重新执行第二步。 |
| `Missing PAYMENT-RESPONSE on GET /credit` | 接口返回了 HTTP 成功状态，但响应中缺少结算回执 | 再次发起付款请求前，请先检查路由的付款中间件和服务端日志。 |
| `Settlement receipt reports success` | 端点返回了成功结算回执，但资源请求失败、正文无法解析为 JSON，或返回的 `credit` 字段与约定不符。 | 保留原交易 ID，联系服务方补交付。 |
| `HTTP 402 (api_key_auth_unavailable)` | 卖家的 Express 路由收到 Facilitator 的 API Key 缓存错误。 | 卖家应保留 API Key 并检查 Facilitator。若客户端已签名，请把错误信息里的查询路径交给卖家。Facilitator 遇到此缓存错误时，会在写入结算记录前返回。 |
| `HTTP 402 (settlement_pending)` | 结算交易已广播，正在等待确认。 | 用报错中的交易 ID 在所示网络查询原交易。确认原交易结果后，再决定是否需要重新付款。 |
| `HTTP 402 (permit2_nonce_consumed)` 或 `HTTP 402 (settlement_store_unavailable)` | 原授权已使用，或 Facilitator 暂时无法处理结算。 | 将报错中的 `/payments` 查询条件和已有交易 ID 提供给卖家。[核对原结算](/zh-Hans/x402/core-concepts/facilitator/#facilitator-237)后再决定是否重新付款。 |
| `insufficient_funds` | Nile 钱包中报价所需的测试 USDT 不足 | 核对当前地址的 Nile USDT 余额和报价金额。 |
| `No network/scheme registered for x402 version: 2 …` | 服务端的报价与客户端已注册的方案和网络不匹配。 | 确认 `accepts` 包含配置的 `network` 上的 `exact` 方案，并核对客户端是否注册了相同的网络和方案。 |
| `HTTP 412 (permit2_allowance_required)` | Facilitator 核验时，代币授予 Permit2 的额度不足以支付本次报价。 | 在报价指定的网络上，核对付款钱包对该代币授予 Permit2 的链上额度。本指南的 Nile 自付资源示例还需核对授权交易回执及可用的能量、带宽或测试 TRX。 |
| `fewer than 6 seconds left` | 等待额度授权或钱包签名后，Permit2 付款有效期已不足 6 秒。客户端在发送付款前停止。 | 若报错中有额度授权交易 ID，请先在 Nile 核对回执和 USDT 额度，再重新获取报价。 |
| `The wallet signed Permit2 approval` | 钱包已签署额度授权交易。若报错还包含 `/payments` 查询路径，说明客户端也尝试发送了已签名的 `/credit` 请求。 | 用授权交易 ID 查询回执并核对当前额度。若报错中还有付款查询路径，重试前应请卖家用该路径核实原付款结果。 |
| `trc20_approval_client_extension_not_registered` | 路由声明了 TRON 授权代付，但示例客户端只注册了支付方案。 | 安装 `@bankofai/x402-tron-extensions@2.1.6`，请求前用 `client.registerExtension` 注册 `createTrc20ApprovalResourceSponsoringClientExtension(signer)`。[扩展配置](/zh-Hans/x402/sdk-features/#extensions) |
| `approval_reset_required`（TRON） | 该代币的 Permit2 授权额度非零但不足，默认的 `zero-first` 策略不会直接覆写 | 先把该代币的 Permit2 授权额度重置为 `0` 再重试——SDK 不会自动插入 `approve(0)` |
| `approval_asset_unsupported`（TRON） | 该代币不属于已知 Permit2 资产，也没有为它配置授权策略 | 用 `createTrc20ApprovalPolicy` 为其配置策略，或改用受支持的代币付款 |
| `http response body too large: limit 1048576 bytes` | `402` 响应体超过 1 MiB，客户端打印了 SDK 的错误消息。 | 若已发出签名请求，且回执带有交易 ID，请在回执指明的网络核对原交易。没有 ID 时，请先与服务方核对原请求再决定是否付款。 |
| 连接中断或超时 | 首次请求和携带付款授权的请求都可能断开。 | 如果客户端提示已创建付款授权，先向服务方核对原请求的结算状态，再决定是否付款。 |

---

## 完成总结

通过本指南，您：

- **创建了测试钱包**并领取了测试代币，理解了私钥安全的重要性
- **安装了 SDK** 并将私钥配置为环境变量（而非写在代码中）
- **编写并运行了**自动付款客户端代码
- **理解了完整流程**：SDK 检测 402 → 签署授权 → 付款 → 获取内容

---

## 下一步

- 阅读[核心概念](../core-concepts/http-402.md)深入了解 x402 协议
- 查看[网络与代币支持](../core-concepts/network-and-token-support.md)了解支持的代币与网络
- 想构建自己的付费 API？参见[卖家快速入门](./quickstart-for-sellers.md)

---

## 参考资料

- [x402 npm 包](https://www.npmjs.com/package/@bankofai/x402-tron) —— 应用开发应优先安装的发布包
- [fetch client example](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript/clients/fetch) —— 如果开发者想要一个更完整的 client 例子，可以参考 examples
- [Agent Wallet](https://github.com/BofAI/agent-wallet) —— SDK 使用的密钥托管
