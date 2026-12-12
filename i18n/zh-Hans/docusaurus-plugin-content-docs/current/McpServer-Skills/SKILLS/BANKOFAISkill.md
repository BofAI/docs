# 技能大全

你不需要写代码，不需要懂技术。只要把下面的"参考话术"复制到 AI 对话框里，回车，AI 就会自动帮你干活。

:::warning 三条铁律
BANK OF AI SKILLS 可以操作**真实的链上资产**。区块链交易一旦上链**不可撤销**——没有"撤回"按钮，没有客服回滚。

1. **永远不要把私钥粘贴到聊天窗口里。** 请使用 [wallet-cli](/zh-Hans/wallet-cli/quickstart/)（相当于给 AI 开了一个专用"支付宝"，你不需要把银行卡密码直接给它）。
2. **先看命令支持哪个网络。** 使用 `wallet-cli` Skill 时，可在 Nile 测试转账和 SunSwap V2/V3/V4 流动性操作。该 Skill 的 SunSwap 换币和 SunPump 买入、卖出、发币仅支持 TRON 主网。
3. **确认要求随网络和操作而变。** 主网转账和 DeFi 写入操作会先由 `wallet-cli` Skill 展示预览，等你明确确认后再执行。在 Nile 或 Shasta，明确的转账请求即可授权一次普通转账。修改账户权限等高风险操作在每个网络都需要确认。
:::

---

## 技能一览表

| 技能 | 能干什么 | 需要什么钥匙/密码？ |
| :--- | :--- | :--- |
| **wallet-cli** | 通过 `@tron-walletcli/wallet-cli@4.16.0` 执行 TRON 钱包操作、SunSwap 换币与流动性管理、SunPump 买卖与发币 | 使用软件账户签名时，Agent 通过 `--password-stdin` 传入钱包密码。Ledger 账户需在设备上确认签名。只读账户无法签名。`sunpump launch` 在服务端执行，无需本地账户或密码。 |
| **sunswap**<br/>安装后目录名 `sunswap-dex-trading` | 查价、报价、换币，管理 V2/V3/V4 流动性池 | 查询不需要；交易需要 `TRON_PRIVATE_KEY`（或 `TRON_MNEMONIC` / `AGENT_WALLET_PASSWORD`）；可选 `TRON_NETWORK`、`TRONGRID_API_KEY` |
| **sunpump-agent-skill**<br/>安装后目录名 `sunpump-meme-token-toolkit` | SunPump meme 币：一句话发币（服务端创建，无需钱包），查行情/排行/持有人/钱包持仓，买卖 meme 币（根据代币是否已发射自动选择兑换路线，仅 TRON 主网） | 只读查询与发币免配置；链上买卖需 `TRON_PRIVATE_KEY`（或 `TRON_MNEMONIC` / `AGENT_WALLET_PASSWORD`）；可选 `TRONGRID_API_KEY`、`SUNPUMP_API_BASE_URL`，以及 `TRON_NETWORK`（如设置必须为 `mainnet`） |
| **sunperp-skill**<br/>安装后目录名 `sunperp-perpetual-futures-trading` | 看行情、开仓、平仓、提现 | 公开行情无需密钥。查询个人账户、交易和提现需要 `SUNPERP_ACCESS_KEY` 和 `SUNPERP_SECRET_KEY`。完整提现命令 `withdraw` 还会用 `TRON_PRIVATE_KEY` 签署确认。 |
| **tronscan-skill**<br/>安装后目录名 `tronscan-data-lookup` | 查账户、交易、代币、区块、全网数据 | 设置 `TRONSCAN_API_KEY` 可直连 TronScan |
| **usdd-skill**<br/>安装后目录名 `usdd-just-protocol` | 主网 PSM 兑换 USDT 和 USDD、查询金库和余额 | 查询 PSM、金库或指定地址的余额无需私钥。查询本钱包余额及运行 PSM 兑换（含 `--dry-run`）需要 `TRON_PRIVATE_KEY`。`TRONGRID_API_KEY` 可选。 |

上表中有 5 个 Skill 的安装目录名与仓库目录名不同。通过 `npx skills` 全局安装的 Skill 可用 `npx skills@1.7.4 list -g` 按名称查看。如果为多个客户端分别安装了副本，请使用安装完成时为目标客户端列出的目录。通过 wallet-cli 专用脚本安装时，请到脚本输出的路径核对。

### 凭据配置

官方钱包配置见 [wallet-cli 快速入门](/zh-Hans/wallet-cli/quickstart/)。不要把私钥或密码交给聊天窗口。其他 Skill 按各自说明配置：TronScan API Key、SunPerp API Key/Secret，以及 USDD 或提现所需签名参数不会自动转换成 wallet-cli 配置。

独立的 SunSwap 和 SunPump Skill 使用 `sun-cli` 1.2.2 及其依赖 Agent Wallet 2.x。已有的钱包配置优先于 `TRON_PRIVATE_KEY` 或 `TRON_MNEMONIC`，`AGENT_WALLET_PASSWORD` 用于解锁 2.x 钱包库。如果也在使用 Agent Wallet 3.x，请用 `AGENT_WALLET_DIR` 为 `sun` 进程指定独立的 2.x 目录。2.x 无法读取包含 3.x `wallet_cli` 条目的配置。如需使用环境变量里的私钥，可让 `sun` 读取空目录，并保持 `AGENT_WALLET_PASSWORD` 未设置。交易前请在同一环境运行 `sun --json wallet address`，核对是否为预期的签名地址。

B.AI 的 API Key 在 [控制台](https://chat.bankofai.io/key)获取，通过 wallet-cli 支持的配置方式保存；不要打印或提交凭据。

## 还没安装？

去 **[快速开始](./QuickStart.md)** 花 1 分钟装一下，装完再回来挑你想用的技能。

---

## wallet-cli {#wallet-cli}

`wallet-cli` Skill 使用 `@tron-walletcli/wallet-cli@4.16.0` 执行 TRON 转账、质押、资源代理、SR 投票、权限管理、合约调用、签名和链上查询。Agent 通过 `-o json` 调用 CLI，根据退出码和结构化字段判断结果。

**只读查询**

> 用 wallet-cli 查一下我在 Nile 上的账户余额和质押状态。

> 这笔交易上链了吗？用 wallet-cli 查下状态：`<你的-tx-id>`

> 把 wallet-cli `tx send` 命令的参数 schema 列给我看（`--json-schema`）。

**需要你确认才会执行：**

> 用 wallet-cli 在主网给 T... 转 10 TRX。

> 帮我质押 100 TRX 换能量——主网操作会先给你预览、等你明确确认。

:::tip
wallet-cli 是官方钱包与 CLI 接入入口；其他 Skill 和服务端可能使用各自的签名实现。按实际依赖配置，不要求所有项目同时迁移。
:::

:::caution 密码与钱包管理的硬性边界
Agent 执行时，钱包密码只能通过 `--password-stdin` 从受信来源传入——AI 不会把密码放进命令行参数、环境变量或对话里，也永远不会让你在聊天中粘贴密码、助记词或私钥。`import` / `backup` / `delete` / `change-password` 这几类根钱包管理命令**按技能策略仅限你本人执行**：即使你给出确认，AI 也不会代跑。这是技能层面的拒绝，而非 CLI 的强制锁——CLI 自身只对 `import mnemonic` / `import private-key` / `import keystore`（`import watch` 和 `import ledger` 不需要）、`change-password`，以及不带 `--yes` 的 `delete` 强制要求 TTY，`backup` 甚至公开提供了 `--password-stdin` 的用法。主网上任何动钱的操作都会先预览、再等你明确确认。
:::

命令和配置使用十进制 CAIP-2 网络标识 `tron:728126428`（主网）、`tron:3448148188`（Nile）、`tron:2494104990`（Shasta）。CLI 选择网络时也接受 `tron:mainnet`、`tron:nile` 和 `tron:shasta`。当前 x402 路由使用相同的十进制标识。参见 [x402 网络与代币支持](/zh-Hans/x402/core-concepts/network-and-token-support/)。

DeFi 操作中，`sunswap swap` 和 `sunpump buy`、`sell`、`launch` 使用 TRON 主网。SunSwap V2/V3/V4 流动性操作也可以在 Nile 测试。主网写操作前，Skill 会先执行 `--dry-run`，用自然语言说明预览结果并请求确认，包括所需授权和换币的最低到账量。SunPump 发币由平台创建，代币所有者也由平台选定。参见 [Wallet CLI 命令参考](/zh-Hans/wallet-cli/command-reference/#tron-transaction-execution)。

---

## sunswap {#sunswap}

想在 SunSwap 上换币、查行情、管理流动性？对 AI 说下面的话就行。本技能基于 `@sun-protocol/sun-cli`（固定 1.2.2 版，需自行安装：`npm install -g @sun-protocol/sun-cli@1.2.2`），同时支持换币、V2 AMM、V3 集中流动性以及带 hooks 的 V4 池子。

**只读查询**

> TRX 现在值多少钱？

> 100 USDT 在 SunSwap 上能换多少 TRX？

> 用 `sun --json pool top-apy --page-size 10` 列出榜单前十项，并注明每个池子返回的收益率字段。

> 帮我查询公开地址 `T...` 持有的 SunSwap V3 流动性仓位。

换币时，`sun swap:quote` 查询兑换路线和预计到账量，`sun --dry-run swap` 展示输入参数后即结束。独立的 SunSwap 和 SunPump Skill 在执行写操作前都应先取得你的确认。`sun-cli` 1.2.2 使用 `--json`、`--output tsv` 或 `--yes` 时都会跳过终端确认提示。

**需要确认的操作**

> 在 Nile 测试网上帮我把 100 TRX 兑换成 USDT。

> 在 SunSwap V2 的 TRX/USDT 池中添加 100 TRX 和 15 USDT 的流动性。

> 铸造一个 V3 仓位：TRX/USDT，0.3% 费率，全价格区间。

> 铸造 V4 仓位，如果池子不存在就用 `--create-pool` 一并创建。

> 帮我收取 V3 仓位 #12345 的手续费奖励。

**实战场景：**

> 想搬砖？ "帮我算算 100 U 在 SunSwap 换成 TRX 划不划算？"

> 比较第一页 V3 池子返回的 `totalApr`，告诉我这一页里哪个池子的值最高。

可以用 `sun --json pool list --protocol V3 --page 1 --page-size 20` 获取这一页。1.2.2 版的 `pool top-apy` 即使指定 `--protocol V3`，也只向接口发送分页参数。报告收益率时请注明接口返回的字段名。

> 想抄底？ "TRX 现在什么价？再帮我看看这个池子最近 7 天的成交量变化。"

:::tip V3 费率档位与 tick 对齐
V3 仅支持 `100`、`500`、`3000`、`10000` 四档费率（对应 0.01% / 0.05% / 0.3% / 1%）。`--tick-lower` 与 `--tick-upper` 必须是对应费率的 tick 间距（1 / 10 / 60 / 200）的整数倍。AI 会在铸造前帮你校验，未对齐的 tick 会在链上直接失败。
:::

---

## sunpump-agent-skill {#sunpump-agent-skill}

想玩 SunPump 上的 meme 币？这个技能基于 `@sun-protocol/sun-cli`（固定 1.2.2 版，需自行安装：`npm install -g @sun-protocol/sun-cli@1.2.2`），帮你发币、查行情、做研究、买卖 meme 币。发币（`sun sunpump launch`）在**服务端完成、无需钱包**：给出名称、符号、描述和 logo，由平台签名并广播创建交易。交易时它会**自动判断交易路径**：还没在 SunSwap V2 上创建交易对的「发射前」代币走 `sun sunpump buy/sell`，已在 SunSwap V2 建好交易对的「发射后」代币走普通 `sun swap`——下单前 AI 会先用 `sunpump state` 帮你确认走哪条路。**sunpump-agent-skill 的所有功能（查询和交易）都只支持 TRON 主网，不支持测试网。**

**只读查询**

> SunPump 上 24 小时涨幅前 10 的 meme 币有哪些？

> 帮我查一下代币 TXYZ... 的详情：价格、市值、24h 成交量、持有人数。

> 帮我看看 TXYZ... 的持有人分布，有没有被少数地址控盘？

> 查一下钱包 T... 在 SunPump 上的持仓和最近 20 笔交易。

**需要你确认才会执行（AI 会先把账单给你看）：**

> 在 SunPump 上发一个 meme 币：名称〈你的代币名〉、符号〈SYMBOL〉、描述〈一句话介绍〉、logo 用〈你的图片路径〉。

> 帮我在 SunPump 上用 10 TRX 买入 TXYZ...（还没发射到 SunSwap 的代币）。

> 帮我卖掉 1000 个 TXYZ...，滑点放到 5%。

> 帮我买点已经发射到 SunSwap 的 TXYZ...，用 100 TRX，滑点 1%。

**实战场景：**

> 想找热门新币？ "帮我列出 SunPump 上 24h 成交量前 10 的代币，再挑第一名看看持有人集中度。"

> 想趁发射前买入？ "TXYZ... 现在是什么状态？如果还在发射前，帮我用 10 TRX 买入。"——AI 会先查 `state`，再报价，确认后才下单。

> 想盘点战绩？ "帮我看看钱包 T... 的 SunPump 持仓和买入历史。"

:::tip 发射前 vs 发射后
先用 `sun sunpump state` 查看代币状态。`1 TRADING` 和 `2 READY_TO_LAUNCH` 表示仍可通过绑定曲线买卖，使用 `sun sunpump buy` 或 `sell`。状态变为 `3 LAUNCHED` 后，代币已迁移到 SunSwap V2，使用 `sun swap`。`0 NOT_EXIST` 表示 SunPump 未识别该代币，应停止报价和交易。
:::

:::caution meme 币风险高
meme 币波动剧烈、容易被庄家控盘。AI 在给你看代币信息时会顺带提示持有人集中度——如果前 5 名地址合计持仓超过总量的 40%，会明确警告你有 rug pull 风险。绑定曲线路径（`sunpump buy` / `sell`）默认滑点 5%；代币发射后改走 `sun swap`，默认滑点是 0.5%，买卖前请务必看清报价再确认。
:::

:::tip 关于发币（launch）
发币走 SunPump agent 端点，由平台签名并广播创建交易，**无需钱包**。名称、符号、描述必填；Skill 会在发币前要求提供 logo 图片，因为不带 logo 的发币请求经常以服务端错误 `Invoke third part error` 失败。成功后 AI 会报告新代币的合约地址和创建交易哈希。与其它 SunPump 操作一样，发币**仅支持主网**——传入任何非主网 `--network` 都会在执行前被直接拒绝，连 `--dry-run` 也不例外。
:::

---

## sunperp-skill {#sunperp-skill}

用 `position.js get_leverage` 查看合约当前杠杆。需要调整时，先用 `position.js set_leverage` 设置，下单前再查询一次确认已生效。默认允许设置的上限为 20 倍。`order.js place` 只校验可选参数 `lever_rate` 是否超过上限，发给交易所的订单中没有这个字段。下单数量 `volume` 的单位是合约张数。

`order.js place` 会输出交易所的响应。即使命令成功退出，也要检查响应是否报错。下单前指定并保存唯一的 `client_order_id`。如果没有收到响应，重试前先用 `order.js info` 传入 `contract_code` 和原来的 `client_order_id` 查询订单状态。也可以用准确的交易所 `order_id` 查询。如果交易所以 JSON 数字返回订单号，且数值超过 JavaScript 安全整数范围，脚本打印的订单号可能丢失精度。

开仓单默认要求止损，参考价取委托价格。未给价格时，脚本尝试读取最新行情的 `tick.close`。省略 `sl_trigger_price` 时，脚本按参考价下方 5%（买入）或上方 5%（卖出）计算触发价，再四舍五入到小数点后两位。例如，委托价为 `0.05` 的买单会得到同为 `0.05` 的触发价。低价合约应显式传入符合最小报价单位的正数触发价，并核对买单止损低于参考价、卖单止损高于参考价。能取得参考价时，脚本只检查指定的触发价与参考价相差是否超过 25%，两个方向都会接受。只减仓订单（`reduce_only=1`）跳过这项检查。

**只读查询**

> BTC-USDT 永续合约现在什么价格？24h 涨跌和资金费率呢？

> 我的 SunPerp 账户余额和可用保证金是多少？

> 我当前有哪些未平仓位？显示开仓均价、未实现盈亏和强平价。

**需要你确认才会执行：**

> 先查 BTC-USDT 当前杠杆，再给我看一笔 10 倍杠杆、止损 5% 的市价多单，数量 1 张。调整杠杆或下单前先让我确认。

> 列出我的 BTC-USDT 仓位，告诉我准备平掉哪些方向的仓位，等我确认后再平仓。

只平一个合约时，先用 `position.js list contract_code=BTC-USDT` 查询持仓。对每个已确认要平的仓位，将它的 `contract_code`、`margin_mode` 和 `position_side` 传给 `order.js close`。单向持仓用 `both`，双向持仓按实际方向填 `long` 或 `short`。`order.js close_all` 会平掉整个账户的仓位，即使传入合约代码也会忽略。

> 我想从 SunPerp 提现 10 USDT，请先列出收款地址、金额和手续费，等我确认。

提现需要具有 **Withdraw** 权限的 SunPerp API Key。运行 `wallet.js withdraw` 前，请确认提现信息，并检查是否已配置 `TRON_PRIVATE_KEY`。脚本先提交申请，再检查签名密钥。如果打印 nonce 后报缺少密钥，表示 SunPerp 已受理申请，脚本停在确认之前。

分步签名时，`wallet.js apply` 返回 nonce、待签内容和到期时间，`wallet.js confirm` 接收 nonce 和签名。交易所以 HTTP 200 返回业务错误时，这两条命令仍可能退出 `0`。请检查响应中的 `status` 和 `error-code`，再决定是否继续或报告成功。

**实战场景：**

> 被套牢了？ "帮我看看 BTC 现在的资金费率，建议做多还是做空？"

> 想控制风险？ "帮我把 BTC-USDT 的杠杆降到 5 倍，然后小仓开一个 BTC-USDT 多单，止损 3%。"（止损在开仓时设置；Skill 没有修改已有仓位止损的命令）

> 想了解全局？ "帮我列出所有可交易的永续合约，按 24h 成交量排序。"

---

## tronscan-skill {#tronscan-skill}

随包脚本查询 TRON 主网的账户、交易、代币、区块和网络统计。默认通过 BofAI 代理查询，设置 `TRONSCAN_API_KEY` 后直连配置中的 TronScan API。传入 `--network` 或设置 `TRON_NETWORK` 都不会将这些脚本切换到测试网。

> 帮我查询地址 TDqSq...xxxxx 的完整账户信息和持仓。

> 查询这笔交易的详情：abc123...

> 显示市值排名前 10 的 TRC20 代币。

> 给我一份 TRON 全网概览：当前 TPS、超级代表数量、账户总数。

查询转出的 USDT 前，请在运行脚本的终端设置你自己的 `TRONSCAN_API_KEY`。免 Key 代理目前对该接口返回 HTTP 404。将 `ADDRESS` 设为发送方的主网公开地址，在 `tronscan-data-lookup` 目录运行以下命令。脚本会把 `--direction` 原样传给 TronScan 的 `/api/transfer/trc20`。用 `1` 查转出，返回记录的 `from` 应为该地址。用 `2` 查转入，对应字段为 `to`。[TronScan 接口文档](https://docs.tronscan.org/en/api/wallet/transfer-trc20)

```bash
node scripts/transfer.js --trc20 "$ADDRESS" --direction 1 \
  --token TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t --limit 20 --start 0
```

**实战场景：**

> 发现了一个新币，想看靠不靠谱？ "帮我查一下代币 TXX... 的持仓分布和合约验证状态。"

> 过去 24 小时里，这个地址转出的 USDT 中有哪些单笔超过 10 万？

用毫秒时间戳设置 `--start_timestamp` 和 `--end_timestamp`，再用 `--start` 翻页。`start + limit` 最大为 10,000，记录更多时需缩短每次查询的时间范围。筛选单笔超过 10 万 USDT 的转账时，将原始 `amount` 按整数与 `100000000000` 比较，只保留严格大于该值的记录。

> 核实一笔转账？ "帮我查一下这笔交易到底成功了没有：abc123..."

---

## usdd-skill {#usdd-skill}

这个 Skill 使用随包提供的 TRON 主网合约地址，可以查询 PSM（锚定稳定模块）、USDD 金库和代币余额，也可以通过 PSM 兑换 USDT 和 USDD。默认网络是 `mainnet`。

**只读查询**

> 查一下 PSM 当前的手续费率、可用 USDT 储备和 USDD 总供应量。

> 查一下指定地址的 USDD、USDT 和 JST 余额。

> 列出各类金库的链上债务和债务上限。TRX-A 在配置文件里的稳定费率是多少？

> 查一下 CDP #42 的抵押品、债务和按 Vat 的 `spot` 计算的抵押率。

`balance.js` 会逐个代币查询余额。某个代币查询失败时，它仍返回这一项，`balance` 为 `"0"`，并带有 `error`。统计持仓前先检查每项的 `error`，将失败项标为余额未知。

`psm-info.js` 从合约读取 `tin` 和 `tout` 两项费率。`vault-info.js` 从链上读取债务和债务上限，`stability_fee_pct` 来自随包的 `resources/usdd_contracts.json`。金库功能只支持查询。

汇总债务前先检查 `vaults` 数组里每一项的 `error`。若只有部分读取成功，应把这些金库的债务之和标为小计，并列出缺少哪些金库。如果全部读取失败，即使命令正常退出，总债务也应标为未知。查询单个 CDP 时，`--cdp` 应传入 JavaScript 安全整数范围内的十进制正整数。例如，传入 `42x` 实际会查询 42 号 CDP，脚本不会提示输入错误。

**兑换预览与执行**

> 预览卖出 1000 USDT 换 USDD，告诉我是否需要授权。

> 我想收到 500 USDT。先查 PSM 手续费率和储备，再用 USDD 购买这 500 USDT 做一次预览。

`psm-swap.js sell 1000` 的金额是**付出的 USDT**，`buy 500` 的金额是**要收到的 USDT**。先加 `--dry-run` 查看余额和授权。余额不足时，结果的 `status` 为 `failed`。预览按两种代币等值检查，未计入 PSM 手续费。购买前还需核对可用 USDT 储备。

买卖两个方向都请传正数，最多六位小数。`amount_usdt` 会原样回显输入，传给 PSM 合约的 USDT 数量则截断为六位小数。例如 `1.2345678` 会显示在结果里，合约参数实际为 `1234567` 个最小单位。买入时，脚本仍按输入的 USDD 精度检查余额和授权，因此额外的小数位还会影响预检。

额度不足时，脚本会提交一笔 `MaxUint256` 授权交易。卖出时授权 GemJoin 使用 USDT，买入时授权 PSM 使用 USDD。脚本在标准错误输出的 `Approval tx:` 后打印授权交易 ID，等待额度生效后才发送兑换。如果等待或后续兑换失败，标准输出可能只剩 `error`。重试前请用日志里的授权交易 ID 核对回执，并查询当前额度。兑换已提交时，用 `status: "submitted"` 结果中的 `tx_id` 核对兑换回执和实际到账金额。

---

## 推荐学习路径

**从只读查询开始。** 用 TronScan Skill 查账户和交易，或用 SunSwap Skill 查价格和报价。这些查询无需配置钱包。

**接下来——用假钱练手：** 按 [sunswap](#sunswap) 的说明配置它自己的钱包凭据，然后在 Nile 测试网上试试换币和流动性操作。转账、质押则需配置 [wallet-cli](/zh-Hans/wallet-cli/quickstart/)——它的账户不会共享给 sunswap。确认 AI 的表现完全符合预期。

**然后——主网小额试水：** 用少量真实资金跑一遍完整流程，确保没有意外。

**最后——放心使用：** 日常操作，根据需要调整参数和技能组合。

---

## 下一步

- 想了解技能背后的工作原理？ → [什么是 Skills？](./Intro.md)
- 遇到问题了？ → [常见问题](./Faq.md)
- 在用 OpenClaw Extension？ → [OpenClaw Extension 文档](../../Openclaw-extension/Intro.md)
