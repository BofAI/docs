---
title: '官方 Facilitator'
description: '官方 x402 Facilitator 的接入、API Key 管理、缓存刷新与认证故障处理。'
---

# 官方 Facilitator

## 什么是官方 Facilitator？

官方 **Facilitator** 是由 **BANK OF AI** 提供的托管结算服务，用于处理 **x402 支付流程中的验证与链上结算**。
在传统架构中，如果开发者希望支持链上支付，通常需要自己完成以下工作：

- 部署或维护区块链节点
- 实现支付验证逻辑
- 构建链上结算流程
- 管理 Energy / Gas 费用
- 处理交易状态与失败重试

这些工作不仅复杂，而且会显著增加系统运维成本。

**官方 Facilitator 的核心作用，就是将这些复杂的链上处理流程统一托管。**
开发者只需要调用 Facilitator API，即可完成支付验证和结算，无需直接操作区块链基础设施。

### 使用官方 Facilitator 的主要优点

**1️⃣ 无需部署区块链基础设施**

卖家将支付授权提交给官方 Facilitator 验证和结算，无需为此运行区块链节点。

**2️⃣ 卖家无需为结算钱包充值**

官方 Facilitator 为其广播的结算交易支付 TRON 能量和带宽费用，或 EVM 网络的 gas 费。买家首次向 Permit2 授权是单独一笔交易；采用普通链上授权时，买家需要相应的链上资源或适用的授权赞助。使用 TRON `exact_gasfree` 时，由 GasFree 服务商支付链上费用，再从买家的 GasFree 账户中以支付代币收取中继费。

**3️⃣ 极简接入架构**

开发者只需要在服务端配置 Facilitator 地址，即可接入支付结算流程。
无需编写复杂的链上交互代码，大幅减少开发时间。

**4️⃣ 官方维护与持续升级**

Facilitator 由官方持续维护和升级，包括：

- 网络升级适配
- 安全策略更新
- 交易处理优化

开发者无需担心底层区块链变化带来的系统维护问题。

**5️⃣ 稳定可靠的支付处理能力**

官方 Facilitator 能够稳定处理生产环境中的支付请求，避免开发者自行实现时可能出现的安全或性能问题。

> 简单来说：**Facilitator 就像一个“链上支付结算网关”**，开发者只需要调用 API，就可以完成完整的链上支付流程。


---

## 如何调用官方 Facilitator？

要调用官方 Facilitator，只需要在服务端配置官方提供的 **Facilitator 服务地址** `https://facilitator.bankofai.io`。

用 `GET https://facilitator.bankofai.io/health` 检查 API 进程是否响应。即使资源赞助正在恢复，该端点也会返回 HTTP `200` 和 `{"status":"ok"}`。要检查 Nile 授权资源赞助的就绪状态，请在同一服务上查询 `GET /sponsoring/ready?network=tron:3448148188`。该网络的赞助服务就绪时返回 `200`，未就绪时返回 `503`。

要核实处理此次请求的实例版本，可运行 `curl -si https://facilitator.bankofai.io/health` 查看响应头。运行 v2.3.7 的实例返回 `X-Facilitator-Version`，若构建提供了有效提交号，还会返回 `X-Facilitator-Revision`。

官方 Facilitator 支持 **两种调用模式**。

| 模式 |限速 |说明 |
|-----|-----|-----|
| **匿名调用（Anonymous Mode）** | 官方服务：每个 IP 每分钟最多 10 次，`/verify` 与 `/settle` 分别计数；这也是自建部署未配置 `rate_limit.anonymous` 时的默认值（可自行调整） | 不需要 API Key，适用于本地开发和功能测试 |
| **API Key 调用（API Key Mode）** | 官方服务：每个 API Key 每分钟最多 1000 次，`/verify` 与 `/settle` 分别计数；自建部署未配置 `rate_limit.authenticated` 时采用相同默认值（可自行调整） | 需要 API Key，适用于生产环境和高频支付请求 |

Facilitator 通过有效的 `X-API-KEY` 识别卖家，决定可用功能和相应的限额。

> **计数按实例进行。** 官方生产配置使用 `rate_limit.store: memory`，每个 facilitator 实例各自维护计数器；落到不同实例上的请求不会累计到同一个总数里。自建部署默认同样使用内存存储——如需在多个副本间共享计数，请设置 `rate_limit.store: redis`（并配置 `redis_url`）。




---

### 匿名调用模式（Anonymous Mode）

普通付款可以匿名调用 `POST /verify` 和 `POST /settle`。官方服务对这两个接口分别按每个 IP 每分钟 10 次限流。也可以匿名查询服务支持的网络和方案。

```bash
curl --fail --silent --show-error https://facilitator.bankofai.io/supported
```

在官方服务上为 Nile USDT 请求 TRC-20 授权资源赞助时，需要携带有效 Key。匿名赞助请求会收到 HTTP `403` 和 `sponsor_auth_required`。用 `GET /payments` 获取卖家记录流也需要有效 Key。按交易哈希或按 `network` 和 `nonce` 查询匹配的付款记录时，可匿名访问。

服务检查的是已签名付款载荷中的扩展。付款方已有足够的 Permit2 额度时，TRON 客户端扩展会在发送付款前移除赞助声明。即使路由报价声明了赞助，这笔普通付款也可以使用匿名限额。

`/settle` 返回 `403 sponsor_auth_required` 时也会附带 `Retry-After: 15`。请先配置服务认可的 Key，再重试该请求。

---

### API Key 调用模式（API Key Mode）

在 API Key 模式下，请求需要在 HTTP Header 中携带 `X-API-KEY`：

```http
X-API-KEY: your_api_key_here
```

在 Bash 中按[卖家快速入门第 4.3 步](../getting-started/quickstart-for-sellers.md#43-将-api-key-接入您的-server)设置 `FACILITATOR_API_KEY`，再在同一终端查询最近一条卖家记录。有效 Key 对应的卖家尚无记录时，接口返回 `[]`。

```bash
printf 'X-API-KEY: %s\n' "$FACILITATOR_API_KEY" |
  curl --fail-with-body --silent --show-error --header @- 'https://facilitator.bankofai.io/payments?limit=1'
```

此命令使用 curl 7.76.0 或更高版本。遇到 HTTP 错误时，curl 保留 JSON 响应体，并以状态码 22 退出。查询卖家列表时，`400 missing_identity_or_auth` 表示请求未携带服务认可的卖家密钥。已携带密钥但密钥缓存不可用时，可能收到 `503 api_key_auth_unavailable`。

官方服务识别 Key 后，`/verify` 和 `/settle` 各自的限额为每个 Key 每分钟 1,000 次。生产服务可配置 Key，以使用此限额并按卖家身份查询记录。

---

### Key 刷新与暂时性认证故障

Facilitator 从 DevCenter 读取活动 Key 并缓存；内置生产配置每 **5 秒**刷新一次。新建和删除 Key 都须等到下一次成功刷新后才会影响认证，不能视为即时生效。各进程独立刷新，多副本不保证同时生效，数据库读取耗时也会影响实际生效时间。

缓存仍有效时，错误、尚未同步或已同步撤销的 Key 会按匿名请求处理，不会统一返回 401；成功调用不代表 Key 已被识别。尤其是按交易哈希或授权身份查询记录时，只有**有效且已识别的 Key**才会应用卖家过滤。

如果 DevCenter 暂时不可用，已有快照最多继续使用三个刷新间隔（生产配置为 **15 秒**，从最后一次成功读取起算）。达到期限后，带 `X-API-KEY` 的 `/verify`、`/settle`、`/payments` 与 `/payments/tx/{tx_hash}` 返回 HTTP **503**，原因码为 `api_key_auth_unavailable`，直到刷新恢复。该错误不带 `Retry-After`；请保留 Key 并退避重试，不要删除认证头来绕过错误。匿名请求继续遵循原有策略。

各接口的具体错误响应见 [Facilitator API Key 缓存说明](../facilitator#api-key-缓存与认证不可用)。

---

## 申请 API Key

要解锁生产级别的吞吐量，请在管理后台免费申请 API Key：[https://admin-facilitator.bankofai.io](https://admin-facilitator.bankofai.io)


这是一个可以用浏览器访问的管理面板，你在这里完成账号注册（通过 TronLink 钱包）、创建 API Key 并进行管理。管理后台与支付处理无关，只用于 API Key 的管理。

---

:::warning
## 安全注意事项

- **API Key 泄露等同于身份泄露**：任何持有你的 API Key 的人都可以以你的名义消耗你的限速配额，请像保护密码一样保护它。
- **不要提交到代码仓库**：确保 `.env` 文件已添加到 `.gitignore`，避免将密钥上传到 GitHub 等公共平台。
- **每个账户限 1 个 Key**：如果你认为 Key 已泄露，请登录管理后台删除旧 Key 并重新创建，旧 Key 在 Facilitator 下一次成功刷新 Key 缓存后失效。
- **签名授权不等于转账**：登录时的钱包签名仅用于身份验证，不会触发任何资产转移。
:::

---

### 申请 API Key 的步骤

#### 前提条件

你需要一个支持的区块链钱包（推荐使用 **TronLink** 钱包）用于登录验证。API Key 与你的链上身份绑定，每个账户最多创建 **1 个** API Key。

#### 操作步骤

**第一步：进入登录页**

打开浏览器，访问 [https://admin-facilitator.bankofai.io](https://admin-facilitator.bankofai.io)，进入 Facilitator 管理后台登录页。

<div style={{ textAlign: 'left' }}>
  <img
    src={require('./images/facilitator_1.jpg').default}
    alt="Facilitator 登录页的钱包选项 TronLink"
    width="100%"
    height="30%"
  />
</div>

**第二步：点击 TronLink 连接钱包**

页面会提示你选择钱包，点击 **TronLink**。根据你的钱包状态，后续流程略有不同：

- **钱包未登录**：TronLink 会先弹出密码输入框，输入密码解锁后，页面再次出现钱包选择弹窗，继续点击 **TronLink**，随后弹出消息签名窗口。

    <div style={{ textAlign: 'left' }}>
    <img
        src={require('./images/facilitator_2.jpg').default}
        alt="TronLink 解锁钱包的密码输入框"
        width="40%"
        height="30%"
    />
    </div>

- **钱包已登录**：点击 TronLink 后直接弹出消息签名窗口。

**第三步：签署登录消息**

在 TronLink 中核对 Facilitator 登录消息，点击**签名**以验证钱包地址。

<div style={{ textAlign: 'left' }}>
  <img
    src={require('./images/facilitator_3.jpg').default}
    alt="TronLink 请求签署 Facilitator 登录消息"
    width="40%"
    height="30%"
  />
</div>

> 钱包在链下签署这条登录消息。签名无需支付 TRX，也不会转移资产。

**第四步：进入 Dashboard**

登录成功后，你将自动跳转到 Dashboard 界面。在这里你可以看到账户概览和 API Key 管理入口。

<div style={{ textAlign: 'left' }}>
  <img
    src={require('./images/facilitator_4.jpg').default}
    alt="Facilitator 控制台中的创建 API Key 按钮"
    width="100%"
    height="30%"
  />
</div>

**第五步：创建 API Key**

点击页面上的 **"创建 API Key"** 按钮，系统会弹出创建成功的确认弹窗，点击弹窗中的 **"确认"** 继续。

<div style={{ textAlign: 'left' }}>
  <img
    src={require('./images/facilitator_5.jpg').default}
    alt="API Key 创建成功弹窗中的复制和确认按钮"
    width="100%"
    height="30%"
  />
</div>

> **安全提示**：请勿将你的 API Key 泄露给任何人。

**第六步：查看、复制与管理 API Key**

点击 **"确认"** 后，你将回到 Dashboard 页面，API Key 默认以隐藏状态显示。你可以通过以下方式管理：

- **查看 / 隐藏**：点击 API Key 右侧的 **View** 按钮，即可在明文显示与隐藏之间切换。无论当前是显示还是隐藏状态，都可以直接复制 Key。
- **删除**：点击最右侧的 **Delete** 按钮，可以删除当前 API Key。删除后旧 Key 在 Facilitator 下一次成功刷新 Key 缓存后失效，你可以重新创建一个新的 Key。

<div style={{ textAlign: 'left' }}>
  <img
    src={require('./images/facilitator_6.jpg').default}
    alt="控制台中隐藏的 API Key 及查看、复制和删除按钮"
    width="100%"
    height="30%"
  />
</div>

> **安全提示**：不使用时建议保持 Key 隐藏状态，避免在他人面前无意暴露。

---

## API 端点

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/health` | 服务健康检查 |
| GET | `/supported` | 查询支持的支付能力和配置 |
| POST | `/verify` | 验证支付载荷有效性（**受限速保护**） |
| POST | `/settle` | 结算已授权的付款（**受限速保护**）。TRON `upto` 付款通过验证且实际用量为零时，结算成功，无需提交链上交易。 |
| GET | `/payments/tx/{tx_hash}` | 按结算交易哈希查询支付记录 |
| GET | `/payments?network={network}&nonce={nonce}` | 按链上授权身份查询支付记录 |
| GET | `/payments` | 已认证卖家的结算记录流（`?limit=&offset=`；`limit` 默认 `50`、上限 `200`——超过 `200` 会被静默压到 `200`，不会报错；`offset` 默认 `0`） |
| GET | `/sponsoring/ready` | 查询 TRON 授权资源赞助的就绪状态。查 Nile 用 `?network=tron:3448148188`，省略参数则检查全部已配置的赞助网络。至少查到一个网络且全部就绪时返回 `200`，否则返回 `503`。显式传空值或指定未配置的网络时，`mode` 为 `"DISABLED"`。 |

> **不存在** `/fee/quote` 端点，各方案也不收取 facilitator 费用。Facilitator 对 `/verify` 与 `/settle` 分别计数。GasFree 代理也可能转发上游中继的限流响应。超出 Facilitator 自身限额的请求返回 HTTP `429`、响应体 `{"error":"rate_limit_exceeded"}`，并带 `Retry-After` 头。

### 官方服务结算的网络与方案

| 网络 | 环境 |
|---|---|
| `tron:728126428`（TRON 主网）· `tron:3448148188`（Nile） | 主网 · 测试网 |
| `eip155:56`（BSC）· `eip155:97`（BSC 测试网） | 主网 · 测试网 |
| `eip155:8453`（Base）· `eip155:84532`（Base Sepolia） | 主网 · 测试网 |

以上网络均注册了 `exact`、`upto` 与 `batch-settlement`。服务持有相应的 GasFree 中继凭证时，TRON 主网与 Nile 还会注册 `exact_gasfree`。

调用 `POST /verify` 和 `POST /settle` 时，`paymentRequirements.network` 和 `paymentPayload.accepted.network` 都应使用该部署的 `GET /supported` 返回的十进制 TRON 网络标识。Nile 应填写 `tron:3448148188`。自托管服务的 YAML 配置接受旧写法 `tron:0xcd8690dc`，但支付请求使用这一写法会匹配不到已注册的 Nile 方案。

`/supported` 列出两个扩展：

- BSC 和 Base 均注册了 `erc20ApprovalGasSponsoring`。在 v2.3.7 实现中，Facilitator 先广播买家已签名的授权交易，再用自己的钱包提交结算。买家支付授权交易的 gas，Facilitator 支付结算交易的 gas。
- `trc20ApprovalResourceSponsoring`——TRON 授权资源赞助**仅在 Nile 上启用**，仅针对配置的资产（Nile USDT），并且**需要 API Key**。匿名请求若携带该扩展，会被以 `sponsor_auth_required` 拒绝；已认证请求若针对 TRON 主网，会被以 `sponsor_network_disabled` 拒绝。`GET /sponsoring/ready` 可查询赞助运行时是否就绪。

要向 SDK 客户端提供授权赞助，卖家需在路由上声明相应扩展。客户端从 `PAYMENT-REQUIRED` 发现赞助选项，Facilitator 按自身配置校验提交的赞助请求。

### 支付记录查询

只有 `/settle` 会写入付款记录。`status` 的取值为 `"success"` 或 `"failed"`。若 SDK 返回 `settlement_pending`，该次记录的 `status` 为 `"failed"`，`errorReason` 为 `"settlement_pending"`。

从 v2.3.7 起，TRON 待确认交易可由原卖家使用相同载荷和结算条件，在保留记录的进程上继续查询。更换同一卖家名下的 API Key 不影响恢复，匿名请求仍须匿名重试。若 `/settle` 返回 HTTP `503` 和 `settlement_store_unavailable` 或 `wallet_cli_busy`，请遵循 `Retry-After: 15`。先检查原交易 ID 或 GasFree 追踪 ID，再决定是否重试。[重试条件和记录规则](/zh-Hans/x402/core-concepts/facilitator/#facilitator-237)

部分请求会在写入前返回。例如，Permit2 nonce 已被消耗且无法匹配原卖家的 TRON 待确认交易时，接口返回 HTTP `200`、`permit2_nonce_consumed` 和空交易 ID，这次请求不会新增记录。若写入失败，`/settle` 仍返回原结算结果，按交易哈希查询可能得到 `404`，卖家列表也可能缺少该笔记录。若原回执带有交易 ID，请先在对应网络核对交易结果，再决定是否重试付款。

`GET /payments/tx/{tx_hash}` 按交易哈希查询。`GET /payments` 的 `network` 和 `nonce` 都有值时按授权查询，`asset` 和 `payer` 是可选筛选条件。若四项均为空，带有效 Key 的请求将得到卖家记录列表。查询值须与记录原文一致，包括 TRON 网络标识的写法和地址的大小写。这两种查询在没有匹配记录时返回 HTTP `404`。查到记录时返回 JSON 数组，按插入顺序从新到旧排列，每条记录包含以下字段。

- `network` — CAIP-2 网络标识符
- `scheme` — 支付方案（例如 `exact`）
- `asset` — 代币合约地址，可为 `null`
- `payer` — 付款方地址。无法识别付款方时可能为 `null` 或空字符串 `""`
- `nonce` — 授权 nonce，可为 `null`
- `amount` — 以字符串表示的最小单位金额。TRON 批量 `claim` 成功时只登记应付金额，此字段为 `""`。结算机制省略金额时取请求金额，失败记录也可能保留该金额。无法保存的值为 `null`。使用 `exact_gasfree` 时，记录保存报价金额。标准客户端签署同一金额，自定义客户端可以签署更大的 `payload.gasfree.value`，中继按签名金额转账。`maxFee` 是单独签署的中继费上限。核对实际总支出时，请查已确认的转账金额和实际中继费。
- `txHash` — 交易哈希，缺失时为 `null`。TRON 的 `upto` 付款通过验证后，若实际用量为零，记录为 `status: "success"`、`amount: "0"`、`txHash: null`，可用付款网络和授权 nonce 查询。
- `status` — 本次调用的结果，`"success"` 或 `"failed"`
- `errorReason` — 失败原因（如有）
- `createdAt` — 时间戳

使用 TRON `batch-settlement` 时，成功的入金记录在 `amount` 中保存整笔入金。例如，买家存入 `5000` 个代币最小单位，首次调用收取 `1000`，资源服务器回执会返回 `extra.chargedAmount: "1000"`。后续链下凭证扣费只出现在资源服务器的记录和回执中。汇总调用费用时，应逐次累计回执中的实收金额。

`exact_gasfree` 的 nonce 按账户分配。查询某位买家的付款时，除 `accepted.network` 和 `payload.gasfree.nonce` 外，还应传入签名付款中的 `payload.gasfree.user` 作为 `payer`，并用 `accepted.asset` 作为 `asset`。只传网络和 nonce 可能匹配到同一卖家的另一位买家。同一份授权经过重试也可能留下多条记录。

若 `errorReason` 为 `"settlement_pending"` 且带有 `txHash`，请在记录所示网络查询原交易回执。使用 `exact_gasfree` 时，中继可能已接受付款，而 `txHash` 仍为 `null`。如果 `/settle` 响应包含 `extra.gasfreeTraceId`，请保存该追踪 ID，付款记录中没有这个字段。若 facilitator 为该中继开放了 GasFree 代理，可用 `GET /{profile}/api/v1/gasfree/{traceId}` 查询状态，按原付款网络选择 `mainnet` 或 `nile`。返回 `data.txnHash` 后请核对链上回执，结果仍不明确时请凭追踪 ID 向服务方核对。

> 卖家列表收录调用 `POST /settle` 时使用该卖家有效 API Key 创建的记录。即使卖家拥有收款地址，匿名结算也不会进入其列表。`limit` 和 `offset` 只对列表生效，空页返回 HTTP `200` 和 `[]`。

:::danger 不带 API Key 时
匿名请求下，`tx_hash` 与 `network` + `nonce` 查询**不添加卖家过滤**，返回结果可能包含已绑定卖家的记录——任何持有准确标识符的人都能查到对应记录。`/payments` 列表接口仍要求身份验证，因此不存在免认证的列表接口；但这两个查询接口也没有限流（官方服务按每个 IP 每分钟 10 次的匿名限流只覆盖 `/verify` 与 `/settle`），而结算 tx hash 又是链上公开数据。请把结算元数据视为事实上公开，而非按卖家隔离。

**以上描述的是当前实现行为，不代表推荐的访问控制策略。** 想让查询限定在自己账户范围内请带上 API Key，并且绝不要把结算 tx hash 或其 nonce 当作秘密。
:::

---

## 常见问题

**Q：不配置 API Key 能正常运行吗？**

可以。普通付款可在匿名限额内验签和结算。使用官方 Nile USDT 授权资源赞助或获取卖家记录流时，必须提供服务已识别的有效 API Key。

**Q：API Key 会过期吗？**

目前 API Key 不会主动过期，但如果你主动删除并重新创建，旧 Key 在 Facilitator 下一次成功刷新 Key 缓存后失效。

**Q：我可以在多个项目中使用同一个 API Key 吗？**

可以，同一个 API Key 可以在多个服务实例中复用。在官方服务上，限额按 API Key 而非调用方服务器计算：你的各个实例共用该 Key 每分钟 1000 次 `/settle` 调用的限额（`/verify` 另有独立的 1000 次），不会每台服务器各得一份配额。这些计数器按 facilitator 实例维护（`rate_limit.store: memory`），因此限额在每个 facilitator 实例内生效，而不是一个全局总数。

**Q：我想更换 API Key，怎么操作？**

登录管理后台后，在 Dashboard 点击 **Delete** 删除当前 Key，然后重新点击 **"创建 API Key"** 即可生成新的 Key。删除后旧 Key 在 Facilitator 下一次成功刷新 Key 缓存后失效。每个账户限一个 Key，请安排更换窗口：删除旧 Key、创建新 Key、更新所有使用中的项目，并等待缓存刷新后验证调用。

**Q：Facilitator 会持有我的资金吗？**

Facilitator 负责验证付款和提交交易。`exact` 和 `upto` 结算时直接向你的收款地址付款。`batch-settlement` 则由买家先向链上通道合约存入资金，认领时记账，结算时由合约向收款方付款。

---

## 下一步

- [卖家快速入门](../getting-started/quickstart-for-sellers.md) — 完整的服务端接入流程
- [Facilitator 概述](./facilitator.md) — 深入了解 Facilitator 的工作机制
- [支持的网络与代币](./network-and-token-support.md) — 查看当前支持的区块链网络
