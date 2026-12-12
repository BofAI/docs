---
title: 'Wallet'
description: 'How x402 buyers authorize exact payments, what the seller receives, and when a wallet needs a Permit2 allowance.'
---

# Wallet

A buyer’s wallet signs the payment authorization. The resource server quotes a receiving address in `payTo`, and the facilitator checks the signed payload against that quote. A public address identifies the account. The signature proves authorization for the specified payment.

---

## Role of the Wallet

### For Buyers

Buyers use their wallet as the primary interaction anchor, responsible for:

- **Asset Custody**: Securely storing USDT, USDC or other TRC-20 / BEP-20 / ERC-20 tokens.
- **Signature Authorization**: Cryptographically signing payment payloads using their private key.
- **Programmatic Payments**: Authorizing on-chain fund transfers via code (especially suitable for autonomous AI agents).
- **Allowance management.** On a Permit2 route, check the token allowance granted to Permit2. The wallet separately signs an authorization for each payment.

> The x402 payment exchange can run without a buyer login. A resource server can still require application credentials, and a seller may need its own API key to access facilitator features such as Nile USDT approval sponsoring. [Official Facilitator access](/x402/core-concepts/OfficialFacilitator/)

---

### For Sellers

Sellers use wallets as payment receiving endpoints:

- **Receive settlement.** Use an address on the quoted network that can receive the specified token.
- **Configuration Target**: Explicitly defining the receiving wallet address in server configuration.

The seller’s wallet address is included directly in the `HTTP 402` Payment Requirements, ensuring transparent fund routing.

---

## TRON Address Format

TRON offers use Base58Check addresses beginning with `T`. For TIP-712 signing, the TRON SDK converts these to 20-byte `0x` addresses. The `network` field still identifies the TRON chain.

For Nile USDT, the offer’s `asset` is `TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf`. The same contract appears as `0xeca9bc828a3005b9a3b909f2cc5c2a54794de05f` in the Permit2 authorization.

---

## BSC Address Format

BSC uses **hexadecimal (0x-prefixed)** addresses, fully compatible with Ethereum.

For example, the BSC Mainnet USDT contract is `0x55d398326f99059fF775485246999027B3197955`. Use the seller’s receiving address for `payTo` and the token contract for `asset`.

---

## Payment Signatures

For `exact`, the wallet signs typed data using TIP-712 on TRON or EIP-712 on EVM. The token and the selected transfer method determine the fields the wallet signs.

### Core Advantages

- **What You See Is What You Sign (Human-readable)**
  A signing interface can display the token, amount, recipient and expiry from the typed data before approval.

- **Domain Separation**
  The signing domain identifies the chain and verifying contract. For TRON Permit2, the signed message also identifies the token, amount, spender and recipient. The HTTP resource URL is carried separately in the v2 payment payload. Check the requested URL in the application before authorizing a payment.

- **Replay Protection**
  Embedded `nonce` values and expiration timestamps prevent malicious replay attacks.

---

### Signature Flow

1. The client receives the payment requirement from the server.
2. The client constructs a compliant TypedData structure.
3. The client signs the data using their private key.
4. The client serializes the complete v2 payment payload as JSON, Base64-encodes it and sends it in `PAYMENT-SIGNATURE`. This includes the accepted payment requirements, the signed authorization and any applicable extensions. [HTTP payment headers](/x402/core-concepts/http-402/)

---

## Token Approval

For an `exact` payment, check the transfer method in the selected offer. On a Permit2 route, an existing on-chain allowance that covers the quoted amount is sufficient. If the allowance is too low, the next step depends on the route.

| Route | What the buyer signs | Who submits it |
| --- | --- | --- |
| EIP-3009, such as official Base USDC | A `TransferWithAuthorization` for the quoted amount. This route needs no Permit2 allowance. | The facilitator submits the authorized transfer. |
| TRON Permit2, self-funded | With zero allowance for a supported token and a wallet that can sign transactions, the standard adapter in `allowanceMode: "auto"` signs an `approve(Permit2, MaxUint256)` transaction before signing the payment. | The client broadcasts the approval using the payer’s resources or TRX. In `"skip"` mode the application supplies the allowance separately. |
| TRON Permit2 with `trc20ApprovalResourceSponsoring` | With a signer that supports `signPermit2Approval`, the client extension prepares a signed `approve(Permit2, MaxUint256)` transaction when an approval is needed. | The facilitator supplies any missing Energy or Bandwidth and broadcasts the approval. The payer must be an activated, single-signature TRON account with the default owner permission. |
| EVM Permit2 with `eip2612GasSponsoring` | For a compatible token, the wallet signs an EIP-2612 permit granting Permit2 **the quoted payment amount**. | The facilitator includes the permit in settlement. |
| EVM Permit2 with `erc20ApprovalGasSponsoring` | A wallet that supports transaction signing can sign an ERC-20 `approve(Permit2, MaxUint256)` transaction. | The facilitator relays the signed approval. |

With the default TRON `zero-first` policy, a positive but insufficient allowance raises `approval_reset_required`. Reset that token’s allowance for Permit2 to zero on the selected network before requesting a new approval. For a route that advertises TRON approval sponsoring, register `createTrc20ApprovalResourceSponsoringClientExtension(signer)` on the buyer’s client. The official facilitator sponsors Nile USDT and requires a recognized seller API key. [Extension setup](/x402/sdk-features/#extensions)

On an EVM Permit2 route without a usable sponsoring extension, the payer must grant enough allowance on-chain before payment. [Token and extension selection](/x402/core-concepts/network-and-token-support/)

---

## Network RPC Endpoints

### TRON RPC Endpoints

| Network | RPC Endpoint |
| :------- | :------------ |
| **Mainnet** | `https://api.trongrid.io` |
| **Nile (Testnet)** | `https://nile.trongrid.io` |
| **Shasta (Testnet)** | `https://api.shasta.trongrid.io` |

---

### BSC RPC Endpoints

| Network | RPC Endpoint |
| :------- | :------------ |
| **Mainnet** | `https://bsc-dataseed.binance.org` |
| **Testnet** | `https://bsc-testnet-rpc.publicnode.com` |

---

### Base RPC Endpoints

| Network | RPC Endpoint |
| :------- | :------------ |
| **Mainnet** (`eip155:8453`) | `https://mainnet.base.org` |
| **Sepolia (Testnet)** (`eip155:84532`) | `https://sepolia.base.org` |

These are public RPC examples. Configure production RPCs through your chosen client's documented configuration; SDK applications pass them explicitly to their signer/client factories. The Base USDC `exact` example uses EIP-3009 and needs no Permit2 approval.

---

## Security Best Practices

- **Never Expose Private Keys**
  Use [wallet-cli](/wallet-cli/quickstart/) for the official CLI account and signing flow. Existing SDK integrations may use [Agent Wallet](/Agent-Wallet/Intro/) or another supported signer. Do not expose private keys in source code, command arguments, or chat.

- **Use Testnets First**
  Always complete development and validation on testnet before deploying to mainnet.

- **Understand the Permit2 Approval**
  Review the spender, token and allowance separately from the price. A `MaxUint256` approval may remain in force after settlement. The `exact` payment authorization binds the amount, recipient and deadline for this payment.

- **Monitor Transactions in Real Time**
  Use TronScan/BscScan to track payment status and allowance records for enhanced security.

---

## Summary

- **Core Foundation**: Wallets enable programmatic, permissionless payments in x402.
- **Buyer Action**: Buyers generate signatures to authorize and pay for services.
- **Seller Reception**: Sellers receive funds directly via wallet addresses.
- **Payment identity.** `payTo` identifies the receiving address. The payer’s signature authorizes the transfer.
- **Token allowance.** A Permit2 allowance must cover the quoted amount for `exact` or `upto`, or the full deposit amount when funding a TRON batch channel. The available approval methods depend on the network, token and extensions.

---

## Next Steps

Continue exploring:

- [Network and Token Support](./network-and-token-support.md) — View supported networks and token lists
- [SDK Features](../sdk-features.md) — Explore the full capabilities of the x402 SDK
