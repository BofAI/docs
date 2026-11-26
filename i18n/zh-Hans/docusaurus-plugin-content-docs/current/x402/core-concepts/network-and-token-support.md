---
title: '网络与代币支持'
description: 'x402 支持的网络、代币合约、默认资产与授权要求。'
---

import ThemedImage from '@theme/ThemedImage';

# 网络与代币支持

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## TRON 网络标识符

x402 采用 CAIP-2 网络标识符格式：`tron:<decimal_chain_id>`（十进制链 ID）。
应用代码中优先使用 `@bankofai/x402-tron` 导出的常量（`TRON_MAINNET`、`TRON_NILE`、`TRON_SHASTA`），不要手动复制标识符字符串。

### 标识符参考表

| 网络名称 (Network Name) | CAIP-2 ID | SDK 常量 | 描述 (Description) |
| :---------------------- | :-------- | :------- | :----------------- |
| **TRON Mainnet**        | `tron:728126428` | `TRON_MAINNET` | TRON 主网 (生产环境) |
| **TRON Shasta**         | `tron:2494104990`  | `TRON_SHASTA`  | TRON Shasta 测试网 |
| **TRON Nile**           | `tron:3448148188`  | `TRON_NILE`    | TRON Nile 测试网 |

> **TRON 标识格式**：自 `@bankofai/x402-tron` 2.0.0 起，SDK 常量使用十进制 CAIP-2 引用。旧的十六进制形式（`tron:0x2b6653dc`、`tron:0xcd8690dc`、`tron:0x94a9059e`）仍可作为输入别名使用，并会被规范化为十进制形式。官方 facilitator 的 `/supported` 返回十进制标识。


## BSC 网络标识符

在 x402 协议层（链路传输），BSC 采用 EIP-155 链 ID 格式：

| 网络名称 (Network Name) | 协议标识符 (Protocol ID) | 描述 (Description)   |
| :---------------------- | :------------- | :------------------- |
| **BSC Mainnet**        | `eip155:56` | BSC 主网 (生产环境) |
| **BSC Testnet**         | `eip155:97`  | BSC 测试网   |

> **注意**：自托管 Facilitator 的 YAML 配置**只接受规范的 CAIP-2 标识符**——`eip155:56`、`eip155:97`、`eip155:8453`、`eip155:84532`、`tron:728126428`、`tron:3448148188`、`tron:2494104990`。已弃用的十六进制 TRON 标识（`tron:0x…`）仍被接受，并会规范化为十进制。`bsc:mainnet`、`tron:nile` 这类易读别名不会被解析，启动时会直接报错。


## Base 网络标识符

Base 在 x402 链路中使用标准 EIP-155 标识符：

| 网络名称 | 协议标识符 | 说明 |
| :------- | :--------- | :--- |
| **Base Mainnet** | `eip155:8453` | 生产网络 |
| **Base Sepolia** | `eip155:84532` | CLI/SDK 测试网络 |

Base 主网使用官方 USDC，通过 `exact` 方案和 EIP-3009 授权完成支付。付款方在链下签署 `transferWithAuthorization`，无需 Permit2 approve。


## 概览

x402 专为区块链生态设计，实现了原生的链上支付验证与结算功能。协议底层采用安全的签名机制，确保消息授权的安全性与防篡改能力。

### 支持的网络

| 网络环境         | 状态 (Status) | 说明 (Notes)                           |
| :--------------- | :------------ | :------------------------------------- |
| **TRON Mainnet** | **Mainnet**   | **生产网络**：用于处理真实价值资产。   |
| **TRON Nile**    | **Testnet**   | **推荐测试网**：TRON 首选的开发与调试环境。 |
| **TRON Shasta**  | **Testnet**   | 备用测试网——仅 SDK/CLI 可用；官方 facilitator 不结算 Shasta，请用 Nile 或自建。   |
| **BSC Mainnet**        | **Mainnet**   | **生产网络**：用于处理真实价值资产。   |
| **BSC Testnet**         | **Testnet**   | **推荐测试网**：BSC 首选的开发与调试环境。 |
| **Base Mainnet**       | **Mainnet**   | **生产网络**：使用官方 USDC。 |
| **Base Sepolia**       | **Testnet**   | CLI/SDK 测试 |

## 支持的代币 {#supported-tokens}

x402 支持 **TRC-20、BEP-20 和 ERC-20** 代币。TRON/BSC 路由使用各自配置的稳定币；Base 使用官方 USDC。

### 支持的代币列表

| 代币符号 | 网络环境       | 合约地址 (Contract Address)          |
| :------- | :------------- | :----------------------------------- |
| **USDT** | `tron:728126428` | `TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t` |
| **USDT** | `tron:3448148188`    | `TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf` |
| **USDT** | `tron:2494104990` | `TG3XXyExBkPp9nzdajDZsozEu4BkaSJozs` |
| **USDD** | `tron:728126428` | `TXDk8mbtRbXeYuMNS83CfKPaYYT8XWv9Hz` |
| **USDD** | `tron:3448148188`    | `TGjgvdTWWrybVLaVeFqSyVqJQWjxqRYbaK` |
| **USDT** | `eip155:56` | `0x55d398326f99059fF775485246999027B3197955` |
| **USDC** | `eip155:56` | `0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d`（不在任何内置代币注册表中——仅能作为显式资产） |
| **USDT** | `eip155:97`    | `0x337610d27c682E347C9cD60BD4b3b107C9d34dDd` |
| **USDC** | `eip155:97`    | `0x64544969ed7EBf5f083679233325356EbE738930` |
| **USDC** | `eip155:8453`  | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` |
| **USDC** | `eip155:84532` | `0x036CbD53842c5426634e7929541eC2318f3dCF7e` |

> **默认资产与需显式放行的资产（SDK 1.1.0 起）**：默认资产注册表在 TRON（`tron:728126428`、`tron:3448148188`、`tron:2494104990`，来自 `@bankofai/x402-tron`）上解析 **USDT**，在 Base（`eip155:8453`、`eip155:84532`，来自官方 `@x402/evm` 2.29.0）上解析 **USDC**。`@x402/evm` 还为本页未列表的其他 EVM 网络（Ethereum、Polygon、Arbitrum、Avalanche、Celo、Sei、MegaETH、Monad、XDC、Flare 等）内置了默认资产，但**不包括 BSC**：BSC 路由必须用显式的 `{ asset, amount, extra }` 对象定价。上表中的其余代币——TRON USDD、所有 BSC 资产以及任何自定义代币——都属于「仅由服务端公布」：1.1.0 的客户端消费管控默认开启，除非你通过 `spendControls.allowedAssets` 放行，否则客户端会拒绝支付。CLI 资产选择请参见 [wallet-cli 命令参考](/zh-Hans/wallet-cli/command-reference/)。

> **扩展支持**：协议具有高度的可扩展性。通过 TRON 代币注册表（`@bankofai/x402-tron` 的 `registerToken`）或在 server 路由上使用显式的 `{ asset, amount, extra }` 价格，您可以轻松配置并支持任意自定义的 TRC-20/BEP-20 代币。

> **关于 `exact` 方案的代币选择**：EIP-3009 代币（如 Base 官方 USDC）通过 `transferWithAuthorization` 无 gas 结算。普通 ERC-20 代币（如 BSC USDC/USDT、TRON USDT/USDD）通过 Permit2 路径结算，需要一次性 `approve(Permit2)`——在 TRON 上客户端首次付款时自动广播（EVM 上从不广播，见下文的代付路径）；在 TRON 上，若 server 声明了 `trc20ApprovalResourceSponsoring`（SDK 1.2.0+），则改为客户端签名、由 facilitator 赞助并广播（从 2.1.0 起须注册 `@bankofai/x402-tron-extensions` 中的客户端扩展）。TRON 的选择规则见 [TRON 转账方式](#tron-exact-transfer-method)。在 EVM 上，Permit2 资产的 `extra.assetTransferMethod` 为 `"permit2"`。若该资产同时实现了 EIP-2612，`extra` 会在 `assetTransferMethod` 之外一并带上 `{ name, version }`；反过来，省略这对字段正是服务端告诉客户端「跳过 EIP-2612」的方式。两条代付路径都位于 permit2 分支内，因此对 EIP-3009 资产一概不适用。在 permit2 资产上，客户端签名无 gas 的 EIP-2612 permit 需要同时满足：具备 `readContract` 能力（由签名方或已配置的 RPC 提供）、服务端声明了 `eip2612GasSponsoring` 扩展、`extra` 里 `name` 与 `version` 都在、且当前 Permit2 额度尚不足以覆盖本次支付。注意这里的不对称：**缺少**读取能力会直接跳过 permit，而读取**抛错**则会被捕获、签名照常进行。否则客户端会*尝试* ERC-20 授权 gas 代付，这条路径要求 `readContract` 能力、服务端声明另一个独立的 `erc20ApprovalGasSponsoring` 扩展、签名方能签原始交易，并能获取交易计数（由签名方或已配置的 RPC 提供），同样也要求现有额度不足；此时由客户端签名一笔 `MaxUint256` 的 `approve`——始终是最大值，与支付金额无关——由 facilitator 负责广播。两条路径都不满足时，载荷里不会带任何代付扩展。内置默认资产中带 `supportsEip2612` 标记的是 MegaETH MegaUSD（主网）以及 Mezo mUSD 与 Radius SBC（主网与测试网均有）。

## 安全签名

x402 采用类型化数据签名来处理所有支付相关的签名授权。

### 核心优势

- **链下授权 (Off-chain Authorization)**：买家在本地（链下）对转账意图进行签名，无需预先锁定资金。
- **最小化信任 (Trust-minimized)**：签名包含严格的限制条件，Facilitator 无法在客户端明确授权的范围（金额、接收方、有效期）之外转移任何资金。
- **链上可验证 (On-chain Verifiability)**：所有的签名最终都可在智能合约层面进行加密学验证，确保交易的不可篡改性。

## 代币配置参数

在服务端配置 `HTTP 402` 支付要求时，您需要明确指定以下三个核心参数：

1.  **网络 (Network)**：目标网络的唯一标识符（例如 `tron:3448148188` 或 `eip155:8453`）。
2.  **资产 (Asset)**：目标 TRC-20/BEP-20/ERC-20 代币的**合约地址**。
3.  **金额 (Amount)**：基于代币**最小单位**（Raw Amount）的整数值。

> **精度换算示例**：
> TRON 上 USDT 的精度 (Decimals) 为 **6**。
> 若需收取 **1.0 USDT**，配置的数值应为 `1000000`。

## 支付方案

x402 定义了五种命名支付方案。其中四种按链族提供完整的 client + server + facilitator 实现；`auth-capture` 目前仅提供 EVM client。

### `exact` 方案 {#exact-scheme}

`exact` 方案支付公布的准确金额，覆盖两种代币转账路径：

- **EIP-3009 `transferWithAuthorization`**：适用于原生支持该标准的代币（如 Base 官方 USDC）。无 gas：无需 `approve`；客户端签署类型化数据授权，facilitator 在链上调用 `transferWithAuthorization`。
- **Permit2**：适用于不实现 ERC-3009 的普通 ERC-20/TRC-20 代币（如 BSC USDC/USDT、TRON USDT/USDD）。客户端签署 Permit2 witness，facilitator 通过 `x402ExactPermit2Proxy` 合约结算。需要一次性 `approve(Permit2)`；在 TRON 上客户端首次付款时自动广播，在 EVM 上则须事先授权或通过 gas 代付扩展转发。在 TRON 上，SDK 1.2.0 新增了 `trc20ApprovalResourceSponsoring` 扩展——若 server 声明了它，client 只签名而不广播该授权，由 facilitator 委托能量/带宽并广播，因此付款方授权时无需 TRX。从 2.1.0 起，客户端必须注册 `@bankofai/x402-tron-extensions` 中的 `createTrc20ApprovalResourceSponsoringClientExtension(signer)`，否则付款会以 `trc20_approval_client_extension_not_registered` 失败。

`exact` 方案遵循 **x402 Foundation** 发布的 **v2 链路格式**：标准 v2 客户端可直接向本 SDK 的服务端发起付款请求，本 SDK 客户端也可直接访问任何 v2 兼容的服务端——无需项目特定的转换。转账授权数据在 EIP-3009 路径下位于 `payload.authorization`，在 Permit2 路径下位于 `payload.permit2Authorization`。

#### TRON `exact` 转账方式 {#tron-exact-transfer-method}

从 SDK 2.1.4 起，资源服务端按以下顺序确定 `extra.assetTransferMethod`。

1. 优先使用 `accepts[].price.extra.assetTransferMethod` 中为代币显式指定的有效方式。使用 `eip3009` 时，代币合约须实现 `transferWithAuthorization`，配置中须提供代币 TIP-712 域的 `name` 和 `version`。
2. 未显式指定时，采用代币注册表中配置的方式。上表中的 USDT 和 USDD 合约均使用 `permit2`，指定 `eip3009` 会校验失败。
3. 如果两处均未指定，且 Facilitator 在 `/supported` 对应条目的 `extra.supportedAssetTransferMethods` 中只公布了 `permit2`，则使用 `permit2`。如果列表包含 `eip3009`，或 Facilitator 未公布列表，则使用 `eip3009`。若已公布列表，服务端会拒绝列表之外的转账方式。

资源服务端将选定的方式写入报价的 `extra.assetTransferMethod`。如果客户端或 Facilitator 收到的报价仍缺少该字段，则使用注册表中的方式，无注册值时默认采用 `eip3009`。 对于注册表之外的 Permit2 代币，发给客户端和 Facilitator 的支付要求均应包含 `assetTransferMethod: "permit2"`。

资产应为 TRC-20 代币合约地址，`amount` 应为按最小单位表示的十进制正整数字符串。SDK 会拒绝格式无效的地址，以及 Permit2、结算代理、批量结算合约和资金收集合约等基础设施地址。路由配置使用 Base58 地址。基于钱包的 Facilitator 在读取合约时也会规范化 20 字节的 `0x` 资产地址。参见 [TRON Exact 规范](https://github.com/BofAI/x402/blob/v2.1.4/specs/schemes/exact/scheme_exact_tron.md)。

### `upto` 方案

按量计费。客户端签署最高至最大金额的 Permit2 授权；服务端按每次请求决定**实际用量**并仅结算该部分（≤ max）。一次签名形状，每次请求不同收费——非常适合**按量计费**（LLM Token 消耗、计算时长、带宽）。EVM 和 TRON 均支持（均走 Permit2）。

### `batch-settlement` 方案

面向高频微支付（如 AI 代理每 token 计费）的支付通道方案。客户端链上**一次性存入**，然后用链下**凭证**支付多次请求；facilitator **批量 claim** 并在一笔交易中结算到 `payTo`——因此 N 次请求约仅花费一次存入的 gas。含**退款**路径，可退回通道中未使用的余额。EVM 和 TRON 均支持。

### `auth-capture` 方案

面向可退款 Base Commerce Payments 的 EVM client 实现：先授权资金，之后再执行 capture、void 或 refund。官方 `@x402/evm` 包（SDK 自 2.1.0 起用它处理 EVM）目前仅提供 `@x402/evm/auth-capture/client`；server 与 facilitator 实现尚未发布，因此暂时无法只依靠发布包完成端到端部署。

### `exact_gasfree` 方案

TRON 专属。允许用户使用 USDT/USDD 付款而**无需持有 TRX 来支付 gas 费用**。客户端签署 TIP-712 GasFree 许可，由 relayer 通过官方 GasFree 代理支付链上 energy——付款方无需 TRX，也无需一次性 `approve`。资金来自付款方的 GasFree 托管钱包（非主钱包）。SDK 在 `tron:728126428`、`tron:3448148188`、`tron:2494104990` 上注册了 GasFree，但官方 facilitator 只为 TRON 主网与 Nile 代理中继——内置的 Shasta 中继地址背后没有对应上游，因此 Shasta 上的 GasFree 需要自备中继。

中继方会在付款金额**之外**，从支付代币中收取自己的中继费，因此 GasFree 账户余额需同时覆盖两者。

:::info 什么是中继费
**中继费（relayer fee）是 GasFree 中继服务收取的服务费**：你不烧自己的 TRX，改由中继方代付链上能量/带宽，作为交换，它从你的 GasFree 账户里按支付代币（如 USDT）扣一笔费用。它的构成是：每笔固定的**转账费（transferFee）**；若 GasFree 账户尚未激活，首笔再加一次性的**激活费（activateFee）**。费率由中继服务的接口按代币报价，客户端付款前会先查询估算（若中继接口未报出该代币的费率，客户端会改签一个 1 枚整代币的默认上限）；签名的许可里带有 `maxFee` 上限，中继方实际扣费不能超过该值。它与付款金额（给卖家的钱）**分开计**——`--max-amount` 不覆盖它，需用 `--max-gasfree-fee` 单独限额。
:::

#### 用 CLI 走 GasFree 付款

```bash
wallet-cli x402 pay --dry-run <url> --network tron:728126428 \
  --scheme exact_gasfree \
  --max-amount 0.01 \
  --max-gasfree-fee 0.5 \
  -o json
```

CLI 取的是服务端 `accepts` 列表中第一条匹配你过滤条件的支付要求，并不会优先选 GasFree；只要端点同时也宣告了普通 `exact`，就请传 `--scheme exact_gasfree`。`--max-amount` 不包含中继费——请用 `--max-gasfree-fee`（或 `--max-gasfree-fee-raw`）单独限额。详见 [CLI 命令参考](/zh-Hans/wallet-cli/command-reference/#gasfree-payments-tron)。

### 工作原理

1.  **预授权 (Authorize)**：客户端签署类型化数据消息，授权付款（精确金额，或 `upto`/`batch-settlement` 的最大金额）。
2.  **执行服务 (Execute)**：服务端执行请求任务，并（对于按量计费方案）计算**实际成本**。
3.  **最终结算 (Settle)**：Facilitator 根据方案发起链上交易——`transferWithAuthorization`、Permit2 `permitTransferFrom`、批量 claim 或 GasFree relay。

<ThemedImage
  alt="支付方案如何运作：授权、执行、结算"
  sources={{
    light: '/img/diagrams/x402-payment-scheme-flow.zh.light.svg',
    dark: '/img/diagrams/x402-payment-scheme-flow.zh.svg',
  }}
/>

## 部署私有 Facilitator

您可以选择部署私有的 Facilitator，以完全掌控区块链网络上的支付验证与结算流程。自托管示例（`examples/typescript/facilitator/basic`）是一个暴露 `/verify`、`/settle`、`/supported` 的 Express 服务——无需数据库。

### 核心职责

1.  **验证载荷 (Verify)**：校验类型化数据签名的加密有效性及参数完整性。
2.  **提交交易 (Submit)**：构建并向区块链广播链上结算交易。
3.  **监控确认 (Monitor)**：追踪交易在链上的确认状态，确保资金最终到账。

### 部署先决条件

- **节点访问权限**：稳定的 RPC 访问（例如 TronGrid，或 BSC/Base 的 EVM JSON-RPC 端点）。
- **Gas 资源储备**：一个持有充足 **TRX/BNB/ETH** 的钱包，用于支付结算 gas 费用。
- **代码部署**：运行 `examples/typescript/facilitator/basic` 示例 facilitator。

> **深入了解**：请查阅 [Facilitator](./facilitator.md) 文档以获取详细的配置指南与 API 参考，以及[卖家快速入门](../getting-started/quickstart-for-sellers.md)。

## 快速参考

| 核心组件     | TRON/BSC/Base 实现详情                              |
| :----------- | :----------------------------------------- |
| **网络环境** | 三个 TRON 标识（`tron:728126428`、`tron:2494104990`、`tron:3448148188`）以及任意 `eip155:<chainId>`——客户端与资源服务端默认注册的都是 `eip155:*`，官方 `@x402/evm` 为 Base、Base Sepolia 及许多其他 EVM 网络内置了默认资产，但不包括 BSC（`eip155:56` / `97` 需显式指定资产）。但真正能结算的范围由 facilitator 显式配置的网络决定 |
| **代币标准** | TRC-20 代币（默认内置 USDT 和 USDD 支持）、BEP-20 代币、ERC-20 代币（Base 官方 USDC） |
| **签名机制** | TIP-712 / EIP-712 类型化数据签名                     |
| **支付方案** | `exact`、`upto`、`batch-settlement`、`exact_gasfree`（TRON） |

## 添加自定义代币

在**客户端 / facilitator** 侧，通过 TRON 代币注册表（`@bankofai/x402-tron`）注册自定义 TRC-20 代币：

```typescript
import { registerToken, TRON_NILE } from "@bankofai/x402-tron";

registerToken(TRON_NILE, {
  address: "<YOUR_TOKEN_CONTRACT_ADDRESS>",
  decimals: 6,
  name: "My Token",
  symbol: "MYT",
});
```

在**资源服务器**侧，自定义 EVM 代币通过在路由的 `accepts` 中使用显式的 `{ asset, amount, extra }` 价格对象来公布；无需改动 SDK。（旧示例 server 的 `EVM_TOKENS` 表已随 EVM 示例在 x402 v2.1.0 中移除，请参考[上游 EVM 示例](https://github.com/x402-foundation/x402/tree/main/examples/typescript)。）

注册完成后，即可在 TRON 价格中使用自定义代币符号（例如 `"0.001 MYT"`）。

## 总结

x402 专为区块链架构深度定制，提供了原生的 TRC-20/BEP-20/ERC-20 代币集成与安全签名支持。

### 核心要点

- **开发环境**：推荐优先使用 **测试网** 进行开发与调试。
- **默认结算资产**：TRON/BSC 路由使用各自配置的稳定币；Base 使用官方 **USDC**。
- **安全机制**：TIP-712 / EIP-712 类型化数据签名机制确保了安全且最小化信任 (Trust-minimized) 的支付授权流程。
- **扩展能力**：可通过 TRON 代币注册表（`registerToken`）或显式的 `{ asset, amount, extra }` 路由价格灵活扩展支持任意自定义的 **TRC-20/BEP-20 代币**。
