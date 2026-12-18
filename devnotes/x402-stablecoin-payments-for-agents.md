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

Reuse the order ID when retrying a purchase. If a signed request was sent and the receipt was lost, check the original authorization before paying again. Starting a new `exact` payment generates a fresh nonce, so deduplicating by nonce alone cannot identify the same order.

### 3.3 The core protocol data

- **`PAYMENT-REQUIRED`**: the payment challenge in the 402 response, with at least one option in `accepts`. Each entry describes one payable combination rather than a vague "please send money."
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
2. **Verify and fund the channel.** The resource server sends the deposit payload to `POST /verify`. After the handler succeeds, it sends the payload to `POST /settle` with `paymentPayload.payload.type` set to `"deposit"`. The Facilitator submits the deposit and waits for confirmation.
3. **The channel is ready**: the on-chain channel holds the funds and initial state. From here on the payer submits no on-chain transaction per call, and the Facilitator covers the resource cost of that one on-chain operation.

Nile USDT uses Permit2. If the allowance is zero, the self-funded buyer also signs and broadcasts a separate token approval before the Facilitator submits the deposit.

#### Phase 2: High-frequency requests (local signing, off-chain execution)

1. **The client signs a new cumulative voucher**: for each request, the Agent Wallet updates `maxClaimableAmount` to "historical cumulative charged + the maximum fee acceptable this time," signing entirely locally.
2. **Verify the voucher and run the service.** The resource server can check the voucher, channel configuration, cumulative cap and balance locally when the cached on-chain state is fresh and the payer authorizer is nonzero. A missing or stale snapshot requires verification through the Facilitator before inference or retrieval proceeds.
3. **Persist the settlement state.** The server atomically stores the latest signed voucher and the actual cumulative charge. An on-chain claim records only the outstanding difference. The signed voucher binds `channelId` and `maxClaimableAmount` and has no per-request nonce or expiry.
4. **Return the billing snapshot.** After the handler succeeds and the voucher charge is recorded, the server returns the receipt with the response. Before signing again, the client checks `extra.chargedAmount` and the cumulative charge, balance and channel ID in `extra.channelState`.

#### Phase 3: Batch settlement (on-chain, by policy)

1. **Choose when to settle**: the server can trigger settlement on a fixed interval, a threshold on charges still unclaimed, or a payer-initiated withdrawal, then pull the latest vouchers from multiple channels.
2. **Record claims.** The channel manager submits the latest vouchers across channels to `POST /settle` with `paymentPayload.payload.type` set to `"claim"`. The Facilitator calls `claimWithSignature` to record the cumulative amounts on-chain. The tokens remain in the channel contract.
3. **Pay the receiver.** The manager calls the same `POST /settle` endpoint with `paymentPayload.payload.type` set to `"settle"`. The Facilitator submits one transfer for the outstanding claimed balance of that receiver and token.
4. **Exit and refund.** The parties can return unused funds through a cooperative refund. For a unilateral withdrawal, the payer calls `initiateWithdraw(config, amount)` with the amount in token atomic units. The provider can still claim during `withdrawDelay`. After the delay, `finalizeWithdraw(config)` returns up to the requested amount, limited by the unclaimed funds remaining in the channel.

### 5.4 Settlement strategy

Settlement can be triggered three ways: periodic settlement makes network cost and accounting rhythm predictable; an amount threshold caps the provider's unclaimed risk exposure; settling only when the payer withdraws is the most gas-efficient but leaves the provider with the greatest "failed to claim in time" risk. Production systems usually combine a threshold with a maximum wait rather than relying on a single strategy.

You must distinguish four states: "request succeeded," "voucher accepted," "claim is on-chain," and "tokens settled." The server should store the latest state atomically, indexed by `channelId` and cumulative amount; on-chain retries should be judged by transaction hash, events, and idempotency keys. For the payer, the risk ceiling is the `maxClaimableAmount` of signed vouchers; for the provider, the key risk is failing to claim within `withdrawDelay` after the payer starts withdrawing.

### 5.5 Benefits and costs

Requests covered by the channel balance avoid waiting for an on-chain transaction confirmation per voucher. Opening or topping up the channel still requires a confirmed deposit. It suits cases where per-call value is close to or below network cost, low latency matters, and the same payer keeps calling the same provider.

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
| `extra.chargedAmount` | The actual fee for this call | Must not exceed the maximum fee signed for this call. |
| `extra.channelState.chargedCumulativeAmount` | Cumulative spend across requests on this channel | Must equal the previous cumulative value plus this call's actual fee. |
| `extra.channelState.balance` | Channel balance used to check the next signed cap | If the balance minus cumulative charges cannot cover the next quote, top up this channel or stop. |
| Usage breakdown | Input/output tokens, model version, billing rule version | Used for bill explanation, cost analysis, and anomaly auditing. |

Batch Settlement is only responsible for aggregating multiple authorized charges into one settlement; *why this particular inference cost what it did* remains the job of the inference service's metering system, and should be disclosed to the payer along with the result.

### 6.3 A worked billing example

Suppose the agent has a 5 USDT research budget on TRON Nile and needs to summarize, cross-question, and report on 40 source materials. The service sets the per-inference cap at 0.10 USDT, with the actual price computed from input/output tokens. The payment process reads like this:

1. **Task starts**: the agent uses its TRON wallet to open a channel and deposit 5 USDT on the first call. It does not need to know the exact cost of each inference in advance — only that each is capped at 0.10 USDT and the whole task at 5 USDT.
2. **First summary**: the agent signs a voucher capped at 0.10 USDT; the service actually uses 12,000 input tokens and 800 output tokens, charging 0.042 USDT. The response returns the summary, `extra.chargedAmount="42000"`, and `extra.channelState.chargedCumulativeAmount="42000"`.
3. **Subsequent inference**: before the second call, the agent signs a new cumulative cap built on the confirmed `0.042`. As retrieval, comparison, and rewriting proceed, the service keeps returning token usage and a new cumulative value; the agent stops signing the moment any amount, channel, or metering rule fails to line up.
4. **Claim threshold reached.** The server claims when a channel has at least 1 USDT in unclaimed charges. For example, if cumulative charges are 1.10 USDT and 1 USDT has already been claimed, only 0.10 USDT counts toward the next claim. Every 10 minutes the server also collects smaller outstanding amounts. It then pays each receiver separately for each token.
5. **Task ends**: when the report is finished, suppose 80 calls consumed 3.16 USDT. A cooperative refund can claim any outstanding fees and return the unspent 1.84 USDT to the agent in one transaction. Paying those claimed fees to the provider takes a separate settlement transaction. The payer can also use the timed withdrawal described in Section 5.3.

In this case the inference metering, the agent's budget, and the payment channel each have clear boundaries: the metering system determines the actual fee, the agent decides whether to accept the next cap, and Batch Settlement consolidates charges that have already occurred.

### 6.4 A minimal reference implementation

The snippets use the [v2.1.6 batch example](https://github.com/BofAI/x402/tree/v2.1.6/examples/typescript/servers/batch-settlement). Its `GET /weather` charges a fixed 0.001 Nile USDT. For metered inference, quote the per-call maximum. Before the Express handler sends the body, call `setSettlementOverrides(res, { amount: actualFee.toString() })` from `@x402/express`, where `actualFee` is this request’s metered fee in atomic units. For the first summary it is 42,000 units (0.042 USDT). Omitting the override charges the quoted amount.

Use the default buyer settings below for the upstream weather example. To run the metered case from Section 6.3, provide your own `GET /inference` route, quote 0.10 Nile USDT, and return the `summary` with `usage.inputTokens` and `usage.outputTokens` for that call. The example rates are 3,000 and 7,500 USDT atomic units per thousand input and output tokens, respectively. Round the combined fee up to the next whole atomic unit if needed and cap it at the quote. In the buyer, point `resource.url` at that route and set `quoteAmount: "100000"` and `metered: true`. The buyer checks the quote before signing and uses the agreed rates to reconcile the receipt against the returned usage.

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

From `examples/typescript` in the v2.1.6 checkout, install the locked dependencies and build the local TRON SDK used by both the server and the buyer:

```bash
pnpm install --frozen-lockfile
pnpm --filter @bankofai/x402-tron build
test -e .env-batch || cp .env-batch.example .env-batch
```

In `.env-batch`, set `TRON_ADDRESS` to the seller’s Nile payout address. For the hosted Facilitator, change `FACILITATOR_URL` from `http://localhost:4042` to `https://facilitator.bankofai.io`. Start the server from the same directory with `pnpm dev:batch-server`.

Save the buyer below as `buyer.mts` in `examples/typescript/clients/batch-settlement`. Configure the buyer’s Nile wallet in that shell and run `pnpm exec tsx buyer.mts` there after setting the following variables. Set `X402_EXPECTED_PAY_TO` to the seller’s Nile payout address. For this example server, set `X402_EXPECTED_RECEIVER_AUTHORIZER` to the exact `extra.receiverAuthorizer` value in your trusted Facilitator’s `GET /supported` entry for `batch-settlement` on `tron:3448148188`. The buyer checks both addresses, the 900-second withdrawal delay and the Permit2 deposit method before signing. Changing the authorizer or withdrawal delay creates a different channel ID and can require another deposit.

The first deposit covers five quotes (0.005 USDT for weather or 0.50 USDT for inference). To deposit 5 USDT up front as in Section 6.3, set `depositMultiplier` to `50` and call `client.setSpendControls({ maxAmountPerPayment: "$5" })` after creating the client. This SDK limit applies per payment, including any deposit for that call.

For weather, leave `CHANNEL_SALT` unset to use the SDK’s default channel. For metered inference, the example requires an explicit `CHANNEL_SALT` to keep tasks separate. Before running `buyer.mts`, run the following command **once per new task** in the buyer’s shell and save the printed value with the task.

```bash
CHANNEL_SALT=$(node -p '"0x" + require("node:crypto").randomBytes(32).toString("hex")') && export CHANNEL_SALT
printf '%s\n' "$CHANNEL_SALT"
```

When resuming a task, export its saved `CHANNEL_SALT`. If the task used the SDK’s default channel in an earlier version of this example, set `CHANNEL_SALT` to `0x` followed by 64 zeros. Generating a new value switches channels and can trigger another deposit.

The buyer rejects any deposit that would raise the channel balance above 5 USDT. It throws in `depositStrategy` because returning `false` would still let the SDK sign a voucher. The buyer also checks the cumulative cap before signing each voucher, even when the channel already has funds. After 50 charges of 0.10 USDT, the next request stops before signing. A task spanning multiple channels or processes needs a shared budget ledger.

The buyer accepts quotes with an integer `maxTimeoutSeconds` from 30 to 300. For the first deposit or a top-up, the SDK uses this duration to set the Permit2 deposit authorization deadline. The buyer rechecks the signed deadline after any allowance approval and sends the deposit only if at least 6 seconds remain. When the channel balance covers the payment, the buyer signs only the voucher’s channel ID and cumulative cap. That voucher has no signed expiry, so the 30–300 second window does not limit when it can be claimed.

If an allowance approval is needed, the wallet signs that transaction before the SDK sends the deposit request. If the approval broadcast or confirmation is interrupted, use the approval ID in the error to check its Nile receipt and the wallet’s USDT allowance for Permit2.

If a receipt includes `totalClaimed`, it must be at least the last known on-chain claim total for that channel and at most the new cumulative charge. This example assumes one buyer making sequential requests with no concurrent deposits, refunds or withdrawals. An off-chain voucher updates the cumulative charge and leaves `balance` unchanged. A deposit increases `balance` by the deposited amount. For example, 1.10 USDT plus a 0.50 USDT top-up should give 1.60 USDT. If the balance differs, check the channel on Nile and reconcile it with the seller before signing again.

Reuse the buyer’s `BatchSettlementTronScheme` across calls. On the same channel, wait for each receipt and result to be checked before starting the next call. Overlapping requests can sign vouchers against the same cumulative charge. Its default storage is in memory. To resume the same channel across process restarts, pass persistent `storage` to the scheme. With an empty store, the SDK starts from the total already claimed on-chain. For example, if the seller has charged 0.042 USDT and claimed nothing yet, the buyer reads zero. The seller can return a corrective HTTP 402 with the prior signed voucher. The example checks the v2 format of both the initial and corrective quotes. For a correction, it also checks the first batch option against the original channel terms. After successful recovery, `wrapFetchWithPayment` signs again and retries once. If a previous response was lost after the seller recorded the charge, starting a new paid fetch can run the same service and charge it again. Give the seller the channel ID and signed cap to check the original charge and retrieve its result before making another paid call.

If a signed request or approval needs reconciliation, `payForResource()` blocks further calls in this process. Check the original payment and recover any missing result before resuming. The pause is held in memory. Persist unresolved requests separately if the buyer can restart.

```ts
import { resolveWallet, type Wallet, type Eip712Capable } from "@bankofai/agent-wallet";
import { x402Client } from "@x402/core/client";
import type { PaymentRequirements } from "@x402/core/types";
import { PaymentRequiredV2Schema } from "@x402/core/schemas";
import { decodePaymentRequiredHeader, decodePaymentSignatureHeader, decodePaymentResponseHeader } from "@x402/core/http";
import { wrapFetchWithPayment } from "@x402/fetch";
import { createClientTronSigner, normalizeAddressForSigning, tronNetworksEqual, TRON_NILE } from "@bankofai/x402-tron";
import { BatchSettlementTronScheme, InMemoryClientChannelStorage } from "@bankofai/x402-tron/batch-settlement/client";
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
function transactionId(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const hash = value.replace(/^0x/i, "").toLowerCase();
  return /^[0-9a-f]{64}$/.test(hash) && !/^0+$/.test(hash) ? hash : undefined;
}

const resource = { url: "http://localhost:4041/weather", quoteAmount: "1000", metered: false };
const inferenceBudget = 5_000_000n; // Nile USDT, in atomic units
function isChannelSalt(value: string): value is `0x${string}` {
  return /^0x[0-9a-fA-F]{64}$/.test(value);
}
const salt = process.env.CHANNEL_SALT?.trim() || undefined;
if (salt !== undefined && !isChannelSalt(salt)) {
  throw new Error("CHANNEL_SALT must be 0x followed by 64 hex digits");
}
if (resource.metered && !salt) {
  throw new Error("Set CHANNEL_SALT for this inference task");
}

let approvalTxId: string | undefined;
const signer = await createClientTronSigner({
  getAddress: () => wallet.getAddress(),
  signTypedData(data) {
    if (resource.metered && data.primaryType === "Voucher") {
      const cap = data.message.maxClaimableAmount;
      if (typeof cap !== "bigint" || cap > inferenceBudget) {
        throw new Error("Invalid voucher cap or inference budget exceeded");
      }
    }
    return wallet.signTypedData(data);
  },
  async signTransaction(transaction) {
    const signed = await wallet.signTransaction(transaction);
    if (signed.family === "tron") approvalTxId = transactionId(signed.transaction.txID);
    return signed;
  },
}, {
  network: TRON_NILE, apiKey: process.env.TRON_GRID_API_KEY,
});
const client = new x402Client();
const channelStorage = new InMemoryClientChannelStorage();
client.register(TRON_NILE, new BatchSettlementTronScheme(signer, {
  storage: channelStorage,
  salt,
  depositPolicy: { depositMultiplier: 5 },
  depositStrategy({ currentBalance, depositAmount }) {
    if (resource.metered && BigInt(currentBalance) + BigInt(depositAmount) > inferenceBudget) {
      throw new Error("Deposit would exceed the inference budget");
    }
    return depositAmount;
  },
}));
const minAuthorizationSeconds = 30;
const maxAuthorizationSeconds = 300;
function acceptsQuote(offer: PaymentRequirements) {
  return offer.scheme === "batch-settlement" && offer.network === TRON_NILE &&
    (offer.extra?.paymentFlow === undefined || offer.extra.paymentFlow === "authorization") &&
    offer.asset === "TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf" &&
    offer.payTo === payTo && offer.amount === resource.quoteAmount &&
    Number.isSafeInteger(offer.maxTimeoutSeconds) &&
    offer.maxTimeoutSeconds >= minAuthorizationSeconds &&
    offer.maxTimeoutSeconds <= maxAuthorizationSeconds &&
    offer.extra?.receiverAuthorizer === receiverAuthorizer &&
    offer.extra?.withdrawDelay === 900 && offer.extra?.assetTransferMethod === "permit2";
}
client.onBeforePaymentCreation(async ({ paymentRequired }) => {
  if (!PaymentRequiredV2Schema.safeParse(paymentRequired).success) {
    return { abort: true, reason: "Invalid v2 PAYMENT-REQUIRED header" };
  }
});
client.registerPolicy((_version, offers) => offers.filter(acceptsQuote));

function matchesPayer(payer: unknown, expected: string): boolean {
  if (typeof payer !== "string") return false;
  try {
    return normalizeAddressForSigning(payer) === normalizeAddressForSigning(expected);
  } catch {
    return false;
  }
}

function settlementHeader(headers: Headers): string | null {
  const current = headers.get("PAYMENT-RESPONSE");
  if (current) return current;
  return headers.get("X-PAYMENT-RESPONSE") ?? current;
}

async function sendResourceRequest(request: Request, remember: (reference: string) => void) {
  const signature = request.headers.get("PAYMENT-SIGNATURE");
  if (!signature) {
    const result = await fetch(request);
    const header = settlementHeader(result.headers);
    if (header !== null) {
      let receipt;
      try {
        receipt = decodePaymentResponseHeader(header);
      } catch {
        throw new Error(`HTTP ${result.status}: invalid settlement receipt before signing`);
      }
      const state = receipt?.extra?.channelState;
      const channelId = typeof state === "object" && state !== null && "channelId" in state
        && typeof state.channelId === "string" && /^0x[0-9a-f]{64}$/i.test(state.channelId)
        ? state.channelId : undefined;
      const reported = {
        network: typeof receipt?.network === "string" ? receipt.network : undefined,
        transaction: transactionId(receipt?.transaction) ? receipt.transaction : undefined,
        channelId,
      };
      throw new Error(`Received a settlement receipt before sending a signed payment (HTTP ${result.status}). Ask the seller to trace the reported identifiers: ${JSON.stringify(reported)}`);
    }
    return result;
  }

  const payment = decodePaymentSignatureHeader(signature);
  const payload = payment.payload;
  const isDeposit = isBatchSettlementDepositPayload(payload);
  if (!isDeposit && !isBatchSettlementVoucherPayload(payload)) {
    throw new Error("Expected a signed deposit or voucher");
  }
  const channel = await channelStorage.get(payload.voucher.channelId.toLowerCase());
  if (channel?.balance === undefined) {
    throw new Error("Missing channel balance. Check the channel before sending the payment.");
  }
  const expectedBalance = BigInt(channel.balance) + (isDeposit ? BigInt(payload.deposit.amount) : 0n);
  if (isDeposit) {
    const permit = payload.deposit.authorization.permit2Authorization;
    if (!permit) throw new Error("Expected a Permit2 deposit. This deposit request was not sent.");
    if (BigInt(permit.deadline) < BigInt(Math.floor(Date.now() / 1000) + 6)) {
      throw new Error("Permit2 deposit has fewer than 6 seconds left. This deposit request was not sent.");
    }
  }
  const reference = `channel ${payload.voucher.channelId}, signed cap ${payload.voucher.maxClaimableAmount}`;
  remember(reference);
  const result = await fetch(request);
  const header = settlementHeader(result.headers);
  if (header === null) {
    const required = result.headers.get("PAYMENT-REQUIRED");
    if (result.status === 412 && required !== null) return result;
    if (result.status === 402 && required !== null) {
      let correction;
      try {
        correction = decodePaymentRequiredHeader(required);
      } catch {
        throw new Error("HTTP 402 (invalid PAYMENT-REQUIRED header)");
      }
      if (correction.error === "invalid_batch_settlement_tron_cumulative_amount_mismatch" ||
          correction.error === "invalid_batch_settlement_tron_cumulative_below_claimed") {
        if (!PaymentRequiredV2Schema.safeParse(correction).success) {
          throw new Error("HTTP 402 (invalid corrective v2 payment requirements)");
        }
        // SDK 2.1.6 uses the first batch offer in the corrective response.
        const firstBatch = correction.accepts.find(offer => offer.scheme === "batch-settlement");
        if (!firstBatch || !acceptsQuote(firstBatch)) {
          throw new Error("Corrective offer differs from the agreed Nile payment terms");
        }
      }
      return result;
    }
    throw new Error(`HTTP ${result.status} without a settlement receipt`);
  }
  const receipt = decodePaymentResponseHeader(header);
  if (receipt.success !== true) {
    throw new Error(`HTTP ${result.status}, settlement receipt ${JSON.stringify(receipt)}`);
  }
  const sameNetwork = typeof receipt.network === "string" && tronNetworksEqual(receipt.network, payment.accepted.network);
  const depositTx = isDeposit && sameNetwork ? transactionId(receipt.transaction) : undefined;
  if (result.status === 402) {
    remember(`${reference}, HTTP 402 with settlement receipt ${JSON.stringify(receipt)}`);
  } else if (depositTx && depositTx !== approvalTxId) {
    remember(`${reference}, reported deposit transaction ${receipt.transaction} on ${TRON_NILE}`);
  }
  const state = receipt.extra?.channelState;
  const charged = receipt.extra?.chargedAmount;
  if (typeof charged !== "string" || !/^(0|[1-9][0-9]{0,38})$/.test(charged) ||
      BigInt(charged) > BigInt(payment.accepted.amount) ||
      (!resource.metered && charged !== payment.accepted.amount)) {
    throw new Error("Receipt charge differs from the agreed price or exceeds the signed quote");
  }
  if (!sameNetwork ||
      typeof state !== "object" || state === null || !("channelId" in state) ||
      typeof state.channelId !== "string" ||
      state.channelId.toLowerCase() !== payload.voucher.channelId.toLowerCase()) {
    throw new Error("Receipt network or channel ID differs from the signed payment");
  }
  if (receipt.payer !== undefined && !matchesPayer(receipt.payer, payload.channelConfig.payer)) {
    throw new Error("Receipt identifies a different or invalid channel payer");
  }
  if (isDeposit) {
    if (!depositTx || receipt.amount !== payload.deposit.amount) {
      throw new Error("Invalid deposit amount or transaction ID in receipt");
    }
    if (depositTx === approvalTxId) {
      throw new Error(`Deposit receipt contains the Permit2 approval ID ${depositTx}. Ask the seller for the deposit transaction.`);
    }
  } else if (receipt.transaction !== "" || receipt.amount !== "") {
    throw new Error("An off-chain voucher receipt must have empty transaction and amount fields");
  }
  const expectedTotal = BigInt(payload.voucher.maxClaimableAmount) - BigInt(payment.accepted.amount) + BigInt(charged);
  const balance = "balance" in state ? state.balance : undefined;
  if (typeof balance !== "string" || !/^[0-9]{1,39}$/.test(balance) ||
      BigInt(balance) >= 2n ** 128n || BigInt(balance) < expectedTotal ||
      BigInt(balance) !== expectedBalance) {
    throw new Error("Unexpected channel balance in receipt. Reconcile the channel before paying again.");
  }
  if ("totalClaimed" in state) {
    const claimed = state.totalClaimed;
    if (typeof claimed !== "string" || !/^[0-9]{1,39}$/.test(claimed) ||
        BigInt(claimed) < BigInt(channel.totalClaimed ?? "0") || BigInt(claimed) > expectedTotal) {
      throw new Error("Invalid on-chain claim total in receipt");
    }
  }
  if (!("chargedCumulativeAmount" in state) || state.chargedCumulativeAmount !== String(expectedTotal)) {
    throw new Error("Unexpected cumulative charge in receipt");
  }
  return result;
}

async function fetchSettledResource(paidFetch: typeof fetch) {
  const response = await paidFetch(resource.url, { redirect: "manual" });
  const header = settlementHeader(response.headers);
  if (!header) {
    const required = response.headers.get("PAYMENT-REQUIRED");
    let detail = "";
    if (required) {
      try {
        const { error } = decodePaymentRequiredHeader(required);
        if (typeof error === "string" && error) detail = ` (${error})`;
      } catch {
        detail = " (invalid PAYMENT-REQUIRED header)";
      }
    }
    throw new Error(`GET ${resource.url} returned HTTP ${response.status}${detail} without a settlement receipt`);
  }
  return { response, receipt: decodePaymentResponseHeader(header) };
}

let requestInFlight = false;
let needsReview = false;
async function payForResource() {
  if (needsReview) throw new Error("Reconcile the previous payment before resuming this channel");
  if (requestInFlight) throw new Error("Wait for the previous Nile channel request to finish");
  requestInFlight = true;
  let signedReference: string | undefined;
  try {
    const paidFetch = wrapFetchWithPayment((input, init) =>
      sendResourceRequest(new Request(input, init), reference => { signedReference = reference; }), client);
    const { response, receipt } = await fetchSettledResource(paidFetch).catch((cause: unknown) => {
      if (!approvalTxId && !signedReference) throw cause;
      const details = [cause instanceof Error ? cause.message : String(cause)];
      if (approvalTxId) {
        details.push(`The wallet signed Permit2 approval ${approvalTxId} on ${TRON_NILE}. Check its receipt and the USDT allowance before retrying.`);
      }
      if (signedReference) details.push(`Check the original request for ${signedReference} before retrying.`);
      throw new Error(details.join(" "), { cause });
    });
    const charge = JSON.stringify({
      network: receipt.network,
      depositTransaction: receipt.transaction || undefined,
      chargedAmount: receipt.extra?.chargedAmount,
      channelState: receipt.extra?.channelState,
    });
    if (!response.ok) {
      throw new Error(`GET ${resource.url} returned HTTP ${response.status}. The receipt reports a fee of ${receipt.extra?.chargedAmount} atomic units. Ask the seller for the result using ${charge} before paying again.`);
    }
    const body = await response.json().catch(() => undefined);
    if (resource.metered) {
      const input = body?.usage?.inputTokens;
      const output = body?.usage?.outputTokens;
      if (typeof body?.summary !== "string" || !body.summary.trim() ||
          !Number.isSafeInteger(input) || input < 0 || !Number.isSafeInteger(output) || output < 0) {
        throw new Error(`Missing inference result or invalid usage. Contact the seller with ${charge} before paying again.`);
      }
      const usageFee = (BigInt(input) * 3000n + BigInt(output) * 7500n + 999n) / 1000n;
      const cap = BigInt(resource.quoteAmount);
      const expectedFee = usageFee < cap ? usageFee : cap;
      if (receipt.extra?.chargedAmount !== expectedFee.toString()) {
        throw new Error(`Usage does not match the receipt. Contact the seller with ${charge} before paying again.`);
      }
      console.log(body.summary);
    } else {
      if (typeof body?.report?.weather !== "string" || !body.report.weather.trim() || !Number.isFinite(body.report.temperature)) {
        throw new Error(`Already charged, but the weather report is missing or invalid. Contact the seller with ${charge}. Do not pay again.`);
      }
      console.log(body.report);
    }
  } catch (cause) {
    if (signedReference || approvalTxId) needsReview = true;
    throw cause;
  } finally {
    approvalTxId = undefined;
    requestInFlight = false;
  }
}

await payForResource();
```

Import the server scheme from `/batch-settlement/server`. The helper `scheme.createChannelManager(facilitator, TRON_NILE)` always selects Nile USDT, even if the route quotes USDD. It checks for claimable vouchers every 60 seconds and processes payouts marked pending by this manager every 120 seconds. The example selects channels with at least 1 USDT in unclaimed charges and includes smaller outstanding amounts in a sweep every 10 minutes. To claim when a payer initiates a withdrawal, the application must also monitor on-chain withdrawal requests. The default channel store is in memory. Pass persistent `storage` to the server scheme to retain unclaimed vouchers across restarts.

For a Nile USDD route, import `BatchSettlementChannelManager` from the same server package and create it with `new BatchSettlementChannelManager({ scheme, facilitator, network: TRON_NILE, receiver: payTo, token: "TGjgvdTWWrybVLaVeFqSyVqJQWjxqRYbaK" })`. Give each manager a channel store scoped to its network, receiver and token so its claim jobs and payouts operate on the same channels.

The payout timer picks up standalone claims made by this manager. Claims bundled into a refund do not set its pending payout flag, and a restart clears the flag. After either event, read `receivers(payTo, token)` on the channel contract. If `totalClaimed > totalSettled`, check any pending payout transaction first. If funds are still due, call `await manager.settle()` for the same receiver and token, confirm the transaction and recheck the totals.

The constructor below uses the receiver authorizer advertised by the Facilitator for claims. To support cooperative refunds, pass `{ receiverAuthorizerSigner }` as the second constructor argument and set the buyer’s `X402_EXPECTED_RECEIVER_AUTHORIZER` to that signer’s address. For an existing channel, the signer must match the `receiverAuthorizer` bound when the channel was opened. If the seller cannot obtain signatures from that authorizer, the payer can use the timed withdrawal described in Section 5.3.

```ts
import { BatchSettlementTronScheme } from "@bankofai/x402-tron/batch-settlement/server";
import { TRON_NILE } from "@bankofai/x402-tron";

const payTo = process.env.TRON_ADDRESS?.trim();
if (!payTo) throw new Error("Set TRON_ADDRESS to the Nile payout address");
const scheme = new BatchSettlementTronScheme(payTo);
resourceServer.register(TRON_NILE, scheme);

const manager = scheme.createChannelManager(facilitator, TRON_NILE);
const sweepIntervalMs = 10 * 60_000;
let nextSweepAt = Date.now() + sweepIntervalMs;
manager.start({
  claimIntervalSecs: 60,
  settleIntervalSecs: 120,
  maxClaimsPerBatch: 100,
  selectClaimChannels(channels, { now }) {
    if (now >= nextSweepAt) {
      nextSweepAt = now + sweepIntervalMs;
      return channels;
    }
    return channels.filter(channel =>
      BigInt(channel.chargedCumulativeAmount) - BigInt(channel.totalClaimed) >= 1_000_000n);
  },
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
