---
title: 'Welcome to x402'
slug: /
description: >-
  This guide introduces the x402 open payment standard on blockchain and helps you start building or integrating x402-powered services.
---

import ThemedImage from '@theme/ThemedImage';

# Welcome to x402

x402 is an open blockchain payment standard built on the HTTP `402 Payment Required` status code. It enables web services to charge for APIs or content through a “pay-before-response” mechanism — without relying on traditional account systems or session management.  

This guide covers payments on **TRON**, **BNB Smart Chain (BSC)**, and **Base**.

**Interested in contributing to the documentation?**  
Feel free to submit a PR to the [GitHub repository](https://github.com/BofAI/docs). Our only principle is to maintain neutrality — aside from essential resource links, please avoid promotional or branded content.

**Building with x402?**
Install the published [`@bankofai/x402-tron`](https://www.npmjs.com/package/@bankofai/x402-tron) packages together with the official `@x402/*` packages in your TypeScript app. The [`x402` repository](https://github.com/BofAI/x402) ships runnable client → server → facilitator examples under `examples/typescript/` for reference — `exact`, `gasfree`, `upto`, and `batch-settlement`.

---

## Why Use x402?

x402 addresses the core pain points of existing payment systems:

- **High fees and complex workflows** in traditional credit card and fiat payment channels  
- **Poor support for machine-to-machine (M2M) payments**, such as autonomous AI agent transactions  
- **Lack of efficient micro-payment infrastructure**, making usage-based monetization difficult  
- Leveraging blockchain’s **fast and low-cost transaction capabilities**

---

## Who Is x402 For?

- **Sellers:** Service providers who want to monetize APIs or content. With minimal configuration, x402 enables direct, programmatic payments from clients.
- **Buyers:** Developers and AI agents who want to access paid services without registration flows or manual intervention.

Buyers and sellers negotiate payment over HTTP. Each successful `exact` payment transfers tokens on-chain. With TRON `batch-settlement`, a funded channel can record multiple charges off-chain before the receiver claims and settles them on-chain.

---

## What Can You Build?

x402 supports a wide range of use cases:

- **Pay-per-request APIs**
- **AI agents capable of autonomously paying for APIs**
- **Digital content paywalls**
- **Microservices monetized via microtransactions**
- **API aggregation services that do not resell underlying capabilities**

---

## How It Works

This example follows a successful `exact` payment using the default `authorization` flow.

1. **Request Initiated:** The buyer requests a protected resource from the server.
2. **Payment Required:** If payment is required, the server returns a `402 Payment Required` response along with payment instructions.
3. **Send authorization.** The buyer signs the payment payload and resends the request with it.
4. **Payment Verified:** The server calls the Facilitator’s `/verify` endpoint to validate the signed payload.
5. **Process the request and settle the payment.** The server runs the protected handler, then calls the facilitator’s `/settle` endpoint to submit the payment on-chain.
6. **Resource Delivered:** Once settlement succeeds, the server delivers the requested resource.

<ThemedImage
  alt="x402 payment flow, from the first request to the delivered resource"
  sources={{
    light: '/img/diagrams/x402-payment-flow.light.svg',
    dark: '/img/diagrams/x402-payment-flow.svg',
  }}
/>

To explore further:

- [Client / Server](./x402/core-concepts/client-server)
- [Facilitator](./x402/core-concepts/facilitator)
- [HTTP 402](./x402/core-concepts/http-402)

Our goal is to build a low-barrier, permissionless, developer-friendly programmable commerce layer on blockchain.

---

## Network Support

The SDK and Facilitator coverage documented here includes the following networks:

- **TRON Mainnet** (`tron:728126428`)
- **TRON Shasta Testnet** (`tron:2494104990`) — SDK/CLI only; not settled by the official facilitator
- **TRON Nile Testnet** (`tron:3448148188`)
- **BSC Mainnet** (`eip155:56`)
- **BSC Testnet** (`eip155:97`)
- **Base Mainnet** (`eip155:8453`)
- **Base Sepolia Testnet** (`eip155:84532`)

The Base Mainnet example uses official USDC with the `exact` scheme and EIP-3009 authorization.

Use decimal TRON chain IDs in payment offers and scheme registrations. When migrating a configuration that uses a hexadecimal ID, convert it with `normalizeTronNetwork()` from `@bankofai/x402-tron`. [TRON network IDs](/x402/core-concepts/network-and-token-support/)

> **SDK (TypeScript-only)**: BANK OF AI’s TRON SDK is written in TypeScript: the TRON mechanism and TRON resource-sponsoring extension ship as `@bankofai/x402-tron` and `@bankofai/x402-tron-extensions`, on top of the official `@x402/*` packages (`core`, `evm`, `fetch`, `express`, `hono`, `fastify`, `next`, `axios`, `mcp`, `extensions`). The source is maintained in a pnpm/turbo monorepo, but application development should install the published packages. This guide covers five schemes across the TRON and EVM packages: `exact` (ERC-3009 / Permit2), `upto`, `batch-settlement`, `exact_gasfree` (TRON), and `auth-capture` (client, server, and facilitator in the official EVM package). The previous-generation Python + TypeScript SDK archive was removed in x402 v2.0.0, and the compatibility npm packages under `typescript/packages/legacy/` in v2.1.0. See the [SDK Feature Matrix](./x402/sdk-features) for the full breakdown.

---

## Quick Start

Ready to build? Start here:

- [Quickstart for Sellers](./x402/getting-started/quickstart-for-sellers)
- [Quickstart for Agents](./x402/getting-started/quickstart-for-agent)
- [Http 402](./x402/core-concepts/http-402)
