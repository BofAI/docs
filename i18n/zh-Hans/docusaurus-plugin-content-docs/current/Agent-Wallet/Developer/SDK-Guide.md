# SDK 接入指南

你已经用 CLI 在命令行里签过名了。现在你想在自己的代码里调用签名——比如 MCP Server、自动化脚本、AI 代理工作流。

这一页就教你怎么做。读完后，你就能用 `@bankofai/agent-wallet` 3.x TypeScript SDK 解析钱包、读取地址，并签名交易和 EIP-712 / TIP-712 结构化数据。

:::tip 第一次来？
可按[快速开始](../QuickStart.md)创建钱包。将 SDK 和 CLI 指向同一钱包目录，即可共用 `wallets_config.json`。使用默认目录时请取消设置 `AGENT_WALLET_DIR`。在 3.0.0 中，显式设为空字符串会使 CLI 使用当前工作目录，SDK 则使用 `~/.agent-wallet`。
:::

:::note Python SDK
Agent-wallet 3.x 只提供 TypeScript。PyPI 上的 Python 包 `bankofai-agent-wallet` 停留在 2.4.0，沿用 2.x 模型（`local_secure`、主密码、`sign_message`），不支持 `wallet_cli` 类型，也不返回本文介绍的 3.x 签名结果。
:::

---

## 第一步：安装

### SDK 版本要求 {#sdk-version-requirements}

截至 2026-11-26，npm 已发布 **3.0.0** 和 **3.1.0-beta.1**。参见 [npm 发布标签](https://registry.npmjs.org/@bankofai%2fagent-wallet)。

| 版本 | 获取方式 | SDK 声明的 Node.js 版本 | SDK 使用的 Zod |
| :--- | :--- | :--- | :--- |
| `3.0.0` | npm `latest` | `>=18.0.0` | `^3.22.0` |
| `3.1.0-beta.1` | npm `beta` | `^22.23.4 \|\| ^24.22.1 \|\| >=26.12.1` | `^4.6.6` |
| `3.1.0` | 已合入 `main`，待发布到 npm | `^22.23.4 \|\| ^24.22.1 \|\| >=26.12.1` | `^4.6.6` |

搭配 wallet-cli 4.16.0 时，请使用表中 3.1 对应的 Node.js 安全更新版本。Agent Wallet 3.1 通过当前 Node.js 运行 wallet-cli 的 JavaScript 入口时，会检查完整版本。版本不符合要求或为预发布版时返回 `unsupported_runtime`。从 `PATH` 调用可执行文件时，由该文件使用自己的运行环境。Agent Wallet 3.0.0 对 JavaScript 入口的检查要求 Node.js 20+。

安装前先查看当前运行环境。

```bash
node -v
```

:::tip 安装 / 升级 Node.js

推荐使用 [nvm](https://github.com/nvm-sh/nvm) 管理 Node.js 版本：

```bash
# 安装 nvm（已安装可跳过）
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# 重新加载 shell 配置
source ~/.bashrc   # 或 source ~/.zshrc

# 安装并切换到当前的 Node.js LTS
nvm install --lts
nvm use --lts
```

也可以直接从 [nodejs.org](https://nodejs.org) 下载 **LTS** 安装包。

:::

**安装 SDK**

```bash
npm install @bankofai/agent-wallet
```

该包同时提供 ESM 和 CommonJS 构建。使用 Agent Wallet 3.0.0 和 TypeScript 5.9 的 `module: "Node16"` 时，在 CommonJS 文件中静态导入可能会报 `TS1479`。3.0.0 的三个公开入口都向 TypeScript 提供 ESM 类型声明。可以在异步函数内动态导入，例如 `const { resolveWallet } = await import("@bankofai/agent-wallet")`，也可以在 ESM 源文件（`.mts`）中静态导入。

`wallet_cli` 签名后端和 `/integrations/wallet-cli` 中的 TRON 辅助函数都要调用 wallet-cli。可以在项目中安装下面的可选 peer 依赖，也可以提供兼容的 CLI 可执行文件。

```bash
npm install '@tron-walletcli/wallet-cli@^4.13.0'
```

使用 `require()` 加载 Agent Wallet 3.0.0 或 3.1.0-beta.1 时，CommonJS 构建无法自动找到项目内安装的 wallet-cli。如果 `PATH` 中也没有兼容版本，请在项目根目录执行以下命令，再从同一个终端启动应用。以下路径适用于 wallet-cli 4.16.0。

```bash
export AGENT_WALLET_WALLET_CLI_PATH="$(npm root)/@tron-walletcli/wallet-cli/dist/index.js"
```

### SDK 集成升级到 3.1 {#upgrade-sdk-to-31}

如需测试已发布的预览版，可以安装 Agent Wallet 和用于编写自定义 Schema 的 Zod。

```bash
npm install @bankofai/agent-wallet@3.1.0-beta.1 'zod@^4.6.6'
```

如果应用为 `WalletCliClient.run(..., { dataSchema, ... })` 提供了自定义 `dataSchema`，请使用 Zod 4 构造它。对于字符串键的记录，使用 `z.record(z.string(), z.unknown())`。`run()` 将 Schema 解析后的结果放在 `result.data`。CLI 返回成功但数据未通过校验时，会抛出 `WalletCliExecutionError`，其 `code` 为 `"contract_mismatch"`。核心签名方法 `signTransaction()`、`signTypedData()` 和 `wallets_config.json` 格式沿用 3.0 的契约。

3.1 的根入口、`/advanced` 和 `/integrations/wallet-cli` 都为 ESM 与 CommonJS 提供匹配的 TypeScript 声明。更新后的依赖使用 viem `^2.54.2`，本次核对的源码锁文件将 `ws` 解析为 **8.21.0**。

如需试用已合入的 3.1.0 源码，请在对应检出的 `packages/typescript` 中执行 `pnpm install --frozen-lockfile`，然后执行 `pnpm build`。该源码也将 Vitest 工具链升级到 **4.1.12**，并配置了 pnpm 依赖覆盖。参见 [已核对的源码](https://github.com/BofAI/agent-wallet/tree/902293d3ccd06a82789150f252fee6314dfe81a8/packages/typescript)。

---

## 第二步：选择私钥来源

`resolveWalletProvider()` 和 `resolveWallet()` 按以下顺序选择钱包来源。

1. **钱包配置（推荐）。** 如果钱包目录（`dir` 参数 → `AGENT_WALLET_DIR` → `~/.agent-wallet`）中的 `wallets_config.json` 至少包含一个钱包，就使用 `ConfigWalletProvider`。它支持 CLI 能创建的所有钱包类型：`wallet_cli`、`privy` 和 `raw_secret`。
2. **环境变量回退。** 配置文件不存在或钱包列表为空时，SDK 使用 `EnvWalletProvider`。如果文件无法读取或配置无效，SDK 会报错。

配置中可以保存 `wallet_cli` 密码或 Privy 应用密钥的值，也可以保存获取凭据的脚本路径。使用脚本时，`wallet_cli` 每次签名都会读取密码。Privy 则在 SDK 创建签名器时读取应用密钥。同一个 `ConfigWalletProvider` 会为相同的钱包 ID 和网络复用签名器。更换 Privy 应用密钥后，请重新创建 provider 并获取新的签名器。

### 环境变量回退 {#environment-variable-fallback}

在隔离测试环境中，只设置下列两种凭据之一。CI 可从作业的密钥配置注入该变量。本地测试时，在 Bash 提示符下输入测试凭据，并从同一终端启动应用。

**一次性测试私钥**

```bash
IFS= read -r -s -p 'Test private key: ' AGENT_WALLET_PRIVATE_KEY && export AGENT_WALLET_PRIVATE_KEY && printf '\n'
```

**测试钱包助记词**

```bash
IFS= read -r -s -p 'Test wallet mnemonic: ' AGENT_WALLET_MNEMONIC && export AGENT_WALLET_MNEMONIC && printf '\n'
```

:::danger 明文私钥
这种方式以明文从环境变量读取私钥。只能在完全隔离的测试环境中配合一次性私钥使用。同时设置两个变量会报错。
:::

### 环境变量一览

| 变量 | 用途 | 使用方 |
| :--- | :--- | :--- |
| `AGENT_WALLET_DIR` | 钱包目录（默认 `~/.agent-wallet`） | 钱包配置 |
| `AGENT_WALLET_WALLET_CLI_PATH` | 指定可执行文件或 JavaScript 入口。默认客户端优先使用此路径，ESM 构建还会查找已安装的 peer 包，最后在 `PATH` 中查找 `wallet-cli`。 | `wallet_cli` 钱包和 TRON CLI 辅助函数 |
| `AGENT_WALLET_PRIVATE_KEY` | 明文私钥（hex） | 环境变量回退——二选一 |
| `AGENT_WALLET_MNEMONIC` | 明文助记词 | 环境变量回退——二选一 |
| `AGENT_WALLET_MNEMONIC_ACCOUNT_INDEX` | `AGENT_WALLET_MNEMONIC` 的地址索引。使用 `0` 至 `2147483647` 之间的十进制整数，默认 `0`。 | 环境变量回退 |

只有当钱包配置中没有任何钱包时，才会读取环境变量回退。2.x 的 `TRON_PRIVATE_KEY`、`TRON_MNEMONIC`、`TRON_ACCOUNT_INDEX` 和 `AGENT_WALLET_PASSWORD` 已不再读取。

---

## 使用示例

### 网络

所有 `network` 参数都只接受精确的规范 CAIP-2 字符串：`eip155:<chainId>`（如 `eip155:1`、`eip155:56`、`eip155:97`）或 `tron:<chainId>`（`tron:728126428` 主网、`tron:3448148188` Nile、`tron:2494104990` Shasta）。`tron:nile`、`tron:mainnet` 等别名、裸 `tron` / `eip155`、十六进制 TRON id，以及大小写或空白变体都会抛出 `NetworkError`。

链 ID 必须由 1 至 32 位十进制数字组成，首位为 `1` 至 `9`。例如，`eip155:1` 有效，`eip155:01` 和 `tron:0` 会触发 `NetworkError`。

`raw_secret`、环境变量回退和 `wallet_cli` 钱包**必须**提供网络——它决定使用 EVM 还是 TRON 签名器（对于助记词，还决定派生路径 `m/44'/60'/0'/0/{index}` 或 `m/44'/195'/0'/0/{index}`）。`privy` 钱包可以省略。

用 `wallet-cli networks -o json` 查看当前安装实际支持的网络。`wallet_cli` 需要匹配网络标识、链族和链 ID。其 EVM 链 ID 最大为 `9007199254740991`，超过上限会先触发 `NetworkError`。 例如，wallet-cli 从 4.14.0 起内置了 Base 主网 `eip155:8453` 和 Base Sepolia `eip155:84532`。已安装版本未列出所选网络时，适配器会返回 `network_mismatch`。

### 解析钱包 {#resolve-a-wallet}

如果应用接受默认钱包或环境变量回退，可使用 `resolveWallet({ network })`。当 `wallets` 非空时，SDK 按 `active_wallet` 指定的 ID 选择钱包。该字段缺失、为 `null` 或空字符串时，SDK 选取第一个条目。如果指定的 ID 已不存在，SDK 会抛出 `WalletNotFoundError`。

```typescript
import { resolveWallet } from "@bankofai/agent-wallet";

const wallet = await resolveWallet({ network: "tron:3448148188" });
console.log(await wallet.getAddress());
```

如果操作必须使用指定的钱包 ID，先检查 provider 类型。在环境变量回退模式下，传给 `resolveWallet()` 的 `walletId` 会被忽略。下面的示例要求配置中存在 `agent_small`，并明确选用 BSC 测试网。

```typescript
import { ConfigWalletProvider, resolveWalletProvider } from "@bankofai/agent-wallet";

const provider = resolveWalletProvider({ network: "eip155:97" });
if (!(provider instanceof ConfigWalletProvider)) {
  throw new Error("Configure agent_small in Agent Wallet first");
}
const wallet = await provider.getWallet("agent_small");
console.log(await wallet.getAddress());
```

这两个解析函数都接受 `dir`，可用于指定 Agent Wallet 配置目录。

### `Wallet` 接口

```typescript
import type { TransactionPayload, SignedTransactionArtifact } from "@bankofai/agent-wallet";

interface Wallet {
  getAddress(): Promise<string>;
  signTransaction(payload: TransactionPayload, options?: SignOptions): Promise<SignedTransactionArtifact>;
}

interface Eip712Capable {
  signTypedData(data: Record<string, unknown>, options?: SignOptions): Promise<string>;
}

type SignOptions = {
  authorizationSignature?: string; // 作为 privy-authorization-signature 转发给 Privy
  signal?: AbortSignal;            // 取消 wallet-cli 签名子进程
};
```

- `signTransaction` 返回带类型的结果：`{ family: "evm", rawTransaction }`（hex，**不带** `0x`）或 `{ family: "tron", transaction }`（附带 `txID` 和 `signature` 的交易对象）。请根据 `family` 分支处理，不要去解析字符串。
- `signTypedData` 返回**不带** `0x` 前缀的 hex 签名。它定义在单独的 `Eip712Capable` 接口上；调用前先检查（三种内置钱包类型都实现了它）。
- 3.x 中没有 `signMessage` 或 `signRaw`。

### 签名交易

下面的函数签署应用已构建并核对的交易。传给 `resolveWallet` 的 ID 指定测试网络，签名仍使用配置或环境选出的默认钱包。若必须使用专用测试钱包，请按[指定钱包的示例](#resolve-a-wallet)选择钱包 ID，并在签名前核对地址。构建和广播的完整示例见 [SDK Cookbook](./SDK-Cookbook.md)。

#### TRON 交易

签名前先核对 TronGrid 返回的交易内容。下面的示例按 `raw_data_hex` 中的字节计算 SHA-256，并检查已有的 `txID`。Agent Wallet 3.0.0 的 `raw_secret`、环境变量钱包和 `privy` 后端会使用传入的有效格式交易 ID。此示例保留完整的 `raw_data`，以便检查 `expiration`（毫秒）。请在广播前再次检查交易是否过期。如何核对这些字节中的转账地址和金额，见 [TRX 转账示例](./SDK-Cookbook.md#tron-转账)。

```typescript
import { createHash } from "node:crypto";
import { resolveWallet, type TronTransactionPayload } from "@bankofai/agent-wallet";

export async function signNileTransaction(unsignedTx: TronTransactionPayload) {
  const raw = unsignedTx.raw_data_hex?.replace(/^0x/i, "");
  if (!raw || !/^(?:[0-9a-f]{2})+$/i.test(raw)) {
    throw new Error("Expected complete hexadecimal bytes in raw_data_hex");
  }
  const txID = createHash("sha256").update(Buffer.from(raw, "hex")).digest("hex");
  if (unsignedTx.txID !== undefined && (
    typeof unsignedTx.txID !== "string" || unsignedTx.txID.replace(/^0x/i, "").toLowerCase() !== txID
  )) {
    throw new Error("Transaction ID does not match raw_data_hex");
  }
  const data = unsignedTx.raw_data;
  const expiration = data && typeof data === "object" && "expiration" in data ? data.expiration : undefined;
  if (typeof expiration !== "number" || !Number.isSafeInteger(expiration) || expiration <= Date.now()) {
    throw new Error("Transaction expiration is missing, invalid or in the past. Rebuild the transaction.");
  }
  const wallet = await resolveWallet({ network: "tron:3448148188" });
  const signed = await wallet.signTransaction({ ...unsignedTx, raw_data_hex: raw, txID });
  if (signed.family !== "tron") throw new Error("Expected a TRON transaction");
  return signed.transaction;
}
```

#### EVM 交易（BSC、Ethereum 等）

在 BSC 测试网上按 `pending` 读取付款地址的 nonce，并获取 gas 估算值和 gas 价格，再调用下面的函数。`value` 以 wei 计，`gasPrice` 以 wei/gas 计。

```typescript
import { resolveWallet } from "@bankofai/agent-wallet";

type BscTestTransfer = {
  to: string;
  value: bigint;
  nonce: number;
  gas: bigint;
  gasPrice: bigint;
};

export async function signBscTestTransfer({ to, value, nonce, gas, gasPrice }: BscTestTransfer) {
  if (typeof to !== "string" || !/^0x[0-9a-fA-F]{40}$/.test(to) || !Number.isSafeInteger(nonce) || nonce < 0) {
    throw new Error("Invalid BSC recipient or nonce");
  }
  if (typeof gas !== "bigint" || gas < 21_000n || gas >= (1n << 64n)) {
    throw new Error("Invalid gas limit for a BNB transfer");
  }
  for (const q of [value, gasPrice]) {
    if (typeof q !== "bigint" || q < 0n || q >= (1n << 256n)) {
      throw new Error("Expected unsigned 256-bit value and gasPrice");
    }
  }
  const wallet = await resolveWallet({ network: "eip155:97" });
  const signed = await wallet.signTransaction({ to, value, nonce, gas, gasPrice, chainId: 97 });
  if (signed.family !== "evm") throw new Error("Expected an EVM transaction");
  return "0x" + signed.rawTransaction;
}
```

`wallet_cli` 钱包还会拒绝与钱包网络不一致的 `chainId`、已签名的 payload，以及 EIP-4844 / EIP-7702 交易。

请用调用方已核对的转账字段构造交易。Agent Wallet 3.0.0 的本地 EVM 签名器采用交易中的 `chainId`。Privy 适配器还接受 `transaction` 包装和 `chain_id` 字段，它们可以优先于顶层的 `chainId`。

### 签名 EIP-712 结构化数据

下面的示例在 BSC 测试网签署一条包含钱包地址的 EIP-712 消息。x402 支付需要使用相应支付方案生成的域、类型和消息。

```typescript
import { resolveWallet, type Eip712Capable, type Wallet } from "@bankofai/agent-wallet";

function supportsTypedData(wallet: Wallet): wallet is Wallet & Eip712Capable {
  return "signTypedData" in wallet && typeof wallet.signTypedData === "function";
}

export async function signAccountCheck() {
  const wallet = await resolveWallet({ network: "eip155:97" });
  if (!supportsTypedData(wallet)) throw new Error("Wallet cannot sign typed data");
  return wallet.signTypedData({
    types: {
      EIP712Domain: [
        { name: "name", type: "string" },
        { name: "chainId", type: "uint256" },
      ],
      AccountCheck: [{ name: "account", type: "address" }],
    },
    primaryType: "AccountCheck",
    domain: { name: "Agent Wallet SDK example", chainId: 97 },
    message: { account: await wallet.getAddress() },
  });
}
```

如果使用 Privy 且后续还要验证或复用同一份 EIP-712 数据，请传入 `wallet.signTypedData(structuredClone(typedData))`。3.0.0 和 3.1.0-beta.1 的 Privy 适配器会在传入对象上将 `primaryType` 改名为 `primary_type`。传入副本可以保留原数据，供后续签名器或验证器读取。

**将示例用于 TRON Nile 时**，把 `network` 设为 `"tron:3448148188"`，把 `domain.chainId` 设为 `3448148188`。对于 `message.account` 和 `domain.verifyingContract` 等 `address` 字段，`raw_secret`、环境变量回退和 Privy 的 TRON 签名器都要求使用带 `0x` 前缀的 20 字节地址。wallet-cli 4.16.0 还接受 Base58 地址。

使用 [TronWeb](./SDK-Cookbook.md#tron-转账) 时，可将 `message.account` 设为 `TronWeb.address.toHex(await wallet.getAddress()).replace(/^41/, "0x")`，把 TRON 地址前缀 `41` 替换为 `0x`。向 TronGrid 发送 `visible: true` 的请求时仍使用 Base58 地址。

---

### 管理多个钱包

用 `listWallets()` 查看配置中的钱包 ID 和激活状态。`ConfigWalletProvider.getWallet(id, network)` 为本次操作选取签名钱包。`setActive(id)` 会把选择写入磁盘，作为该配置目录的默认钱包。

```typescript
import { ConfigWalletProvider, resolveWalletProvider } from "@bankofai/agent-wallet";

const provider = resolveWalletProvider({ network: "eip155:97" });
if (provider instanceof ConfigWalletProvider) {
  for (const [id, config, isActive] of provider.listWallets()) {
    console.log(id, config.type, isActive ? "*" : "");
  }
}
```

`ConfigWalletProvider` 在创建时读取配置文件。如果另一个进程运行了 `agent-wallet use`，请重新创建 provider，再获取当前钱包。3.0.0 的 `setActive()` 会将缓存的整份配置写回磁盘。如果另一进程在此期间添加了钱包，用旧 provider 调用 `setActive()` 可能会把新增条目从文件中删除。对同一目录的修改应顺序执行，待前一次写入结束后再创建用于下一次修改的 provider。

如果 `setActive()` 保存配置时报错，应丢弃这个 provider，再重新加载。3.0.0 会先切换内存中的激活 ID，再写文件。写入失败后，新 provider 会读取磁盘上的选择。修复写入错误并核对目标钱包 ID 和地址后，再继续签名。

如果 `wallet_cli` 条目省略了 `params.account`，取得适配器时尚未选定底层账户。适配器在查询地址或签名需要账户身份时，才读取 wallet-cli 的当前账户，并缓存首次查询成功的结果。需要使用指定账户时，请配置其账户 ID，并在操作前将 `await wallet.getAddress()` 与预期地址核对。

---

### 错误处理

SDK 的类型化错误继承自 `WalletError`。少数配置和输入错误会直接抛出普通 `Error`：找不到钱包来源（既没有已配置的钱包，也没有 `AGENT_WALLET_PRIVATE_KEY` / `AGENT_WALLET_MNEMONIC`）、这两个环境变量同时设置、私钥格式错误，或 `AGENT_WALLET_MNEMONIC_ACCOUNT_INDEX` 无效。下面的函数在成功时返回已签名交易，失败时为已识别的错误输出诊断信息，并把原始异常传给调用方。

```typescript
import {
  WalletNotFoundError,
  NetworkError,
  SigningError,
  WalletCliNotFoundError,
  WalletCliExecutionError,
  type WalletProvider,
  type TransactionPayload,
} from "@bankofai/agent-wallet";

export async function signWithDiagnostics(provider: WalletProvider, unsignedTx: TransactionPayload) {
  try {
    const wallet = await provider.getActiveWallet();
    return await wallet.signTransaction(unsignedTx);
  } catch (e) {
    if (e instanceof WalletNotFoundError) {
      console.error("找不到钱包——请检查钱包 ID");
    } else if (e instanceof NetworkError) {
      console.error("网络无效或不匹配——请使用规范 CAIP-2，例如 tron:3448148188");
    } else if (e instanceof WalletCliNotFoundError) {
      console.error("请检查 AGENT_WALLET_WALLET_CLI_PATH、本地安装的 wallet-cli 包和 PATH");
    } else if (e instanceof WalletCliExecutionError || e instanceof SigningError) {
      console.error("签名失败：", e.message);
    }
    throw e;
  }
}
```

错误类型层级（均从包根导出）：

```
WalletError
├── WalletNotFoundError              # 找不到指定的钱包 ID（或没有任何已配置钱包）
├── DecryptionError                  # 为兼容保留；3.x 钱包类型不会抛出
├── InsufficientBalanceError         # SDK 不会抛出；供你自己的代码使用
├── SigningError                     # 签名失败或 payload 被拒绝
├── NetworkError                     # 网络标识不规范或不匹配
├── UnsupportedOperationError        # 该钱包不支持此操作
└── ExternalSignerError
    ├── ExternalSignerConfigError
    │   ├── PrivyConfigError
    │   └── WalletCliConfigError
    ├── ExternalSignerExecutionError
    │   ├── PrivyRequestError
    │   ├── PrivyRateLimitError
    │   ├── PrivyAuthError
    │   └── WalletCliExecutionError
    │       └── WalletCliSubmittedTransactionError
    ├── ExternalSignerUsageError
    │   └── WalletCliUsageError
    └── ExternalSignerNotFoundError
        └── WalletCliNotFoundError
```

`WalletCliExecutionError` 与 `WalletCliUsageError` 都带有 `code`。agent-wallet 自身产生的 code 有：`capability_missing`（该 wallet-cli 可执行文件不能签这一类交易；账户没有该链族地址时报的是 `contract_mismatch`）、`network_mismatch`（wallet-cli 不认识该网络；在能力检查之后才检查）、`contract_mismatch`、`unsupported_version`、`unsupported_runtime`、`migration_required` / `migration_completed` / `migration_cancelled`、`timeout`、`aborted`、`spawn_error`、`stdin_write`、`output_limit`、`status_query_failed`，以及 wallet-cli 失败信封里 `code` 为空字符串时补上的 `internal_error`（信封里完全没有 `code` 时报 `contract_mismatch`）。wallet-cli 返回失败信封时，它自己的 code 会原样透传（例如 `account_not_found`、`auth_failed`）：退出码 `2` 对应 `WalletCliUsageError`，退出码 `1` 对应 `WalletCliExecutionError`。

使用 `wallet_cli` 时，EVM 交易的 `chainId` 与所选网络不一致会触发 `SigningError`。对于 TRON 交易，Agent Wallet 通过 `tx sign --transaction` 离线签名，wallet-cli 4.16.0 会跳过引用区块的联网校验。签名前请确认交易来自目标网络。

:::tip 不要自动重试 wallet-cli 超时
如果 wallet-cli 子进程在构建或签名时超时，`signAndBroadcast()` 会抛出错误码为 `timeout` 的 `WalletCliExecutionError`。如果是提供签名密码的 `exec` 脚本超时，SDK 会抛出不带 `code` 字段的 `ExternalSignerConfigError`。这两种情况都发生在广播之前。

如果广播子进程超时，且能从已签名或未签名的交易中取回 ID，辅助函数会返回 `{ txId, stage: 'timeout' }`。否则会抛出原始的 `WalletCliExecutionError`，错误码为 `timeout`。

设置 `wait: true` 时，如果广播后的状态查询报错，SDK 会抛出 `WalletCliSubmittedTransactionError` 并附上原交易的 `txId`。若查询本身超时，错误码为 `timeout`。重试前请按原交易 ID 或从发送账户的历史记录核实结果。
:::

### wallet-cli 4.16.0 的 TRON 广播兼容性 {#tron-broadcast-compatibility}

`broadcast()` 和 `signAndBroadcast()` 属于可选的 TRON 集成。wallet-cli 4.16.0 的 `tx broadcast` 默认等待确认。在 Agent Wallet 3.0.0、3.1.0-beta.1 及本次核对的 3.1.0 源码中，广播响应可以省略 `blockNumber`。如果返回该字段，其值必须是字符串。CLI 返回数字区块高度时，SDK 可能在交易已经提交后抛出 `contract_mismatch`。

提交时如果遇到 `rpc_error` 或 `invalid_node_response`，wallet-cli 可能在 `error.details` 中返回 `outcome: "unknown"` 和 `txId`。Agent Wallet 会抛出 `WalletCliExecutionError`，保留错误码，但不保留 `error.details`。广播响应解析失败时，`contract_mismatch` 也不带 `txId`。

直接使用 `broadcast()` 时，先记录已签名交易的 `txID`，出错后在原网络查询。使用 `signAndBroadcast()` 时，如果没有拿到交易 ID，先核对付款账户在原网络的交易记录。结果未明确前不要重新发起转账。

如果 `signAndBroadcast()` 成功解析了广播响应，且省略了 `wait` 或将其设为 `false`，它会返回 `{ txId, stage: 'submitted' }`，即使 CLI 已经查到链上交易成功或失败。在同一网络调用 `getTxStatus(client, txId, network)` 可查询是否已入块。对于 TRC-20 转账等合约调用，节点尚未报告执行结果时，该查询也可能返回 `confirmed`。这同样影响 `wait: true` 的 SDK 轮询。请调用 `getTxInfo(client, txId, network)`，检查返回对象中的 `data.info.receipt.result`。在 wallet-cli 4.16.0 中，即便 `data.info` 为空或合约结果为 `DEFAULT`，汇总字段 `data.status` 仍可能是 `success`。执行结果仍未知时，请保留原交易 ID 以便后续查询。

wallet-cli 4.16.0 会将查询参数原样写入 `data.txid`，再分别获取交易和回执。示例会将查询 ID、`data.txid`、`data.transaction.txID` 和 `data.info.id` 统一为 64 位小写十六进制字符串后比较。任一 ID 缺失、格式错误或不匹配时，返回 `unknown`，保留原交易 ID 并在同一网络复查。

在 Agent Wallet 3.0.0 中，`getTxInfo()` 返回的 `data` 的 TypeScript 类型为 `unknown`。如果 `data.info.result` 为 `FAILED`，即使内层回执显示 `SUCCESS`，也应判为失败。

如果顶层没有报告失败，wallet-cli 4.16.0 只把回执中的 `SUCCESS` 判为成功。`DEFAULT` 或缺少结果表示执行状态未知。数字结果码和其他字符串（包括空字符串）都表示失败。

```typescript
import type { WalletCliClient } from "@bankofai/agent-wallet/advanced";
import { getTxInfo } from "@bankofai/agent-wallet/integrations/wallet-cli";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeTxId(value: unknown) {
  if (typeof value !== "string") return undefined;
  const hex = value.replace(/^0x/i, "").toLowerCase();
  return /^[0-9a-f]{64}$/.test(hex) ? hex : undefined;
}

export async function readContractExecution(client: WalletCliClient, txId: string, network: string) {
  const expected = normalizeTxId(txId);
  if (!expected) return "unknown";
  const { data } = await getTxInfo(client, expected, network);
  if (!isRecord(data) || !isRecord(data.transaction) || !isRecord(data.info)) return "unknown";
  const info = data.info;
  const ids = [data.txid, data.transaction.txID, info.id];
  if (ids.some(id => normalizeTxId(id) !== expected)) return "unknown";
  if (info.result === "FAILED") return "failed";
  const result = isRecord(info.receipt) ? info.receipt.result : undefined;
  if (result === "SUCCESS") return "success";
  if (result === "DEFAULT") return "unknown";
  return typeof result === "number" || typeof result === "string" ? "failed" : "unknown";
}
```

设置 `wait: true` 时，CLI 先在广播调用期间等待确认。广播调用返回后，SDK 才开始轮询计时。每次发起状态查询前，SDK 都会检查 `waitTimeoutMs` 对应的截止时间。如果已到期，就返回 `{ txId, stage: 'timeout' }`。已经发出的查询即使在到期后返回，SDK 仍会接受其 `confirmed` 或 `failed` 结果。如果查询未得到最终状态，SDK 会等满三秒后再检查截止时间。见 [Wallet CLI 交易结果](/zh-Hans/wallet-cli/command-reference/#tron-transaction-execution)。

### 进阶入口

| 导入路径 | 内容 |
| :--- | :--- |
| `@bankofai/agent-wallet` | `resolveWallet`、`resolveWalletProvider`、`ConfigWalletProvider`、`EnvWalletProvider`、`Network`、`WalletType`、`loadConfig` / `saveConfig`、类型与错误 |
| `@bankofai/agent-wallet/advanced` | 底层适配器和客户端（`EvmSigner`、`TronSigner`、`RawSecretSigner`、`PrivyAdapter`、`WalletCliAdapter`、`PrivyClient`、`WalletCliClient`）、凭据提供器（`ExecSecretProvider`、`StaticSecretProvider`） |
| `@bankofai/agent-wallet/advanced`（续） | 另有 `LocalSigner`、配置解析器（`ExternalSignerConfigResolver`、`PrivyConfigResolver`、`WalletCliConfigResolver`）、`resolveSecret` / `isSecretRef` / `DEFAULT_EXEC_TIMEOUT_MS` / `DEFAULT_SECRET_STDOUT_LIMIT` / `DEFAULT_SECRET_STDERR_LIMIT`、`defaultSecretProviderFactory`，以及 `parseWalletCliNetwork` / `assertTronWalletCliNetwork` |
| `@bankofai/agent-wallet/integrations/wallet-cli` | 借助 wallet-cli 完成构建 / 广播 / 查询的 TRON 专用工具：`signAndBroadcast`、`buildTransfer`、`broadcast`、`getTxStatus`、`getBalance`、`getTxInfo` |

---

## 下一步

- 更喜欢命令行？ → [CLI 命令行手册](./CLI-Reference.md)
- 想找现成代码？ → [完整代码示例](./SDK-Cookbook.md)
- 了解 Agent-wallet 的设计 → [简介](../Intro.md)
- 常见问题 → [常见问题](../FAQ.md)
