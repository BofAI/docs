---
title: 'HTTP 402'
description: 'Read an x402 payment offer from PAYMENT-REQUIRED, send a signed authorization in PAYMENT-SIGNATURE, and check the settlement receipt in PAYMENT-RESPONSE.'
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# HTTP 402

## What is HTTP 402?

HTTP reserves the `402 Payment Required` status code for future use. x402 defines how a service uses it to return a payment offer for a protected resource. [RFC 9110 §15.5.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.3)

In the x402 protocol, we reactivate this status code to:

- **Inform** the client (buyer or agent) that access is restricted and payment is required.
- **Convey** detailed payment requirements, including amount, token type, and destination address.
- **Provide** the necessary metadata for constructing a programmatic payment (used to build the payload to be signed).

## Why Use HTTP 402?

The core purpose of adopting HTTP 402 in x402 is to enable a **frictionless, API-native** payment experience for web resources, especially suitable for:

- **Machine-to-Machine (M2M) Payments**: Such as autonomous transactions between AI Agents.
- **Pay-per-Use Models**: Such as API metering or paywalled content.
- **Micropayments**: Small payments without account registration or traditional fiat payment rails.
- **Global Payments**: Settlement via blockchain-based stablecoins (e.g., USDT), eliminating geographic restrictions.

By reusing the standard 402 status code, x402 maintains strong compatibility with native web protocols and can be easily integrated into any HTTP-based service architecture.

## Payment Headers

x402 defines a set of standardized HTTP headers for payment communication:

- **`PAYMENT-REQUIRED`** carries the server’s payment requirements as Base64-encoded JSON. An initial unpaid request receives HTTP `402` with this header.
  On the default Express route, an `Accept` header containing `text/html` together with a `User-Agent` containing `Mozilla` selects an HTML response. With only one condition, the default body is JSON. Both carry the same v2 offer in the header. With only the packages from the seller quickstart installed, browsers see a static notice. With `@x402/paywall` installed, Core 2.32.0 can render a wallet UI when its built-in handler supports the first offer in `accepts` and that offer uses `exact`. TRON has no built-in browser handler.
- **`PAYMENT-SIGNATURE`** carries the client’s payment payload as Base64-encoded JSON. After selecting and authorizing one of the offered payment options, the client sends this header with its next request.
- **`PAYMENT-RESPONSE`** carries the resource server’s settlement result as Base64-encoded JSON. Check this header even on a redirect or an error response. For example, Express can return a settled `302` redirect, a `402` with a failed settlement receipt, or a handler’s `500` with the receipt for an earlier `upfront` payment. If TRON `exact` returns `settlement_pending` with a `transaction` hash, check the receipt of that broadcast transaction before paying again.

Core 2.32.0 reads a nonempty `PAYMENT-RESPONSE` first and also accepts the legacy `X-PAYMENT-RESPONSE` header. If either receipt header appears on the initial unsigned response, check which payment it belongs to before signing.

If your route returns a custom body with the initial `402`, keep it within 1 MiB (1,048,576 bytes) for `@x402/fetch` 2.32.0 clients. The client reads that body before decoding `PAYMENT-REQUIRED`. A larger body raises `ResponseBodyTooLargeError` before signing, even with a valid offer in the header.

The same 1 MiB limit applies when the request carrying `PAYMENT-SIGNATURE` also receives a `402`. An oversized body then raises the same error after the authorization has been sent. A `PAYMENT-RESPONSE` header may still identify the original transaction. The buyer quickstart saves that header before the SDK reads the body so the error can report the transaction ID and network.

## Payment Requirement Structure

These examples show the decoded `PAYMENT-REQUIRED` header from the initial unpaid request.

<Tabs>
<TabItem value="TRON" label="TRON">

> The TRON example uses Base58 addresses for the asset and recipient. Addresses inside `permit2Authorization` (`permitted.token`, `spender`, `witness.to`, `from`) use 20-byte `0x` hex for TIP-712 signing. Since SDK 2.1.4, the resource server includes the selected `extra.assetTransferMethod` in each TRON `exact` quote. [TRON transfer methods](/x402/core-concepts/network-and-token-support/#tron-exact-transfer-method).

```json
{
  "x402Version": 2,
  "error": "Payment required",
  "resource": {
    "url": "http://example.com/protected",
    "description": "",
    "mimeType": ""
  },
  "accepts": [
    {
      "scheme": "exact",
      "network": "tron:3448148188",
      "amount": "100",
      "asset": "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf",
      "payTo": "<SELLER_TRON_ADDRESS>",
      "maxTimeoutSeconds": 3600,
      "extra": {
        "assetTransferMethod": "permit2"
      }
    }
  ]
}
```

</TabItem>
<TabItem value="BSC" label="BSC">

Declare the extension on the route with `declareErc20ApprovalGasSponsoringExtension()` from `@x402/extensions`. The `schema` describes a pre-signed token approval that the buyer can attach when the existing allowance is too low. Standalone Facilitator v2.3.6 broadcasts that transaction from the buyer’s account. On BSC Testnet the buyer needs test BNB for its gas. The Facilitator pays for the separate settlement transaction.

The buyer must allowlist this BSC Testnet USDT contract in `spendControls.allowedAssets` to select the offer. For a cap of 0.0001 USDT, set the entry’s `maxAmountPerPayment` to `"100000000000000"` (18 decimals).

```json
{
  "x402Version": 2,
  "error": "Payment required",
  "resource": {
    "url": "http://example.com/protected",
    "description": "",
    "mimeType": ""
  },
  "accepts": [
    {
      "scheme": "exact",
      "network": "eip155:97",
      "amount": "100000000000000",
      "asset": "0x337610d27c682E347C9cD60BD4b3b107C9d34dDd",
      "payTo": "<SELLER_BSC_ADDRESS>",
      "maxTimeoutSeconds": 3600,
      "extra": {
        "assetTransferMethod": "permit2"
      }
    }
  ],
  "extensions": {
    "erc20ApprovalGasSponsoring": {
      "info": {
        "description": "The facilitator broadcasts a pre-signed ERC-20 approve() transaction to grant Permit2 allowance.",
        "version": "1"
      },
      "schema": {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "type": "object",
        "properties": {
          "from": {"type": "string", "pattern": "^0x[a-fA-F0-9]{40}$", "description": "The address of the sender (token owner)."},
          "asset": {"type": "string", "pattern": "^0x[a-fA-F0-9]{40}$", "description": "The address of the ERC-20 token contract."},
          "spender": {"type": "string", "pattern": "^0x[a-fA-F0-9]{40}$", "description": "The address of the spender (Canonical Permit2)."},
          "amount": {"type": "string", "pattern": "^[0-9]+$", "description": "The amount approved (uint256). Always MaxUint256."},
          "signedTransaction": {"type": "string", "pattern": "^0x[a-fA-F0-9]+$", "description": "The RLP-encoded signed EIP-1559 transaction as a hex string."},
          "version": {"type": "string", "pattern": "^[0-9]+(\\.[0-9]+)*$", "description": "Schema version identifier."}
        },
        "required": ["from", "asset", "spender", "amount", "signedTransaction", "version"]
      }
    }
  }
}
```
</TabItem>
</Tabs>


**Key Fields:**

| Field               | Description                                                                 |
| ------------------- | --------------------------------------------------------------------------- |
| `x402Version`       | Protocol version (currently 2)                                              |
| `error`             | Human-readable error message                                                |
| `resource`          | Information about the requested resource                                    |
| `accepts`           | Array of accepted payment options                                           |
| `extensions` | Optional extensions declared for the whole quote, such as first-time approval sponsoring. |
| `accepts[].scheme` | Available SDK schemes are `exact`, `upto`, `batch-settlement`, `exact_gasfree` (TRON only), and `auth-capture` (EVM only). |
| `accepts[].network` | The concrete CAIP-2 network ID for this offer, such as `tron:3448148188` for Nile or `eip155:8453` for Base. The resource server must register a matching scheme, and the facilitator must support the network and scheme. |
| `accepts[].amount` | Integer string in the token’s smallest unit. For 0.0001 USDT, use `"100"` on Nile (6 decimals) or `"100000000000000"` on BSC Testnet (18 decimals). |
| `accepts[].asset` | Payment token contract on this network (TRC-20 on TRON, ERC-20 on EVM, including BEP-20 on BSC). |
| `accepts[].payTo`             | Seller's wallet address                                                     |
| `accepts[].maxTimeoutSeconds` | Authorization lifetime in seconds, measured from when the client constructs the Permit2 authorization in these `exact` examples. TRON SDK 2.1.6 sets the GasFree permit deadline separately. |
| `accepts[].extra` | Scheme-specific fields include `assetTransferMethod` (`eip3009` or `permit2`), token `name` and `version` when required for signing, and `paymentFlow`. TRON schemes use `authorization`. EVM `exact` defaults to `authorization` and also supports `upfront`. EVM `auth-capture` defaults to `escrow`, also supports `authorization`, and can include scheme-specific fee terms. |

## Payment Signature Structure

The client sends its signed payload in `PAYMENT-SIGNATURE`. The excerpts below show the selected offer and the mechanism payload for two `exact` payments. For each new Permit2 authorization, the SDK generates a random nonce. TRON SDK 2.1.6 encodes it as a 32-byte hexadecimal string prefixed with `0x`. EVM SDK 2.32.0 encodes it as an unsigned decimal integer string. Let the SDK generate each nonce to avoid reusing an example value.

Both clients set `witness.validAfter` to `"0"`. If the client constructs the authorization at Unix time `1782864000` and the quote specifies 3600 seconds, the resulting `deadline` is `"1782867600"`. On TRON, the client sets this deadline before asking the wallet to sign. If a token approval is needed first, waiting for it uses part of the same window. The facilitator requires at least 6 seconds to remain when it verifies the Permit2 authorization.

<Tabs>
<TabItem value="TRON" label="TRON">

```json
{
  "x402Version": 2,
  "accepted": {
    "scheme": "exact",
    "network": "tron:3448148188",
    "asset": "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf",
    "amount": "100",
    "payTo": "<SELLER_TRON_ADDRESS>",
    "maxTimeoutSeconds": 3600,
    "extra": { "assetTransferMethod": "permit2" }
  },
  "payload": {
    "signature": "0x...",
    "permit2Authorization": {
      "permitted": { "token": "0xeca9bc828a3005b9a3b909f2cc5c2a54794de05f", "amount": "100" },
      "spender": "0x3a2c916ce2b40f0ffc06cc80c0f72c0fc25be105",
      "nonce": "0x8a234ca09d011340f6cb003b32baf60d16820a105824c0ee3c1c233a832aa1ba",
      "deadline": "1782867600",
      "witness": { "to": "0x...", "validAfter": "0" },
      "from": "0x..."
    }
  }
}
```

</TabItem>
<TabItem value="BSC" label="BSC">

```json
{
  "x402Version": 2,
  "accepted": {
    "scheme": "exact",
    "network": "eip155:97",
    "asset": "0x337610d27c682E347C9cD60BD4b3b107C9d34dDd",
    "amount": "100000000000000",
    "payTo": "<SELLER_BSC_ADDRESS>",
    "maxTimeoutSeconds": 3600,
    "extra": { "assetTransferMethod": "permit2" }
  },
  "payload": {
    "signature": "0x...",
    "permit2Authorization": {
      "permitted": { "token": "0x337610d27c682E347C9cD60BD4b3b107C9d34dDd", "amount": "100000000000000" },
      "spender": "0x402085c248EeA27D92E8b30b2C58ed07f9E20001",
      "nonce": "105291673088887877543474532754970917085609687535829792782061180664864420198256",
      "deadline": "1782867600",
      "witness": { "to": "<SELLER_BSC_ADDRESS>", "validAfter": "0" },
      "from": "<CLIENT_BSC_ADDRESS>"
    }
  }
}
```
</TabItem>
</Tabs>

## Summary

HTTP 402 is the foundation of the x402 protocol. It enables servers to integrate payment logic directly at the HTTP response layer. Through this standard status code, the protocol achieves:

- **Payment Signaling**: Clearly marking resources as “pay-to-access.”
- **Parameter Transmission**: Accurately conveying key metadata such as amount, token contract, and recipient address.
- **HTTP integration.** Clients can pay for a request without establishing a login session.
- **Programmatic settlement.** The payment scheme determines when funds move on-chain. For example, TRON `batch-settlement` lets the server record multiple voucher charges before collecting them on-chain.

## Next Steps

Next, explore:

- [Client / Server](./client-server.md) — Understand the roles and responsibilities of clients and servers
- [Facilitator](./facilitator.md) — Learn how servers verify and settle payments
