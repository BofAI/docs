# 常见问题

:::note
新用户配置请以 [Skills 快速入门](/zh-Hans/McpServer-Skills/SKILLS/QuickStart/)为准。下文涉及旧钱包或旧安装器的内容仅供现有集成参考；不要将其作为 wallet-cli 的配置步骤。
:::

问题按你最可能遇到的顺序排列——出了问题的排最前面，概念解释放最后。

---

## 出了问题怎么办

### AI 说"找不到技能"，或者回答牛头不对马嘴

让 AI 读取已安装的 `SKILL.md`。下例使用全局共享目录，请按实际安装路径替换。

```
请阅读 ~/.agents/skills/sunswap-dex-trading/SKILL.md，帮我查一下 TRX 当前的价格。
```

如果这样能正常工作，说明之前只是 AI 自动匹配没命中。下次在指令里加个提示词就行，比如"使用 sunswap 技能"。

如果这样也不管用，按顺序排查：

1. 如果使用 `npx skills` 安装，用户级安装运行 `npx skills@1.7.4 list -g`，项目级安装则省略 `-g`。如果列表里有该 Skill，在安装完成时为当前客户端列出的目录中打开 `SKILL.md`。
2. 检查当前 Skill 依赖的工具。上面的 SunSwap 查价示例需要 `sun --version` 显示 `1.2.2`。SunPump 使用同一版本。SunPerp、TronScan 和 USDD 需要分别在安装目录运行 `npm install`。[Skills 快速入门](./QuickStart.md)
3. SunSwap 查价无需钱包凭据。若执行的是签名或需要 API Key 的操作，请核对对应 Skill 的配置。[凭据配置](#怎么配置密码和密钥)

### 安装失败了

安装技能需要你的电脑上装有一个叫"Node.js"的基础运行环境（类似 Java 运行环境）。如果安装报错，大概率是缺了它或版本太低。

**最简单的解决办法：** 去 [Node.js 官网](https://nodejs.org/) 下载最新的 LTS 版本（就像安装普通软件一样，一路点"下一步"），装完后重新试一次。

:::tip 已经装了 Node.js 但还是报错？
在终端运行 `node --version` 查看版本号。技能需要 **22.23.4+（22.x）、24.22.1+（24.x）或 26.12.1+**。如果版本太低，去官网重新下载最新版覆盖安装即可。
:::

### 怎么确认技能安装成功了？

列出已安装的 Skill。

```bash
npx skills@1.7.4 list -g
```

项目级安装应在项目目录运行 `list`，省略 `-g`。确认目标目录中存在 `SKILL.md`，再在对应客户端运行一个只读示例，例如让 SunSwap Skill 查询 TRX 报价。如果用 wallet-cli 专用脚本安装到 Codex，请直接检查 `~/.codex/skills/wallet-cli/SKILL.md`。使用了 `--skills-dir` 时检查脚本打印的路径。即使文件存在，默认配置下 `skills@1.7.4 list -g` 也可能返回空列表。如果两份 Codex 副本都存在，`npx skills@1.7.4 remove wallet-cli -g` 会移除 `~/.agents/skills` 下的副本，专用脚本安装的副本仍在原处。

---

## 我的钱安全吗

### AI 会偷偷把我的钱转走吗？

主网转账前，`wallet-cli` Skill 会展示网络、收款地址、金额和预估手续费，等你确认后再执行。在 Nile 或 Shasta 上，明确的请求即可授权一次普通转账，无需再次确认。

另外建议：用一个专门的钱包，只放你打算交易的资金。别把全部身家放进去——就像你不会带着所有积蓄去菜市场一样。

### 私钥泄露了怎么办？

先停用泄露的私钥。同一私钥在 Nile、Shasta 和 TRON 主网上生成相同的地址。即使你只记得在 Nile 用过，也要检查该地址在主网和用过的测试网上的情况。[TRON 账户与密钥](https://developers.tron.network/docs/account)

1. 核查余额，并检查哪些账户把该地址列为 Owner 或 Active 权限的签名地址，包括多签账户。
2. 在可信设备上用全新密钥创建钱包，把你能用泄露私钥支配的资产转到新钱包。涉及共管账户时，与其他签名人协调替换泄露的密钥，确保更换后仍能达到签名阈值。[TRON 账户权限](https://developers.tron.network/docs/multi-signature)
3. 更新 Skills 使用的钱包和已保存的收款地址，在所有网络上停用旧私钥。

:::tip 预防胜于补救
主网和测试网应分别使用独立密钥。wallet-cli 将私钥保存在本地密钥库中，由主密码保护。[Wallet CLI 快速入门](/zh-Hans/wallet-cli/quickstart/)
:::

### 收到确认请求时要核对什么？ {#为什么每笔交易-ai-都要问我确认}

核对网络、签名账户、收款地址或目标合约、金额、手续费和代币授权是否与请求一致。修改账户权限等高风险操作，在任何网络上都需要由 `wallet-cli` Skill 请求确认。

### 怎么切换测试网和主网？

在请求里写明 Skill 和网络。例如，独立 SunSwap Skill 通过 `sun-cli` 支持在 Nile 换币。

```
用独立 SunSwap Skill 查询在 Nile 上将 100 TRX 兑换成 USDT 的报价。
```

在 `sun-cli` 1.2.2 中，`--network nile` 会让 `swap:quote` 使用 Nile 的报价路由。`pool list` 和 `pool top-apy` 在主网和 Nile 上都访问同一个 SUN 数据接口，请求中没有网络参数，因此不能根据这些结果判断哪些池子部署在 Nile。

如果使用 `wallet-cli` Skill，它的 `sunswap swap` 命令仅支持主网。转账和 SunSwap V2/V3/V4 流动性操作可以在 Nile 测试。

独立的 TronScan Skill 查询主网。要核对 Nile 交易，把 `TX_ID` 设为交易 ID，再运行 `wallet-cli tx info --txid "$TX_ID" --network tron:3448148188 -o json`。查询 Shasta 时，将网络参数换成 `tron:2494104990`。

### 报价和实际成交价为什么有差异？

报价反映查询时的兑换路线和价格，链上成交时价格可能已经变化。`wallet-cli sunswap swap` 默认按当次报价和 0.5% 滑点计算最低到账量。主网执行前用 `--dry-run` 查看预计到账量、最低到账量和所需授权。

如果要求至少收到某个固定数额，预览和执行时使用相同的 `--min-out`，单位为输出代币的最小单位。报价低于该值时，CLI 返回 `slippage_exceeded`。更改最低到账量或放宽滑点需要重新预览并确认。[Wallet CLI 命令参考](/zh-Hans/wallet-cli/command-reference/#tron-transaction-execution)

---

## 配置相关

### 怎么配置密码和密钥？

官方钱包和支付使用 [wallet-cli 配置流程](/zh-Hans/wallet-cli/quickstart/)。其他 Skill 仍按各自说明配置 API Key 或签名参数；这些配置不会自动与 wallet-cli 共享。不要将私钥或主密码粘贴到聊天窗口，也不要把 wallet-cli 主密码作为环境变量保存。

### 哪些 AI 工具能用这些技能？

Skills 1.7.4 安装到单个客户端时会直接复制文件。默认配置下，全局安装到 Codex 的路径为 `~/.agents/skills`，Claude Code 为 `~/.claude/skills`。同时安装到使用不同目录的客户端时，可以通过软链接共享一份文件，也可用 `--copy` 分别复制。在同一安装范围内，`skills list` 会将同名 Skill 合并为一条记录，仅显示一个路径。如果为多个客户端分别安装了副本，请使用安装完成时为目标客户端列出的目录。独立的 OpenClaw 一键安装器已暂停维护。

---

## 自定义和管理

### 我能修改技能的规则吗？

要调低 SunPerp 默认的 20 倍杠杆上限，请在当前客户端的 SunPerp 安装目录中修改 `resources/sunperp_config.json` 的 `safety.max_leverage`。脚本会在请求调整杠杆时检查这个上限。要确认交易所已设置的杠杆，请用 `position.js get_leverage` 按合约代码和保证金模式查询。

### 怎么卸载或更新？

**卸载指定 Skill。** 如果用 `npx skills` 全局安装了 SunSwap，请在终端运行以下命令。它会移除该范围内各客户端的同名 Skill，同时清理安装工具管理的链接和安装记录。项目级安装请在对应项目目录执行，两条命令都省略 `-g`。

```bash
npx skills@1.7.4 remove sunswap-dex-trading -g
npx skills@1.7.4 list -g
```

**更新指定 Skill。** 从稳定分支重新安装，并使用原来的客户端和安装范围。下面以 Claude Code 的 SunSwap 为例。重装前先保存需要保留的本地修改。更新 SunPerp、TronScan 或 USDD 后，请在更新后的 Skill 目录重新运行 `npm install`。

```bash
npx --yes skills@1.7.4 add https://github.com/BofAI/skills/tree/main --skill "SunSwap DEX Trading" -a claude-code -g -y
```

---

## 概念解释（给好奇的你）

### "技能"和"工具箱"到底什么关系？

MCP Server 向已连接的客户端提供可调用的工具。每个 BANK OF AI Skill 则说明自己的操作流程。例如，独立的 SunSwap Skill 用 `sun swap:quote` 查询报价，TronScan Skill 运行随包提供的 Node.js 脚本。这两种查询都可以独立于 MCP Server 运行。[查看各 Skill 的依赖](./QuickStart.md)

### 装了一堆技能会不会变卡？

支持按需加载的客户端先读取 Skill 的名称和描述，选用时再读取完整指引。启动开销取决于所用客户端和已安装的 Skill 数量。
