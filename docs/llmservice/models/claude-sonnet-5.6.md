# Claude Sonnet 5.6

## Overview

[Claude Sonnet 5.6](https://platform.claude.com/docs/en/models/sonnet-5-6/overview) is Anthropic's model for high-volume document review, focused coding tasks, and everyday automation. Released on December 21, 2026, it can spot small differences between a design and a working interface and suggest fixes in the underlying code.

## Key Features

- Sonnet can **cross-check figures and labels** across long reports and tables, flagging inconsistencies for review.
- It can **interpret visual annotations**, such as an arrow pointing to a specific row on a slide.
- Given a bug report and the relevant code, it can **draft a targeted fix** and a regression test.
- It can **extract structured data** from documents and messages using a supplied JSON schema.
- **Adjustable reasoning effort** lets you prioritize speed for routine checks and deeper analysis for ambiguous cases.

## Best Use Cases

- **Audit a slide deck** by comparing totals with the source tables and listing discrepancies by slide number.
- **Check a UI release** by comparing screenshots with mockups and identifying the style changes needed to fix spacing, color, or alignment.
- **Triage support requests** by grouping related messages, identifying affected products, and drafting replies in each customer's language.

## Capabilities and Limitations

| Capability | Description |
| :--------- | :---------- |
| **Input and Output** | Accepts text and images and generates text in multiple languages. |
| **Context Window** | 1 million tokens. |
| **Max Output** | 128,000 tokens per response, including thinking tokens. |
| **Reasoning** | Adaptive thinking is always on, with `low`, `medium` (default), `high`, `xhigh`, and `max` effort levels. |
| **Tool Use** | Supports function calling, strict tool schemas, structured JSON output, and computer use through connected tools. |
| **Prompt Caching** | Supports 5-minute and 1-hour caching for prompt prefixes of at least 512 tokens. |
| **Knowledge Cutoff** | October 2026. |

### Known Limitations

- At low effort, Sonnet may skip checks. For document audits, ask for the source location and both values behind each discrepancy.
- At maximum effort, a tight output limit can leave no room for a visible answer. Lower the effort or increase the output limit.
- Structured responses can end before they satisfy the requested schema. Validate the result before using it in an automated workflow.

## Standard Pricing

The token prices below are shown in USD per 1 million tokens; web search is billed in USD per use.

| Model | Input<br/>(USD / 1M Tokens) | 5m Cache Write<br/>(USD / 1M Tokens) | 1h Cache Write<br/>(USD / 1M Tokens) | Cache Read<br/>(USD / 1M Tokens) | Output<br/>(USD / 1M Tokens) | Web Search<br/>(USD / use) |
| :--- | --------------------: | -----------------------------: | -----------------------------: | -------------------------: | ---------------------: | ---: |
| **Claude Sonnet 5.6** | `$2.00` | `$2.50` | `$4.00` | `$0.10` | `$10.00` | `$0.01` |

**Credits settlement:** B.AI converts charges at `1 USD = 1,000,000 Credits` and deducts Credits from the account balance.

- Standard per-token rates apply across the full 1M-token context window, with no long-context surcharge.
- Cache creation uses write rates; subsequent hits and refreshes use the cache-read rate.
- Thinking tokens are billed as output.
- **Web search** costs 10,000 Credits (`$0.01`) per search. Search results are also billed at the standard input token rate.

:::info Caching note
For Claude Sonnet 5.6, a 5-minute cache write is billed at 1.25x the input rate and a 1-hour cache write is billed at 2x. Cache reads are billed at 0.05x the input rate.
:::

:::info Pricing note
Model prices in the documentation are based on the model providers' official list prices and serve as B.AI standard reference prices. B.AI may offer discounts or limited-time promotions on this basis; offer details are shown in [Promotions and Pricing Updates](../promotions-and-pricing-notices.md) and the website's discount groups. Applicable prices, offer terms, and final charges are subject to the platform display and actual billing records.
:::
