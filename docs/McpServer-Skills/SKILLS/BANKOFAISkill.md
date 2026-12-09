# Skill Catalog

You don't need to write code or understand the technical details. Just copy the sample prompts below into your AI chat, hit enter, and the AI takes care of the rest.

:::warning Three Golden Rules
BANK OF AI SKILLS can operate on **real on-chain assets**. Blockchain transactions are **irreversible** — there's no undo button, no customer service rollback.

1. **Never paste your private key into a chat window.** Use [wallet-cli](/wallet-cli/quickstart/) instead (think of it as opening a dedicated "payment account" for your AI — you don't hand over your bank password directly).
2. **Check which network the command supports.** With the `wallet-cli` Skill you can practice transfers and SunSwap V2/V3/V4 liquidity operations on Nile. Its SunSwap swaps and SunPump buys, sells, and launches run only on TRON Mainnet.
3. **Check when confirmation is required.** The `wallet-cli` Skill previews mainnet transfers and DeFi writes and asks you to confirm before executing. On Nile or Shasta, your explicit request can authorize an ordinary transfer in one step. High-risk operations such as account permission changes require confirmation on every network.
:::

---

## Skill Summary

| Skill | What It Does | What Key/Credential Do I Need? |
| :--- | :--- | :--- |
| **wallet-cli** | TRON wallet operations, SunSwap swaps and liquidity, and SunPump trading and launches via `@tron-walletcli/wallet-cli@4.16.0` | For a software account, the agent supplies the signing password via `--password-stdin`. Ledger accounts require confirmation on the device. Watch-only accounts cannot sign. `sunpump launch` runs on the service and needs no local account or password. |
| **sunswap**<br/>installs as `sunswap-dex-trading` | Check prices, get quotes, swap tokens, manage V2/V3/V4 liquidity pools | Read-only: none. Trading: `TRON_PRIVATE_KEY` (or `TRON_MNEMONIC` / `AGENT_WALLET_PASSWORD`); optional `TRON_NETWORK`, `TRONGRID_API_KEY` |
| **sunpump-agent-skill**<br/>installs as `sunpump-meme-token-toolkit` | SunPump meme coins: create tokens with one command (server-side, no wallet), market data/rankings/holders/portfolios, plus buy/sell meme coins (automatically picks the swap route based on whether the token has launched, TRON mainnet only) | Read-only & token creation: none. On-chain buy/sell: `TRON_PRIVATE_KEY` (or `TRON_MNEMONIC` / `AGENT_WALLET_PASSWORD`); optional `TRONGRID_API_KEY`, `SUNPUMP_API_BASE_URL`, and `TRON_NETWORK`, which must be `mainnet` if set |
| **sunperp-skill**<br/>installs as `sunperp-perpetual-futures-trading` | Market data, open/close positions, withdrawals | Public market data needs no key. Account queries, trading and withdrawals require `SUNPERP_ACCESS_KEY` and `SUNPERP_SECRET_KEY`. The full `withdraw` command also uses `TRON_PRIVATE_KEY` to sign the confirmation. |
| **tronscan-skill**<br/>installs as `tronscan-data-lookup` | Look up accounts, transactions, tokens, blocks, network stats | Set `TRONSCAN_API_KEY` to query TronScan directly |
| **usdd-skill**<br/>installs as `usdd-just-protocol` | Mainnet PSM swaps between USDT and USDD, vault queries, and balance checks | PSM, vault, and explicit-address balance queries need no private key. Checking the signing wallet’s balance and running a PSM swap (including `--dry-run`) require `TRON_PRIVATE_KEY`. `TRONGRID_API_KEY` is optional. |

Five Skills have different repository and installed directory names, as shown above. For global installs managed by `npx skills`, run `npx skills@1.7.4 list -g` to see the installed names. For separate client copies, use the destination shown for your client when installation finished. For wallet-cli installed with the dedicated shell script, check the path printed by the script.

### Credentials

Use the [wallet-cli quick start](/wallet-cli/quickstart/) for the official wallet setup. Never paste private keys or passwords into chat. Other skills keep their own requirements: TronScan keys, SunPerp API keys/secrets, and USDD or withdrawal signing settings do not automatically become wallet-cli configuration.

The standalone SunSwap and SunPump Skills use `sun-cli` 1.2.2 with Agent Wallet 2.x. A configured wallet takes precedence over `TRON_PRIVATE_KEY` or `TRON_MNEMONIC`. `AGENT_WALLET_PASSWORD` unlocks a 2.x store. If you also use Agent Wallet 3.x, point the `sun` process at a separate 2.x directory with `AGENT_WALLET_DIR`. A 3.x `wallet_cli` entry is incompatible with the 2.x reader. To use an environment key, point `sun` at an empty directory and leave `AGENT_WALLET_PASSWORD` unset. Run `sun --json wallet address` in the same environment and compare the address with the intended signer before trading.

Obtain a B.AI API key from the [console](https://chat.bankofai.io/key) and store it through wallet-cli's supported configuration workflow; never print or commit credentials.

## Haven't Installed Yet?

Head over to **[Quick Start](./QuickStart.md)** — it takes about 1 minute. Come back here to pick your skills once you're set up.

---

## wallet-cli {#wallet-cli}

The `wallet-cli` Skill uses `@tron-walletcli/wallet-cli@4.16.0` for TRON transfers, staking, resource delegation, SR voting, permissions, contract calls, signing, and chain queries. The agent runs commands with `-o json` and uses the exit code and structured result fields to determine the outcome.

**Read-only queries**

> Check my account balance and staking state on Nile with wallet-cli.

> Did this transaction land on-chain? Check its status with wallet-cli: `<your-tx-id>`

> Show me the schema of the wallet-cli `tx send` command (`--json-schema`).

**Requires your confirmation:**

> Use wallet-cli to send 10 TRX to T... on mainnet.

> Stake 100 TRX for energy — mainnet operations are previewed and wait for your explicit confirmation.

:::tip
wallet-cli is the official wallet and CLI entry point. Other Skills and server integrations may use their own signing implementations; configure each according to its actual dependencies.
:::

:::caution Hard boundaries: passwords and wallet administration
In agent-driven runs, wallet passwords are only accepted via `--password-stdin` from an approved source — the AI never puts a password in command arguments, environment variables, or the chat, and never asks you to paste a password, mnemonic, or private key into the conversation. The root wallet-administration commands `import` / `backup` / `delete` / `change-password` are **human-only by skill policy**: the AI will not run them even if you confirm. This is the skill refusing, not a lock in the CLI — the CLI itself only forces a TTY for `import mnemonic` / `import private-key` / `import keystore` (not `import watch` or `import ledger`), `change-password`, and `delete` without `--yes`, and `backup` even documents a `--password-stdin` form. Any funds-moving operation on mainnet is previewed first and waits for your explicit confirmation.
:::

Use decimal CAIP-2 network IDs in commands and configuration: `tron:728126428` (Mainnet), `tron:3448148188` (Nile), and `tron:2494104990` (Shasta). The CLI accepts `tron:mainnet`, `tron:nile`, and `tron:shasta` as network-selection aliases. Current x402 routes use the same decimal identifiers. [x402 network and token support](/x402/core-concepts/network-and-token-support/).

For DeFi operations, `sunswap swap` and `sunpump buy`, `sell`, and `launch` use TRON Mainnet. SunSwap V2/V3/V4 liquidity can also be tested on Nile. Before a mainnet write, the Skill runs `--dry-run` and asks you to confirm the preview in plain language, including any approvals and the minimum output for a swap. SunPump creates launched tokens through its service and chooses the token owner. [Wallet CLI command reference](/wallet-cli/command-reference/#tron-transaction-execution).

---

## sunswap {#sunswap}

Want to swap tokens, check rates, or manage liquidity on SunSwap? Just tell the AI. This skill is powered by `@sun-protocol/sun-cli` (pinned to 1.2.2; install it yourself with `npm install -g @sun-protocol/sun-cli@1.2.2`) and supports swaps plus V2 AMM, V3 concentrated liquidity, and V4 hooks-enabled pools.

**Read-only queries**

> What's the current price of TRX?

> How much TRX can I get for 100 USDT on SunSwap?

> Run `sun --json pool top-apy --page-size 10` and show the rate field reported for each pool in the top ten.

> List the V3 liquidity positions for this public owner address: `T...`.

For swaps, `sun swap:quote` fetches a route and expected output. `sun --dry-run swap` displays the input parameters and stops before execution. For both standalone SunSwap and SunPump, the assistant must get your confirmation before invoking a write. In `sun-cli` 1.2.2, `--json`, `--output tsv` and `--yes` all skip the interactive prompt.

**Requests that require confirmation**

> Swap 100 TRX for USDT on the SunSwap Nile testnet.

> Add 100 TRX and 15 USDT liquidity to the TRX/USDT pool on SunSwap V2.

> Mint a V3 position: TRX/USDT, fee tier 0.3%, full-range.

> Mint a V4 position with `--create-pool` if the pool doesn't exist yet.

> Collect fee rewards from V3 position #12345.

**Real-world scenarios:**

> Looking for arbitrage? Try: "Is it worth swapping 100 USDT to TRX on SunSwap right now?"

> Compare the reported `totalApr` values for V3 pools on the first page and identify the highest value on that page.

Use `sun --json pool list --protocol V3 --page 1 --page-size 20` for that comparison. In 1.2.2, `pool top-apy` sends only pagination parameters, even when you supply `--protocol V3`. Use the field name returned by the API when reporting a rate.

> Looking to buy the dip? Try: "What's the current price of TRX, and how has this pool's volume moved over the last 7 days?"

:::tip V3 fee tiers & tick alignment
V3 only accepts fee tiers `100`, `500`, `3000`, or `10000` (0.01% / 0.05% / 0.3% / 1%). `--tick-lower` and `--tick-upper` must be multiples of the fee's tick spacing (1 / 10 / 60 / 200). The AI validates these before minting — misaligned ticks would otherwise fail on-chain.
:::

---

## sunpump-agent-skill {#sunpump-agent-skill}

Want to play with meme coins on SunPump? This skill is built on `@sun-protocol/sun-cli` (pinned to 1.2.2; install it yourself with `npm install -g @sun-protocol/sun-cli@1.2.2`) and helps you create meme tokens, check market data, do research, and buy/sell meme coins. Token creation (`sun sunpump launch`) is **server-side — no wallet needed**: provide a name, symbol, description, and logo, and the platform signs and broadcasts the creation transaction for you. For trading, it **picks the trade path automatically**: tokens that haven't created a SunSwap V2 pair yet ("pre-launch") go through `sun sunpump buy/sell`, while tokens that already have a SunSwap V2 pair ("post-launch") use a regular `sun swap` — before placing an order the AI runs `sunpump state` to confirm which path applies. **Every sunpump-agent-skill capability — queries and trading alike — is TRON mainnet only; testnets are not supported.**

**Read-only queries**

> What are the top 10 SunPump meme coins by 24h gain?

> Get the detail for token TXYZ...: price, market cap, 24h volume, holder count.

> Show me the holder distribution for TXYZ... — is it controlled by a few addresses?

> Show wallet T...'s SunPump holdings and last 20 trades.

**Requires your confirmation (the AI shows you the bill first):**

> Launch a meme token on SunPump: name `<your token name>`, symbol `<SYMBOL>`, description `<one sentence>`, logo `<path to your image>`.

> Buy TXYZ... with 10 TRX on SunPump (a token without a SunSwap V2 pair yet).

> Sell 1000 TXYZ... with slippage set to 5%.

> Buy some TXYZ... that already has a SunSwap V2 pair, with 100 TRX and 1% slippage.

**Real scenarios:**

> Looking for hot new coins? "List the top 10 SunPump tokens by 24h volume, then check the holder concentration of the #1."

> Want to snipe a launch? "What's the state of TXYZ... right now? If it's still tradeable on the bonding curve, buy it with 10 TRX." — the AI checks `state` first, quotes, and only places the order after you confirm.

> Want to review your record? "Show me wallet T...'s SunPump holdings and buy history."

:::tip Pre-launch vs post-launch
Check the token with `sun sunpump state`. Both `1 TRADING` and `2 READY_TO_LAUNCH` use the bonding curve and trade through `sun sunpump buy` or `sell`. Once the state is `3 LAUNCHED`, the token has migrated to SunSwap V2 and trades through `sun swap`. Stop before quoting or trading if the result is `0 NOT_EXIST`.
:::

:::caution Meme coins are high-risk
Meme coins are highly volatile and easily manipulated. When the AI shows you token info it also surfaces holder concentration — if the top 5 holders together hold more than 40% of supply, it explicitly warns you of rug-pull risk. Default slippage is 5% on the bonding-curve path (`sunpump buy` / `sell`); once a token has launched and trades through `sun swap`, the default is 0.5%; always review the quote before confirming a buy or sell.
:::

:::tip About token creation (launch)
Creation goes through the SunPump agent endpoint — the platform signs and broadcasts the transaction, so **no wallet is needed**. Name, symbol, and description are required; the Skill asks for a logo image before it launches, because launches without one often fail with the server error `Invoke third part error`. On success the AI reports the new token's contract address and creation tx hash. Like every other SunPump operation, launch is **mainnet only** — the CLI rejects any non-mainnet `--network` before doing anything, even under `--dry-run`.
:::

**sunpump-agent-skill's full functionality (queries and trading) only works on TRON mainnet, not testnets.**

---

## sunperp-skill {#sunperp-skill}

Read the contract’s current leverage with `position.js get_leverage`. To change it, use `position.js set_leverage` and check the resulting leverage before placing the order. The default cap for a requested change is 20x. `order.js place` checks an optional `lever_rate` against that cap but omits it from the order request. Order `volume` is measured in contracts.

`order.js place` prints the exchange response. Check it for an error even if the script exits successfully. Supply and save a unique `client_order_id` before submitting. If the response is lost, look up the order with `order.js info`, its `contract_code` and that same ID before retrying. You can also look up an exact exchange `order_id`. If the exchange returns it as a JSON number above JavaScript’s safe integer range, the script can round it when printing.

By default, opening orders require a stop-loss. The script uses the order price as its reference, or the latest ticker close (`tick.close`) when available. If you omit `sl_trigger_price`, it calculates a trigger 5% below the reference for a buy or 5% above it for a sell, then rounds to two decimal places. For example, a buy at `0.05` produces a trigger of `0.05`. For low-priced contracts, supply a positive trigger that fits the contract’s tick size. Check that it is below the reference for a buy or above it for a sell. With a reference price, the script checks that an explicit trigger is within 25% but accepts a trigger on either side. Reduce-only orders (`reduce_only=1`) skip this check.

**Read-only queries**

> What's the current price, 24h change, and funding rate for BTC-USDT perpetual?

> What's my SunPerp account balance and available margin?

> What open positions do I have? Show entry price, unrealized P&L, and liquidation price.

**Requires your confirmation:**

> Check my BTC-USDT leverage, then show me a market order for one contract long at 10x with a 5% stop-loss. Ask before changing leverage or placing the order.

> List my BTC-USDT positions and show me which sides you would close. Ask me to confirm before closing them.

For a single contract, use `position.js list contract_code=BTC-USDT` first. For each position you confirm, pass its `contract_code`, `margin_mode` and `position_side` to `order.js close`. Use `both` in one-way mode or the specific `long` or `short` side in hedge mode. The separate `order.js close_all` command closes positions across the entire account and ignores any contract filter.

> Show me the destination address, amount and fee for a 10 USDT SunPerp withdrawal before I confirm.

Withdrawals require a SunPerp API key with **Withdraw** permission. Before running `wallet.js withdraw`, confirm the details and check that `TRON_PRIVATE_KEY` is configured. The script submits the application before checking for the signing key. If it reports a missing key after printing a nonce, SunPerp has accepted the application and the script stopped before confirmation.

For separate signing, `wallet.js apply` returns the nonce, content to sign, and expiry. `wallet.js confirm` takes the nonce and signature. Both commands can exit `0` when the exchange returns a JSON error with HTTP 200. Check `status` and `error-code` before using the result or reporting success.

**Real-world scenarios:**

> Stuck in a bad position? Try: "What's BTC's funding rate right now — should I go long or short?"

> Want to manage risk? Try: "Lower my BTC-USDT leverage to 5x, then open a small BTC-USDT long with a 3% stop-loss." (a stop-loss is set when the position is opened; the Skill has no command to change the stop-loss of an existing position)

> Want the big picture? Try: "List all available perpetual contracts, sorted by 24h volume."

---

## tronscan-skill {#tronscan-skill}

The bundled scripts look up accounts, transactions, tokens, blocks and statistics on TRON Mainnet. They use the BofAI proxy by default or the configured TronScan API host when `TRONSCAN_API_KEY` is set. Neither `TRON_NETWORK` nor `--network` switches these scripts to a testnet.

> Look up the full account info and holdings for address TDqSq...xxxxx.

> Show me the details of this transaction: abc123...

> Show the top 10 TRC20 tokens by market cap.

> Give me a TRON network overview: current TPS, Super Representatives, total accounts.

For outgoing USDT transfers, set your own `TRONSCAN_API_KEY` in the shell that runs the script. The keyless proxy currently returns HTTP 404 for this endpoint. Set `ADDRESS` to the sender’s public Mainnet address and run the command from the `tronscan-data-lookup` directory. The script passes `--direction` directly to TronScan’s `/api/transfer/trc20`. Use `1` for outgoing transfers (`from` matches the address) and `2` for incoming transfers (`to` matches). [TronScan API reference](https://docs.tronscan.org/en/api/wallet/transfer-trc20)

```bash
node scripts/transfer.js --trc20 "$ADDRESS" --direction 1 \
  --token TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t --limit 20 --start 0
```

**Real-world scenarios:**

> Found a new token and want to check if it's legit? "Check the holder distribution and contract verification for token TXX..."

> Which outgoing USDT transfers from this address exceeded 100,000 USDT in the last 24 hours?

Set `--start_timestamp` and `--end_timestamp` in milliseconds. Page through the results with `--start`, keeping `start + limit` at or below 10,000. Split busier time windows into shorter intervals. For amounts above 100,000 USDT, compare the raw `amount` as an integer against `100000000000` using a strict greater-than comparison.

> Verifying a transfer? "Did this transaction actually succeed: abc123...?"

---

## usdd-skill {#usdd-skill}

The Skill ships with TRON mainnet contract addresses for the Peg Stability Module (PSM) and USDD vaults. It can query balances and vaults and swap USDT and USDD through the PSM. The default network is `mainnet`.

**Read-only queries**

> Show the current PSM fees, available USDT reserves, and total USDD supply.

> Check the USDD, USDT, and JST balances for this address.

> List the on-chain debt and debt ceiling for each vault type. What stability fee is configured for TRX-A?

> Show the collateral, debt, and collateralization ratio calculated with the Vat’s `spot` value for CDP #42.

`balance.js` queries each token separately. If a read fails, that entry contains `balance: "0"` and an `error`. Check each entry for `error` before totaling holdings and treat a failed read as an unknown balance.

`psm-info.js` reads the `tin` and `tout` fees from the contract. `vault-info.js` reads debt and debt ceilings on-chain and takes `stability_fee_pct` from the bundled `resources/usdd_contracts.json`. Vault operations are read-only.

Check each entry in `vaults` for `error` before reporting total debt. If only some reads succeed, report their subtotal and name the missing vaults. If every read fails, report the total as unknown even if the command exits successfully. For a single CDP, pass a positive decimal integer within JavaScript’s safe integer range to `--cdp`. For example, `42x` silently looks up CDP 42.

**Swap preview and execution**

> Preview selling 1000 USDT for USDD and show whether it needs an approval.

> I want to receive 500 USDT. Check PSM fees and reserves, then preview buying that amount with USDD.

For `psm-swap.js sell 1000`, the amount is **USDT to spend**. For `buy 500`, it is **USDT to receive**. Add `--dry-run` to check the balance and allowance. An insufficient balance returns `status: "failed"`. The preview assumes parity and excludes PSM fees. Check available USDT reserves before a buy.

Use a positive amount with at most six decimal places for either direction. `amount_usdt` echoes the input, while the USDT amount sent to the PSM is truncated to six decimals. For example, `1.2345678` is displayed as entered but the contract argument is `1234567` atomic units. On a buy, the balance and allowance checks use the input at USDD precision, so extra digits can also affect the preview.

If the allowance is insufficient, the script submits a `MaxUint256` approval to GemJoin for USDT on a sell, or to the PSM for USDD on a buy. It logs the approval ID to stderr as `Approval tx:` and waits for the allowance before sending the swap. If the wait or the subsequent swap fails, stdout can contain only `error`. Use the logged approval ID to check its receipt and current allowance before retrying. When the swap is submitted, use `tx_id` from the `status: "submitted"` result to check the swap receipt and the amount received.

---

## Recommended Learning Path

**Start with a read-only query.** Look up an account or transaction with the TronScan Skill, or get a price or quote with the SunSwap Skill. These queries work without wallet credentials.

**Next — practice with play money:** Configure the sunswap skill's own wallet credentials (see [sunswap](#sunswap)), then test swaps and liquidity operations on the Nile testnet. For TRX/token transfers and staking, set up [wallet-cli](/wallet-cli/quickstart/) — its accounts are not shared with sunswap. Confirm the AI behaves exactly as expected.

**Then — mainnet with small amounts:** Run the full flow with a small amount of real funds to make sure everything works.

**Finally — daily use:** Run your regular operations, adjust parameters, and combine skills as needed.

---

## Next Steps

- Want to understand how skills work under the hood? → [What Are Skills?](./Intro.md)
- Running into issues? → [FAQ](./Faq.md)
- Using OpenClaw Extension? → [OpenClaw Extension Documentation](../../Openclaw-extension/Intro.md)
