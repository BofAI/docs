---
title: 'BANK OF AI x402: Stablecoin Payments for AI Agents'
description: 'From the HTTP 402 challenge–response flow to choosing between exact, exact_gasfree, upto, and batch-settlement — plus an end-to-end paid-inference case study on TRON.'
---

# BANK OF AI x402: Stablecoin Payments for AI Agents

## 1. When AI agents need to pay

AI agents do more than read public information. They retrieve data, call models, buy specialized tools, and hand tasks off to other agents. In these scenarios the consumer of a service is no longer always a person sitting in front of a browser — it is software deciding, on its own, what to call based on the task, the price, and the budget.

Traditional billing was designed for humans: register an account, store an API key, buy a plan or pre-load credit. That still fits long-term customer relationships, but it handles one-off, cross-service, very small machine calls badly. The caller has to open an account and get credit approved in advance, while the provider maintains accounts, quotas, and invoices — and a capability needed just once may end up being something the agent simply cannot buy on its own.

x402 moves payment negotiation back into the HTTP request itself. The service states what payment this resource requires; the client, having understood the terms, signs a payment credential and retries. Pay-per-call then lives in the same interaction loop as the API call: no account relationship established up front, and no checkout page wedged into the agent's execution path.

## 2. BANK OF AI x402 and TRON

### 2.1 What x402 is

HTTP `402 Payment Required` has long been reserved for "payment is needed." x402 turns it into a machine-processable challenge–response flow:

1. The client requests a protected resource.
2. The Resource Server returns `402` and offers one or more acceptable Payment Requirements in the `PAYMENT-REQUIRED` header — network, asset, amount, recipient, validity window, and payment scheme.
3. The client picks a requirement it can satisfy, signs a Payment Payload with its wallet, and carries it in the `PAYMENT-SIGNATURE` header on the retried request.
4. The server verifies the payment; where needed a Facilitator validates the signature and on-chain settleability, then returns the resource along with `PAYMENT-RESPONSE` once settled.

Payment Requirements are the server's quote and constraints; the Payment Payload is the client's signed response to one of them. The two must be verified together: it is not enough to confirm "a transfer happened" — the network, token, amount, recipient address, validity window, and chosen scheme must all match the original quote.

### 2.2 Why TRON first

TRON gives x402 a settlement environment built around stablecoins. For dollar-denominated APIs, model inference, and data services, TRC-20 stablecoins make the quote line up directly with what users expect to pay; the network also suits applications that need frequent, small payments. The SDK currently supports TRON Nile and Shasta testnets plus mainnet — validate the full path on a testnet before going further.

But "low cost" is not "no cost." An ordinary TRON transaction still involves bandwidth, energy, or TRX; confirmation time, RPC availability, token contract support, and the Facilitator's liquidity and risk policies all shape the real experience. The value of BANK OF AI x402 is in reaching these stablecoin capabilities through one unified HTTP payment protocol — not in guaranteeing that payment will go through automatically under any token, wallet, or network condition.

### 2.3 BANK OF AI x402

BANK OF AI x402 is fully compatible with the core HTTP payment protocol and interaction model of Coinbase x402: the server publishes payment requirements via `402 Payment Required`, the client signs a credential and retries, and delivery completes through a standardized verify-and-settle flow. Agents, Resource Servers, and Facilitators that support x402 can therefore reuse the same protocol model. BANK OF AI's extensions sit at the multi-network, stablecoin-asset, and corresponding signing/settlement implementation layers — with TRON being the settlement network this article focuses on.

Within the TRON ecosystem, [BANK OF AI](/BANK-OF-AI/Intro/) positions itself as "your Web3 AI gateway," giving agents the ability to pay, prove identity, act, and reason. The product matrix uses a three-layer architecture. The **application layer** is where agents run and get used — agent harnesses, agent applications, and marketplaces. The **middle layer** is what BANK OF AI provides — agent integration and Skills, Agent Wallet, x402 payment services, and MCP services, plus the x402 SDK, 8004 SDK, and the CLI tooling. The **infrastructure and standards layer** holds the protocol standards and the chain and model foundations they depend on — MCP / x402 / 8004, on-chain contracts and assets, and LLM services and foundation models.

![BANK OF AI product matrix](/img/devnotes/bankofai-product-matrix-en.svg)

In this layering, x402 is the open payment protocol in the infrastructure and standards layer, sitting alongside 8004 which handles agent identity and reputation; MCP defines how agents and tools exchange context. The x402 Facilitator, x402 Recharge Server, Agent Wallet, Skills, and the various MCP Servers live in the middle layer, turning those protocols into directly callable capabilities. Each layer can be used on its own or combined as the scenario requires: x402 when you need to pay, 8004 when you need to verify identity or reputation, MCP when you need to connect to tools or on-chain services.

## 3. Architecture and payment flow

### 3.1 The participants

- **AI agent and Agent Wallet**. The client checks the offer against the agent’s budget and approved recipient. Agent Wallet signs the selected scheme’s authorization through its configured signer. The Resource Server and Facilitator receive the signed payload.
- **Resource Server**. It quotes the price, handles the protected request and returns the payment result. The payment flow determines when the handler runs relative to settlement.
- **Facilitator**: verifies payment credentials per network and scheme, simulates or submits on-chain settlement, and returns an auditable result. It can be deployed independently, or the server can take on the same logical responsibility.
- **Blockchain network and payment contracts**: carry the assets, authorizations, and settlement transactions; different schemes may rely on different contracts or proxies. The payment flow diagram here uses TRON and TRC-20 assets as the example.

### 3.2 One complete x402 payment

The diagram follows a successful TRON `exact` payment using the default Express flow.

![One complete BANK OF AI x402 payment](/img/devnotes/tron-x402-payment-flow-en.svg)

1. The agent sends an ordinary HTTP request to a paid endpoint.
2. The Resource Server returns `402 Payment Required`, publishing the acceptable payment options.
3. Before signing, the buyer’s quote policy checks the network, asset, scheme, amount and recipient. It also checks that the quoted `maxTimeoutSeconds` falls within the duration the buyer approved.
4. The wallet signs a Payment Payload for the chosen requirement, and the agent retries the original request carrying `PAYMENT-SIGNATURE`.
5. The Resource Server sends the requirements and payload to the Facilitator for verification. On success, the Express middleware runs the route handler and buffers its response, then requests settlement.
6. After settlement succeeds, the middleware sends the buffered resource with the settlement receipt in `PAYMENT-RESPONSE`. The receipt for this on-chain payment includes the transaction hash.

### 3.3 The core protocol data

- **`PAYMENT-REQUIRED`**: the payment challenge in the 402 response, typically containing an `accepts` list. Each entry describes one payable combination rather than a vague "please send money."
- **`PAYMENT-SIGNATURE`**: the encoded payment response on the retried request, containing the requirement the client accepted plus the scheme-specific signed payload.
- **`PAYMENT-RESPONSE`** carries the settlement result. Check it even on a redirect or HTTP error. An on-chain payment can have a transaction hash, while an off-chain voucher can return channel state and an empty `transaction`. [Payment headers](/x402/core-concepts/http-402/#payment-headers).
- **Payment Requirements / Payload**: the former is the quote, the latter a verifiable commitment to it. A secure implementation must check the binding between them and reject credentials that are expired, tampered with, replayed, or over-settled.

## 4. The payment schemes

### 4.1 Exact: fixed-amount payment

`exact` is for services whose price is known before the call. The server quotes 0.01 USDT, the client signs that exact amount, and the Facilitator settles it once after verification. It has the simplest mental model and suits single reports, fixed-price data queries, file downloads, or one-off tool calls.

Its limits are equally clear: when the real cost is only known after execution, the server cannot treat `exact` as a blank cheque it may mark up at will. For inference, bandwidth, or compute tasks with uncertain pricing, use `upto` instead — or split the price into stages that can each be quoted up front.

### 4.2 Exact Gasfree: paying on TRON without TRX

`exact_gasfree` is a TRON-only fixed-amount scheme. The payer can pay in USDT or USDD without holding TRX in their ordinary wallet; the official GasFree Proxy/relayer path submits the transaction and pays the corresponding on-chain resource cost.

This is not universally "free" payment. The scheme requires the wallet, token, GasFree service, and Facilitator to all support the flow, and the cost surfaces as the GasFree **relayer fee**, which the client estimates and which is deducted from the payment token on top of the payment amount — the payment requirement itself carries no fee object. Production deployments should explicitly check available assets, GasFree account status, fee configuration, and the failure fallback path — you cannot decide whether payment is possible from the main wallet's TRX balance alone.

### 4.3 Upto: paying for actual usage

`upto` lets the client authorize a maximum amount rather than fixing the final one in advance. After completing the work, the Resource Server submits an actual settlement amount — no greater than the cap — based on auditable metering. An agent might authorize "up to 0.10 USDT," and the model service charges 0.063 USDT based on actual input/output tokens, inference duration, or bandwidth used.

For Nile USDT, 0.063 USDT is 63,000 atomic units. To charge that amount, import `setSettlementOverrides` from `@x402/express` and call `setSettlementOverrides(res, { amount: "63000" })` before sending the response. If the handler omits the override, the middleware submits the full quoted amount of 0.10 USDT for settlement.

The cap protects the payer; it is not a suggested value for the server. Final settlement must be less than or equal to the authorized cap. Providers should also publish their metering units, prices, rounding rules, and charging policy on failure — otherwise "usage-based" becomes an unexplainable bill.

### 4.4 Batch Settlement: a channel scheme for high-frequency micropayments

`batch-settlement` targets continuous, high-frequency service calls with small per-call amounts. The payer first creates a channel and deposits into it; each subsequent charge is represented by an off-chain signed cumulative voucher. The server verifies the voucher and can deliver immediately, then claims/settles in batches by request count, cumulative amount, or time window. Opening or topping up a channel waits for the on-chain deposit. Calls covered by its existing balance can settle locally with a voucher.

It is not a drop-in replacement for single payments. Channel funds are locked up in advance, and both client and server must manage voucher state, pending request timeouts, replay protection, retries, and final reconciliation. It therefore suits continuous retrieval, market-data subscriptions, multi-turn inference, and agent workflows; for occasional one-off calls, `exact` or `upto` is usually more direct.

### 4.5 Choosing a scheme

| Business condition | Preferred scheme | Why, and what it assumes |
| --- | --- | --- |
| Fixed-price API, download, one-off result | `exact` | Terms and amount can be determined before execution. |
| Payer wallet holds no TRX, but uses supported assets and services | `exact_gasfree` | Depends on joint support from GasFree Proxy, relayer, and Facilitator. |
| Price depends on actual tokens, duration, or bandwidth | `upto` | Authorize a cap first, settle on actual usage after. |
| High-frequency, small-amount, continuous calls | `batch-settlement` | Channels and off-chain vouchers remove the need to go on-chain every call. |

## 5. Batch Settlement in depth

### 5.1 Why it exists

`exact` and `upto` settle each request individually. On TRON, when the actual `upto` charge is zero and the authorization passes verification, the Facilitator skips the on-chain transfer and returns `success: true`, `amount: "0"` and `transaction: ""`. For paid requests, per-transaction network cost can exceed the price of the service itself, on-chain confirmation stretches out the HTTP response, and continuous retrieval, market-data subscriptions, or multi-turn agent orchestration can generate too many transactions.

The core idea of `batch-settlement` is to decouple *access authorization* from *final value transfer*. The agent submits a verifiable payment commitment with each request; the server verifies it and delivers immediately, while the actual collection of funds happens later, in batches. The settlement result the client receives can be channel state or a credential identifier rather than a transaction hash per call.

In BANK OF AI x402, Batch Settlement can use the appropriate channel implementation per network. On TRON it takes the form of a unidirectional payment channel: funds are locked in the channel first, off-chain vouchers cover many charges, and the Facilitator ultimately submits batched on-chain claims on the provider's behalf. It reduces how often each call touches the chain — it does not eliminate the engineering cost of locked capital, state storage, reconciliation, and dispute handling.

### 5.2 The mechanics

- **Deposit**: the payer creates or identifies a channel with an immutable `ChannelConfig` and deposits payable assets. The config binds payer, payer authorizer, recipient, recipient authorizer, token, withdrawal delay, and a salt (the SDK defaults it to all zeros); the channel ID derives deterministically from that config, the network, and the contract address.
- **Voucher**: each call is signed by the agent as a cumulative credential whose key field is `maxClaimableAmount`. It means "as of this call, the provider may claim at most this much" — not an isolated small transfer.
- **Claim**: the provider submits one or more latest vouchers, registering the claimable amount on-chain as `totalClaimed`. This step confirms the debt but does not necessarily transfer tokens yet.
- **Settle**: consolidates registered amounts for the same recipient and token into an actual transfer out. A single `settle` can cover multiple channels and a large number of requests — this is where the batch cost advantage really comes from.
- **Refund / Withdraw**. A cooperative TRON refund in SDK 2.1.6 requires the channel receiver authorizer’s refund signature and a claim signature if claims are bundled. The payer can also initiate a unilateral withdrawal and recover the unclaimed balance after the channel’s waiting period. [Refund requirements](/x402/core-concepts/facilitator/#facilitator-235).

Each voucher authorizes the confirmed cumulative charge plus the new quote. If the next quote is smaller, its signed cap can be lower than the previous cap. The resource server tracks actual charges and reserves the channel while processing a request. On-chain claims track the total already claimed. Before signing again, the client should check `chargedAmount`, the cumulative amount, channel balance, and `channelId` — and on any mismatch, stop signing and move to recovery or withdrawal.

### 5.3 The full flow

![Batch Settlement payment channel and cumulative vouchers](/img/devnotes/batch-settlement-channel-en.svg)

The flow in the diagram splits into three phases. The first two solve "how to establish a payable balance" and "how to call continuously without waiting for on-chain confirmation"; only the third formally settles the accumulated charges.

#### Phase 1: Fund the channel

1. **The client submits the deposit payload**: on first use, or when the available balance cannot cover the next quote, the Agent Wallet sends the `ChannelConfig`, the first voucher, and a token deposit authorization. `ChannelConfig` fixes payer, recipient, token, authorizer, withdrawal delay, and salt, and derives a deterministic `channelId`.
2. **The Resource Server requests verification and deposit**: the server hands the payload to the Facilitator, which runs `/verify` and `/settle(deposit)`; after validating the signature and deposit authorization, it places the assets into the channel escrow contract.
3. **The channel is ready**: the on-chain channel holds the funds and initial state. From here on the payer submits no on-chain transaction per call, and the Facilitator covers the resource cost of that one on-chain operation.

Nile USDT uses Permit2. If the allowance is zero, the self-funded buyer also signs and broadcasts a separate token approval before the Facilitator submits the deposit.

#### Phase 2: High-frequency requests (local signing, off-chain execution)

1. **The client signs a new cumulative voucher**: for each request, the Agent Wallet updates `maxClaimableAmount` to "historical cumulative charged + the maximum fee acceptable this time," signing entirely locally.
2. **Verify the voucher and run the service.** The resource server can check the voucher, channel configuration, cumulative cap and balance locally when the cached on-chain state is fresh and the payer authorizer is nonzero. A missing or stale snapshot requires verification through the Facilitator before inference or retrieval proceeds.
3. **The server returns a billing snapshot**: the server returns `200 OK`, the actual `chargedAmount`, and `channelState`. The actual fee must not exceed the voucher cap; the client checks amount, cumulative value, balance, and `channelId` before signing again.
4. **Persist the settlement state.** The server atomically stores the latest signed voucher and the actual cumulative charge. An on-chain claim records only the outstanding difference. The signed voucher binds `channelId` and `maxClaimableAmount` and has no per-request nonce or expiry.

#### Phase 3: Batch settlement (on-chain, by policy)

1. **Choose when to settle**: the server can trigger settlement on a fixed interval, a cumulative-amount threshold, or a payer-initiated withdrawal, then pull the latest vouchers from multiple channels.
2. **Claim — confirm claimable amounts in bulk**: the server asks the Facilitator to call `/settle(claim)`, which bundles the latest credentials across channels and submits `claimWithSignature`, registering the cumulative amount as `totalClaimed`. The funds are still in the channel contract at this point.
3. **Settle — consolidate and transfer to the recipient**: the Facilitator then uses `/settle(settle)` to consolidate the accounted funds for the same recipient and token, executing one actual token transfer.
4. **Exit and refund**: once the service is done, unused balance can be returned via a cooperative `refund`; if the payer calls `initiateWithdraw`, the provider must complete its claim within `withdrawDelay`, after which the payer can `finalizeWithdraw` to recover whatever was not claimed.

### 5.4 Settlement strategy

Settlement can be triggered three ways: periodic settlement makes network cost and accounting rhythm predictable; an amount threshold caps the provider's unclaimed risk exposure; settling only when the payer withdraws is the most gas-efficient but leaves the provider with the greatest "failed to claim in time" risk. Production systems usually combine a threshold with a maximum wait rather than relying on a single strategy.

You must distinguish four states: "request succeeded," "voucher accepted," "claim is on-chain," and "tokens settled." The server should store the latest state atomically, indexed by `channelId` and cumulative amount; on-chain retries should be judged by transaction hash, events, and idempotency keys. For the payer, the risk ceiling is the `maxClaimableAmount` of signed vouchers; for the provider, the key risk is failing to claim within `withdrawDelay` after the payer starts withdrawing.

### 5.5 Benefits and costs

The benefits are fewer on-chain transactions, lower average settlement overhead, and a shorter service path that never waits for per-call confirmation. It suits cases where per-call value is close to or below network cost, low latency matters, and the same payer keeps calling the same provider.

The costs are just as concrete: the payer's funds are locked up front; the server must persist and correctly recover channel state; the client must check every billing snapshot; and both sides must handle offline credentials, retries, channel closure, and exit windows. For occasional one-off calls, `exact` or `upto` is often simpler; for high-value transactions needing protocol-level refund guarantees, evaluate a more suitable escrow/capture model. Use the channel management and recovery logic the SDK provides rather than assembling vouchers and a settlement state machine yourself.

## 6. End-to-end case study: an agent calling a paid inference service

This chapter uses the **TRON Nile testnet** to show how an agent uses TRC-20 stablecoins to call a paid inference service through BANK OF AI x402's `batch-settlement` scheme. Production can switch the same flow to TRON mainnet; the protocol interaction, channel state, and voucher mechanics stay the same.

### 6.1 The scenario

Picture a research agent working through a cross-source analysis task. It needs to call the same inference service repeatedly: summarize a batch of documents, ask multiple rounds of follow-up questions, extract structured conclusions, and finally generate a report. Each call costs very little, but the whole task may produce dozens to hundreds of requests within tens of minutes.

If every inference settled separately on TRON, the service response would be dragged out by on-chain interaction and network cost would eat the economics of micropayments. So we use `batch-settlement`: on the first call the agent opens and funds a payment channel on **TRON Nile** with TRC-20 USDT or USDD; while the available balance covers the quote, each inference uses a cumulative voucher; the inference service returns results immediately and consolidates the charges for collection in the background.

### 6.2 The inference service's billing model

Unlike a fixed-price weather lookup, inference cost depends on the model, context length, and generation length. In the 402 requirement the server should state `network: "tron:3448148188"` (the SDK constant `TRON_NILE`), the acceptable TRC-20 assets (USDT or USDD, say), and the **maximum fee** for this call, spelling out input token price, output token price, model tier, and minimum billing unit. The agent's budget policy decides from that whether to sign the voucher; once the service completes, the actual fee must not exceed that call's cap.

In the decoded `PAYMENT-RESPONSE`, a deposit or top-up returns the amount added to the channel in the top-level `amount` and the deposit transaction hash in `transaction`. An off-chain voucher returns an empty `transaction` string. Both paths report the fee for this call in `extra.chargedAmount`. Nile USDT amounts are strings in millionths of a token. The inference handler supplies the model result and usage details in the response body.

| Response field | What it means for inference | What the agent checks |
| --- | --- | --- |
| `chargedAmount` | The actual fee for this call | Must not exceed the maximum fee signed for this call. |
| `channelState.chargedCumulativeAmount` | Cumulative spend across requests on this channel | Must equal the previous cumulative value plus this call's actual fee. |
| `channelState.balance` | Channel balance used to check the next signed cap | If the balance minus cumulative charges cannot cover the next quote, top up this channel or stop. |
| Usage breakdown | Input/output tokens, model version, billing rule version | Used for bill explanation, cost analysis, and anomaly auditing. |

Batch Settlement is only responsible for aggregating multiple authorized charges into one settlement; *why this particular inference cost what it did* remains the job of the inference service's metering system, and should be disclosed to the payer along with the result.

### 6.3 A worked billing example

Suppose the agent has a 5 USDT research budget on TRON Nile and needs to summarize, cross-question, and report on 40 source materials. The service sets the per-inference cap at 0.10 USDT, with the actual price computed from input/output tokens. The payment process reads like this:

1. **Task starts**: the agent uses its TRON wallet to open a channel and deposit 5 USDT on the first call. It does not need to know the exact cost of each inference in advance — only that each is capped at 0.10 USDT and the whole task at 5 USDT.
2. **First summary**: the agent signs a voucher capped at 0.10 USDT; the service actually uses 12,000 input tokens and 800 output tokens, charging 0.042 USDT. The response returns the summary, `extra.chargedAmount="42000"`, and `extra.channelState.chargedCumulativeAmount="42000"`.
3. **Subsequent inference**: before the second call, the agent signs a new cumulative cap built on the confirmed `0.042`. As retrieval, comparison, and rewriting proceed, the service keeps returning token usage and a new cumulative value; the agent stops signing the moment any amount, channel, or metering rule fails to line up.
4. **Threshold reached**: at, say, 1 USDT cumulative or 10 minutes elapsed, the server has the TRON Facilitator batch-claim the latest vouchers for this channel and other users' channels, then settles collectively by recipient and TRC-20 token. The model calls themselves never wait for this on-chain operation.
5. **Task ends**: when the report is finished, suppose 80 calls consumed 3.16 USDT. The signed vouchers let the provider claim that amount; the unspent 1.84 USDT returns to the agent through a cooperative refund or the withdrawal flow.

In this case the inference metering, the agent's budget, and the payment channel each have clear boundaries: the metering system determines the actual fee, the agent decides whether to accept the next cap, and Batch Settlement consolidates charges that have already occurred.

### 6.4 A minimal reference implementation

The snippets use the [v2.1.6 batch example](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript/servers/batch-settlement). Its `GET /weather` charges a fixed 0.001 Nile USDT. For metered inference, quote the per-call maximum and call `setSettlementOverrides(res, { amount: "42000" })` from `@x402/express` before the Express handler sends the body. Here the metered fee is 0.042 USDT. Omitting the override charges the quoted amount.

The official Facilitator serves both TRON Mainnet and Nile. The production configuration allows 10 anonymous requests per IP per minute or 1,000 requests per recognized API key per minute. Each instance counts `/verify` and `/settle` separately.

```ts
import { HTTPFacilitatorClient, x402ResourceServer } from "@x402/core/server";

const apiKey = process.env.FACILITATOR_API_KEY?.trim();
const facilitator = new HTTPFacilitatorClient({
  url: "https://facilitator.bankofai.io",
  timeoutMs: 120_000,
  ...(apiKey && {
    createAuthHeaders: async () => {
      const headers = { "X-API-KEY": apiKey };
      return { verify: headers, settle: headers, supported: headers };
    },
  }),
});
const resourceServer = new x402ResourceServer(facilitator);
```

In the upstream `examples/typescript` directory, copy `.env-batch.example` to `.env-batch` and set `TRON_ADDRESS` to the seller’s Nile payout address. For the hosted Facilitator shown above, set `FACILITATOR_URL` to `https://facilitator.bankofai.io`. The template defaults to `http://localhost:4042`. After installing and building the example dependencies, run `pnpm dev:batch-server`.

In the buyer process, set `X402_EXPECTED_PAY_TO` to the seller’s Nile payout address. For this example server, set `X402_EXPECTED_RECEIVER_AUTHORIZER` to the exact `extra.receiverAuthorizer` value in your trusted Facilitator’s `GET /supported` entry for `batch-settlement` on `tron:3448148188`. The buyer checks both addresses, the 900-second withdrawal delay and the Permit2 deposit method before signing. Changing the authorizer or withdrawal delay creates a different channel ID and can require another deposit.

The buyer’s first deposit covers five quotes, or 0.005 USDT. For the 5 USDT initial deposit in Section 6.3, the client must also size that deposit explicitly and raise Core’s default per-payment limit from $1 to at least $5. Track the total task budget across deposits and top-ups.

The buyer accepts quotes with an integer `maxTimeoutSeconds` from 30 to 300. For the first deposit or a top-up, the SDK uses this duration to set the Permit2 deposit authorization deadline. When the channel balance already covers the payment, the buyer signs only a voucher.

```ts
import { resolveWallet, type Wallet, type Eip712Capable } from "@bankofai/agent-wallet";
import { x402Client } from "@x402/core/client";
import { decodePaymentSignatureHeader, decodePaymentResponseHeader } from "@x402/core/http";
import { wrapFetchWithPayment } from "@x402/fetch";
import { createClientTronSigner, TRON_NILE } from "@bankofai/x402-tron";
import { BatchSettlementTronScheme } from "@bankofai/x402-tron/batch-settlement/client";
import { isBatchSettlementDepositPayload, isBatchSettlementVoucherPayload } from "@bankofai/x402-tron/batch-settlement";

const payTo = process.env.X402_EXPECTED_PAY_TO?.trim();
if (!payTo) throw new Error("Set X402_EXPECTED_PAY_TO to the seller's Nile payout address");
const receiverAuthorizer = process.env.X402_EXPECTED_RECEIVER_AUTHORIZER?.trim();
if (!receiverAuthorizer) throw new Error("Set X402_EXPECTED_RECEIVER_AUTHORIZER for the Nile channel");
const wallet = await resolveWallet({ network: TRON_NILE });
function supportsTypedData(w: Wallet): w is Wallet & Eip712Capable {
  return "signTypedData" in w && typeof w.signTypedData === "function";
}
if (!supportsTypedData(wallet)) throw new Error("The Nile wallet must support typed-data signing");
const signer = await createClientTronSigner(wallet, {
  network: TRON_NILE, apiKey: process.env.TRON_GRID_API_KEY,
});
const client = new x402Client();
client.register(TRON_NILE, new BatchSettlementTronScheme(signer, {
  depositPolicy: { depositMultiplier: 5 },
}));
const minAuthorizationSeconds = 30;
const maxAuthorizationSeconds = 300;
client.registerPolicy((_version, offers) => offers.filter(offer =>
  offer.scheme === "batch-settlement" && offer.network === TRON_NILE &&
  offer.asset === "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf" &&
  offer.payTo === payTo && offer.amount === "1000" &&
  Number.isSafeInteger(offer.maxTimeoutSeconds) &&
  offer.maxTimeoutSeconds >= minAuthorizationSeconds &&
  offer.maxTimeoutSeconds <= maxAuthorizationSeconds &&
  offer.extra?.receiverAuthorizer === receiverAuthorizer &&
  offer.extra?.withdrawDelay === 900 && offer.extra?.assetTransferMethod === "permit2"
));

function settlementHeader(headers: Headers): string | null {
  const current = headers.get("PAYMENT-RESPONSE");
  if (current) return current;
  return headers.get("X-PAYMENT-RESPONSE") ?? current;
}

async function sendWeatherRequest(request: Request, remember: (reference: string) => void) {
  const signature = request.headers.get("PAYMENT-SIGNATURE");
  if (!signature) {
    const result = await fetch(request);
    if (settlementHeader(result.headers) !== null) {
      throw new Error("Received a settlement receipt before sending a signed payment");
    }
    return result;
  }

  const payment = decodePaymentSignatureHeader(signature);
  const payload = payment.payload;
  const isDeposit = isBatchSettlementDepositPayload(payload);
  if (!isDeposit && !isBatchSettlementVoucherPayload(payload)) {
    throw new Error("Expected a signed deposit or voucher for GET /weather");
  }
  const reference = `channel ${payload.voucher.channelId}, signed cap ${payload.voucher.maxClaimableAmount}`;
  remember(reference);
  const result = await fetch(request);
  const header = settlementHeader(result.headers);
  if (header === null) {
    if (result.status === 402 && result.headers.has("PAYMENT-REQUIRED")) return result;
    throw new Error(`HTTP ${result.status} without a settlement receipt`);
  }
  const receipt = decodePaymentResponseHeader(header);
  if (receipt.success !== true) {
    throw new Error(`HTTP ${result.status}, settlement receipt ${JSON.stringify(receipt)}`);
  }
  if (result.status === 402) {
    remember(`${reference}, HTTP 402 with settlement receipt ${JSON.stringify(receipt)}`);
  }
  const state = receipt.extra?.channelState;
  const charged = receipt.extra?.chargedAmount;
  if (receipt.network !== TRON_NILE || charged !== "1000" ||
      typeof state !== "object" || state === null || !("channelId" in state) ||
      typeof state.channelId !== "string" ||
      state.channelId.toLowerCase() !== payload.voucher.channelId.toLowerCase()) {
    throw new Error("Receipt network, fee or channel ID differs from the signed payment");
  }
  if (isDeposit) {
    const tx = typeof receipt.transaction === "string" ? receipt.transaction.replace(/^0x/i, "") : "";
    if (!/^[0-9a-f]{64}$/i.test(tx) || /^0+$/.test(tx) || receipt.amount !== payload.deposit.amount) {
      throw new Error("Invalid deposit amount or transaction ID in receipt");
    }
  } else if (receipt.transaction !== "") {
    throw new Error("Unexpected transaction on an off-chain voucher receipt");
  }
  const expectedTotal = BigInt(payload.voucher.maxClaimableAmount) - BigInt(payment.accepted.amount) + BigInt(charged);
  const balance = "balance" in state ? state.balance : undefined;
  if (typeof balance !== "string" || !/^[0-9]{1,39}$/.test(balance) ||
      BigInt(balance) >= 2n ** 128n || BigInt(balance) < expectedTotal ||
      (isDeposit && BigInt(balance) < BigInt(payload.deposit.amount))) {
    throw new Error("Invalid channel balance in receipt");
  }
  if (!("chargedCumulativeAmount" in state) || state.chargedCumulativeAmount !== String(expectedTotal)) {
    throw new Error("Unexpected cumulative charge in receipt");
  }
  return result;
}

async function fetchWeather() {
  let signedReference: string | undefined;
  const paidFetch = wrapFetchWithPayment((input, init) =>
    sendWeatherRequest(new Request(input, init), reference => { signedReference = reference; }), client);
  const response = await paidFetch("http://localhost:4041/weather", { redirect: "manual" }).catch((cause: unknown) => {
    if (!signedReference) throw cause;
    const message = cause instanceof Error ? cause.message : String(cause);
    throw new Error(`${message}. Check the original request for ${signedReference} before retrying.`, { cause });
  });
  const header = settlementHeader(response.headers);
  if (!header) {
    const reference = signedReference ?? "the unsigned request";
    throw new Error(`GET /weather returned HTTP ${response.status} without a receipt for ${reference}. Check the request before retrying.`);
  }
  return { response, receipt: decodePaymentResponseHeader(header) };
}

const { response, receipt } = await fetchWeather();
const charge = JSON.stringify(receipt.extra?.channelState);
if (!response.ok) {
  throw new Error(`Already charged, but GET /weather returned HTTP ${response.status}. Ask the seller for the result using ${charge}. Do not pay again.`);
}
const body = await response.json().catch(() => undefined);
if (typeof body?.report?.weather !== "string" || !body.report.weather.trim() || !Number.isFinite(body.report.temperature)) {
  throw new Error(`Already charged, but the weather report is missing or invalid. Contact the seller with ${charge}. Do not pay again.`);
}
console.log(body.report);
```

Import the server scheme from `/batch-settlement/server`. This manager checks for claimable vouchers every 60 seconds and pending payouts every 120 seconds. Configure `selectClaimChannels` for an amount threshold. To claim when a payer initiates a withdrawal, the application must also monitor on-chain withdrawal requests. The default channel store is in memory. Pass persistent `storage` to the server scheme to retain unclaimed vouchers across restarts.

```ts
import { BatchSettlementTronScheme } from "@bankofai/x402-tron/batch-settlement/server";
import { TRON_NILE } from "@bankofai/x402-tron";

const payTo = process.env.TRON_ADDRESS?.trim();
if (!payTo) throw new Error("Set TRON_ADDRESS to the Nile payout address");
const scheme = new BatchSettlementTronScheme(payTo);
resourceServer.register(TRON_NILE, scheme);

scheme.createChannelManager(facilitator, TRON_NILE).start({
  claimIntervalSecs: 60,
  settleIntervalSecs: 120,
  maxClaimsPerBatch: 100,
  onError: error => console.error("Batch settlement job failed", error),
});
```

## 7. Summary

BANK OF AI x402 lets APIs quote and collect payment through an HTTP-native challenge–response, so agents can buy digital services on demand within a controlled budget. TRON provides first-class support for TRC-20 stablecoin settlement here: `exact` fits fixed quotes, `exact_gasfree` serves TRX-free wallets that meet the GasFree conditions, `upto` bounds actual usage within a pre-authorized cap, and `batch-settlement` reduces on-chain settlement frequency for high-frequency micropayments.

A genuinely reliable agent payment system still has to implement protocol capability alongside product rules: least-privilege wallets, explicit asset and service allowlists, amount caps, short validity windows with replay protection, recoverable idempotent flows, auditable metering, and step-by-step validation from testnet to mainnet. That is what makes payment a capability agents can safely compose — rather than a new source of uncontrolled risk.

---

## Related docs

- [x402 Payment Protocol](/) — protocol overview and core concepts
- [Wallet CLI guide](/wallet-cli/) — pay and run paywalls from your terminal
- [SDK Features](/x402/sdk-features/) — which schemes the SDK supports
