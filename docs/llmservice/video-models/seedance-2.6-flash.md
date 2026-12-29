import ModelDiscount from '@site/src/components/ActivityCard/ModelDiscount';

# Seedance 2.6 Flash

## Overview

[Seedance 2.6 Flash](https://ai.byteplus.com/ark/region:ap-southeast-1/model/detail?Id=dreamina-seedance-2-6-flash) is ByteDance's lightweight video generation model for frequent creative iteration and batch production. It balances generation speed, quality, and cost, supporting multimodal references, synchronized audio, and video editing and extension at up to 1080p.

:::info Platform availability
The specifications below describe the model provider's capabilities. Features, resolutions, reference-material routes, and limits available through B.AI are subject to the platform's actual support. Use the model ID shown by the platform rather than assuming the display name is an API model ID.
:::

<ModelDiscount model="seedance-2.6-flash" />

## Key Features

- **Efficient Creative Iteration**: Lower video token rates than standard Seedance 2.6 make Flash a practical choice for comparing shots and visual styles.
- **Flexible References**: Uses images, videos, and audio to guide subjects, composition, motion, and sound; audio-only references are supported.
- **Up to 30 Seconds**: Produces longer clips in one request, with first-frame and first-and-last-frame guidance for controlled scene endpoints.
- **Video Editing and Extension**: Revises visual or audio content in existing footage and extends scenes forward or backward.
- **Synchronized Audio**: Generates dialogue, sound effects, and background music with video, with native support for 11 languages.
- **Flexible Output Quality**: Offers 480p and 720p for iteration, plus 1080p with 10-bit color for higher-quality delivery.

## Best Use Cases

- **Ad Variations and Social Content**: Produce multiple versions of product stories, promotional clips, and short social videos.
- **Storyboards and Concept Testing**: Explore composition, motion, and scene direction before committing to a final creative approach.
- **Repeatable Video Production**: Use reference assets to guide recurring subjects and visual styles across a content series.
- **Localized Video Revision**: Adapt scenes and audio for different audiences, or extend existing clips into longer stories.

## Generation Specifications

| Capability | Description |
| :--------- | :---------- |
| **Input Modalities** | Text, images, video, and audio; audio-only references supported. |
| **Generation Modes** | Text-to-video, first-frame, first-and-last-frame, reference-guided generation, editing, and extension. |
| **Reference Limits** | Up to 10 images, 5 videos, and 5 audio clips; video and audio each have a 30-second total limit. |
| **Output Duration** | 4–30 seconds or automatic; editing automatically matches the source duration, with a possible small difference. |
| **Output Resolution** | 480p or 720p (8-bit), or 1080p (10-bit). |
| **Aspect Ratios** | 21:9, 16:9, 4:3, 1:1, 3:4, 9:16, or adaptive. |
| **Frame Rate** | 24 FPS. |
| **Audio Output** | Synchronized stereo audio or silent video. |
| **Languages** | English, Chinese, Spanish, Indonesian, Malay, Thai, Arabic, Portuguese, Vietnamese, Japanese, and Korean. |
| **Output Formats** | MP4 or MOV. |
| **Draft Mode** | Not supported. |

## Standard Pricing

**Price unit: `USD / 1M Video Tokens` (USD per 1 million video tokens).** Choose the rate for the output resolution and whether the request includes video. These are task-scenario rates, not separate input and output prices.

| Output Resolution | Without Video Input<br/>(USD / 1M Video Tokens) | With Video Input<br/>(USD / 1M Video Tokens) |
| :--- | ---: | ---: |
| 480p | `$5.20` | `$3.20` |
| 720p | `$4.70` | `$2.80` |
| 1080p | `$4.20` | `$2.50` |

### Billing Notes

- Without video input can still include image or audio references. Video tokens are not text tokens, and prices are not per second or per video.
- Reference video contributes to billable usage alongside generated output. Minimum token charges apply to video-input tasks and depend on resolution, aspect ratio, and duration.
- A lower rate per token at 1080p does not mean a lower total price. Higher resolutions consume more video tokens for the same duration and aspect ratio.
- The model provider bills only successfully generated videos, not failed generation tasks. B.AI task status, usage, and final settlement are subject to the platform display and billing records.

**Credits settlement:** B.AI converts charges at `1 USD = 1,000,000 Credits` and deducts Credits from the account balance.

[View all video model prices](./pricing.md)

:::info Pricing note
Model prices in the documentation are based on the model providers' official list prices and serve as B.AI standard reference prices. B.AI may offer discounts or limited-time promotions on this basis; offer details are shown in [Promotions and Pricing Updates](../promotions-and-pricing-notices.md) and the website's discount groups. Applicable prices, offer terms, and final charges are subject to the platform display and actual billing records.
:::

## Usage and Limitations

- Reference videos and audio clips must each be 2–30 seconds long; a video selected for editing must be 4–30 seconds long.
- Editing preserves the source aspect ratio. You cannot set a different duration, and the result may be about 0.4 seconds shorter than the source. Extension and first-frame/first-and-last-frame generation also require adaptive aspect ratio.
- Direct uploads of reference images or videos containing real human faces are restricted; portrait workflows require supported portrait assets.
- 1080p MP4 output uses 10-bit HEVC. MOV output uses H.264 with YUV 4:4:4 chroma sampling, which some players do not support.

For task creation, status checks, and downloads, see the [Video Generation API](../api/videos.md).
