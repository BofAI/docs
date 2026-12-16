import ModelDiscount from '@site/src/components/ActivityCard/ModelDiscount';

# DeepSeek-V4.1-Flash

## 概述

DeepSeek-V4.1-Flash 是 DeepSeek 于 2026 年 9 月 10 日发布的原生多模态混合专家（MoE）模型。该模型采用 5520 亿参数主干和 Causal Encoder-Decoder 架构，支持 100 万 Token 上下文窗口；每个 Token 在预填充阶段激活 80 亿参数，在解码阶段激活 160 亿参数。

:::info B.AI 模型路由说明
B.AI 将逐步把使用 `DeepSeek-V4-Flash` 和 `DeepSeek-V4-Flash-Vision-Exp` 模型名称发起的请求路由至 DeepSeek-V4.1-Flash。路由生效后，相关请求将统一按照 DeepSeek-V4.1-Flash 的适用价格计费。
:::

## 版本与计费 {#versions-and-pricing}

| 模型版本 | 调用 ID |
| :--- | :--- |
| DeepSeek-V4.1-Flash-1017 | `deepseek-v4.1-flash` |
| DeepSeek-V4.1-Flash-1214 | `deepseek-v4.1-flash-1214` |

<ModelDiscount model="deepseek-v4-1-flash" />

## DeepSeek-V4.1-Flash-1214

DeepSeek 于 2026 年 12 月 14 日发布 1214 版本，提升了长程 Agent 任务的执行能力，可并行调用相互独立的工具以减少等待，并能用更少的提示构建完整项目。配合兼容的 Agent 框架并获得所需权限后，模型可以读取屏幕，在桌面应用中完成多步操作。详见 [DeepSeek 官方发布说明](https://api-docs.deepseek.com/zh-cn/news/news261214/)。

当前价格请查看 [B.AI 模型目录](https://chat.b.ai/key)。

## 核心特性

* **Causal Encoder-Decoder 架构：** 采用 40 层 Transformer，由 20 层因果编码器和 20 层解码器组成。解码器的全局 KV Cache 由编码器输出生成，可降低输入密集型 Agent 工作负载的活跃计算量。
* **压缩长上下文推理：** 结合 CSA2、分层稀疏索引、FP4 KV Cache 和 SWA Bounded Replay，降低长上下文推理中的常驻全局 KV Cache 开销。
* **原生多模态训练：** 支持图像与文本联合输入并输出文本；视觉编码器与投影器从语言模型预训练阶段即参与训练，而非仅在后训练阶段附加。
* **可控推理：** 托管 API 支持 `low`、`high` 和 `max` 推理强度，默认以 `high` 开启思考。
* **结构化与工具调用：** 支持 JSON 输出、工具调用、上下文缓存、Chat Prefix Completion，以及非思考模式下的 FIM。

## 适用场景

* **长周期编程 Agent：** 适用于依赖长上下文和工具调用的代码仓库级实现、调试、测试和终端任务。
* **多模态软件工作流：** 可在修改代码或其他内容时分析截图、渲染界面、图表和工具输出的图像。
* **文档与图表分析：** 通过原生图文输入，提取并分析截图、扫描文档、仪表盘和图表。
* **高并发 Agent 系统：** 适合关注长上下文推理、缓存效率和运行成本的输入密集型工作负载。
* **结构化自动化：** 适用于分类、抽取、JSON 格式响应和多步骤工具编排。

## 能力与限制

| 能力维度 | 说明 |
| :--- | :--- |
| **推理能力** | 支持 `low`、`high` 和 `max` 推理强度。默认以 `high` 开启思考；Responses API 可通过 `none` 关闭思考。 |
| **编程与 Agent** | 面向长周期编程、代码仓库操作、终端任务和多步骤 Agent 工作流。 |
| **多模态能力** | 支持文本和图像输入，输出为文本。 |
| **上下文窗口** | 100 万 Tokens。 |
| **最大输出** | 384K Tokens。 |
| **工具调用** | 支持函数调用、JSON 输出、上下文缓存、Responses API 中包含图像的工具输出、Chat Prefix Completion，以及非思考模式下的 FIM Completion。 |

### 已知限制

* 托管 API 将推理控制映射为 `low`、`high` 和 `max`；其他兼容的推理强度可能会被映射，而不会保留为独立档位。
* 在思考模式下，`temperature`、`presence_penalty` 和 `frequency_penalty` 不影响生成。工具调用的多轮对话需要在后续请求中返回此前的 `reasoning_content`。
* 图像仅支持放在规定的用户消息或工具输出位置；在 `system` 或 `assistant` 消息中传入图像会返回 HTTP 400 错误。
* DeepSeek 未单独公布最大输入 Token 数、知识截止日期或完整的语言支持列表。

## 标准价格

以下 Token 价格均以美元计价，单位为每 100 万 Token；网页搜索按次计费。

| 计费时段 | 输入<br/>（USD / 1M Tokens） | 缓存写入<br/>（USD / 1M Tokens） | 缓存读取<br/>（USD / 1M Tokens） | 输出<br/>（USD / 1M Tokens） | 网页搜索<br/>（USD / 次） | 计费说明 |
| :------- | --------------------: | ------------------------: | ------------------------: | -------------------: | ---: | :--- |
| **空闲时段** | `$0.15` | `$0.15` | `$0.003` | `$0.60` | - | 缓存写入：输入价的 `1x`；缓存读取：输入价的 `0.02x` |
| **高峰时段** | `$0.30` | `$0.30` | `$0.006` | `$1.20` | - | 缓存写入：输入价的 `1x`；缓存读取：输入价的 `0.02x` |

**Credits 结算：** B.AI 按照 `1 USD = 1,000,000 Credits` 换算，并从账户余额中扣除 Credits。

:::info 价格说明
本表展示 1017 和 1214 两个版本的峰谷标准价，未计入活动折扣。空闲时段价格为高峰时段价格的一半。北京时间（UTC+8）周一至周五（不含中国法定节假日）09:00-12:00、14:00-18:00 为高峰时段；其余时段，包括周末及中国法定节假日全天，均为空闲时段。B.AI Chat 中的 DeepSeek-V4.1-Flash 按空闲时段价格计费。

文档中的模型价格以模型提供方官方原价为基准，作为 B.AI 平台的标准参考价。平台可能在此基础上提供折扣或限时活动，相关优惠将在[活动与调整公告](../promotions-and-pricing-notices.md)及网站的折扣分组中展示。具体适用价格、优惠规则及最终费用，以平台页面展示和实际账单为准。
:::
