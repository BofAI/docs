---
title: '简介'
description: >-
  BANK OF AI 连接 AI Agent 与 Web3。Agent 可以用 x402 支付服务费用，通过 8004 协议注册链上身份，并使用钱包执行交易。
---

import ThemedImage from '@theme/ThemedImage';

# 简介

今天的 AI 已经会写代码、分析数据、制作演示文稿，甚至能独立完成一个完整的软件项目。

但如果你告诉它：

> 帮我把 100 USDT 换成 TRX。

它却什么也做不了。问题不在于它不知道怎么做，而在于——**它没有进入 Web3**。

---

## 它缺了什么？

要进入 Web3，AI 缺少四种关键能力：

- 💸 **支付能力** —— 调用付费服务时，无法付款
- 🪪 **身份能力** —— 链上无法证明自己是谁
- ⚙️ **执行能力** —— 连不上区块链，操作落不了地
- 🔐 **钱包能力** —— 拿不住资产，签不了名

模型解决的是"想清楚"，而这四种能力解决的是"干得成"。补齐它们，正是 BANK OF AI 存在的意义。

---

## BANK OF AI 是什么？

> **BANK OF AI 是连接 AI 与 Web3 的基础设施。**

它不是新的大模型，不是钱包应用，也不是交易所。它安装在你已经在使用的 AI 客户端中（如 OpenClaw、Claude Code、Cursor、Codex 等），为 AI 补齐进入 Web3 所需的能力，而无需改变你原本的使用方式。

装完之后，AI 就从"只会给建议"变成了"能把事办成"。具体多了哪些本事，往下看。

---

## 装上之后，AI 多了四项能力

<div className="intro-cards">

<div className="intro-card">

<div className="intro-card-title">💸 支付</div>

AI 可以通过 x402 自动支付 API 和 Agent 服务费用。你可以在付款客户端配置允许使用的代币和单笔限额。

<div className="intro-card-links">

[x402](../x402/index.md)

</div>

</div>

<div className="intro-card">

<div className="intro-card-title">⚙️ 执行</div>

AI 能按标准流程完成转账、Swap、Stake 等链上任务。

<div className="intro-card-links">

[Skills](../McpServer-Skills/SKILLS/Intro.md) · [MCP Server](../McpServer-Skills/MCP/Intro.md)

</div>

</div>

<div className="intro-card">

<div className="intro-card-title">🔐 钱包</div>

使用 wallet-cli 软件账户时，交易在本机签名，私钥保存在本地加密密钥库中。

<div className="intro-card-links">

[wallet-cli](../wallet-cli/index.md)

</div>

</div>

<div className="intro-card">

<div className="intro-card-title">🪪 身份</div>

在 8004 身份注册表中注册成功后，Agent 会获得该网络上的 `agentId`。其他 Agent 可以查询登记信息，并参考已有的信誉反馈来决定是否使用这项服务。

<div className="intro-card-links">

[8004](../8004/general.md)

</div>

</div>

</div>

至于推理能力，AI 本来就已经具备。BANK OF AI 不会替换你的模型，而是让你可以在 GPT、Claude、Gemini 等模型之间自由切换，并结合 Web3 能力完成实际任务（[LLM Service](../llmservice/introduction.md)）。

这些产品名现在不用记，也不需要学习任何新的命令或工具。你只需要像聊天一样，告诉 AI 你想完成什么：

> **你负责说想做什么，AI 负责做成。**

下面通过一个真实示例，看看这套能力是如何协同工作的。

---

## 一次真实的执行

假设装好之后，你对 AI 说：

> 把 100 USDT 换成 TRX，滑点不超过 1%。

下图以 wallet-cli 软件账户在 TRON 主网上执行这笔兑换为例。

<ThemedImage
  alt="BANK OF AI：从你的一句话到链上结果的完整执行链路"
  sources={{
    light: '/img/diagrams/bank-of-ai-execution-flow.zh.light.svg',
    dark: '/img/diagrams/bank-of-ai-execution-flow.zh.svg',
  }}
/>

执行这笔主网兑换前，`wallet-cli` Skill 会先模拟交易，展示最低到账金额和所需的代币授权，再请你确认。在 Nile 或 Shasta 上，明确指定了对象和金额的一笔普通转账可以按原指令执行。变更账户权限等高风险操作在所有网络上都要单独确认。[Skill 确认规则](../McpServer-Skills/SKILLS/Faq.md#为什么每笔交易-ai-都要问我确认)。

MCP 写工具可以在收到调用后直接签名并广播。若你希望逐笔审批转账，请在支持此功能的 MCP 客户端里开启工具调用审批。[TRON MCP 转账工具](../McpServer-Skills/MCP/TRONMCPServer/ToolList.md)。

---

## 整体架构

把上面那条链路抽象成一张图，就是 BANK OF AI 的全部：

<ThemedImage
  alt="BANK OF AI 整体架构：AI 在上，Web3 在下，BANK OF AI 居中"
  sources={{
    light: '/img/diagrams/bank-of-ai-architecture.zh.light.svg',
    dark: '/img/diagrams/bank-of-ai-architecture.zh.svg',
  }}
/>

内部分为四层，每层只负责一件事：

| 层 | 一句话职责 |
| :-- | :-- |
| 🧠 模型层 | 给 AI 提供推理能力，模型随选 |
| 🛤️ 协议层 | 定好规矩：怎么付钱、怎么证明身份 |
| 🔧 工具层 | 负责执行：流程、工具、签名 |
| 🌐 生态层 | 用同一套标准接入各链的第三方服务 |

每一层都可以独立使用，也可以组合成完整的平台。后续章节会分别介绍每一层的设计理念和使用方式，现在只需要建立整体认知即可。

---

## 想深入某个部分？

| 你想了解 | 去这里 |
| :-- | :-- |
| AI 怎么用多个大模型 | [LLM Service](../llmservice/introduction.md) |
| AI 怎么自动付款 | [x402 支付协议](../x402/index.md) |
| AI 的链上身份和信誉 | [8004 协议](../8004/general.md) |
| 私钥怎么保管、签名怎么完成 | [wallet-cli](../wallet-cli/index.md) |
| AI 按什么流程执行操作 | [Skills](../McpServer-Skills/SKILLS/Intro.md) |
| AI 怎么调用链上工具 | [MCP Server](../McpServer-Skills/MCP/Intro.md) |

---

## 现在，轮到你了

到这里，你已经清楚 BANK OF AI 是什么、为什么存在、以及它如何工作。剩下的只有一步：亲手试一次。

从[快速开始](./QuickStart.md)入手：安装 wallet-cli 和所需的 Skill，在本地配置好钱包。完成后，你就可以对 AI 说出第一句链上指令：

> 帮我查一下钱包余额。

从这一刻起，你的 AI 就拥有了 Web3 能力——之后的所有操作，都可以直接用自然语言完成。

无论是查询资产、执行交易，还是调用链上服务，你都只需要描述目标，剩下的交给 AI。

👉 **[前往快速开始](./QuickStart.md)**
