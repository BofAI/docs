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

For Claude Code, replace `codex` with `claude-code` in the commands. For Cursor, use `cursor`. Run the commands in the project you will open with that client.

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
| Get block 65000000 on mainnet and show its block ID. | Look up a block by height |
| Show the mainnet Energy and Bandwidth unit prices. | Read chain parameters in SUN |
| Convert 41eca9bc828a3005b9a3b909f2cc5c2a54794de05f to Base58. | Returns the Nile USDT contract address `TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf` |
| Show the five most recent confirmed Transfer events for mainnet USDT at TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t, newest first. | Query contract events with `eventName: "Transfer"`, `onlyConfirmed: true`, `limit: 5` and `orderBy: "block_timestamp,desc"`. |
| If the list has an event, look up its transaction receipt on mainnet. | Pass the first event’s `transactionId` as `txHash` to `get_transaction_info`. |

These are just the tip of the iceberg. For the full list of 97 tools and 6 prompt templates (the read-only cloud service exposes the 68 read tools and 4 of the prompts), see [Full Capability List](./ToolList.md).

---

## Next Steps

You've completed your first on-chain interaction. What you do next depends on what you want to do:

- Need transfers, contract calls, or other write operations? → [Local Private Deployment](./LocalPrivatizedDeployment.md)
- Want to explore cloud service connection options? → [Official Cloud Service Access](./OfficialServerAccess.md) (a TronGrid API Key applies to a self-hosted instance via the `TRONGRID_API_KEY` environment variable, not to the hosted service — see [Local Private Deployment](./LocalPrivatizedDeployment.md))
- Want to see the detailed description of all available tools? → [Full Capability List](./ToolList.md)
