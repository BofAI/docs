import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# x402 Documentation Maintenance Guidelines

## 1. Project Positioning & Core Structure

- This repository contains the documentation source code for the x402 project, built with Docusaurus.
- Documentation is primarily written in MDX / Markdown and organized via `sidebars.js`.

---

## 2. Directory Structure

- `docs/x402/core-concepts/` — Protocol deep dives (HTTP 402, client-server model, Facilitator, wallet management, network support).
- `docs/x402/getting-started/` — Step-by-step guides for buyers and sellers (uses `<Tabs>` for multi-language examples).
- `docs/x402/index.md` — Landing page.
- `docs/x402/faq.md` — Frequently Asked Questions.
- `sidebars.js` — Docusaurus sidebar configuration.
- `docusaurus.config.js` — Main Docusaurus configuration file.
- `docs/x402/sdk-features.md` — Feature matrix for the TypeScript-only x402 SDK (`@bankofai/x402-tron` and `@bankofai/x402-tron-extensions` on the official `@x402/*` packages).

---

## 3. Code–Documentation Synchronization Rules

Documentation must reflect code changes immediately. Follow these dependency mappings:

- Changes in `typescript/packages/` → Update TypeScript documentation.
- Changes in `examples/typescript/` → Check whether "Getting Started" reference snippets need updates. Quickstarts should present published npm packages as the primary development path; examples are reference implementations.
- Endpoint logic changes → Update "Getting Started" guides.
- Core mechanism changes → Update `core-concepts` documentation.

---

## 4. Style & Writing Standards

- Use **TypeScript** as the primary example language (the SDK is TypeScript-only; the previous Python SDK was removed in x402 v2.0.0).
- Prefer code samples that work with the published npm packages (`@bankofai/x402-tron`, `@bankofai/x402-tron-extensions` and the official `@x402/*` packages). Runnable `examples/typescript/` code may be used as a reference implementation when it matches the package API.
- All API examples **must include complete error handling**.
- Target audience: developers with **2–5 years of experience**.
- Use Docusaurus MDX components (`<Tabs>`, `<TabItem>`) for multi-language examples.
- Any file using Tabs **must explicitly import**:
  ```js
  import Tabs from '@theme/Tabs';
  import TabItem from '@theme/TabItem';
  ```
- All API endpoints must provide both **success** and **error** response examples.
- Example code must use realistic, production-style parameter values (strictly no meaningless placeholders such as `foo` / `bar`).

---

## 5. Development Conventions

- **Required**: When adding a new page, you **must** update the `sidebars.js` navigation configuration.
- **Required**: Code examples must reference actual SDK source files, not pseudocode.
- **Required**: Use `<Tabs>` / `<TabItem>` components to present multi-language comparisons.
- **Required**: All pages must include complete Frontmatter metadata (`title` and `description`).
- **Prohibited**: Adding new page files without updating `sidebars.js` (this will result in dead links or inaccessible pages).
- **Git Policy**: All changes must be submitted via Pull Request (PR) and reviewed; direct pushes to the `main` branch are **strictly prohibited**.

---

## 6. Platform Standards

<Tabs>
  <TabItem value="TRON" label="TRON">

- **Network Identifier**: Must follow the `tron:<decimal_chain_id>` CAIP-2 format (e.g. `tron:3448148188` for Nile); hex forms such as `tron:0xcd8690dc` are deprecated input aliases. Use exported constants from `@bankofai/x402-tron` (`TRON_MAINNET`, `TRON_NILE`, `TRON_SHASTA`) instead of hard-coding names.
- **Signature Standard**: TRON signatures must reference the **TIP-712** standard (do not confuse with EIP-712).
- **Address Format**: Token addresses must use Base58 encoding (must start with `T`).
- **Node Access**: Must connect to TronGrid endpoints.
- **Test Example**: Nile testnet USDT address — `TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf`.

</TabItem>
<TabItem value="BSC" label="BSC">

- **Network Identifier**: Must follow the `eip155:<chainId>` format.
- **Signature Standard**: BSC signatures are fully compatible with Ethereum **EIP-712** (no special adaptation required; use standard EVM signing libraries).
- **Address Format**: Token addresses must use hexadecimal (Hex) format (must start with `0x`).
- **Node Access**: Must connect to EVM-compatible JSON-RPC endpoints.
- **Test Example**: BSC Testnet mock USDT address — `0x337610d27c682E347C9cD60BD4b3b107C9d34dDd`.

</TabItem>
<TabItem value="BASE" label="Base">

- **Network Identifier**: Base Mainnet must use canonical CAIP-2 ID `eip155:8453`.
- **Settlement Asset**: Use official Base USDC at `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`.
- Base USDC uses EIP-3009 for the documented `exact` flow and Permit2 for `upto`.
- **Address Format**: Payout and token addresses use EVM hexadecimal (`0x`) format.
- **Network Scope**: Production examples use Base Mainnet. Base Sepolia (`eip155:84532`) may appear only in explicit CLI/SDK testing documentation.

</TabItem>
</Tabs>

---

## 7. Key Files & Integration Points

- `docs/x402/index.md` — **Landing Page**
- `docs/x402/faq.md` — **FAQ**
- `sidebars.js` — **Navigation Configuration** (must be updated when adding new pages)
- `docusaurus.config.js` — **Main Site Configuration**
- `docs/x402/core-concepts/*.md` — **Conceptual Documentation**
- `docs/x402/getting-started/*.md` — **Quickstart Guides** (MDX files using Tabs)
- `docs/x402/sdk-features.md` — **Feature Matrix** (must be updated when SDK capabilities change)

---

## 8. File Extensions

- All documentation source files must use the `.md` extension (Docusaurus supports MDX syntax within `.md` files).
- To ensure maximum editor compatibility, **avoid** using the `.mdx` extension.

---

## 9. Common Pitfalls

- `sidebars.js` determines the Docusaurus sidebar structure. Pages not registered in this file **will not appear** in the sidebar.
- Internal page links must **omit file extensions** (e.g., use `[Link](./page)` instead of `[Link](./page.md)`).
- TRON Base58 addresses are **case-sensitive**.
- Any file using `<Tabs>` must explicitly import the component at the top of the file.

---

## 10. Pre-Submission Checklist

- Ensure all links are valid (no broken links).
- Confirm that any new page is added to `sidebars.js`.
- Verify that code examples compile and execute successfully.
- Ensure all pages contain complete Frontmatter (`title`, `description`).
- Validate MDX syntax correctness.
- Run `yarn build` locally and confirm there are no build errors.

---

## 11. SDK Feature Synchronization

When SDK code changes in any of the following areas, you **must** update `docs/x402/sdk-features.md` accordingly:

- New mechanisms added under the `*/mechanisms/` directory.
- New signers added under the `*/signers/` directory.
- New features introduced in the Client or Server components.

> **Note**: The SDK is TypeScript-only. Cross-check documentation against the published package APIs (`@bankofai/x402-tron`, `@bankofai/x402-tron-extensions`, official `@x402/*`), `typescript/packages/` exports, and `examples/typescript/` reference source.

---

## 12. Common Development Commands

```bash
# Install project dependencies
yarn install

# Start local development server
yarn start

# Build production version
yarn build

# Serve production build locally
yarn serve
```
