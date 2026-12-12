---
title: 'Client and Server'
description: 'How the buyer, resource server, and facilitator verify and settle an x402 payment before the server returns the requested resource.'
---

import ThemedImage from '@theme/ThemedImage';

# Client and Server

Understanding these roles in depth is essential when designing, building, or integrating x402-based programmable payment services on-chain.

> **Note**
>
> - **Client**: The technical component that initiates an HTTP request. In real-world business scenarios, this typically represents the **buyer** of a resource.
> - **Server**: The technical component that responds to requests. In real-world business scenarios, this typically represents the **seller** of a resource.

---

## Client Role

The client is the entity that initiates requests to access paid resources.

Clients can take many forms, including:

- User-facing applications
- Autonomous agents
- Backend services acting on behalf of users or systems

### Core Responsibilities

- **Initiate Requests**: Send the initial HTTP request to the resource server.
- **Handle Payment Requirements**: Parse the `402 Payment Required` response and extract payment details.
- **Check the token allowance.** For `exact` and `upto` payments using Permit2, the allowance must cover the quoted amount. On TRON, opening or topping up a `batch-settlement` channel requires allowance for the entire deposit. For example, a 0.10 USDT quote with the default deposit multiplier of five requires 0.50 USDT of allowance when opening the channel. Subsequent vouchers covered by the channel balance need no new token approval. When more is needed, the TRON wallet adapter can submit an approval in `"auto"` mode, or the facilitator can relay a sponsored approval. On EVM, the SDK can attach a signed permit or approval for the facilitator. The official Base USDC `exact` example uses EIP-3009 and needs no Permit2 allowance. EVM `upto` payments use Permit2 even when the token supports EIP-3009. [Wallet approval paths](/x402/core-concepts/wallet/#token-approval)
- **Prepare Payment Payload**: Construct and sign a payment payload according to server requirements.
- **Retry with Payment**: Attach the `PAYMENT-SIGNATURE` header and resend the request.

The client sends a signed payment payload with the HTTP request. x402 itself requires no login session with the resource server.

---

## Server Role

The server is the provider that requires payment before granting access to its resources.

Servers may include:

- API services
- Digital content providers
- Any HTTP-accessible resource seeking monetization

### Core Responsibilities

- **Define payment requirements.** The first unpaid API request receives HTTP `402`. The default JSON body is `{"error":"Payment required"}`. The Base64-encoded `PAYMENT-REQUIRED` header carries the full offer.
- **Validate the payment.** In the default `exact` flow, the server calls `/verify` before running the handler. With `upfront` or `escrow`, the server calls `/settle` at this point to collect the payment or lock the funds, respectively. For TRON batch vouchers, the server can verify the signature locally using the channel state.
- **Settle payments.** Follow the selected scheme. For example, TRON `batch-settlement` records voucher charges off-chain and collects them on-chain later.
- **Deliver resources.** Return the requested resource once the payment flow allows it.

With TRON `batch-settlement`, the resource server tracks the cumulative charge, voucher signature, and any pending request for each channel across HTTP requests. The default in-memory store loses these records when the process restarts. Use persistent storage to retain them across restarts. If multiple server instances serve the same channel, they must share a store that updates each channel atomically.

---

## Communication Flow

The following steps describe a successful `exact` request using the default `authorization` flow.

1. **Client Initiates Request**: Sends a request for a paid resource to the server.
2. **Server Requires Payment**: Responds with `402 Payment Required`, including payment details in the `PAYMENT-REQUIRED` header (Base64-encoded).
3. **Client sends authorization.** The client signs the payload, encodes it as Base64 JSON, and resends the request with the `PAYMENT-SIGNATURE` header.
4. **Server Validates Payment**: Calls the Facilitator service to verify the received payment payload.
5. **Run the handler and settle.** The server runs the protected handler, requests settlement, then releases the response with the settlement result in the `PAYMENT-RESPONSE` header.

<ThemedImage
  alt="x402 communication flow between client, server and Facilitator"
  sources={{
    light: '/img/diagrams/x402-payment-flow.light.svg',
    dark: '/img/diagrams/x402-payment-flow.svg',
  }}
/>

For EVM `exact` with `upfront`, the server requests settlement before it runs the handler. EVM `auth-capture` defaults to `escrow`: the first settlement locks the funds before the handler runs. The default `sync` mode captures the payment after the handler succeeds. With `deferred` capture, the hold can be captured later.

---

## Summary

Within the x402 protocol architecture:

- **Client**: Initiates resource requests and provides a signed payment payload.
- **Server**: Enforces payment policy, verifies transaction validity, and delivers resources upon successful payment confirmation.

---

## Next Steps

Continue exploring:

- [Facilitator](./facilitator.md) — Learn how servers validate and settle payments
- [Wallet](./wallet.md) — Learn how to manage wallets used for payments
