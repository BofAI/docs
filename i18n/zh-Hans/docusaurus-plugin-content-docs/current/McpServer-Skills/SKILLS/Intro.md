# 简介

:::note
官方钱包入口统一为 wallet-cli；支付和充值命令见 [Wallet CLI 指引](/zh-Hans/wallet-cli/)。实际可安装 Skill 以所选发布版本为准。
:::

BANK OF AI SKILLS 为支持 Skills 的 AI 助手提供 TRON 操作流程。每个 Skill 说明使用哪个工具、需要哪些凭据，以及怎样查询数据、预览或执行交易。

---

## 🌟 为什么你需要一套专业的 Skill（技能包）？

`wallet-cli` Skill 规定主网转账和 DeFi 写操作的预览与确认流程。SunPerp Skill 则检查杠杆设置和开仓止损。两者使用各自的命令、凭据和配置。

### 🎬 真实场景还原：当你想"花 50 U 买点 TRX"

> 用 wallet-cli 在主网上把 50 USDT 换成 TRX，先给我看预览。

1. 助手运行 `wallet-cli sunswap swap USDT TRX 50 --network mainnet --dry-run -o json`。CLI 检查输入代币余额，并返回本次兑换的预期到账量和最低到账量。默认滑点容忍度为 0.5%。
2. 对这笔通过路由器执行的兑换，CLI 会检查 USDT 给 Permit2 的授权额度。如果额度不足，预览会列出需授权的金额，本例为 50 USDT。
3. 助手展示网络、金额、最低到账量和所需授权，等你确认后再执行。若要锁定一个最低到账量，可以用 `--min-out` 指定，以 TRX 的最小单位 SUN 表示。[Wallet CLI 命令参考](/zh-Hans/wallet-cli/command-reference/#tron-transaction-execution)

---

## 🛡️ 使用钱包时的授权与确认 {#️-使用-skills-交易你的资产绝对安全}

**"Skills 会越权动用我的资金吗？"**
主网转账和交易前，`wallet-cli` Skill 会展示预览并请你确认。在 Nile 和 Shasta，明确的请求即可授权一次普通转账。修改账户权限等高风险操作在任何网络上都需要确认。[Skill 目录](./BANKOFAISkill.md#wallet-cli)

**"装了一堆 Skills，系统响应会不会变慢？"**
支持按需加载的客户端先读取 Skill 的名称和描述，在选用时才加载完整指引。启动开销取决于客户端和已安装的 Skill 数量。

---

## 目前 Skills 能帮你干什么？

这些技能覆盖 TRON 生态最常用的场景。下表一眼看全：每个技能配一句"参考话术"，复制进 AI 对话框回车就能体验；点技能名查看完整文档。

| 技能 | 一句话能干嘛 | 试试这句话 |
| :-- | :-- | :-- |
| 🧰 [wallet-cli](./BANKOFAISkill.md#wallet-cli) | 通过锁定版 `wallet-cli` npm 包执行 TRON 转账、质押、投票、合约调用、签名、链上查询和 SunSwap、SunPump 操作。软件账户签名时，Agent 通过 `--password-stdin` 传入钱包密码。Ledger 签名需在设备上确认。`import`（含全部子命令）、`backup`、`delete` 和 `change-password` 须由你本人执行。 | "用 wallet-cli 查我在 Nile 上的余额和质押状态" |
| 💱 [sunswap](./BANKOFAISkill.md#sunswap)<br/>`sunswap-dex-trading` | 查价格、比报价、一键换币 | "100 USDT 在 SunSwap 能换多少 TRX？" |
| 🚀 [sunpump-agent-skill](./BANKOFAISkill.md#sunpump-agent-skill)<br/>`sunpump-meme-token-toolkit` | 一句话发 meme 币、SunPump 买卖与行情（仅 TRON 主网；发币无需钱包） | "帮我在 SunPump 上发一个 meme 币" |
| 📈 [sunperp-skill](./BANKOFAISkill.md#sunperp-skill)<br/>`sunperp-perpetual-futures-trading` | 查询行情、开平仓。通过 Skill 调整杠杆时，默认最多可设为 20 倍。开仓单默认要求止损。 | “开一张 5 倍多单，止损触发价设在参考价下方 5%” |
| 🕵️ [tronscan-skill](./BANKOFAISkill.md#tronscan-skill)<br/>`tronscan-data-lookup` | 查询主网账户、交易和代币持有人分布 | “这个代币的前十大地址各持有多少？” |
| 💵 [usdd-skill](./BANKOFAISkill.md#usdd-skill)<br/>`usdd-just-protocol` | 查询主网 PSM 费率、兑换 USDT 和 USDD、查看金库（CDP）仓位 | “先查 PSM 费率，再预览卖出 1000 USDT 换 USDD” |

---

## 🎯 这套 Skills 适合我吗？

- **👶 我是链上小白：** 太好了！你再也不用去学怎么看复杂的 K 线图、怎么算滑点和 Gas 费了。直接用大白话提要求，AI 把处理好的结果直接喂给你。
- **🕴️ 我是交易老手：** 盯盘太累？让 AI 帮你批量监控数据、计算收益率，省下大把精力。你只需专注策略，把枯燥的执行全扔给 AI。
- **🍉 我只想看看链上数据。** 输入公开地址即可查余额、交易记录和代币持有人，无需连接钱包。[TronScan Skill](./BANKOFAISkill.md#tronscan-skill)

---

<div style={{textAlign: 'center', margin: '3rem 0'}}>

**准备好了吗？只需 2 步，不到 1 分钟。**

<a href="../QuickStart" style={{display: 'inline-block', padding: '1rem 2.5rem', fontSize: '1.2rem', fontWeight: 'bold', color: '#fff', backgroundColor: '#25c2a0', borderRadius: '8px', textDecoration: 'none'}}>
前往快速开始
</a>

</div>
