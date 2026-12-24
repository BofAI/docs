# Claude Opus 5.6

## Overview

Anthropic released [Claude Opus 5.6](https://platform.claude.com/docs/en/models/opus-5-6/overview) on December 21, 2026, for long-running software projects and research across multiple sources. Its spatial reasoning helps it turn technical drawings into code for interactive simulations.

## Key Features

- Opus can **coordinate changes across a codebase**, identify dependencies, and revise its approach when tests fail.
- With browser and development tools, it can **verify interface changes** by inspecting the rendered page after an edit.
- It can **trace claims to supporting evidence** in dense charts, tables, and related documents.
- **Spatial reasoning** helps it explain how parts fit together and how a design change could affect the assembly.
- It can **write visualization code** for interactive 3D scenes and animations from written requirements and visual references.

## Best Use Cases

- **Migrate a shared library** by tracing its callers across a repository, updating dependent modules, and checking for regressions.
- **Investigate an incident** by comparing logs, deployment notes, and code changes to identify and test likely causes.
- **Review a technical proposal** by checking its conclusions against figures and appendices and flagging unsupported assumptions.
- **Prototype a mechanism** by turning a diagram into a simulation that shows how the parts move as dimensions change.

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

- Rendering a 3D scene or animation requires software that can run the generated code.
- Opus 5.6 can reuse preserved thinking from Sonnet 5.6. Sonnet cannot reuse Opus 5.6's thinking if you switch back.
- Structured responses can end before they satisfy the requested schema. Validate the result before using it in an automated workflow.
- On the Claude API, [Anthropic requires 30-day data retention](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention) for Opus 5.6 unless the organization qualifies for zero data retention.

## Standard Pricing

The token prices below are shown in USD per 1 million tokens; web search is billed in USD per use.

| Model | Input<br/>(USD / 1M Tokens) | 5m Cache Write<br/>(USD / 1M Tokens) | 1h Cache Write<br/>(USD / 1M Tokens) | Cache Read<br/>(USD / 1M Tokens) | Output<br/>(USD / 1M Tokens) | Web Search<br/>(USD / use) |
| :--- | --------------------: | -----------------------------: | -----------------------------: | -------------------------: | ---------------------: | ---: |
| **Claude Opus 5.6** | `$4.00` | `$5.00` | `$8.00` | `$0.20` | `$20.00` | `$0.01` |

**Credits settlement:** B.AI converts charges at `1 USD = 1,000,000 Credits` and deducts Credits from the account balance.

- Standard per-token rates apply across the full 1M-token context window, with no long-context surcharge.
- Cache creation uses write rates; subsequent hits and refreshes use the cache-read rate.
- Thinking tokens are billed as output.
- **Web search** costs 10,000 Credits (`$0.01`) per search. Search results are also billed at the standard input token rate.

:::info Caching note
For Claude Opus 5.6, a 5-minute cache write is billed at 1.25x the input rate and a 1-hour cache write is billed at 2x. Cache reads are billed at 0.05x the input rate.
:::

:::info Pricing note
Model prices in the documentation are based on the model providers' official list prices and serve as B.AI standard reference prices. B.AI may offer discounts or limited-time promotions on this basis; offer details are shown in [Promotions and Pricing Updates](../promotions-and-pricing-notices.md) and the website's discount groups. Applicable prices, offer terms, and final charges are subject to the platform display and actual billing records.
:::
