# FAQ & Troubleshooting

When you encounter problems, check here first. Organized by the order you're most likely to encounter them: connection issues (most common), then authentication and keys, on-chain errors, AI behavior issues, and finally some general questions.

---

## Connection Issues

Connection issues usually occur during the initial configuration phase. If your AI client can't recognize the TRON tools, this is likely where the problem is.

### "Failed to connect to MCP server" in your MCP client

First check whether the client connects to the hosted service or launches a local process.

1. **Hosted service.** Select Streamable HTTP in the client and check the URL `https://tron-mcp-server.bankofai.io/mcp`. A direct URL connection requires no local Node.js process. [Official service access](./OfficialServerAccess.md).
2. **Local stdio.** For npm 1.1.7, set `command` to `npx`. For read-only queries, use `["-y", "@bankofai/mcp-server-tron@1.1.7", "--readonly"]` for `args`. Check `node --version` and `npx --version` in the environment that launches the client. For a built v1.1.11 source checkout, use `node` with the absolute path to `build/index.js`. That tag requires Node.js 22.23.4+ (22.x) or 24.22.1+ (24.x). [Stdio configuration by client](./LocalPrivatizedDeployment.md#configuration-notes).
3. **Project configuration.** Open the project where you ran `add-mcp`. [Codex](https://developers.openai.com/codex/config-reference/) skips `.codex/config.toml` in untrusted projects. For [Claude Code](https://code.claude.com/docs/en/mcp), check `claude mcp list` for pending approval of the `.mcp.json` entry. If pending, open `claude` interactively to review it. Cursor reads `.cursor/mcp.json`. To check the saved URL, run `npx --yes add-mcp@2.6.1 list -a codex` in the project. Substitute `claude-code` or `cursor` for other clients.
4. Reconnect the server and call `get_supported_networks` from the client. If the connection fails, use the client’s MCP logs to check which executable it started or which URL it contacted.

### "Connection refused" in HTTP mode

Check the listener on the machine running the server. For the default port, run:

```bash
curl -fsS http://127.0.0.1:3001/health
```

The health response includes `"status": "ok"`. The client’s Streamable HTTP URL is `http://127.0.0.1:3001/mcp`. If another process occupies the port, start the local read-only server on a different port.

```bash
MCP_HOST=127.0.0.1 MCP_PORT=3002 npx -y @bankofai/mcp-server-tron@1.1.7 --http --readonly
```

Use port `3002` in both the health check and the client URL. For a client on another machine, check the server’s listening interface, port and firewall. A client’s `127.0.0.1` points back to that client.

### Why does one query return 404 after I connect? {#query-404}

If `initialize` succeeds and a tool returns `isError: true` with `Request failed with status code 404`, the MCP server received the call. Check the selected `network` and the upstream API used by that tool. `/health` checks the MCP process, and `get_supported_networks` reads a built-in list. Neither checks the upstream API.

On December 17, 2026, the hosted Mainnet service returned 404 for `get_chain_parameters`, `get_events_by_contract_address`, `get_transaction` and `get_contract_info`. On the same connection, `get_block`, `get_transaction_info` and `fetch_contract_abi` worked. For a receipt, pass the transaction ID as `txHash` to `get_transaction_info`. For an ABI, pass `contractAddress` to `fetch_contract_abi`.

For indexed queries on a [self-hosted server](./LocalPrivatizedDeployment.md#mainnet-rpc-override-source-v1111), check that the RPC provider serves the required TronGrid-compatible `/v1` endpoints. For example, contract events use `/v1/contracts/{address}/events`.

### HTTP 413 / 415 or oversized tool arguments

On source v1.1.11, **413** means the JSON body exceeds **1 MiB**; split the request. **415** means the body is compressed; send uncompressed JSON. The MCP SDK also rejects tool arguments exceeding a combined **10,000 array elements and object keys** before the tool handler runs. A large ABI or multicall batch can hit that limit; reduce the batch. These rejections occur before tool execution.

### Why does `cancel_all_unfreeze_v2` fail before signing? {#cancel-unfreeze-error}

With TronWeb 6.5.2, npm 1.1.7, tag `v1.1.11` and the reviewed `main` commit all return `tronWeb.transactionBuilder.cancelAllUnfreezeV2 is not a function` when a wallet is available. The [server](https://github.com/BofAI/mcp-server-tron/blob/510df91abad70b3ab7b68e265fcb66f00ffd1908/src/core/services/staking.ts) calls a method that the SDK exposes as [`cancelUnfreezeBalanceV2`](https://tronweb.network/docu/docs/API%20List/transactionBuilder/cancelUnfreezeBalanceV2/). This error occurs before signing or broadcasting. The pending unstake requests remain in place.

The [TRON cancellation operation](https://developers.tron.network/docs/unstaking) re-stakes all pending amounts and withdraws matured amounts. It does not restore votes lost during unstaking. To withdraw only matured amounts, use `withdraw_expire_unfreeze`.

### Write tools appear but return a wallet error {#write-tools-wallet-error}

In write mode, the server registers transfer and staking tools even if a wallet has yet to be configured. Those tools check for a usable wallet when called. For example, a transfer can return `Error transferring TRX: <reason>`, with the reason supplied by Agent Wallet. [Wallet error messages](#wallet-error-messages).

For signing, the server can read an existing key from the environment or use an Agent Wallet 2.x wallet. Configure the wallet source, restart the local MCP server and call `get_wallet_address` to verify the returned `base58` address. [Local private deployment](./LocalPrivatizedDeployment.md).

:::info
The hosted service, `--readonly` and the default HTTP mode on the reviewed `main` commit all omit write tools. [Check the launch mode](./LocalPrivatizedDeployment.md#unreleased-http-write).
:::

---

## Authentication & Key Issues

### Wallet error messages {#wallet-error-messages}

TRON MCP Server uses [Agent Wallet](../../../Agent-Wallet/Intro.md) for all wallet management. When a write tool (or `get_wallet_address` / `sign_message`) cannot get a wallet, the error text tells you which case you hit:

| Error text | Meaning |
| :--- | :--- |
| `resolve_wallet could not find a wallet source in config or env` | No wallet at all: no password resolves, the wallet directory holds no wallets, and none of `AGENT_WALLET_PRIVATE_KEY`, `TRON_PRIVATE_KEY`, `AGENT_WALLET_MNEMONIC` or `TRON_MNEMONIC` is set. |
| `Password required for local_secure wallets` | The server needs to unlock a `local_secure` wallet and could find neither a saved master password nor `AGENT_WALLET_PASSWORD`. |
| `No active wallet set.` | A password resolved, but the wallet directory holds no wallets. In this case the private-key and mnemonic variables are ignored — create or import a wallet with Agent Wallet, or remove the password so the env-var path is used. |
| `MAC mismatch — wrong password or corrupted file` | The keystore failed its integrity check with the supplied password. A wrong password or a damaged keystore can cause this error. |
| `Wallet not configured.` | Agent Wallet could not even load its configuration — for example a malformed `runtime_secrets.json` or `wallets_config.json`. |
| `Provide only one of AGENT_WALLET_PRIVATE_KEY or AGENT_WALLET_MNEMONIC` | A private key (`AGENT_WALLET_PRIVATE_KEY` or `TRON_PRIVATE_KEY`) and a mnemonic (`AGENT_WALLET_MNEMONIC` or `TRON_MNEMONIC`) are both set and the env-var path is reached, with agent-wallet 2.4.0 — the version locked by source v1.1.11 and also resolved by npm 1.1.7 (`^2.3.0`). The server passes the text through, e.g. `Error transferring TRX: Provide only one of …`, or `Error: Provide only one of …` from `get_wallet_address`. Unset one of the two. |

Agent Wallet 2.4.0 reads the private key from `AGENT_WALLET_PRIVATE_KEY` or its alias `TRON_PRIVATE_KEY`, and the mnemonic from `AGENT_WALLET_MNEMONIC` or its alias `TRON_MNEMONIC`. It reads these env vars only on the env-var path — when no password resolves **and** the wallet directory holds no wallets. Otherwise the variables are silently ignored, and the both-set error above cannot occur.

To resolve the first two:

1. **New wallet.** Follow Path 1 in [local private deployment](./LocalPrivatizedDeployment.md) to create an encrypted 2.x wallet in a separate empty directory.
2. **Existing wallets.** If you start the service from a terminal, enter the master password at the prompt in the same Bash session.
   ```bash
   IFS= read -r -s -p 'Agent Wallet master password: ' AGENT_WALLET_PASSWORD && export AGENT_WALLET_PASSWORD && printf '\n'
   ```
   For a desktop client, supply the wallet directory and password in the server process environment. A saved runtime password in that directory takes precedence.
3. Restart the local MCP server to reload its wallet configuration. If the client launches the server over stdio, restart that connection.

### Why do the wallet ID and address disagree after a failed switch? {#wallet-switch-error}

`select_wallet` saves the new ID before it loads the wallet. If loading fails, `get_wallet_address` can show the new `walletId` alongside the previous wallet’s cached `base58` address. Pause signing for every client of that process. Select a working wallet again, wait for a successful result and check both fields against the intended wallet before resuming.

### "MAC mismatch — wrong password or corrupted file" error

Check that the server’s `AGENT_WALLET_DIR` points to the original 2.x wallet directory (default `~/.agent-wallet`). Agent Wallet 2.4.0 uses a nonempty password from that directory’s `runtime_secrets.json` before consulting `AGENT_WALLET_PASSWORD`. If the saved value is stale and you know the correct password, temporarily rename `runtime_secrets.json` within the protected wallet directory. Supply the correct password using the [Bash example above](#wallet-error-messages), restart the service and verify the address. The renamed file still contains a plaintext password.

Keep the original keystore and its backups. If you lost the master password and have the original private key or mnemonic, follow Path 1 in [local private deployment](./LocalPrivatizedDeployment.md) with a separate empty directory and select the import option. For a mnemonic, use the original derivation profile and account index. Verify that the recovered TRON address matches the original before pointing the service at that directory. A newly generated wallet has its own address. Resetting the wallet cannot recover the original key.

### TronGrid API Key not working

The API Key is configured but requests are still rate-limited — check the following:

1. **Is the variable name correct?** The correct name is `TRONGRID_API_KEY` (not `TRON_API_KEY` or other variants).

2. **Is the Key still active?** Log into [trongrid.io](https://www.trongrid.io/) to confirm your API Key is active.

3. **The server configures the TronGrid API key.** It reads `TRONGRID_API_KEY` from its process environment. Source v1.1.11 sends the upstream `TRON-PRO-API-KEY` header only to official HTTPS TronGrid origins. To use your own quota, set the environment variable on a local or self-hosted instance. In HTTP write mode on `main`, the incoming `Authorization` header authenticates the MCP client. [HTTP write configuration](/McpServer-Skills/MCP/TRONMCPServer/LocalPrivatizedDeployment/#unreleased-http-write).

4. **Check the Mainnet RPC override.** On source v1.1.11, `MCP_MAINNET_RPC_URL` takes precedence over the key. An override to another RPC origin receives no TronGrid credential. Unset the override to restore automatic selection, or configure the intended endpoint in the deployment environment; restart the server after changes. See [network configuration](./LocalPrivatizedDeployment.md#mainnet-rpc-override-source-v1111).

---

## On-Chain Errors

These errors occur during transaction execution and are usually related to on-chain resources or contract logic.

### "Bandwidth not sufficient" error

Use `get_account_resource` on the sender’s network to check Bandwidth limits and usage. Available Bandwidth can include a free allowance and resources from staking or delegation. A shortfall can incur a TRX charge. Call `get_bandwidth_prices` on the same network for the unit price history.

### "Energy not sufficient" error

Interacting with smart contracts (including TRC20 token transfers) requires Energy. If staked Energy is insufficient, TRX is burned to cover the cost; if TRX is also insufficient, the transaction fails.

**How to resolve:**
- For a call with zero attached TRX, pass the target contract, function name, ABI, arguments and the sender’s `ownerAddress` to `estimate_energy`. Read the estimate from `energyUsed`, which includes the penalty. For a call that attaches TRX, simulate with the actual `call_value` in SUN. [Energy estimate fields and simulation limits](./ToolList.md#smart-contracts)
- Stake TRX for Energy: "Stake 500 TRX for Energy"
- `write_contract` has no fee-limit parameter, so make sure the wallet holds enough TRX to burn for the Energy shortfall. Only `deploy_contract` accepts a `feeLimit` (in Sun, default 1,000,000,000 = 1000 TRX), which you can ask the AI to raise for a large deployment

### "Account not found" or "Account not activated"

Check the address format with `validate_address`, then call `get_account` on the selected network. Look for a matching address, converting between hex and Base58 if needed. A result containing only `network` means the solidified node returned no account record. If the result contains `Error`, the lookup failed. In either case `get_balance` can still display zero. The indexed `get_account_info` query can likewise show `address: ""` and `balance_trx: "0"` for an empty account list. [TRON solidified account query](https://developers.tron.network/reference/walletsolidity-getaccount)

To explicitly activate an existing address, call `create_account` on a local write-enabled instance with a configured signer. Supply the target `address` and `network`. It broadcasts a transaction. Pass the returned `txHash` to `get_transaction_info` on the same network to check the execution result.

### Why can I find a transaction while its receipt is `{}`?

`get_transaction` reads from the full node. `get_transaction_info` asks for the solidified receipt. An empty object means that endpoint has no receipt for the supplied ID yet. Keep the original transaction ID, check the network and query the same `txHash` again later. `get_transaction_info_by_id` queries the same endpoint using `value` as its argument. Once the receipt’s `id` matches the transaction, inspect the execution result.

### Transaction shows "REVERT" status

`REVERT` means contract execution was rolled back. Call `get_transaction_info` on the transaction’s network to inspect the receipt and any error message returned by the node.

**How to diagnose:**
1. Have the AI diagnose: "Diagnose why transaction [hash] reverted"
2. Common causes include: insufficient token balance or approval amount, calling a function without the required permission, passing invalid parameters, or a contract-specific business logic condition not met
3. Use `read_contract` to query the contract state and understand what preconditions need to be met

---

## AI Behavior Issues

These issues relate to the behavior of the AI model itself, not bugs in TRON MCP Server.

### AI constructs an invalid address

Start with the full address supplied by the user. Check `isValid` in the result of `validate_address`. The tool calls `TronWeb.isAddress` locally. Its separate `format` label is inferred from the prefix and length, so an invalid address can still be labelled `base58`.

For account state, call `get_account` with the address and the intended `network`, such as `nile`. Confirm the recipient’s address with the recipient.

### AI tries to call a tool that doesn't exist

Reconnect and use MCP’s `tools/list` to see which tools that instance exposes. Read-only instances expose only read tools. The transaction diagnostic `diagnose_transaction` is available through `prompts/list`. [Full capability list](./ToolList.md).

### Responses are slow

Several common causes and solutions:

- **No TronGrid API Key**: Without `TRONGRID_API_KEY` or a Mainnet RPC override, Mainnet requests go to `https://hptg.bankofai.io` on source v1.1.11, and to `https://api.trongrid.io` without a key on npm `1.1.7` (what `npx` runs). Setting a free API Key sends them to `https://api.trongrid.io` under your own quota; on source v1.1.11, `MCP_MAINNET_RPC_URL` must be unset for that automatic selection.
- **Complex multi-tool workflows**: Some operations (like full wallet analysis) require multiple sequential calls — waiting is normal
- **Check the requested network.** Set `network` to the chain that holds the data you need. Switching to a testnet changes the data being queried.
- **Be more specific in prompts**: Reduce the AI's exploratory calls — tell it directly which tool to use and which network to query

---

## General Questions

### What's the difference between Mainnet, Nile, and Shasta?

| Network | Purpose | Real Value | How to Get Tokens |
| :--- | :--- | :--- | :--- |
| **Mainnet** | Production environment | Yes (real TRX) | Buy on exchanges |
| **Nile** | Development testing (recommended) | No (test tokens) | Free from faucet |
| **Shasta** | Development testing | No (test tokens) | Free from faucet |

Always develop and test on Nile first, then execute on Mainnet after confirming everything works.

### Can I use multiple TRON MCP Servers simultaneously?

Yes. Give the hosted read-only service and the local instance different names so the client can select the connection. The tool’s `network` argument selects the chain. `get_account`, `transfer_trx` and `create_account` default to Mainnet when this argument is omitted. Even on an instance named `nile`, pass `"network": "nile"` for these testnet operations.

### How do I update to the latest version?

Query npm’s release tag, then set the package version in your client’s launch arguments. The example below runs the 1.1.7 package covered in this guide.

```bash
npm view @bankofai/mcp-server-tron dist-tags.latest
npx -y @bankofai/mcp-server-tron@1.1.7
```

To follow npm’s release tag, use `@bankofai/mcp-server-tron@latest` as the package argument. After restarting the MCP server, read `result.serverInfo.version` in the `initialize` response. This works on the hosted service at `/mcp` too. If you connect directly to the self-hosted v1.1.11 HTTP server, `GET /` also returns its `version`.

For HTTP writes, follow the [pinned commit and launch instructions](./LocalPrivatizedDeployment.md#unreleased-http-write). The tag `v1.1.11` and the reviewed `main` build both report `1.1.11`. Switching a write-enabled service to this tag removes Bearer token verification.

For a source deployment using stdio or read-only HTTP (`--readonly`), run these commands from the parent directory of `mcp-server-tron` to rebuild the reviewed tag.

```bash
cd mcp-server-tron &&
  git fetch --tags origin &&
  git checkout --detach refs/tags/v1.1.11 &&
  npm ci --include=dev &&
  npm run build
```

### What MCP protocol version is supported?

The protocol version is negotiated by `@modelcontextprotocol/sdk`. Source v1.1.11 depends on `^1.32.2` and locks **1.32.2**; npm 1.1.7 declares `^1.22.0`, so its resolved SDK depends on the installation lockfile. MCP protocol version **2025-11-25** requires SDK 1.24.1 or later — SDK 1.22.0–1.24.0 top out at 2025-06-18. During initialization, SDK 1.32.2 accepts `2025-11-25`, `2025-06-18`, `2025-03-26`, `2024-11-05` and `2024-10-07`. For any other requested version it returns `2025-11-25`. The client must support the negotiated version to continue.

