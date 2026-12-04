# MiniMax-M4

## 概述

MiniMax-M4 是 MiniMax 的开放权重旗舰模型，面向长程软件工程和结合视觉输入的多步推理任务。[MiniMax API 发布记录](https://platform.minimax.io/docs/release-notes/models)显示，该模型于 2026 年 12 月 3 日发布。

## 核心特性

* **长程编程：** 可完成多步代码修改，并根据测试结果调整实现。
* **视觉理解：** 可结合文字指令理解截图、示意图和视频。
* **交错思考：** 可根据一次工具调用的结果决定下一步操作。
* **稀疏注意力：** [MiniMax Sparse Attention 2（MSA2）](https://www.minimax.io/blog/m4)将注意力集中在选定的上下文片段，提高长输入的处理效率。

## 适用场景

* **代码库迁移：** 梳理依赖关系、更新相关模块，并根据构建和测试失败调整代码。
* **界面调试：** 根据截图或录屏排查视觉和交互问题。
* **技术分析：** 对照长篇规格、图表和示意图，比较设计方案或查找不一致之处。

## 能力与限制

以下为 MiniMax 公布的模型规格，支持的请求字段取决于所用端点。

| 能力 | 说明 |
| :--- | :--- |
| **输入** | 可通过兼容接口接收文本、图像和视频。 |
| **输出** | 文本（含代码），支持流式输出。 |
| **上下文窗口** | 最多 [100 万 Token](https://platform.minimax.io/docs/guides/models-intro)。 |
| **最大输出** | 最多 [262,144 Token](https://platform.minimax.io/docs/api-reference/text-chat-openai)。MiniMax 建议将输出上限设为 131,072 Token。 |
| **思考模式** | 自适应思考始终开启。[思考强度](https://platform.minimax.io/docs/guides/text-generation#thinking-depth-effort)支持 `low`、`medium`、`high`、`xhigh` 和 `max`（默认）。 |
| **工具调用** | 支持[函数调用和交错思考](https://platform.minimax.io/docs/guides/text-m3-function-call)。 |
| **提示词缓存** | [自动前缀缓存](https://platform.minimax.io/docs/api-reference/text-prompt-caching)可复用重复输入。 |

### 已知限制

* 提高思考强度可能延长响应时间，并增加输出 Token 用量。
* 执行代码或操作应用需要接入具备相应执行能力的工具。

## 标准价格

以下 Token 价格以美元计价，单位为每 100 万 Token。输入、缓存读取及输出采用 [MiniMax 官方原价](https://platform.minimax.io/docs/pricing/overview)。

| 模型 | 输入 | 缓存写入 | 缓存读取 | 输出 | 联网搜索 |
| :--- | ---: | ---: | ---: | ---: | ---: |
| MiniMax-M4 | `$0.80` | `$0.80` | `$0.05` | `$3.10` | - |

**缓存写入：** B.AI 按输入价格的 1 倍计费。

**Credits 结算：** B.AI 按 `1 USD = 1,000,000 Credits` 换算费用，并从账户余额中扣除相应 Credits。

:::info 价格说明
文档中的模型价格以模型提供方官方原价为基准，作为 B.AI 平台的标准参考价。平台可能在此基础上提供折扣或限时活动，相关优惠将在[活动与调整公告](../promotions-and-pricing-notices.md)及网站的折扣分组中展示。具体适用价格、优惠规则及最终费用，以平台页面展示和实际账单为准。
:::
