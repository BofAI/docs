# Quick Start

The [official TRON MCP service](./OfficialServerAccess.md) lets you query the blockchain with a public address or transaction ID. No wallet or API key is needed.

## Prerequisites

Use a client that supports remote MCP over Streamable HTTP. The command-line setup below also uses Node.js and `npx`.

## Install

If your client supports remote MCP URLs, enter `https://tron-mcp-server.bankofai.io/mcp` in its MCP settings and continue to the query below. To set up a project with `add-mcp`, give the following request to an assistant with shell access. This example targets Codex.

```text
In this project, run npx --yes add-mcp@2.6.1 list -a codex.
If https://tron-mcp-server.bankofai.io/mcp is already registered, show its entry.
For a new entry use the command below. If tron-mcp-server is taken, append --name with an unused name before running it.
npx --yes add-mcp@2.6.1 https://tron-mcp-server.bankofai.io/mcp -a codex -y
List the Codex servers again and show the saved name and URL.
```

For Claude Code, replace `codex` with `claude-code` in the commands. For Cursor, use `cursor`. Run the commands in the project you will open with that client. If the installer lists the server but the client does not, check [project trust and approval](./FAQ.md#failed-to-connect-to-mcp-server-in-your-mcp-client).

## Test It Out

Enter this prompt in the chat:

```text
Use get_chain_info on TRON mainnet and show the current block height and RPC URL.
```

A successful response includes `network: "mainnet"`, a decimal string in `blockNumber`, and the node’s `rpcUrl`. This query works without a wallet or an account address.

:::info Cloud service capabilities
The cloud service supports public queries, including read-only contract calls. To sign a transfer or submit a contract write, configure a signer in a [local deployment](./LocalPrivatizedDeployment.md).
:::

---

## Continue Exploring

Once connected, try a few more prompts to get a feel for what TRON MCP Server can do:

| Try saying | What it does |
| :--- | :--- |
| Get mainnet block 3000000 and show its block ID. | Call `get_block` with `blockIdentifier: "3000000"` and `network: "mainnet"`. Read `blockID`. |
| Look up the receipt of the first transaction in that block. | Pass `transactions[0].txID` as `txHash` to `get_transaction_info` on mainnet. Check that the receipt’s `id` matches. |
| Convert 41eca9bc828a3005b9a3b909f2cc5c2a54794de05f to Base58. | Returns the Nile USDT contract address `TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf` |
| Show the ABI of mainnet USDT at TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t. | Pass the address as `contractAddress` to `fetch_contract_abi` and inspect `abi`. |
| Which networks does this server support? | Call `get_supported_networks` without arguments. |

If a query returns `404` after you connect, see [Troubleshoot individual queries](./FAQ.md#query-404).

These are just the tip of the iceberg. For the full list of 97 tools and 6 prompt templates (the read-only cloud service exposes the 68 read tools and 4 of the prompts), see [Full Capability List](./ToolList.md).

---

## Next Steps

You've completed your first on-chain interaction. What you do next depends on what you want to do:

- Need transfers, contract calls, or other write operations? → [Local Private Deployment](./LocalPrivatizedDeployment.md)
- Want to explore cloud service connection options? → [Official Cloud Service Access](./OfficialServerAccess.md) (a TronGrid API Key applies to a self-hosted instance via the `TRONGRID_API_KEY` environment variable, not to the hosted service — see [Local Private Deployment](./LocalPrivatizedDeployment.md))
- Want to see the detailed description of all available tools? → [Full Capability List](./ToolList.md)
