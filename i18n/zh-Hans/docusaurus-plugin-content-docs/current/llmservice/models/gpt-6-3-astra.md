# GPT-6.3 Astra

## 概述

GPT-6.3 Astra 是 OpenAI 于 [2026 年 12 月 11 日发布](https://openai.com/index/introducing-gpt-6-3-astra/)的旗舰推理模型，面向软件工程、视觉设计与研究任务。

## 核心特性

- **代码迁移：** 遵循现有项目规范，并通过测试检查迁移前后的行为是否一致。
- **视觉设计：** 将需求说明或分镜转为可运行的界面或动画，并迭代布局、节奏和动效。
- **音视频理解：** 可理解语音和背景声音。借助 OpenAI 的视频理解工具，模型可调整取帧频率，重新检查指定片段及对应音轨。
- **持续推理：** OpenAI Responses API 测试版为单轮任务提供 24 小时的推理窗口，模型可以调用工具、检查结果并调整方案。

## 适用场景

- **软件迁移：** 将代码库迁移到新语言，运行回归测试并排查行为差异。
- **演示录屏核对：** 对照旁白与画面操作，标出不一致的时间点。
- **语音助手评估：** 检查通话中的打断、长时间停顿或发音问题。
- **研究综合：** 对照报告、图表和录制的演示，比较不同来源提供的证据。

## 能力与限制

以下为 [OpenAI 公布的模型规格](https://developers.openai.com/api/docs/models/gpt-6.3-astra)。B.AI 的工具和测试版功能支持情况以实际调用的端点为准。

| 能力 | 说明 |
| :--- | :--- |
| **输入与输出** | 输入支持文本、图像和音频，输出为文本。OpenAI Responses API 支持[直接输入音频](https://developers.openai.com/api/docs/guides/audio-understanding)，并通过[视频理解工具](https://developers.openai.com/api/docs/guides/tools-video-understanding)分析录制内容；视频不是直接输入模态。 |
| **上下文窗口** | 1,050,000 Token。 |
| **最大输入** | 922,000 Token。 |
| **最大输出** | 128,000 Token，包含推理 Token。 |
| **推理强度** | 支持 `low`、`medium`、`high`、`xhigh` 和 `max` 五档；使用[持续推理](https://developers.openai.com/api/docs/guides/persistent-reasoning)时不设置固定档位。 |
| **工具调用** | OpenAI Responses API 支持函数调用、网页与文件搜索、代码执行及计算机操作。 |
| **响应格式** | 支持流式响应及符合指定 Schema 的结构化 JSON 输出。 |
| **知识截止日期** | 2026 年 5 月 18 日。 |

### 已知限制

- [直接音频输入](https://developers.openai.com/api/docs/guides/audio-understanding#formats-and-limits)单段最长 20 分钟；单次请求解码后的音频总量不超过 64 MiB，包含前几轮仍保留的音频。
- 持续推理采用 24 小时截止时间，可提前结束；后台排队时间计入这 24 小时。
- OpenAI 为该模型提供 Fast 模式，不支持 Ultrafast。

## 标准价格

以下为 [OpenAI Standard 费率](https://developers.openai.com/api/docs/models/gpt-6.3-astra#pricing)，单位为美元／百万 Token。

| 输入长度 | 输入 | 30 分钟缓存写入 | 12 小时缓存写入 | 缓存读取 | 输出 |
| :--- | ---: | ---: | ---: | ---: | ---: |
| 不超过 272,000 Token | `$8.00` | `$10.00` | `$20.00` | `$0.40` | `$40.00` |
| 超过 272,000 Token | `$16.00` | `$20.00` | `$40.00` | `$0.80` | `$60.00` |

**联网搜索：** B.AI 每次收取 10,000 Credits（`$0.01`），不受上下文档位影响。

- 输入超过 272,000 Token 时，长上下文费率适用于整次请求。
- [缓存写入费](https://developers.openai.com/api/docs/guides/prompt-caching)替代对应 Token 的普通输入费用，不重复计费。同一上下文档位内，两种缓存时长的读取费率相同。
- 推理 Token 按输出 Token 计费。
- 按 [OpenAI API 计费规则](https://developers.openai.com/api/docs/pricing)，直接输入的音频每分钟按 1,200 个输入 Token 计费。视频理解按实际处理的画面帧与音频计费，重复读取同一片段也计入用量。

**Credits 结算：** B.AI 按 `1 USD = 1,000,000 Credits` 换算费用，并从账户余额中扣除相应 Credits。

:::info 价格说明
文档中的模型价格以模型提供方官方原价为基准，作为 B.AI 平台的标准参考价。平台可能在此基础上提供折扣或限时活动，相关优惠将在[活动与调整公告](../promotions-and-pricing-notices.md)及网站的折扣分组中展示。具体适用价格、优惠规则及最终费用，以平台页面展示和实际账单为准。
:::
