# GPT-6.3 Astra

## Overview

GPT-6.3 Astra is OpenAI's flagship reasoning model for software engineering, visual design, and research, [released on December 11, 2026](https://openai.com/index/introducing-gpt-6-3-astra/).

## Key Features

- **Code migration:** Follows project conventions and uses test results to check whether a migration preserves existing behavior.
- **Visual design:** Turns a brief or storyboard into a working interface or animation and refines the layout, timing, and motion.
- **Audio and video understanding:** Can interpret speech and background sounds. With OpenAI's video tool, it can revisit selected segments at a different frame rate and inspect the corresponding audio.
- **Persistent reasoning:** OpenAI's Responses API beta gives the model a 24-hour window to use tools, test results, and revise its approach.

## Best Use Cases

- **Software modernization:** Port a library, run regression tests, and investigate behavior changes.
- **Recorded demo review:** Compare narration with on-screen actions and flag mismatches with timestamps.
- **Voice-agent evaluation:** Review a call for interruptions, long pauses, or pronunciation issues.
- **Research synthesis:** Compare evidence across reports, charts, and recorded presentations.

## Capabilities and Limitations

The following are [OpenAI's published specifications](https://developers.openai.com/api/docs/models/gpt-6.3-astra). Availability of tools and beta features on B.AI depends on the endpoint.

| Capability | Description |
| :--- | :--- |
| **Input and Output** | Text, images, and audio in; text out. OpenAI's Responses API accepts [direct audio input](https://developers.openai.com/api/docs/guides/audio-understanding) and analyzes recordings through the [video understanding tool](https://developers.openai.com/api/docs/guides/tools-video-understanding). Video is not a direct input modality. |
| **Context Window** | 1,050,000 tokens. |
| **Max Input** | 922,000 tokens. |
| **Max Output** | 128,000 tokens, including reasoning tokens. |
| **Reasoning** | Five fixed levels: `low`, `medium`, `high`, `xhigh`, and `max`. Omit fixed effort when using [persistent reasoning](https://developers.openai.com/api/docs/guides/persistent-reasoning). |
| **Tool Use** | OpenAI's Responses API supports function calling, web and file search, code execution, and computer use. |
| **Response Formats** | Supports streaming and schema-constrained JSON output. |
| **Knowledge Cutoff** | May 18, 2026. |

### Known Limitations

- [Direct audio limits](https://developers.openai.com/api/docs/guides/audio-understanding#formats-and-limits): up to 20 minutes per recording and 64 MiB of decoded audio per request in total, including audio retained from earlier turns.
- Persistent reasoning uses a 24-hour deadline and may finish sooner. Time spent waiting in the background queue counts toward that deadline.
- OpenAI supports Fast mode for this model, but not Ultrafast.

## Standard Pricing

The [OpenAI Standard rates](https://developers.openai.com/api/docs/models/gpt-6.3-astra#pricing) below are in USD per 1 million tokens.

| Input Length | Input | 30m Cache Write | 12h Cache Write | Cache Read | Output |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Up to 272,000 tokens | `$8.00` | `$10.00` | `$20.00` | `$0.40` | `$40.00` |
| Over 272,000 tokens | `$16.00` | `$20.00` | `$40.00` | `$0.80` | `$60.00` |

**Web search:** 10,000 Credits (`$0.01`) per use on B.AI, regardless of context tier.

- Above 272,000 input tokens, long-context rates apply to the entire request.
- [Cache writes](https://developers.openai.com/api/docs/guides/prompt-caching) replace the ordinary input charge for the affected tokens. Both retention periods use the same cache-read rate for a given context tier.
- Reasoning tokens are billed as output tokens.
- In the [OpenAI API](https://developers.openai.com/api/docs/pricing), direct audio counts as 1,200 billable input tokens per minute. Video understanding is billed for the frames and audio the model processes, including repeated reads of the same segment.

**Credits settlement:** B.AI converts charges at `1 USD = 1,000,000 Credits` and deducts Credits from the account balance.

:::info Pricing note
Model prices in the documentation are based on the model providers' official list prices and serve as B.AI standard reference prices. B.AI may offer discounts or limited-time promotions on this basis; offer details are shown in [Promotions and Pricing Updates](../promotions-and-pricing-notices.md) and the website's discount groups. Applicable prices, offer terms, and final charges are subject to the platform display and actual billing records.
:::
