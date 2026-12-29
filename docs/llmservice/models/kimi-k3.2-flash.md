# Kimi K3.2 Flash

## Overview

[Kimi K3.2 Flash](https://www.kimi.com/en/blog/kimi-k3-2-flash) is Moonshot AI's first Flash model, designed for high-volume document processing and interactive applications where response time matters. It can analyze text, images, and video together in a 1M-token context window.

## Key Features

- **Visual analysis.** Flash can compare charts with the surrounding text or follow a sequence of actions in a screen recording.
- **Structured extraction.** It can return records that follow a JSON Schema, keeping field names and data types consistent across documents.
- **Prompt caching.** Reusing the same instructions or reference documents at the start of each request can reduce input costs.
- **Parallel coding tasks.** Kimi K3.1 Pro can plan and review changes while Flash agents work on separate modules and run tests in parallel.

## Best Use Cases

- **Financial research.** Extract revenue, margins, and reporting periods from company filings and flag figures that differ between tables and commentary.
- **Browser automation.** With a connected browser, compare incoming leads against existing customer records and flag likely duplicates before data entry.
- **Tutorial production.** Turn a screen recording into a shot list with suggested captions for each step.

## Capabilities and Limitations

| Capability | Description |
| :--------- | :---------- |
| **Input** | Text, images, and video. |
| **Output** | Text, including code and structured JSON. Supports streaming. |
| **Context window** | 1,048,576 tokens shared by input and output. |
| **Output limit** | [`max_completion_tokens`](https://platform.kimi.ai/docs/guide/kimi-k3-2-flash-quickstart) defaults to 131,072 and can be set up to 1,048,576. Actual output is limited by the remaining context. |
| **Reasoning** | Thinking is always enabled. `reasoning_effort` supports `low`, `medium`, `high`, `xhigh`, and `max` (default). |
| **Tool use** | Supports function calling and loading tools as needed during a conversation. |

### Known Limitations

- The [500-second video limit](https://platform.kimi.ai/docs/guide/use-kimi-vision-model) applies to all clips in a request combined, including clips retained from earlier turns.
- At `max` effort, Flash can spend too long reasoning through simple requests. Moonshot recommends `low`, `medium`, or `high` for everyday tasks.
- Coding agents may inspect files outside the requested scope. Limit file access to the directories the task requires.

## Standard Pricing

The [Kimi list prices](https://platform.kimi.ai/docs/pricing/chat) below are in USD per million tokens. The same rates apply across the full 1M-token context window.

| Model | Input<br/>(USD / 1M Tokens) | 5m Cache Write<br/>(USD / 1M Tokens) | 1h Cache Write<br/>(USD / 1M Tokens) | Cache Read<br/>(USD / 1M Tokens) | Output<br/>(USD / 1M Tokens) | Web Search<br/>(USD / use) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Kimi K3.2 Flash** | `$0.30` | `$0.30` | `$0.60` | `$0.006` | `$1.20` | - |

- Cache lifetimes are 5 minutes (5m, default) and 1 hour (1h). Cache hits renew the selected lifetime without another write charge.
- Input, cache-write, and cache-read rates apply to separate portions of input usage; the same tokens are not charged under multiple input categories.

**Credits settlement:** B.AI converts charges at `1 USD = 1,000,000 Credits` and deducts Credits from the account balance.

:::info Pricing note
Model prices in the documentation are based on the model providers' official list prices and serve as B.AI standard reference prices. B.AI may offer discounts or limited-time promotions on this basis; offer details are shown in [Promotions and Pricing Updates](../promotions-and-pricing-notices.md) and the website's discount groups. Applicable prices, offer terms, and final charges are subject to the platform display and actual billing records.
:::
