import ThemedImage from '@theme/ThemedImage';

# 完整代码示例

前两个示例分别在 Nile 和 BSC 测试网上发送 TRX 和 BNB。应用构建交易，交给 [Agent Wallet](./SDK-Guide.md) 签名，再广播到对应网络。第三个示例返回 Base USDC 的 x402 `exact` 载荷，其中包含授权及其签名。

所有示例均为 TypeScript——Agent-wallet 3.x 没有 Python SDK（PyPI 上的 `bankofai-agent-wallet` 停留在 2.4.0）。

---

## 前置条件

三个示例都需要 SDK 和签名钱包。

1. 安装 Agent Wallet SDK。[SDK 接入指南](./SDK-Guide.md)
2. 用 CLI 配置钱包（推荐 `wallet_cli`），或为一次性测试钱包设置回退环境变量。[快速开始](../QuickStart.md)

运行转账示例时，给发送地址准备 Nile 测试 TRX 或 BSC 测试网 BNB。向新的 Nile 地址转入测试 TRX 也会激活该地址。Base USDC 示例只签署授权，无需准备测试网资金。[TRON 账户激活](https://developers.tron.network/docs/account#activating-an-account)

:::danger 真金白银操作请勿使用环境变量回退（`AGENT_WALLET_PRIVATE_KEY`）或 `raw_secret`
这两种方式都以明文保存私钥。请仅在完全隔离的测试环境中配合一次性私钥使用。主网操作请使用 `wallet_cli`（或 `privy`）钱包。
:::

---

## TRON 转账

**使用场景**：AI 代理需要在 TRON 网络发起 TRX 转账——比如支付 API 调用费用、归集资金，或完成自动化任务后结算报酬。

**工作原理**：

此示例调用 TronGrid 的 `createtransaction` 构建未签名交易，交给 Agent Wallet 签名，再通过 `broadcasttransaction` 提交已签名交易。

<ThemedImage
  alt="TronGrid 构建 TRX 交易，wallet_cli 在本机签名，TronGrid 接收广播"
  sources={{
    light: '/img/diagrams/agent-wallet-tron-flow.zh.light.svg',
    dark: '/img/diagrams/agent-wallet-tron-flow.zh.svg',
  }}
/>

`raw_secret` 在应用进程内签名，`wallet_cli` 委托本机子进程签名，`privy` 将签名请求发送给 Privy API。Agent Wallet 3.0.0 通过 wallet-cli 4.16.0 的 `tx sign --transaction` 离线签署 TRON 交易。这条签名路径会跳过在线参考区块校验，因此构建交易时应使用所选网络上可信的 TronGrid 节点。

### 安装依赖

这是单签转账示例。代码使用 TronWeb 6.5.2 在签名前核对交易内容和交易 ID，广播前再用签名恢复地址并核对发送方。请使用 Node.js 22.23.4+（22.x）、24.22.1+（24.x）或 26.12.1 及以上版本。

```bash
npm install @bankofai/agent-wallet axios tronweb@6.5.2
```

将示例保存为 `transfer.mts`。在 TypeScript 5.9 的 `Node16` 或 `NodeNext` 模式下，TronWeb 6.5.2 的 ESM 类型声明会触发 `TS2507` 和 `TS2835`。示例用 `createRequire` 加载 CommonJS 入口，并用 `resolution-mode` 选择对应的类型声明，无需跳过依赖类型检查。

### 完整代码

```typescript
import { createRequire } from "node:module";
import { resolveWalletProvider } from "@bankofai/agent-wallet";
import axios from "axios";
import type * as TronWebModule from "tronweb" with { "resolution-mode": "require" };

const { TronWeb, utils }: typeof TronWebModule = createRequire(import.meta.url)("tronweb");

const TRONGRID_API = "https://nile.trongrid.io"; // 必须与下方钱包选择的网络一致
const REQUEST_TIMEOUT_MS = 15_000;

async function transferTRX(
  fromAddress: string,
  toAddress: string,
  amountSun: number // 1 TRX = 1_000_000 SUN
) {
  // 第一步：初始化 Agent-wallet
  const provider = resolveWalletProvider({ network: "tron:3448148188" }); // Nile
  const wallet = await provider.getActiveWallet();

  // 在请求 TronGrid 构建交易前，先在本地核对发送地址
  const walletAddress = await wallet.getAddress();
  if (fromAddress !== walletAddress) {
    throw new Error(`fromAddress 不匹配：预期 ${walletAddress}，实际 ${fromAddress}`);
  }

  // 第二步：通过 TronGrid 构建未签名交易
  if (!Number.isSafeInteger(amountSun) || amountSun <= 0) {
    throw new Error("转账金额必须是以 SUN 为单位的正安全整数");
  }
  const transfer = { owner_address: fromAddress, to_address: toAddress, amount: amountSun };
  const { data: unsignedTx } = await axios.post(
    `${TRONGRID_API}/wallet/createtransaction`,
    { ...transfer, visible: true },
    { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }
  );
  if (!unsignedTx?.txID) {
    throw new Error("构建交易失败：" + JSON.stringify(unsignedTx));
  }
  if (
    !utils.transaction.txCheckWithArgs(unsignedTx, transfer, {}, "TransferContract") ||
    !utils.transaction.txCheck(unsignedTx)
  ) {
    throw new Error("待签名交易与请求的 TRX 转账不符");
  }

  const expiration = unsignedTx.raw_data.expiration;
  if (!Number.isSafeInteger(expiration) || expiration <= Date.now()) {
    throw new Error("交易到期时间缺失、无效或已过期，请重新构建交易。");
  }
  const txID: string = unsignedTx.txID.replace(/^0x/i, "").toLowerCase();
  console.log("未签名 txID：", txID);

  // 第三步：用 Agent-wallet 签名——返回带类型的结果
  const signed = await wallet.signTransaction(structuredClone(unsignedTx));
  if (signed.family !== "tron") {
    throw new Error("签名结果不是 TRON 交易——请检查钱包网络");
  }
  const { txID: signedID, signature } = signed.transaction;
  if (typeof signedID !== "string" || signedID.replace(/^0x/i, "").toLowerCase() !== txID) {
    throw new Error("签名结果中的交易 ID 与已核对的交易不一致");
  }
  if (!Array.isArray(signature) || signature.length !== 1 ||
      typeof signature[0] !== "string" || !/^[0-9a-f]{130}$/i.test(signature[0])) {
    throw new Error("单签转账需要一个 65 字节的 TRON 签名");
  }
  if (TronWeb.address.fromHex(utils.crypto.ecRecover(txID, signature[0])) !== fromAddress) {
    throw new Error("签名与已核对的转账发送方不符");
  }
  if (expiration <= Date.now()) {
    throw new Error("交易在签名期间过期，尚未广播。请重新构建并签名。");
  }
  const signedTx = { ...unsignedTx, txID, signature };

  // 第四步：通过 TronGrid 广播
  let broadcastResult: {
    result?: boolean;
    code?: string;
    txid?: string;
    transaction?: { txID?: string };
  } | null;
  try {
    const response = await axios.post(
      `${TRONGRID_API}/wallet/broadcasttransaction`,
      signedTx,
      { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }
    );
    broadcastResult = response.data;
  } catch {
    throw new Error(`广播结果未知。请先在原网络查询交易 ${signedTx.txID}，再决定是否重试。`);
  }

  if (broadcastResult?.result !== true) {
    const reason = broadcastResult?.code ?? "节点未返回成功确认";
    throw new Error(`节点未确认广播交易 ${signedTx.txID}（${reason}）。重试前请先查询该交易。`);
  }

  for (const reported of [broadcastResult.txid, broadcastResult.transaction?.txID]) {
    if (reported !== undefined &&
        (typeof reported !== "string" || reported.replace(/^0x/i, "").toLowerCase() !== txID)) {
      throw new Error(`节点返回的交易 ID 与本地 ID 不符。重试前请在原网络查询 ${txID}。`);
    }
  }

  console.log("节点已接受广播，txID：", signedTx.txID);
  return signedTx.txID;
}

// 示例调用
transferTRX(
  "YOUR_TRON_ADDRESS",      // 替换成你的钱包地址
  "RECIPIENT_TRON_ADDRESS",    // 替换成收款方地址
  1_000_000              // 1 TRX
).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
```


:::caution 注意事项
- 示例在签名前和广播前都会用本机时间检查 `raw_data.expiration`（毫秒）。如果交易在广播前过期，请重新构建、核对并签名。
- 构建和广播请求各有 15 秒时限。构建失败时，脚本会在签名前退出。广播超时或连接中断时，节点可能已经收到了交易，请按报错中的交易 ID 在原网络查回执再决定是否重试。节点接受广播后，也需查回执才能确认转账成功。
- 测试请使用 Nile 测试网，测试代币从 [Nile Faucet](https://nileex.io/join/getJoinPage) 领取。
- 切换主网：把 `TRONGRID_API` 改为 `https://api.trongrid.io`，`network` 改为 `tron:728126428`。3.x 会拒绝 `tron:nile` / `tron:mainnet` 这类别名。
:::

:::tip `visible: true` 与地址格式
代码传了 `visible: true` 给 TronGrid，这个参数影响 API 期望的地址格式：

- **`visible: true`**：API 接受 **Base58 格式**（标准的 TRON 可读地址，例如 `TNmo...`）
- **`visible: false`（或不传）**：API 接受 **十六进制格式**（例如 `41b9f...`）

示例使用 Base58 地址，与 `visible: true` 保持一致。
:::

---

## EVM 转账（BSC / Ethereum）

本例在 BSC 测试网上转账 BNB。请传入已核对的付款地址、收款地址和金额。如果所选钱包与付款地址不符，脚本会在签名前停止。脚本使用 ethers v6 估算 gas、广播已签名的交易并核对回执。

<ThemedImage
  alt="BSC 测试网 BNB 转账，从查询费用、wallet_cli 本机签名到广播和确认"
  sources={{
    light: '/img/diagrams/agent-wallet-evm-flow.zh.light.svg',
    dark: '/img/diagrams/agent-wallet-evm-flow.zh.svg',
  }}
/>

切换到其他原生代币为 18 位小数的 EVM 网络时，请设置该网络的 `RPC_URL` 和 `CHAIN_ID`。使用 `wallet_cli` 时，还要确认 `wallet-cli networks` 已列出目标网络。例如，wallet-cli 4.16.0 需要先配置 Polygon 才能为其签名。[钱包网络要求](../FAQ.md)。

### 安装依赖

```bash
npm install @bankofai/agent-wallet ethers@6
```

### 完整代码

```typescript
import { resolveWalletProvider } from "@bankofai/agent-wallet";
import { ethers } from "ethers";

const RPC_URL = "https://bsc-testnet-rpc.publicnode.com";
const CHAIN_ID = 97;
const CONFIRMATION_TIMEOUT_MS = 60_000;
const rpc = new ethers.JsonRpcProvider(RPC_URL);

function transactionFees(fees: ethers.FeeData) {
  if (fees.maxFeePerGas != null && fees.maxPriorityFeePerGas != null) {
    return { maxFeePerGas: fees.maxFeePerGas, maxPriorityFeePerGas: fees.maxPriorityFeePerGas };
  }
  if (fees.gasPrice != null) return { gasPrice: fees.gasPrice };
  throw new Error("RPC 未返回可用的 gas 价格");
}

async function transferBNB(expectedFrom: string, toAddress: string, amountBNB: string) {
  const value = ethers.parseEther(amountBNB);
  if (value <= 0n) throw new Error("BNB amount must be positive");

  if ((await rpc.getNetwork()).chainId !== BigInt(CHAIN_ID)) {
    throw new Error("RPC 网络与 CHAIN_ID 不一致");
  }

  const provider = resolveWalletProvider({ network: `eip155:${CHAIN_ID}` });
  const wallet = await provider.getActiveWallet();
  const from = ethers.getAddress(await wallet.getAddress());
  if (from !== ethers.getAddress(expectedFrom)) {
    throw new Error("所选钱包与预期付款地址不一致");
  }
  const transfer = { to: ethers.getAddress(toAddress), value };
  const nonce = await rpc.getTransactionCount(from, "pending");
  const fees = transactionFees(await rpc.getFeeData());
  const gas = await rpc.estimateGas({ from, ...transfer, ...fees });
  const expected = ethers.Transaction.from({
    ...transfer, ...fees, chainId: CHAIN_ID, nonce, gasLimit: gas,
    type: fees.maxFeePerGas != null ? 2 : 0,
  });

  const signed = await wallet.signTransaction({ ...transfer, ...fees, gas, nonce, chainId: CHAIN_ID });
  if (signed.family !== "evm") throw new Error("签名结果不是 EVM 交易");

  const raw = "0x" + signed.rawTransaction;
  const tx = ethers.Transaction.from(raw);
  if (!tx.isSigned() || tx.from !== from || tx.unsignedHash !== expected.unsignedHash) {
    throw new Error("签名交易与已核对的 BNB 转账不一致");
  }
  const txHash = tx.hash;
  console.log("已签名交易哈希：", txHash);
  let submitted: ethers.TransactionResponse;
  try {
    submitted = await rpc.broadcastTransaction(raw);
  } catch {
    throw new Error(`节点未确认广播。重试前请在链 ${CHAIN_ID} 上查询 ${txHash}。`);
  }

  let receipt: ethers.TransactionReceipt | null;
  try {
    receipt = await submitted.wait(1, CONFIRMATION_TIMEOUT_MS);
  } catch (error) {
    if (ethers.isError(error, "CALL_EXCEPTION") && error.receipt?.status === 0) {
      receipt = error.receipt;
    } else if (ethers.isError(error, "TRANSACTION_REPLACED")) {
      throw new Error(`链 ${CHAIN_ID} 上的交易 ${txHash} 已被 ${error.replacement.hash} 替换。重试前请先核对替换交易的回执。`);
    } else if (ethers.isError(error, "TIMEOUT")) {
      throw new Error(`等待确认超时。重试前请在链 ${CHAIN_ID} 上查询 ${txHash}。`);
    } else {
      throw new Error(`回执查询失败。重试前请在链 ${CHAIN_ID} 上查询 ${txHash}。`);
    }
  }
  if (!receipt || receipt.hash.toLowerCase() !== txHash) {
    throw new Error(`未收到与原交易匹配的回执。重试前请在链 ${CHAIN_ID} 上查询 ${txHash}。`);
  }
  if (receipt.status === 0) throw new Error(`链上执行已回滚：${txHash}`);
  if (receipt.status !== 1) throw new Error(`交易结果尚未确认。重试前请查询 ${txHash}。`);

  console.log("已确认，区块号：", receipt.blockNumber);
  return txHash;
}

transferBNB("0xYOUR_SENDER_ADDRESS", "0xYOUR_RECIPIENT_ADDRESS", "0.001") // 替换为已核对的付款和收款地址。
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  })
  .finally(() => rpc.destroy());
```


:::caution 注意事项
- 测试请使用 BSC 测试网（chainId=97），测试代币从 [BSC Faucet](https://testnet.binance.org/faucet-smart) 领取。
- RPC 同时提供两项 EIP-1559 费用时，脚本使用这两项费用。仅提供 `gasPrice` 时使用传统交易。优先费可以为零。
- 同一账户请按顺序发送交易，并发发送时应统一分配 nonce。两个进程可能读到相同的 `pending` nonce。
- 退出码 `0` 表示原交易已获得一次确认，且回执显示执行成功。等待超时后，请先在同一网络查询原交易哈希和发送账户的交易记录，再决定是否重发。
:::

---

## x402 EIP-3009 支付签名

**使用场景**：AI 代理正在访问受 x402 协议保护的付费 API——比如获取实时数据、调用 AI 推理服务，或触发链上操作。服务器返回 HTTP 402，要求代理在获取内容之前提供支付授权。

**工作原理**：

在本例的 EIP-3009 报价中，代理签署 `TransferWithAuthorization` 授权，并随付费请求一起发送。Agent Wallet 将签名交给选定的钱包后端。`wallet_cli` 和 `raw_secret` 在本地签名，`privy` 通过 Privy API 签名。随后由 facilitator 提交获授权的转账。

:::note 该签哪个结构
本例使用 Base USDC 的 `exact` 报价，`extra.assetTransferMethod` 可以省略或设为 `eip3009`。本例只接受默认的授权流程（省略 `extra.paymentFlow` 或设为 `authorization`）。选择 `upfront` 报价会让服务端在执行业务前结算。Agent Wallet 仓库的 `bsc-x402-sign-typed-data.ts` 和 `tron-x402-sign-typed-data.ts` 使用自定义的 `PaymentPermitDetails` 演示钱包如何签署和验证类型化数据。接入 x402 时，请根据选中报价的网络、代币合约和转账方式构造授权。[网络与代币支持](../../x402/core-concepts/network-and-token-support.md)。
:::

<ThemedImage
  alt="wallet_cli 在本机签署 Base USDC 授权，服务端交由 Facilitator 验证和结算"
  sources={{
    light: '/img/diagrams/agent-wallet-x402-permit-flow.zh.light.svg',
    dark: '/img/diagrams/agent-wallet-x402-permit-flow.zh.svg',
  }}
/>

将选中的报价和调用方已确认的付款地址、收款地址、金额传给函数。确认金额用 `bigint` 表示，单位是 USDC 最小单位（1 USDC 为 `1_000_000n`）。函数生成随机 nonce，并根据 `maxTimeoutSeconds` 计算到期时间。

本例仅接受有效时长为 30 至 300 秒的报价。300 秒是买方在本地设置的授权上限。30 秒的下限为签名和发送请求预留时间，因为 `@x402/evm` 2.32.0 的 facilitator 验证授权时要求至少还剩 6 秒。

```bash
npm install @bankofai/agent-wallet @x402/core ethers@6
```

```typescript
import { resolveWalletProvider } from "@bankofai/agent-wallet";
import type { Eip712Capable, Wallet } from "@bankofai/agent-wallet";
import type { PaymentRequirements } from "@x402/core/types";
import { getAddress, isHexString, MaxUint256, ZeroAddress } from "ethers";
import { randomBytes } from "node:crypto";

const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const MIN_AUTHORIZATION_SECONDS = 30;
const MAX_AUTHORIZATION_SECONDS = 300;
const MIN_REMAINING_SECONDS = 6n;

async function signTransferWithAuthorization(
  accepted: PaymentRequirements,
  approved: { from: string; to: string; value: bigint }
) {
  const { scheme, network, asset, payTo, amount, maxTimeoutSeconds, extra } = accepted;
  if (scheme !== "exact" || network !== "eip155:8453" ||
      !isHexString(asset, 20) || getAddress(asset) !== BASE_USDC ||
      (extra?.assetTransferMethod !== undefined && extra.assetTransferMethod !== "eip3009") ||
      extra?.name !== "USD Coin" || extra?.version !== "2") {
    throw new Error("报价须为 Base 主网官方 USDC 的 exact EIP-3009 支付");
  }
  if (extra.paymentFlow !== undefined && extra.paymentFlow !== "authorization") {
    throw new Error("本例只接受 authorization 支付流程");
  }
  if (!isHexString(payTo, 20) || payTo === ZeroAddress) {
    throw new Error("报价中的收款地址须为非零的 20 字节 0x 地址");
  }
  const to = getAddress(payTo);
  if (to !== getAddress(approved.to) || typeof amount !== "string" || !/^[0-9]{1,78}$/.test(amount) ||
      BigInt(amount) !== approved.value || approved.value > MaxUint256) {
    throw new Error("报价中的收款地址或金额与已确认的付款条件不符");
  }
  if (!Number.isSafeInteger(maxTimeoutSeconds) ||
      maxTimeoutSeconds < MIN_AUTHORIZATION_SECONDS || maxTimeoutSeconds > MAX_AUTHORIZATION_SECONDS) {
    throw new Error("报价的有效时长不在买方接受的范围内");
  }
  const expectedPayer = getAddress(approved.from);
  // 初始化 Agent-wallet（EVM 钱包，network 必须与 x402 支付网络匹配）
  // wallet-cli 4.16.0 内置了 Base，且属于 Agent Wallet 3.0.0 支持的 4.x 版本范围。
  const provider = resolveWalletProvider({ network: "eip155:8453" }); // Base 主网
  const wallet = await provider.getActiveWallet();
  const from = getAddress(await wallet.getAddress());
  if (from !== expectedPayer) {
    throw new Error("授权的 from 与当前钱包地址不一致");
  }
  const nowSeconds = () => BigInt(Math.floor(Date.now() / 1000));
  const deadline = nowSeconds() + BigInt(maxTimeoutSeconds);
  const authorization = {
    from, to, value: amount, validAfter: "0", validBefore: deadline.toString(),
    nonce: "0x" + randomBytes(32).toString("hex"),
  };

  // 构建 EIP-712 结构化数据（与 x402 协议规范对齐）
  const typedData = {
    types: {
      EIP712Domain: [
        { name: "name", type: "string" },
        { name: "version", type: "string" },
        { name: "chainId", type: "uint256" },
        { name: "verifyingContract", type: "address" },
      ],
      TransferWithAuthorization: [
        { name: "from", type: "address" },
        { name: "to", type: "address" },
        { name: "value", type: "uint256" },
        { name: "validAfter", type: "uint256" },
        { name: "validBefore", type: "uint256" },
        { name: "nonce", type: "bytes32" },
      ],
    },
    primaryType: "TransferWithAuthorization",
    domain: {
      name: "USD Coin",
      version: "2",
      chainId: 8453,
      verifyingContract: BASE_USDC,
    },
    message: authorization,
  };

  // signTypedData 定义在 Eip712Capable 上，而不在基础的 Wallet 接口上
  if (!("signTypedData" in wallet)) {
    throw new Error("该钱包不支持结构化数据签名");
  }
  const signer = wallet as Wallet & Eip712Capable;

  // 用 Agent-wallet 签名（返回不带 0x 前缀的 hex 签名）
  const signature = await signer.signTypedData(typedData);
  if (deadline - nowSeconds() < MIN_REMAINING_SECONDS) {
    throw new Error("剩余时间不足，无法提交这份授权");
  }
  return { authorization, signature: `0x${signature}` as const };
}
```


:::tip
将选中的完整报价作为 `accepted`，先执行 `const payload = await signTransferWithAuthorization(accepted, approved)`。如果省略 `await`，直接编码 Promise，`payload` 会变成空对象。把 `{ x402Version: 2, resource: offer.resource, accepted, payload }` 传给 `@x402/core/http` 的 `encodePaymentSignatureHeader`，返回值即为重发请求时的 `PAYMENT-SIGNATURE` 请求头。这里的 `offer` 是解码后的 `PAYMENT-REQUIRED`。[HTTP 402 支付请求头](../../x402/core-concepts/http-402.md)。
:::

---

## 更多示例

以下示例位于 Agent Wallet 的 TypeScript 源码目录。两个 `*-sign-and-broadcast` 脚本都会向代码中预设的 `TO_ADDRESS` 发送测试币。运行前请换成自己的测试收款地址，并核对付款地址和金额。

| 示例 | 说明 |
| :--- | :--- |
| `tron-sign-and-broadcast` | 通过 TronGrid 构建 TRX 转账、签名并广播 |
| `bsc-sign-and-broadcast` | 构建、签名并广播 BSC 交易 |
| `wallet-cli-sign` | 通过已配置的 `wallet_cli` 钱包签名 |
| `dual-sign-typed-data-from-private-key` | 用 TRON 和 EVM 签名器签署同一条演示消息（`domain.chainId: 1`）。使用助记词时，两条链会派生出不同的私钥。 |
| `switch-active-wallet` | 切换钱包并将新的默认钱包写入 `wallets_config.json`。脚本退出后仍然生效。 |
| `create-wallet-provider` | 用 `resolveWalletProvider` 解析钱包 Provider |
| `tron-x402-sign-typed-data` | 在 TRON 上签署并验证自定义 `PaymentPermitDetails` 演示消息 |
| `bsc-x402-sign-typed-data` | 在 BSC 上签署并验证自定义 `PaymentPermitDetails` 演示消息 |
| `verify-tron-privy-typed-data` | 先激活 Privy 钱包，再比较钱包地址与从签名恢复的 TRON 地址。使用 TRON 主网时，请将 `domain.chainId` 从 `1` 改为 `728126428`。`Verified: true` 只表示地址一致。 |
| `compare-sign-consistency` | 比较 `raw_secret` 和 Privy 的输出格式。脚本只比较十六进制前缀或 JSON 字段名，签名值不同也可能输出 `consistent: true`。 |

**测试环境变量回退时**，`dual-sign-typed-data-from-private-key` 和 `create-wallet-provider` 都会将 `PRIVATE_KEY` 或 `MNEMONIC` 映射到 SDK 环境变量。配置文件中的钱包仍然优先。要测试一次性密钥，请在测试期间将 `AGENT_WALLET_DIR` 指向空目录。

**验证 Privy 签名时**，请在 `tron-x402-sign-typed-data` 和 `bsc-x402-sign-typed-data` 中将第一次签名调用改为 `await wallet.signTypedData(structuredClone(PAYMENT_PERMIT))`。Privy 适配器会在传入对象上重命名 `primaryType`。后续验签要读取原字段，直接传入原对象可能触发 `InvalidPrimaryTypeError`。

**选择钱包目录时**，注意 `verify-tron-privy-typed-data` 和 `compare-sign-consistency` 默认读取 `/tmp/test-wallet`。请将 `AGENT_WALLET_DIR` 指向保存测试配置的目录。

搭配 wallet-cli 4.16.0 在 Nile 上运行 `wallet-cli-sign` 或 `tron-sign-and-broadcast` 时，先把示例类型化消息的 `domain.chainId` 改为 `3448148188`。两个文件分别写的是 `1` 和 `728126428`，在 Nile 上会收到 `chain_id_mismatch`。`tron-sign-and-broadcast` 还将 `dir` 指定为 `/tmp/test-wallet`。要使用自己配置的钱包目录，请移除这个 `dir` 参数。[已核对的示例源码](https://github.com/BofAI/agent-wallet/tree/902293d3ccd06a82789150f252fee6314dfe81a8/packages/typescript/examples)

:::tip 通过 wallet-cli 完成 TRON 转账
可选的 `signAndBroadcast()` 辅助函数会构建、签名并广播 TRON 转账。`wait: true` 会让 SDK 在广播调用结束后继续轮询状态。使用前请查看 [wallet-cli 4.16.0 广播兼容性](./SDK-Guide.md#tron-broadcast-compatibility)。主网（`tron:728126428`）需要显式传入 `confirmMainnet: true`。
:::

---

## 下一步

- 喜欢敲命令？ → [CLI 命令行手册](./CLI-Reference.md)
- 要开发应用？ → [SDK 接入指南](./SDK-Guide.md)
- 了解 x402 与 Agent-wallet 如何配合 → [x402 简介](../../x402/index.md)
- 查看常见问题 → [FAQ](../FAQ.md)
