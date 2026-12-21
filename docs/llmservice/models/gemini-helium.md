# Gemini Helium

## Overview

Gemini Helium is a multimodal reasoning model released by Google DeepMind on December 18, 2026. Adapted from Gemini 4 Hydrogen, it is designed for fast, high-volume work such as coding, document analysis, and parallel agent tasks.

## Key Features

- **Targeted coding.** Investigates codebases, makes scoped edits, and checks changes with tests when tools are available.
- **Parallel agent workflows.** Handles independent subtasks such as file lookups and result verification within a larger workflow.
- **Adjustable reasoning.** Offers five thinking levels, including `minimal` for quick routine requests and `xhigh` for harder tasks.
- **Multimodal analysis.** Combines documents, images, audio, and recorded video in one request.
- **Structured responses.** Supports function calling and schema-constrained output for applications that need predictable data formats.

## Best Use Cases

- **Software maintenance.** Trace a regression, implement a focused fix, and verify it against existing tests.
- **Request triage.** Classify incoming support tickets, extract key fields, and route them to the appropriate queue.
- **Document review.** Compare reports or proposals and extract requirements, discrepancies, and follow-up items.
- **Recording analysis.** Summarize meetings or walkthroughs and locate moments relevant to a question.

## Capabilities and Limitations

| Capability | Description |
| :--- | :--- |
| **Inputs and Output** | Accepts text, images, audio, video, and documents including PDF, Microsoft Office, and OpenDocument files. Produces text. |
| **Context Window** | Shares 1,048,576 tokens across input, thinking, and output. |
| **Generation Limit** | Standard Gemini API requests allow up to 65,536 generation tokens, including thinking. Compatible long-decode modes can use the remaining context budget. |
| **Thinking Levels** | Supports `minimal`, `low`, `medium`, `high` (default), and `xhigh`. |
| **Tools and Structured Output** | The Gemini API supports function calling, schema-constrained JSON, code execution, URL context, and search grounding. |
| **Video Understanding** | Google's automatic mode processes short clips in one pass and samples relevant portions of longer recordings in multiple passes. |
| **Prompt Caching** | The Gemini API uses implicit caching only, with eligible prompt prefixes starting at 4,096 tokens. |
| **Knowledge Cutoff** | March 2026. |

### Known Limitations

- Higher thinking levels can increase latency and use more of the generation budget.
- The Gemini API uses fixed sampling settings for `temperature` and `top_p`.
- Audio and video are processed as recorded inputs. The model lacks support for the real-time Gemini Live API.

## Standard Pricing

The token prices below are shown in USD per 1 million tokens; web search is billed in USD per use.

| Model | Input<br/>(USD / 1M Tokens) | Cache Write<br/>(USD / 1M Tokens) | Cache Read<br/>(USD / 1M Tokens) | Output<br/>(USD / 1M Tokens) | Web Search<br/>(USD / use) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Gemini Helium | `$1.50` | `$1.50` | `$0.075` | `$7.50` | `$0.014` |

**Credits settlement:** B.AI converts charges at `1 USD = 1,000,000 Credits` and deducts Credits from the account balance.

Web search costs `14,000 Credits` per use, equivalent to `$0.014` per use.

:::info Caching note
For this model on B.AI, cache writes are priced at 1x the input rate. This model supports implicit caching only; the cache-write price shown in the table does not imply support for explicit cache creation. Google's implicit caching requires prompts of at least 4,096 tokens; meeting that threshold does not guarantee a cache hit on every request.
:::

:::info Pricing note
Model prices in the documentation are based on the model providers' official list prices and serve as B.AI standard reference prices. B.AI may offer discounts or limited-time promotions on this basis; offer details are shown in [Promotions and Pricing Updates](../promotions-and-pricing-notices.md) and the website's discount groups. Applicable prices, offer terms, and final charges are subject to the platform display and actual billing records.
:::
