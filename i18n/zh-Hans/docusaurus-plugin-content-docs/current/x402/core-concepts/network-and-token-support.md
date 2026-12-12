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

> 路由报价和方案注册均使用十进制 TRON 网络标识。读取旧配置时，可用 `@bankofai/x402-tron` 的 `normalizeTronNetwork()` 将 `tron:0x2b6653dc`、`tron:0xcd8690dc`、`tron:0x94a9059e` 分别转为主网、Nile 和 Shasta 的十进制标识。TRON 客户端辅助函数 `registerExactTronScheme` 会转换传入的网络列表。Core 2.32.0 按字符串匹配具体网络标识。注册了 `TRON_NILE` 的客户端遇到 `tron:0xcd8690dc` 报价会报 `No network/scheme registered`。官方 facilitator 的 `/supported` 返回十进制标识。


## BSC 网络标识符

在 x402 协议层（链路传输），BSC 采用 EIP-155 链 ID 格式：

| 网络名称 (Network Name) | 协议标识符 (Protocol ID) | 描述 (Description)   |
| :---------------------- | :------------- | :------------------- |
| **BSC Mainnet**        | `eip155:56` | BSC 主网 (生产环境) |
| **BSC Testnet**         | `eip155:97`  | BSC 测试网   |

> **注意**：自托管 Facilitator 的 YAML 配置应使用规范的 CAIP-2 标识符——`eip155:56`、`eip155:97`、`eip155:8453`、`eip155:84532`、`tron:728126428`、`tron:3448148188`、`tron:2494104990`。已弃用的十六进制 TRON 标识（`tron:0x…`）仍被接受，并会规范化为十进制。`bsc:mainnet`、`tron:nile` 这类易读别名不会被解析，启动时会直接报错。


## Base 网络标识符

Base 在 x402 链路中使用标准 EIP-155 标识符：

| 网络名称 | 协议标识符 | 说明 |
| :------- | :--------- | :--- |
| **Base Mainnet** | `eip155:8453` | 生产网络 |
| **Base Sepolia** | `eip155:84532` | CLI/SDK 测试网络 |

本指南的 Base 主网示例使用官方 USDC，通过 `exact` 方案和 EIP-3009 授权完成支付。付款方在链下签署 EIP-712 消息 `TransferWithAuthorization`，Facilitator 调用代币合约的 `transferWithAuthorization` 方法完成转账。这条路径无需 Permit2 授权。2026 年 11 月 30 日，官方 Facilitator 在该网络上列出的方案包括 `exact`、`upto` 和 `batch-settlement`。[查看当前支持的方案](https://facilitator.bankofai.io/supported)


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
| **USDD**（`exact`，Permit2） | `tron:3448148188`    | `TGjgvdTWWrybVLaVeFqSyVqJQWjxqRYbaK` |
| **USDD**（`exact_gasfree`） | `tron:3448148188` | `TYQF9cAeJ3Faq8QXpHxTcFco72DRCQbgFt` |
| **USDT** | `eip155:56` | `0x55d398326f99059fF775485246999027B3197955` |
| **USDC** | `eip155:56` | `0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d`（不在任何内置代币注册表中——仅能作为显式资产） |
| **USDT** | `eip155:97`    | `0x337610d27c682E347C9cD60BD4b3b107C9d34dDd` |
| **USDC** | `eip155:97`    | `0x64544969ed7EBf5f083679233325356EbE738930` |
| **USDC** | `eip155:8453`  | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` |
| **USDC** | `eip155:84532` | `0x036CbD53842c5426634e7929541eC2318f3dCF7e` |

在 Nile 上，TRON SDK v2.1.6 将 `"1 USDD"` 解析为 USDD 代币合约 `TGjgvdTWWrybVLaVeFqSyVqJQWjxqRYbaK`，`exact` 方案通过 Permit2 转移该代币。要用 `exact_gasfree` 报价 1 USDD，请将路由价格设为 `{ asset: "TYQF9cAeJ3Faq8QXpHxTcFco72DRCQbgFt", amount: "1000000000000000000" }`。买家的 `allowedAssets` 也须填写同一地址。[Nile GasFree 支持的代币](https://facilitator.bankofai.io/nile/api/v1/config/token/all)。

> **默认资产与需显式放行的资产（SDK 1.1.0 起）**：默认资产注册表在 TRON（`tron:728126428`、`tron:3448148188`、`tron:2494104990`，来自 `@bankofai/x402-tron`）上解析 **USDT**，在 Base（`eip155:8453`、`eip155:84532`，来自官方 `@x402/evm` 2.32.0）上解析 **USDC**。`@x402/evm` 还为本页未列表的其他 EVM 网络（Ethereum、Polygon、Arbitrum、Avalanche、Celo、Sei、MegaETH、Monad、XDC、Flare 等）内置了默认资产，但**不包括 BSC**：BSC 路由必须用显式的 `{ asset, amount, extra }` 对象定价。上表中的其余代币——TRON USDD、所有 BSC 资产以及任何自定义代币——都属于「仅由服务端公布」：1.1.0 的客户端消费管控默认开启，除非你通过 `spendControls.allowedAssets` 放行，否则客户端会拒绝支付。要限制这类资产的单笔金额，须在对应条目中按代币最小单位设置 `maxAmountPerPayment`。CLI 资产选择请参见 [wallet-cli 命令参考](/zh-Hans/wallet-cli/command-reference/)。

> 接入自定义代币时，卖家配置路由价格，买家指定允许支付的资产。详见[自定义代币配置](#添加自定义代币)。

在 `exact` 方案下，Base 官方 USDC 使用 EIP-3009。表中的 BSC USDC/USDT 和 TRON USDT/USDD 路由使用 Permit2，可沿用足以支付本次报价的链上额度。[TRON 转账方式选择](#tron-exact-transfer-method) · [钱包授权路径](/zh-Hans/x402/core-concepts/wallet/#代币授权)

对于指定 `extra.assetTransferMethod: "permit2"` 的 `exact` 报价，以及所有 `upto` 报价，EVM 客户端按以下顺序处理路由声明的授权扩展。

1. **EIP-2612 permit。** 若代币实现 EIP-2612，服务端在 `extra` 中提供签名域的 `name` 和 `version`，并声明 `eip2612GasSponsoring`。客户端通过签名器或配置的 RPC 读取链上额度。额度足够时跳过 permit。额度不足或额度读取失败时，继续读取 nonce，并按本次报价金额签署 permit。读取 nonce 或签名失败时，本次支付载荷创建失败。
2. **ERC-20 授权。** 若第一条路径没有附上 permit，客户端会检查 `erc20ApprovalGasSponsoring`。这条路径需要读取链上数据、签署原始交易，并获取付款地址的交易计数。额度不足或读取额度失败时，客户端签署 `approve(Permit2, MaxUint256)` 交易，交给 Facilitator 广播。
3. **沿用链上额度。** 若两条路径都没有附上扩展，本次支付依赖已有的链上额度。EIP-3009 报价会跳过这两条代付路径。

EVM 默认资产注册表中，MegaETH 的 MegaUSD（主网）、Mezo 的 mUSD 和 Radius 的 SBC（主网和测试网）带有 `supportsEip2612` 标记。

## 安全签名

买家通过选定的钱包签署类型化的支付授权。`approve(Permit2)` 等代币授权需要单独签署交易。

### 核心优势

- **链下授权。** 钱包在链下签署支付授权。使用 Agent Wallet 时，`wallet_cli` 和 `raw_secret` 在本机签名，`privy` 将签名请求交给 Privy API。`batch-settlement` 的凭证使用已存入通道的资金。EVM `auth-capture` 的默认托管流程会在资源服务器执行业务前锁定链上资金。
- **最小化信任 (Trust-minimized)**：TRON Permit2 付款授权绑定金额、接收方和截止时间。TRON 批量结算凭证签署通道 ID 和累计可领取上限，签名字段中没有到期时间。
- **链上可验证 (On-chain Verifiability)**：所有的签名最终都可在智能合约层面进行加密学验证，确保交易的不可篡改性。

## 代币配置参数

在 Nile 的 `exact` 路由收取 **1 USDT** 时，将网络设为 `network: TRON_NILE`，价格可以用以下两种写法。

- `price: "1 USDT"` 按 USDT 计价，SDK 会查出代币合约和 6 位小数精度。
- `price: { asset: "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf", amount: "1000000" }` 直接指定代币合约，`amount` 是以最小单位表示的整数字符串。

两种写法生成的 `PAYMENT-REQUIRED` 报价都包含 `network: "tron:3448148188"`、Nile USDT 合约地址和 `amount: "1000000"`。如果直接写 `price: 1000000`，这条路由会报价 **100 万 USDT**。

## 支付方案

x402 提供五种命名付款方案，每种方案支持的链及接入要求如下。

### `exact` 方案 {#exact-scheme}

`exact` 方案支付公布的准确金额，覆盖两种代币转账路径：

- **EIP-3009 `transferWithAuthorization`**：适用于原生支持该标准的代币（如 Base 官方 USDC）。无 gas：无需 `approve`；客户端签署类型化数据授权，facilitator 在链上调用 `transferWithAuthorization`。
- **Permit2。** 对于 TRON USDT、BSC USDT 等资产，客户端签署的 Permit2 witness 授权限定了报价中的代币、金额和收款方。Facilitator 通过 x402 的 exact Permit2 代理合约提交该授权，使用付款方已授予 Permit2 的代币额度进行结算。[钱包授权路径](/zh-Hans/x402/core-concepts/wallet/#代币授权)

`exact` 方案遵循 **x402 Foundation** 发布的 **v2 链路格式**：客户端须注册报价所用网络的 `exact` 实现，并支持该代币及其转账方式。转账授权数据在 EIP-3009 路径下位于 `payload.authorization`，在 Permit2 路径下位于 `payload.permit2Authorization`。

#### TRON `exact` 转账方式 {#tron-exact-transfer-method}

从 SDK 2.1.4 起，资源服务端按以下顺序确定 `extra.assetTransferMethod`。

1. 服务端先解析并校验 `accepts[].price`，包括其中的 `price.extra.assetTransferMethod`。随后将 `accepts[].extra` 合并到解析出的价格 `extra` 中，再校验合并后的方式是否适用于该代币。两处均指定有效方式时，以 `accepts[].extra.assetTransferMethod` 为准。使用 `eip3009` 时，代币合约须实现 `transferWithAuthorization`，配置中须提供代币 TIP-712 域的 `name` 和 `version`。
2. 两个字段都省略该方式时，采用代币注册表中配置的方式。TRON SDK 内置的 USDT 和 USDD 合约在 `exact` 方案下均使用 `permit2`，指定 `eip3009` 会校验失败。
3. 如果配置和代币注册表均未指定方式，且 Facilitator 在 `/supported` 对应条目的 `extra.supportedAssetTransferMethods` 中只公布了 `permit2`，则使用 `permit2`。如果列表包含 `eip3009`，或 Facilitator 未公布列表，则使用 `eip3009`。若已公布列表，服务端会拒绝列表之外的转账方式。

资源服务端将选定的方式写入报价的 `extra.assetTransferMethod`。如果客户端或 Facilitator 收到的报价仍缺少该字段，则使用注册表中的方式，无注册值时默认采用 `eip3009`。 对于注册表之外的 Permit2 代币，发给客户端和 Facilitator 的支付要求均应包含 `assetTransferMethod: "permit2"`。

资产应为 TRC-20 代币合约地址，`amount` 应为按最小单位表示的十进制正整数字符串。SDK 会拒绝格式无效的地址，以及 Permit2、结算代理、批量结算合约和资金收集合约等基础设施地址。路由配置使用 Base58 地址。基于钱包的 Facilitator 在读取合约时也会规范化 20 字节的 `0x` 资产地址。参见 [TRON Exact 规范](https://github.com/BofAI/x402/blob/v2.1.6/specs/schemes/exact/scheme_exact_tron.md)。

### `upto` 方案

按量计费。客户端签署最高至最大金额的 Permit2 授权；服务端按每次请求决定**实际用量**并仅结算该部分（≤ max）。一次签名形状，每次请求不同收费——非常适合**按量计费**（LLM Token 消耗、计算时长、带宽）。EVM 和 TRON 均支持（均走 Permit2）。

使用 Express 时，从 `@x402/express` 导入 `setSettlementOverrides`，在发送响应前调用它并传入本次实际费用。省略这一步时，中间件会按报价上限提交结算。

### `batch-settlement` 方案

EVM 和 TRON 均支持这种支付通道。付款人先在链上存入资金，再为后续请求签署链下累计凭证。`claim` 交易可批量登记多份凭证的应付金额。随后，单独的 `settle` 交易将同一收款方、同一代币已认领但尚未支付的金额一次转出。未使用的通道余额可以退款。

### `auth-capture` 方案

Base Commerce Payments 支持先授权，再扣款、撤销或退款。`@x402/evm@2.32.0` 提供 `@x402/evm/auth-capture/client`、`@x402/evm/auth-capture/server` 和 `@x402/evm/auth-capture/facilitator` 三个入口。EVM 路由默认使用 `escrow`，也可显式选择 `authorization`。部署时请确认所用 Facilitator 的 `/supported` 列出了目标网络和方案。[官方 EVM 包](https://registry.npmjs.org/@x402/evm/2.32.0)。

### `exact_gasfree` 方案

在 TRON 上，付款人签署 TIP-712 授权，从自己的 GasFree 账户支付 USDT 或 USDD。该账户的权限由付款人的外部账户（EOA）控制。服务商提交已获授权的转账并支付网络费用，因此付款人无需持有 TRX 或授权 Permit2。详见 [GasFree 账户与服务商的职责](https://docs.gasfree.io/)。

TRON SDK 内置主网、Nile 和 Shasta 的 GasFree 合约地址。独立版 Facilitator v2.3.6 在主网和 Nile 上启用 `exact` 并配置对应网络的中继凭据后，才会注册 `exact_gasfree`。该版本没有 `/shasta` 代理路由，自建部署也是如此。

要在 Shasta 使用 GasFree，需要可用的 Shasta 中继或代为认证的代理，以及用 SDK 注册 `exact_gasfree` 的自定义 Facilitator。买家和 Facilitator 均应注册 `TRON_SHASTA`。在买家的 `schemeOptions.apiBaseUrls` 和 Facilitator 的 `apiBaseUrls` 中，分别把 `[TRON_SHASTA]` 指向提供 Shasta 中继 API 的基础地址。SDK 会追加 `/api/v1/…`，请求中不携带中继凭据。若上游要求签名认证，请填写能代为认证的代理地址。卖家的 `HTTPFacilitatorClient.url` 指向 x402 Facilitator，买家使用的中继地址需要单独配置。

中继方会在付款金额**之外**，从支付代币中收取自己的中继费，因此 GasFree 账户余额需同时覆盖两者。

:::info 什么是中继费
中继方承担链上能量和带宽费用，并从 GasFree 账户按支付代币收取服务费。TRON SDK 2.1.6 用中继返回的 `transferFee` 计算签名许可的费用上限 `maxFee`。对于中继账户已列出的代币，若 `transferFee` 为零或缺失，基础上限为 `10 ** decimals` 个最小单位。SDK 从本地代币注册表读取精度，未注册的合约按 6 位计算。例如，Nile GasFree USDD 实际有 18 位小数，使用 SDK 默认注册表时，此处得到 1,000,000 个最小单位，即 0.000000000001 USDD。账户未激活且中继允许其提交时，还要加上正数 `activateFee`。例如，USDT 转账费为零、激活费为 0.2 USDT 时，首次许可的 `maxFee` 为 1.2 USDT。实际扣费可以低于该上限。

对于 `exact_gasfree`，SDK 2.1.6 单独计算许可截止时间。主网默认为从计算时起 595 秒，Nile 默认为 3,595 秒，报价中的 `maxTimeoutSeconds` 不参与计算。扩展字段 `paymentPermitContext.meta.validBefore` 使用 Unix 时间戳（秒）。例如，若希望许可两分钟后到期，应传入 `Math.floor(Date.now() / 1000) + 120`。有效时间戳距现在不足 55 秒会报错，超过网络上限则取上限。字段缺失、为非正数或无法转为有效数值时，客户端使用该网络的默认最长时限。

默认余额检查要求代币出现在中继返回的账户资产列表中，且链上余额能覆盖付款金额与 `maxFee` 之和。代币记录缺失会在签名前报错。
:::

#### 用 CLI 走 GasFree 付款

在运行示例的 shell 中，将 `X402_URL` 设为提供 TRON 主网 USDT GasFree 报价的资源 URL。此命令使用当前激活的账户；也可在命令末尾加上 `--account` 和一个 TRON 公共地址来预览。

```bash
wallet-cli x402 pay "${X402_URL:?Set X402_URL}" --dry-run \
  --network tron:728126428 --token USDT \
  --scheme exact_gasfree \
  --max-amount 0.01 \
  --max-gasfree-fee 0.5 \
  -o json
```

这个预览从服务端报价中选取第一条匹配网络、USDT 和 `exact_gasfree` 的记录，检查金额是否超过 0.01 USDT，并在 `data.selected` 中返回选中的报价。此时尚未计算许可中的 `maxFee`。实际付款时，CLI 在签名前检查 `maxFee`；若超过 0.5 USDT，会返回 `fee_cap_exceeded`。也可以用 `--max-gasfree-fee-raw` 按代币最小单位设置费用上限。 [CLI 命令参考](/zh-Hans/wallet-cli/command-reference/#gasfree-payments-tron)。

### 工作原理

下图以一笔成功的 `exact` 付款为例，展示默认的 `authorization` 流程。服务端先验证已签名的付款授权，再执行业务处理函数，按报价完成结算后返回响应。

<ThemedImage
  alt="exact 默认付款流程，依次为签名、验证授权、执行业务和结算"
  sources={{
    light: '/img/diagrams/x402-payment-scheme-flow.zh.light.svg',
    dark: '/img/diagrams/x402-payment-scheme-flow.zh.svg',
  }}
/>

EVM 的 `exact` 也支持 `upfront`，会在执行业务前完成结算。EVM 的 `auth-capture` 默认使用 `escrow`，在执行业务前锁定资金，业务成功后扣款，也可选择延迟扣款。对于 TRON 的 `batch-settlement`，资源服务器可在本地验证凭证并在链下记账，因此凭证结算成功时，响应中的 `transaction` 可以为空字符串。

## 部署私有 Facilitator

在 TRON 主网自托管时，部署独立的 `BofAI/x402-facilitator` 服务，并将 API 端口的访问范围限定为资源服务器。若两个进程直接运行在同一台主机上，将 `server.host` 设为 `127.0.0.1`。若分开部署，使用私有网络，并在防火墙上仅放行资源服务器。[主网部署步骤](/zh-Hans/x402/getting-started/quickstart-for-sellers/#3自托管将-facilitator-切换到主网)

### 核心职责

1.  **验证载荷 (Verify)**：校验类型化数据签名的加密有效性及参数完整性。
2.  **提交交易 (Submit)**：构建并向区块链广播链上结算交易。
3.  **监控确认 (Monitor)**：追踪交易在链上的确认状态，确保资金最终到账。

### 部署先决条件

- **TRON 主网。** 将独立服务连接到主网 RPC 端点，为专用结算钱包准备能量和带宽，或足以支付网络费用的 TRX。通过 `/supported` 确认服务支持资源服务器报价中的网络和付款方案。
- **TRON 本地测试。** SDK 示例 `examples/typescript/facilitator/basic` 接受匿名结算请求，默认监听所有网络接口。在本机使用 Nile 测试时，先将 `app.listen` 的监听地址设为 `127.0.0.1`，再启动示例，并通过 `/supported` 确认 Nile 已注册 `exact`。[本地启动步骤](/zh-Hans/x402/getting-started/quickstart-for-sellers/#42-启动-facilitator)
- **BSC 或 Base。** 选择已公布支持目标网络和方案的托管 Facilitator，或使用 `@x402/evm` 自建 EVM Facilitator。自建时需配置 EVM RPC 端点，并为结算钱包准备 BSC 的 BNB 或 Base 的 ETH 作为手续费。

完整配置和接口见 [Facilitator 配置与 API 参考](/zh-Hans/x402/core-concepts/facilitator/)。

## 快速参考

| 核心组件     | TRON/BSC/Base 实现详情                              |
| :----------- | :----------------------------------------- |
| **网络环境** | TRON 主网、Nile、Shasta 和显式注册的 EVM 网络。EVM `exact` 客户端和服务端的 `registerExactEvmScheme` 辅助函数在未指定网络列表时注册 `eip155:*`。实际报价使用具体网络，并须匹配 facilitator 公布的方案。BSC 需显式指定代币。 |
| **代币标准** | TRC-20 代币（默认内置 USDT 和 USDD 支持）、BEP-20 代币、ERC-20 代币（Base 官方 USDC） |
| **签名机制** | TIP-712 / EIP-712 类型化数据签名                     |
| **支付方案** | `exact`、`upto`、`batch-settlement`、`exact_gasfree`（仅 TRON）、`auth-capture`（仅 EVM）。 |

## 添加自定义代币

**TRON 资源服务器。** 卖家进程在生成报价时解析代币符号。在 Nile 卖家示例中，请在初始化支付中间件前注册代币。将 `NILE_MYT_ADDRESS` 设为该六位小数 TRC-20 代币合约的 Base58 地址，并在 `exact` 路由上使用 `price: "0.001 MYT"`。

```typescript
import { registerToken, TRON_NILE } from "@bankofai/x402-tron";

const address = process.env.NILE_MYT_ADDRESS;
if (!address) throw new Error("Set NILE_MYT_ADDRESS to the token contract address on Nile");

registerToken(TRON_NILE, {
  address,
  decimals: 6,
  name: "My Token",
  symbol: "MYT",
  assetTransferMethod: "permit2",
});
```

生成的报价包含合约地址、`amount: "1000"` 和 `extra.assetTransferMethod: "permit2"`。Facilitator 需要在 Nile 的 `exact` 方案上支持 Permit2。每个进程都有独立的代币注册表。

**买家。** 在买家进程中执行上面的注册代码，让 SDK 的默认授权策略识别该 Permit2 代币。对新建的 x402 客户端，可按下面的配置允许同一网络和合约，并把单笔付款限制为 `0.001 MYT`。如果客户端已有消费限制，请将该条目加入现有配置。

```typescript
client.setSpendControls({
  allowedAssets: [{ network: TRON_NILE, asset: address, maxAmountPerPayment: "1000" }],
});
```

`"1000"` 是 MYT 的单笔上限。Core 的消费限制仍允许 Nile USDT 等默认资产。使用买家快速入门的客户端测试这条路由时，将 `expectedAsset` 改为 `address`，`expectedAmount` 改为 `"1000"`，让报价筛选条件匹配 MYT。链上额度为零且钱包能签署交易时，SDK 的标准钱包适配器可向 Permit2 发起一次授权，授权额度为 `uint256` 最大值。如果已有额度大于零但不足，默认策略会返回 `approval_reset_required`，需要先将额度清零再重试。详见[客户端消费限制](/zh-Hans/x402/sdk-features/#client-功能)。

**EVM 资源服务器。** 对于自定义 BEP-20 或 ERC-20 代币，将路由的 `price` 设为 `{ asset, amount, extra }`。填写代币合约地址、以最小单位计量的金额，以及代币和 Facilitator 均支持的转账方式。

## 总结

x402 专为区块链架构深度定制，提供了原生的 TRC-20/BEP-20/ERC-20 代币集成与安全签名支持。

### 核心要点

- **开发环境**：推荐优先使用 **测试网** 进行开发与调试。
- **默认结算资产**：TRON/BSC 路由使用各自配置的稳定币；Base 使用官方 **USDC**。
- **安全机制**：TIP-712 / EIP-712 类型化数据签名机制确保了安全且最小化信任 (Trust-minimized) 的支付授权流程。
- **自定义代币**：卖家在资源服务器进程中注册 TRON 代币符号，或在路由上显式配置价格。买家在对应网络放行该代币合约。
