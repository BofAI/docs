# Pricing and Usage

## Credits & Pricing

The platform uses a unified Credits system to measure and settle usage across all AI services.

> **Price display:** For text-output models, input, cache write, cache read, and output prices are shown in USD per 1 million tokens. Web search prices are shown in USD per use. Image and video generation use the billing units shown in their respective pricing tables.
>
> **Credits settlement:** B.AI bills accounts in Credits at `1 USD = 1,000,000 Credits`. For example, an input price of `0.30` means `$0.30 / 1M input tokens`, which corresponds to `300,000 Credits` for 1 million input tokens.

**How Credits are calculated:** The number of tokens consumed in each interaction is converted into Credits based on the pricing of the selected model and deducted from your account balance.

**Token usage details:** The response details panel shows a breakdown of token usage, helping you understand where Credits are spent and optimize future usage.

**Model pricing:** Different AI models use different billing structures based on their capabilities and output type. Text-output models are generally billed by input and output tokens. Image generation models may be billed by token usage or per image. Video generation models are billed by video tokens or duration. Cache-enabled text requests may incur separate cache write and cache read usage. Web search incurs an additional per-use charge. See the corresponding pricing tables for details.

**Image generation pricing:** Image generation models may be billed by token usage or by each generated image. See [Image Generation Model Pricing](./image-models/pricing.md) for the applicable billing unit and rates.

**Video generation pricing:** Seedance rates are per 1 million video tokens. [HappyWan and HappyWan Prime](./video-models/happywan.md) charge separately for input and output video seconds. See [Video Generation Model Pricing](./video-models/pricing.md) for rates by resolution.

### Text-Output Model Standard Pricing

:::info Current promotions and pricing updates
The pricing table below shows B.AI standard reference prices based on the model providers' official list prices. For current discounts, limited-time promotions, and pricing updates, see [Promotions and Pricing Updates](./promotions-and-pricing-notices.md) and the website's discount groups. Applicable prices, offer terms, and final charges are subject to the platform display and actual billing records.
:::

The token prices below are shown in USD per 1 million tokens; web search is billed in USD per use.

| Model | Input<br/>(USD / 1M Tokens) | Cache Write<br/>(USD / 1M Tokens) | Cache Read<br/>(USD / 1M Tokens) | Output<br/>(USD / 1M Tokens) | Web Search<br/>(USD / use) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| MiniMax-M4 | `$0.80` | `$0.80` | `$0.05` | `$3.10` | - |
| MiniMax-M3.1-Flash | `$0.15` | `$0.15` | `$0.015` | `$0.60` | - |
| MiniMax M3 | `$0.30` | `$0.30` | `$0.06` | `$1.20` | - |
| MiniMax M2.7 | `$0.30` | `$0.375` | `$0.06` | `$1.20` | - |
| Kimi K3.2 Flash | `$0.30` | `$0.30` | `$0.006` | `$1.20` | - |
| Kimi K3.1 Pro | `$2.00` | `$2.00` | `$0.20` | `$10.00` | - |
| Kimi K3.1 Pro Highspeed | `$4.00` | `$4.00` | `$0.20` | `$20.00` | - |
| Kimi K3 | `$3.00` | `$3.00` | `$0.30` | `$15.00` | - |
| Kimi K2.8 Preview | `$1.00` | `$1.00` | `$0.25` | `$4.00` | - |
| Kimi K2.6 | `$0.95` | `$0.95` | `$0.1615` | `$4.00` | - |
| Kimi K2.5 | `$0.59` | `$0.59` | `$0.10` | `$3.00` | - |
| Qwen4-Max | `$1.50` | 5m: `$1.875`<br/>1h: `$3.00` | `$0.075` | `$4.50` | - |
| Qwen3.8-Flash | `$0.16` | `$0.16` | `$0.016` | `$0.47` | - |
| Qwen3.8-27B | `$0.22` | `$0.22` | `$0.022` | `$1.60` | - |
| Qwen3.8-Max | `$2.00` | `$2.00` | `$0.25` | `$6.00` | - |
| Qwen3.7-Max | `$1.65` | `$1.65` | `$0.33` | `$4.951` | - |
| Qwen3.7-Flash | `$0.03` | `$0.03` | `$0.006` | `$0.13` | - |
| Qwen3.6-27B | `$0.19` | `$0.19` | `$0.019` | `$2.99` | - |
| Hy4.1 Flash | `$0.07` | `$0.07` | `$0.003` | `$0.281` | - |
| Hy4 Flash | `$0.07` | `$0.07` | `$0.003` | `$0.281` | - |
| Hy4 | `$0.834` | `$0.834` | `$0.042` | `$2.501` | - |
| Hy4 Preview | `$0.834` | `$0.834` | `$0.042` | `$2.501` | - |
| Hy3 | `$0.132` | `$0.132` | `$0.033` | `$0.528` | - |
| MiMo-V2.6-Pro | `$0.435` | `$0.435` | `$0.0036` | `$0.87` | - |
| MiMo-V2.6-Flash | `$0.14` | `$0.14` | `$0.0028` | `$0.28` | - |
| MiMo-V2.5-Pro | `$0.435` | `$0.435` | `$0.0036` | `$0.87` | - |
| MiMo-V2.5 | `$0.14` | `$0.14` | `$0.0028` | `$0.28` | - |
| GLM-5.4 | `$1.40` | `$1.40` | `$0.26` | `$4.40` | - |
| GLM-5.3-FlashX | `$0.37` | `$0.37` | `$0.075` | `$1.25` | - |
| GLM-5.3-Flash | `$0.15` | `$0.15` | `$0.03` | `$0.50` | - |
| GLM-5.3 | `$1.40` | `$1.40` | `$0.28` | `$4.40` | - |
| GLM-5.2 | `$1.40` | `$1.40` | `$0.28` | `$4.40` | - |
| GLM-5.1 | `$1.40` | `$1.40` | `$0.28` | `$4.40` | - |
| [DeepSeek-V4.1-Flash-1017](./models/deepseek-v4-1-flash.md#versions-and-pricing) | Off-Peak `$0.15`<br/>Peak `$0.30` | Off-Peak `$0.15`<br/>Peak `$0.30` | Off-Peak `$0.003`<br/>Peak `$0.006` | Off-Peak `$0.60`<br/>Peak `$1.20` | - |
| [DeepSeek-V4.1-Flash-1214](./models/deepseek-v4-1-flash.md#deepseek-v41-flash-1214) | Off-Peak `$0.15`<br/>Peak `$0.30` | Off-Peak `$0.15`<br/>Peak `$0.30` | Off-Peak `$0.003`<br/>Peak `$0.006` | Off-Peak `$0.60`<br/>Peak `$1.20` | - |
| DeepSeek V3.2 | `$0.29` | `$0.29` | `$0.145` | `$0.44` | - |
| DeepSeek-V4-Flash | Off-Peak `$0.15`<br/>Peak `$0.30` | Off-Peak `$0.15`<br/>Peak `$0.30` | Off-Peak `$0.003`<br/>Peak `$0.006` | Off-Peak `$0.60`<br/>Peak `$1.20` | - |
| DeepSeek-V4-Flash-Vision-Exp | Off-Peak `$0.15`<br/>Peak `$0.30` | Off-Peak `$0.15`<br/>Peak `$0.30` | Off-Peak `$0.003`<br/>Peak `$0.006` | Off-Peak `$0.60`<br/>Peak `$1.20` | - |
| DeepSeek V4 Pro | Off-Peak `$0.66`<br/>Peak `$1.32` | Off-Peak `$0.66`<br/>Peak `$1.32` | Off-Peak `$0.022`<br/>Peak `$0.044` | Off-Peak `$1.98`<br/>Peak `$3.96` | - |
| Grok 4.6 | `$2.00` | `$2.00` | `$0.50` | `$6.00` | - |
| Grok 4.5 | `$2.00` | `$2.00` | `$0.30` | `$6.00` | - |
| GPT-6.3 Astra | `$8.00` | 30m: `$10.00`<br/>12h: `$20.00` | `$0.40` | `$40.00` | `$0.01` |
| GPT-6.2 Astra | `$8.00` | 30m: `$10.00`<br/>12h: `$20.00` | `$0.40` | `$40.00` | `$0.01` |
| GPT-6.2 Sol | `$2.00` | 30m: `$2.50`<br/>12h: `$5.00` | `$0.10` | `$10.00` | `$0.01` |
| GPT-6.1 Terra | `$1.00` | 30m: `$1.25`<br/>12h: `$2.50` | `$0.05` | `$5.00` | `$0.01` |
| GPT-6.1 Sol | `$2.00` | 30m: `$2.50`<br/>12h: `$5.00` | `$0.10` | `$10.00` | `$0.01` |
| GPT-6 Astra | `$10.00` | 30m: `$12.50`<br/>12h: `$25.00` | `$1.00` | `$50.00` | `$0.01` |
| GPT-6 Sol | `$2.00` | 30m: `$2.50`<br/>12h: `$5.00` | `$0.20` | `$10.00` | `$0.01` |
| GPT-6 Luna | `$0.10` | 30m: `$0.125`<br/>12h: `$0.25` | `$0.01` | `$0.50` | `$0.01` |
| GPT-5.6 Sol | `$4.00` | 30m: `$5.00`<br/>12h: `$10.00` | `$0.40` | `$20.00` | `$0.01` |
| GPT-5.6 Terra | `$2.00` | 30m: `$2.50`<br/>12h: `$5.00` | `$0.20` | `$12.00` | `$0.01` |
| GPT-5.6 Luna | `$0.20` | 30m: `$0.25`<br/>12h: `$0.50` | `$0.02` | `$1.20` | `$0.01` |
| GPT-5.4 | `$2.50` | `$2.50` | `$0.25` | `$15.00` | `$0.01` |
| GPT-5.5 | `$5.00` | `$5.00` | `$0.50` | `$30.00` | `$0.01` |
| GPT-5.5 Instant | `$5.00` | `$5.00` | `$0.50` | `$30.00` | `$0.01` |
| GPT-5.4 Pro | `$30.00` | `$30.00` | `$3.00` | `$180.00` | - |
| GPT-5.2 | `$1.75` | `$1.75` | `$0.175` | `$14.00` | `$0.01` |
| GPT-5.4 Mini | `$0.75` | `$0.75` | `$0.075` | `$4.50` | `$0.01` |
| GPT-5 Mini | `$0.25` | `$0.25` | `$0.025` | `$2.00` | `$0.01` |
| GPT-5.4 Nano | `$0.20` | `$0.20` | `$0.02` | `$1.25` | `$0.01` |
| GPT-5 Nano | `$0.05` | `$0.05` | `$0.005` | `$0.40` | - |
| Claude Opus 5.6 | `$4.00` | `$5.00` | `$0.20` | `$20.00` | `$0.01` |
| Claude Sonnet 5.6 | `$2.00` | `$2.50` | `$0.10` | `$10.00` | `$0.01` |
| Claude Opus 5.5 | `$4.00` | `$5.00` | `$0.20` | `$20.00` | `$0.01` |
| Claude Sonnet 5.5 | `$2.00` | `$2.50` | `$0.20` | `$10.00` | `$0.01` |
| Claude Haiku 5.5<br/>Prompt up to 100,000 tokens | `$0.10` | `$0.125` | `$0.01` | `$0.50` | `$0.01` |
| Claude Haiku 5.5<br/>Prompt over 100,000 tokens | `$0.50` | `$0.625` | `$0.05` | `$2.50` | `$0.01` |
| Claude Opus 5 | `$5.00` | `$6.25` | `$0.50` | `$25.00` | `$0.01` |
| Claude Fable 5.2 | `$8.00` | `$10.00` | `$0.20` | `$40.00` | `$0.01` |
| Claude Fable 5.1 | `$10.00` | `$12.50` | `$0.25` | `$50.00` | `$0.01` |
| Claude Fable 5 | `$10.00` | `$12.50` | `$1.00` | `$50.00` | `$0.01` |
| Claude Opus 4.8 | `$5.00` | `$6.25` | `$0.50` | `$25.00` | `$0.01` |
| Claude Opus 4.7 | `$5.00` | `$6.25` | `$0.50` | `$25.00` | `$0.01` |
| Claude Opus 4.6 | `$5.00` | `$6.25` | `$0.50` | `$25.00` | `$0.01` |
| Claude Opus 4.5 | `$5.00` | `$6.25` | `$0.50` | `$25.00` | `$0.01` |
| Claude Sonnet 5 | `$2.00` | `$2.50` | `$0.20` | `$10.00` | `$0.01` |
| Claude Sonnet 4.6 | `$3.00` | `$3.75` | `$0.30` | `$15.00` | `$0.01` |
| Claude Sonnet 4.5 | `$3.00` | `$3.75` | `$0.30` | `$15.00` | `$0.01` |
| Claude Haiku 4.5 | `$1.00` | `$1.25` | `$0.10` | `$5.00` | `$0.01` |
| Muse Spark 1.3 | `$1.25` | `$1.25` | `$0.15` | `$4.25` | - |
| Gemini Helium | `$1.50` | `$1.50` | `$0.075` | `$7.50` | `$0.014` |
| Gemini 4 Neon | `$3.00` | `$3.00` | `$0.15` | `$15.00` | `$0.014` |
| Gemini 4 Hydrogen | `$1.50` | `$1.50` | `$0.075` | `$7.50` | `$0.014` |
| Gemini 4 Carbon | `$4.00` | `$4.00` | `$0.20` | `$20.00` | `$0.014` |
| Gemini 4 Argon | `$2.00` | `$2.00` | `$0.10` | `$10.00` | `$0.014` |
| Gemini 3.8 Flash | `$0.75` | `$0.75` | `$0.075` | `$3.75` | `$0.014` |
| Gemini 3.6 Flash | `$1.50` | `$1.50` | `$0.15` | `$7.50` | `$0.014` |
| Gemini 3.5 Flash | `$1.50` | `$1.50` | `$0.15` | `$9.00` | `$0.014` |
| Gemini 3.5 Flash-Lite | `$0.30` | `$0.30` | `$0.03` | `$2.50` | `$0.014` |
| Gemini 3.1 Pro | `$2.00` | `$2.00` | `$0.20` | `$12.00` | `$0.014` |
| Gemini 3 Flash | `$0.50` | `$0.50` | `$0.05` | `$3.00` | `$0.014` |
| JEV-1.13.0 | `$0.042` | - | - | - | - |

**Credits settlement:** B.AI converts charges at `1 USD = 1,000,000 Credits` and deducts Credits from the account balance.

:::caution Pricing table notes
**DeepSeek time-based pricing:** Off-Peak prices are half of Peak prices. In Beijing Time (UTC+8), 09:00-12:00 and 14:00-18:00, Monday through Friday (excluding Chinese public holidays), are Peak periods; all other times, including weekends and Chinese public holidays, are Off-Peak periods. DeepSeek models used in B.AI Chat are billed at Off-Peak rates. The table lists each model's standard reference prices.

**Cache pricing:** `Cache Write` indicates the price charged when cache writing occurs; it does not mean that all models use the same cache retention period. Cache policies, retention periods, long-context pricing, and extended caching capabilities may vary by model. If a model uses special caching rules, 1-hour cache write pricing, or time-based pricing, refer to its model detail page.

**GPT cache-write lifetimes:** GPT-5.6 Sol, Terra, and Luna; GPT-6 Astra, Sol, and Luna; GPT-6.1 Sol and Terra; GPT-6.2 Astra and Sol; and GPT-6.3 Astra distinguish 30-minute and 12-hour cache writes, priced at 1.25x and 2.5x the applicable input rate, respectively. These write rates replace the ordinary input charge for those tokens, rather than adding to it. Cache-read rates are the same for both lifetimes.

**Long-context pricing:** Some models use tiered long-context pricing. The table shows their base-tier rates; see the corresponding model detail pages for thresholds, full prices, and billing rules.

**Qwen4-Max:** Cache Write shows explicit-cache prices for 5-minute and 1-hour lifetimes. Implicit cache creation has no additional write fee and is billed at the ordinary input rate. See the [model detail page](./models/qwen4-max.md).

**Qwen3.7-Flash:** The table shows implicit-cache prices for inputs up to 32,000 tokens. See the [model detail page](./models/qwen3.7-flash.md) for all three input-length tiers and explicit-cache prices.

**[Kimi K3.2 Flash](./models/kimi-k3.2-flash.md):** The table shows the default 5-minute cache write rate of `$0.30` per million tokens. The 1-hour rate is `$0.60` per million tokens.

**Kimi K3.1 Pro / Highspeed:** The table shows the default 5-minute cache write rates. See the [model detail page](./models/kimi-k3.1-pro.md) for 1-hour cache write prices and cache renewal rules.

**Claude 5.6:** The table shows 5-minute cache writes. For 1-hour cache writes, [Claude Opus 5.6](./models/claude-opus-5.6.md) costs `$8.00` and [Claude Sonnet 5.6](./models/claude-sonnet-5.6.md) costs `$4.00` per million tokens. Web search costs 10,000 Credits (`$0.01`) per search for both models.

**Claude Haiku 5.5:** The table shows 5-minute cache write rates. Prompts over 100,000 tokens use the higher token rates for the entire request, including output and cached tokens. See the [model detail page](./models/claude-haiku-5-5.md) for 1-hour cache write prices and tier rules.

**Claude Fable 5.2:** The table shows the 5-minute cache write price of `$10.00 per 1M tokens`. The 1-hour cache write price is `$16.00 per 1M tokens`; see the [model detail page](./models/claude-fable-5-2.md) for full standard pricing and caching rules.
:::

:::info Pricing note
Model prices in the documentation are based on the model providers' official list prices and serve as B.AI standard reference prices. B.AI may offer discounts or limited-time promotions on this basis; offer details are shown in [Promotions and Pricing Updates](./promotions-and-pricing-notices.md) and the website's discount groups. Applicable prices, offer terms, and final charges are subject to the platform display and actual billing records.
:::

:::info Auto Mode billing
Auto Mode is not a separately billable model. Each request is billed based on the model actually used, token usage, and any tool usage. Review the request usage details or the **Usage** page for the final cost. See [Auto Mode](./auto-mode.md) for details.
:::

### Cache Pricing Notes

- **Cache Write:** The charge for tokens written into the prompt cache; rates depend on the model and cache lifetime. For the GPT-5.6, GPT-6, GPT-6.1, and GPT-6.2 models listed above, 30-minute writes cost 1.25x the applicable input rate and 12-hour writes cost 2.5x, replacing the ordinary input charge for those tokens. See each model detail page for other models' write rates and lifetime rules.
- **Cache Read:** The discounted cost when cached tokens are reused in subsequent requests.
- **Example with Caching:** If you use Claude Sonnet 4.6 with 1000 tokens cached:
  - First request (cache write): `1000 × 3.75 = 3,750 credits`
  - Subsequent requests (cache read): `1000 × 0.30 = 300 credits` — a 90% savings compared to standard input pricing
- **Example without caching:** If you use GPT-5.2 to ask a question (10 input tokens) and the AI responds with an answer (50 output tokens), the entire dialogue consumes 717.5 credits (calculated as: `10 × 1.75 + 50 × 14`). You can check the specific Credits usage by hovering over the model name in the bottom right corner.

## Subscriptions & Charges

The platform supports two usage models: topping up Credits and subscription plans.

Top-up Credits are suitable for flexible, on-demand usage. Subscription plans are better suited for frequent users and include a fixed allowance within each billing period. When your subscription allowance is exhausted, the system will continue consuming Credits from your account balance.

:::info Registration and top-up Credits rules
Registration through any channel does not grant bonus Credits. Inviting someone to register does not grant bonus Credits either. No payment method provides additional bonus Credits on top-ups.
:::

:::info Invitation rewards
Invite friends to register and earn Coin from eligible top-ups and subscriptions. Credits redeemed from Coin are valid for 30 days from the date they are issued. See [Invitation Rewards](./invitation-rewards.md) for eligibility, settlement, redemption, and adjustment rules.
:::

### Subscription Plans

Two subscription plans are currently available:

#### Plan Pro

- Price: $200/month
- Designed for individual developers and frequent AI users
- Approximately 50-500 messages per 12 hours
- Full-series model access
- Includes curated BAIclaw skills such as Justin Sun Perspective Skill, Binance, Web3, and more
- A valid invite code is required for purchase

#### Plan Max

- Price: $2,000/month
- Designed for ambassadors and heavy users
- Approximately 500-5,000 messages per 12 hours
- Higher subscription allowance and priority access to beta models
- Dedicated support
- Includes curated BAIclaw skills such as Justin Sun Perspective Skill, Binance, Web3, and more

### Subscription Usage & Charge Order

Subscription usage is measured within a rolling 12-hour window, and capacity is gradually released over time. Under lower system load, more subscription capacity remains available.

When subscription capacity is fully used, the system automatically begins consuming top-up Credits from your account balance. If both your subscription allowance and Credits are insufficient, the related features will no longer be available until capacity or balance is restored.

### Invite Codes & Upgrades

You must verify a valid invite code before purchasing Plan Pro. If the invite code is invalid or expired, the purchase cannot proceed.

Plan Pro can be upgraded to Plan Max. When an upgrade occurs, the remaining Plan Pro time is converted into Plan Max time according to the platform's upgrade rules.

You can also view your subscription history on the related pages, including plan type, payment method, amount, validity period, and current status.

## Usage Information

You can use the **Usage** page in the left navigation to review detailed consumption data, so every charge remains transparent and traceable.

**Usage overview:** The top of the page shows your Credits balance and total monthly usage, giving you a clear view of your current account status.

**Monthly usage chart:** The chart helps you quickly track usage trends over the past year for cost analysis and budget planning.

**Usage details:** Each record in the **Usage Detail** table corresponds to a specific AI interaction. The table includes creation time, type, model, token usage, Credits consumed, and response time for detailed cost visibility.

## Top Up

For programmatic cryptocurrency recharge, see the [Recharge API](./api/recharges.md). For Agent-assisted recharge, see the [Recharge Skill Guide](./api/recharge-skill-guide.md).

The platform uses a prepaid model, so you need to top up your account to obtain Credits. The platform offers a secure and convenient top-up experience across fiat payment channels and supported blockchain networks.

The platform now supports both fiat and on-chain top-up flows end to end. You can follow the on-screen instructions to top up with Stripe-supported card payments, WeChat Pay, Alipay, UnionPay, and other available fiat payment methods, or use supported blockchain networks and tokens for on-chain payment.

:::caution Security reminder
Before topping up, make sure the address bar shows an official B.AI access URL, such as `https://chat.b.ai/chat` or `https://chat.bankofai.io/chat`. Do not continue from unfamiliar links, search ads, or pages with a different domain.

Complete fund-related operations only in a trusted network environment. Avoid topping up on public or shared Wi-Fi, and always review the payment details shown by your wallet before confirming.
:::

**Top-up process:** On the **Top up** page, the platform guides you through the selected payment method. You can use fiat payment methods such as Stripe-supported card payments, WeChat Pay, Alipay, and UnionPay, or choose supported blockchain networks and tokens for on-chain payment. Follow the on-screen instructions to confirm the payment, and the system will automatically process the top-up after payment succeeds.

**Supported payment methods:** The platform supports multiple fiat payment channels and mainstream tokens across supported blockchain networks. Available payment channels, networks, and token types may vary by region and availability, so please refer to the real-time options shown on the **Top up** page.

**Arrival time:** After payment is completed and confirmed, the system automatically credits the corresponding value to your account. Fiat payments are usually processed quickly; on-chain payments need to wait for confirmation on the selected network and usually take a few minutes. Actual arrival time may vary depending on network congestion and payment channel processing speed.

## Billing Records

You can view your complete top-up history under the **History** tab on the **Top up** page.

**Top-up records:** The history list clearly shows the creation time, type, transaction hash, token type, and other details for each top-up.

**Transaction hash lookup:** You can click the transaction hash to verify transaction details and keep the entire process transparent and auditable.
