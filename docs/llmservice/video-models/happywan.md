# HappyWan and HappyWan Prime

## Overview

Alibaba Cloud's HappyWan and HappyWan Prime can generate a multi-shot video up to 45 seconds long in one request, edit existing footage, or extend a scene.

| Model | Output options | Key differences |
| :--- | :--- | :--- |
| **HappyWan** | 480p, 720p, and 1080p SDR | The standard model charges the same rate for input and output video at each resolution. |
| **HappyWan Prime** | All standard options, plus 4K SDR and 4K HDR | Faster generation. At shared resolutions, Prime charges less per second of video input and more per second of output than HappyWan. |

:::info Platform availability
These specifications describe the provider's models. Check B.AI for available model IDs, features, and parameters.
:::

## Key Features

- **Direct a sequence of shots** with timestamps, camera movements, dialogue, and sound cues in a single prompt.
- **Combine references** to match a character's appearance to a photo, camera movement to a video, and pacing to a soundtrack.
- **Set the opening or closing frame** with an image, or supply both frames to guide the transition between them.
- **Edit specific moments** by identifying a time range and describing which objects, backgrounds, or lines of dialogue to change.
- **Extend existing footage** by adding a lead-in, a continuation, or both.

## Best Use Cases

- Create **product ads** that open on a close-up and end on a specific image of the packaging.
- Turn storyboards into **short dramas** using character and location references to keep costumes and settings consistent across cuts.
- Produce **localized videos** by replacing dialogue or background music in existing footage.

## Generation Specifications

| Capability | Description |
| :- | :- |
| **Generation modes** | Text-to-video, image-to-video, reference-guided generation, editing, and extension. |
| **Text prompts** | English or Chinese, up to 25,000 characters. |
| **Reference inputs** | Up to 70 assets per request, with limits of 50 images, 10 videos, and 10 audio clips. |
| **Reference length** | Each video or audio clip must be 2–45 seconds long. Video and audio each have a 45-second total limit. |
| **Output duration** | 2–45 seconds, set manually or chosen automatically. |
| **Aspect ratios** | Adaptive, 21:9, 16:9, 4:3, 1:1, 3:4, or 9:16. Prime adds UHD (16:9) and DCI (17:9) at 4K. |
| **Video output** | 24 fps in MP4 or MOV. Prime's 4K output requires MP4 and uses 10-bit HEVC. |
| **Audio output** | Audio is on by default and can include dialogue, music, and sound effects. Silent output is optional. |

### Known Limitations

- First- and last-frame inputs cannot be combined with other reference media. Image-to-video generation does not support the UHD or DCI presets.
- Editing and extension require an adaptive aspect ratio. Edits use automatic duration and may end about 0.2 seconds before the source clip ends.
- Video extension accepts only video references. Extending one end returns just the new segment, which you can join to the original clip.

## Standard Pricing

The rates below are [Alibaba Cloud's Global list prices](https://www.alibabacloud.com/help/en/model-studio/model-pricing) in USD per second. The **output resolution and dynamic range** determine both rates. The 480p, 720p, and 1080p rates are for SDR.

| Model | Output | Video input (USD/s) | Video output (USD/s) |
| :--- | :--- | ---: | ---: |
| HappyWan | 480p | `$0.041256` | `$0.041256` |
| HappyWan | 720p | `$0.082513` | `$0.082513` |
| HappyWan | 1080p | `$0.165025` | `$0.165025` |
| HappyWan Prime | 480p | `$0.03816` | `$0.0636` |
| HappyWan Prime | 720p | `$0.076319` | `$0.127199` |
| HappyWan Prime | 1080p | `$0.152639` | `$0.254399` |
| HappyWan Prime | 4K SDR | `$0.279839` | `$0.466398` |
| HappyWan Prime | 4K HDR | `$0.279839` | `$0.537065` |

**Total cost = input video seconds × input rate + output video seconds × output rate.** Without video input, only output seconds are billed. Audio settings do not affect the price.

### Billing Rules

For [video extensions](https://www.alibabacloud.com/help/en/model-studio/happywan-video-generation-api-reference), the original clip always counts as input. The output charge depends on the direction of the extension:

- **One end:** Only the new segment is billed as output.
- **Both ends:** The full video is billed as output, including the original clip and both new segments.

Failed requests incur no charge. B.AI converts charges at `1 USD = 1,000,000 Credits` and deducts Credits from the account balance.

[View all video model prices](./pricing.md)

:::info Pricing note
Model prices in the documentation are based on the model providers' official list prices and serve as B.AI standard reference prices. B.AI may offer discounts or limited-time promotions on this basis; offer details are shown in [Promotions and Pricing Updates](../promotions-and-pricing-notices.md) and the website's discount groups. Applicable prices, offer terms, and final charges are subject to the platform display and actual billing records.
:::
