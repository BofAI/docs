import ModelDiscount from '@site/src/components/ActivityCard/ModelDiscount';

# Hy4.1 Flash

## Overview

[Hy4.1 Flash](https://github.com/Tencent-Hunyuan/Hy4.1-flash) is Tencent's multimodal model for everyday office work, front-end development, and computer use. It can analyze text and images together across a context window of up to 1 million tokens.

<ModelDiscount model="hy4.1-flash" />

## Key Features

- Hy4.1 Flash can **revise documents and presentations** to reflect changes in a spreadsheet.
- It can **interpret charts and screenshots** alongside written instructions, including labels and values embedded in images.
- It can **build a web interface from a single prompt**, including code for SVG graphics and 2D animations.
- With connected tools, it can **navigate websites, fill out forms, and organize files**. Tencent reports a 74.9% task success rate on OSWorld 2.1 in WorkBuddy, up 6.8 percentage points from Hy4 Flash.

## Best Use Cases

- **Review a monthly report** by comparing the figures in a slide deck with the source spreadsheet and listing discrepancies by slide number.
- **Prototype a dashboard** from a screenshot and a short brief, then refine the layout and SVG charts with follow-up instructions.
- **Prepare a batch of forms** by matching source records to on-screen fields and flagging missing values before submission.

## Capabilities and Limitations

| Capability | Description |
| :--------- | :---------- |
| **Input** | Text and images. |
| **Output** | Text, including code. |
| **Context Window** | Up to 1,048,576 tokens (1M). |
| **Reasoning** | Thinking is enabled by default and can be turned off for direct answers. |
| **Tool Use** | Supports function calling and automatic tool selection. |
| **Architecture** | Mixture of experts with about 220B total parameters and 12B active per token. |

### Known Limitations

- Editing files or interacting with a desktop requires connected tools with permission to perform those actions.
- The model is less reliable on specialized tasks and workflows that span several applications. Check intermediate results when moving data between apps.

## Standard Pricing

Prices are in USD per 1 million tokens. Tencent lists Hy4.1 Flash at the same rates as Hy4 Flash. See [Tencent Cloud model pricing](https://www.tencentcloud.com/document/product/1300/78937).

| Model | Input<br/>(USD / 1M Tokens) | Cache Write<br/>(USD / 1M Tokens) | Cache Read<br/>(USD / 1M Tokens) | Output<br/>(USD / 1M Tokens) | Web Search<br/>(USD / use) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **Hy4.1 Flash** | `$0.07` | `$0.07` | `$0.003` | `$0.281` | - |

**Cache writes:** B.AI bills cache writes at the input rate (1x).

**Credits settlement:** B.AI converts charges at `1 USD = 1,000,000 Credits` and deducts Credits from the account balance.

:::info Pricing note
Model prices in the documentation are based on the model providers' official list prices and serve as B.AI standard reference prices. B.AI may offer discounts or limited-time promotions on this basis; offer details are shown in [Promotions and Pricing Updates](../promotions-and-pricing-notices.md) and the website's discount groups. Applicable prices, offer terms, and final charges are subject to the platform display and actual billing records.
:::
