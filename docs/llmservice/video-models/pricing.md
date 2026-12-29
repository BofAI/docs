# Video Generation Model Pricing

[Seedance](#seedance) is billed by video tokens. [HappyWan and HappyWan Prime](#happywan) are billed separately for each second of video input and output.

To configure your B.AI API Key in a video creation tool, see the [Video Creation Tools Integration Guide](../video-tools-guide.md).

## Standard Pricing

### Seedance

**Price unit: `USD / 1M Video Tokens` (USD per 1 million video tokens).** Prices are not per second or per generated video. Actual cost depends on billable video token usage.

| Model | Output Resolution | Without Video Input<br/>(USD / 1M Video Tokens) | With Video Input<br/>(USD / 1M Video Tokens) |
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

:::info How to read this table
- **Without video input** can still include image or audio references; it does not mean text-only input.
- **With video input** identifies a task scenario, not a separate input-token price. Reference video contributes to billable usage alongside generated output.
- Video tokens are a video billing unit, not a count of words in the prompt. Resolution, aspect ratio, duration, and reference video can affect usage. Video-input tasks may have minimum token charges.
- A lower per-token rate at 4K does not establish a lower total cost for a video of the same duration; compare total billable usage, not the unit rate alone.
:::

#### Seedance 2.5 Draft Billing

Draft previews and final videos are billed separately at the applicable 480p and 1080p rates. Final-generation billing uses the original request's input video; the Draft clip is not counted as additional input. See [Seedance 2.5](./seedance-2.5.md) for specifications and limitations.

### HappyWan and HappyWan Prime {#happywan}

The rates below are [Alibaba Cloud's Global list prices](https://www.alibabacloud.com/help/en/model-studio/model-pricing) in USD per second. The **output resolution and dynamic range** determine both rates. The 480p, 720p, and 1080p rates are for SDR.

| Model | Output | Video input (USD/s) | Video output (USD/s) |
| :--- | :--- | ---: | ---: |
| [HappyWan](./happywan.md) | 480p | `$0.041256` | `$0.041256` |
| [HappyWan](./happywan.md) | 720p | `$0.082513` | `$0.082513` |
| [HappyWan](./happywan.md) | 1080p | `$0.165025` | `$0.165025` |
| [HappyWan Prime](./happywan.md) | 480p | `$0.03816` | `$0.0636` |
| [HappyWan Prime](./happywan.md) | 720p | `$0.076319` | `$0.127199` |
| [HappyWan Prime](./happywan.md) | 1080p | `$0.152639` | `$0.254399` |
| [HappyWan Prime](./happywan.md) | 4K SDR | `$0.279839` | `$0.466398` |
| [HappyWan Prime](./happywan.md) | 4K HDR | `$0.279839` | `$0.537065` |

**Total cost = input video seconds × input rate + output video seconds × output rate.** Without video input, only output seconds are billed. Audio settings do not affect the price.

## Credits Settlement

B.AI converts charges at `1 USD = 1,000,000 Credits` and deducts Credits from the account balance.

The model provider's billing rules charge only successfully generated videos, not failed generation tasks. B.AI task status, billable usage, and final settlement are subject to the platform display and billing records.

:::info Pricing note
Model prices in the documentation are based on the model providers' official list prices and serve as B.AI standard reference prices. B.AI may offer discounts or limited-time promotions on this basis; offer details are shown in [Promotions and Pricing Updates](../promotions-and-pricing-notices.md) and the website's discount groups. Applicable prices, offer terms, and final charges are subject to the platform display and actual billing records.
:::
