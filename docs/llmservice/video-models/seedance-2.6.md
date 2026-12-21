# Seedance 2.6

## Overview

[Seedance 2.6](https://ai.byteplus.com/ark/region:ap-southeast-1/model/detail?Id=dreamina-seedance-2-6) is ByteDance's video generation model for reference-guided creation, editing, and extension. It improves fast-motion rendering, visual quality, and prompt adherence over Seedance 2.5, combining up to 30 seconds of generation with synchronized audio and output up to 4K.

:::info Platform availability
The specifications below describe the model provider's capabilities. Features, resolutions, reference-material routes, and limits available through B.AI are subject to the platform's actual support. Use the model ID shown by the platform rather than assuming the display name is an API model ID.
:::

## Key Features

- **Stronger Motion and Prompt Control**: Handles fast-paced action and detailed creative instructions with improved motion rendering and visual refinement.
- **Flexible References**: Combines images, videos, and audio to guide subjects, composition, movement, and sound; audio-only references are also supported.
- **Longer Sequences**: Generates up to 30 seconds per request and extends existing footage forward or backward.
- **High-Resolution Output**: Supports 720p, 1080p, and 4K, with 10-bit color at 1080p and 4K.
- **Audio and Video Creation**: Generates dialogue, sound effects, and background music alongside video, with native support for 11 languages.
- **Targeted Revision**: Edits visual or audio content in existing footage and supports first-frame or first-and-last-frame guidance for new clips.

## Best Use Cases

- **Advertising and Product Stories**: Combine product imagery, action references, and audio direction into campaign videos.
- **Action and Narrative Shorts**: Develop scenes with dynamic movement, connected shots, and controlled beginnings and endings.
- **Video Editing and Continuation**: Revise subjects, objects, backgrounds, or sound, then extend a scene to continue its story.
- **Localized Content**: Create audiovisual explainers and promotional clips in multiple languages.

## Generation Specifications

| Capability | Description |
| :--- | :--- |
| **Input Modalities** | Text, images, video, and audio; audio-only references supported. |
| **Generation Modes** | Text-to-video, first-frame, first-and-last-frame, reference-guided generation, editing, and extension. |
| **Reference Limits** | Up to 30 images, 10 videos, and 10 audio clips; video and audio each have a 30-second total limit. |
| **Output Duration** | 4–30 seconds or automatic; editing retains source duration. |
| **Output Resolution** | 720p (8-bit), 1080p (10-bit), or 4K (10-bit). |
| **Aspect Ratios** | 21:9, 16:9, 4:3, 1:1, 3:4, 9:16, or adaptive. |
| **Audio Output** | Synchronized stereo audio or silent video. |
| **Languages** | English, Chinese, Spanish, Indonesian, Malay, Thai, Arabic, Portuguese, Vietnamese, Japanese, and Korean. |
| **Output Formats** | MP4 or MOV. |
| **Draft Mode** | Not supported. |

## Standard Pricing

**Price unit: `USD / 1M Video Tokens` (USD per 1 million video tokens).** Choose the rate for the output resolution and whether the request includes video. These are task-scenario rates, not separate input and output prices.

| Output Resolution | Without Video Input<br/>(USD / 1M Video Tokens) | With Video Input<br/>(USD / 1M Video Tokens) |
| :--- | ---: | ---: |
| 720p | `$11.70` | `$7.00` |
| 1080p | `$12.80` | `$7.70` |
| 4K | `$5.20` | `$3.20` |

### Billing Notes

- Without video input can still include image or audio references. Video tokens are not text tokens, and prices are not per second or per video.
- Reference video contributes to billable usage alongside generated output. Minimum token charges apply to video-input tasks and depend on resolution, aspect ratio, and duration.
- A lower rate per token at 4K does not mean a lower total price. Higher resolutions consume more video tokens for the same duration and aspect ratio.
- The model provider bills only successfully generated videos, not failed generation tasks. B.AI task status, usage, and final settlement are subject to the platform display and billing records.

**Credits settlement:** B.AI converts charges at `1 USD = 1,000,000 Credits` and deducts Credits from the account balance.

[View all video model prices](./pricing.md)

:::info Pricing note
Model prices in the documentation are based on the model providers' official list prices and serve as B.AI standard reference prices. B.AI may offer discounts or limited-time promotions on this basis; offer details are shown in [Promotions and Pricing Updates](../promotions-and-pricing-notices.md) and the website's discount groups. Applicable prices, offer terms, and final charges are subject to the platform display and actual billing records.
:::

## Usage and Limitations

- Reference videos and audio clips must each be 2–30 seconds long; a video selected for editing must be 4–30 seconds long.
- Editing preserves the source aspect ratio and duration. Extension and first-frame/first-and-last-frame generation also require adaptive aspect ratio.
- Direct uploads of reference images or videos containing real human faces are restricted; portrait workflows require supported portrait assets.
- 1080p and 4K output use 10-bit HEVC encoding and require compatible playback and editing software.

For task creation, status checks, and downloads, see the [Video Generation API](../api/videos.md).
