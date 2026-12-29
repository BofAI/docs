# 视频生成模型定价

[Seedance](#seedance) 按视频 Token 计费，[HappyWan 和 HappyWan Prime](#happywan) 按视频输入和输出时长分别计费。

如需在视频创作工具中配置 B.AI API Key，请查看[视频创作工具接入指南](../video-tools-guide.md)。

## 标准价格

### Seedance

**价格单位：`USD / 1M Video Tokens`（美元／100 万视频 Token）。** 以下不是每秒或每条视频的价格，实际费用取决于计费视频 Token 用量。

| 模型 | 输出分辨率 | 不含视频输入<br/>（USD / 1M Video Tokens） | 含视频输入<br/>（USD / 1M Video Tokens） |
| :--- | :--- | ---: | ---: |
| [Seedance 2.0 Mini](./seedance-2.0-mini.md) | 480p / 720p | `$3.50` | `$2.10` |
| [Seedance 2.0 Fast](./seedance-2.0-fast.md) | 480p / 720p | `$5.60` | `$3.30` |
| [Seedance 2.0](./seedance-2.0.md) | 480p / 720p | `$7.00` | `$4.30` |
| [Seedance 2.0](./seedance-2.0.md) | 1080p | `$7.70` | `$4.70` |
| [Seedance 2.0](./seedance-2.0.md) | 4K | `$4.00` | `$2.40` |
| [Seedance 2.5](./seedance-2.5.md) | 480p / 720p | `$10.70` | `$6.40` |
| [Seedance 2.5](./seedance-2.5.md) | 1080p | `$11.70` | `$7.00` |
| [Seedance 2.6](./seedance-2.6.md) | 720p | `$11.70` | `$7.00` |
| [Seedance 2.6](./seedance-2.6.md) | 1080p | `$12.80` | `$7.70` |
| [Seedance 2.6](./seedance-2.6.md) | 4K | `$5.20` | `$3.20` |
| [Seedance 2.6 Flash](./seedance-2.6-flash.md) | 480p | `$5.20` | `$3.20` |
| [Seedance 2.6 Flash](./seedance-2.6-flash.md) | 720p | `$4.70` | `$2.80` |
| [Seedance 2.6 Flash](./seedance-2.6-flash.md) | 1080p | `$4.20` | `$2.50` |

:::info 价格表阅读说明
- **不含视频输入**仍可包含图片或音频参考素材，不等于只有文字输入。
- **含视频输入**表示任务的输入场景，不是单独的视频输入 Token 价格；参考视频会与生成输出一起参与计费用量。
- 视频 Token 是视频计费单位，不是提示词的文字数量。分辨率、画面比例、时长及参考视频都可能影响用量，含视频输入的任务可能存在最低计费量。
- 4K 的 Token 单价较低，不代表生成相同时长的视频总费用更低，需结合实际计费 Token 用量比较。
:::

#### Seedance 2.5 Draft 计费

Draft 预览和最终视频分别按适用的 480p、1080p 单价计费。最终生成计费使用原始请求中的输入视频，Draft 视频本身不作为额外输入累计计费。规格与限制详见 [Seedance 2.5](./seedance-2.5.md)。

### HappyWan 和 HappyWan Prime {#happywan}

以下为[阿里云 Global 官方原价](https://www.alibabacloud.com/help/en/model-studio/model-pricing)，单位为美元/秒。视频输入和输出的单价均按**输出视频的分辨率和动态范围**确定。480p、720p 和 1080p 均为 SDR。

| 模型 | 输出规格 | 视频输入（美元/秒） | 视频输出（美元/秒） |
| :--- | :--- | ---: | ---: |
| [HappyWan](./happywan.md) | 480p | `$0.041256` | `$0.041256` |
| [HappyWan](./happywan.md) | 720p | `$0.082513` | `$0.082513` |
| [HappyWan](./happywan.md) | 1080p | `$0.165025` | `$0.165025` |
| [HappyWan Prime](./happywan.md) | 480p | `$0.03816` | `$0.0636` |
| [HappyWan Prime](./happywan.md) | 720p | `$0.076319` | `$0.127199` |
| [HappyWan Prime](./happywan.md) | 1080p | `$0.152639` | `$0.254399` |
| [HappyWan Prime](./happywan.md) | 4K SDR | `$0.279839` | `$0.466398` |
| [HappyWan Prime](./happywan.md) | 4K HDR | `$0.279839` | `$0.537065` |

**总费用 = 输入视频时长 × 输入单价 + 输出视频时长 × 输出单价。** 无视频输入时，仅按输出时长计费。开启或关闭音频不影响价格。

## Credits 结算

B.AI 按照 `1 USD = 1,000,000 Credits` 换算，并从账户余额中扣除 Credits。

模型提供方的计费规则为仅对成功生成的视频收费，生成失败的任务不计费。B.AI 的任务状态、计费用量及最终结算以平台页面展示和账单记录为准。

:::info 价格说明
文档中的模型价格以模型提供方官方原价为基准，作为 B.AI 平台的标准参考价。平台可能在此基础上提供折扣或限时活动，相关优惠将在[活动与调整公告](../promotions-and-pricing-notices.md)及网站的折扣分组中展示。具体适用价格、优惠规则及最终费用，以平台页面展示和实际账单为准。
:::
