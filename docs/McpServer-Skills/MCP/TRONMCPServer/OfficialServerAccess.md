# Official Cloud Service Access

## What is the Official Cloud Service?

The official cloud service is a TRON MCP Server instance hosted by **BANK OF AI**, providing AI clients with **read-only query capabilities for the TRON blockchain**.

In the traditional approach, if you want an AI assistant to read on-chain data, you typically need to:

- Install Node.js and related dependencies locally
- Clone the repository and complete the build
- Configure environment variables and network parameters
- Maintain server version updates yourself

This is far too much overhead for users who simply want to check a balance.

**The core purpose of the official cloud service is to handle all of this infrastructure for you.** You only need to add a single service URL to your AI client's configuration to start interacting with the TRON blockchain.

### Key Advantages

**1. Public queries work without a signing wallet**

To look up balances, transactions, or contract state, supply the public identifier. The server also classifies `generate_account` as read-only because it generates a new keypair offline. That tool returns the new private key to the MCP client. For a signing wallet, use the wallet setup in [Local Private Deployment](./LocalPrivatizedDeployment.md).

**2. Official maintenance and continuous updates**

The cloud service is maintained by the official team. To check the deployed version, connect your MCP client to `https://tron-mcp-server.bankofai.io/mcp` and read `result.serverInfo.version` in the response to `initialize`. For a health check, send `GET /health` to the same host. Maintenance includes:

- Updates with new tools and features
- Adaptations for underlying TRON network upgrades
- Continuous performance and stability improvements

You don't need to worry about version numbers or manually run `npm install` or rebuild.

**3. Covers the vast majority of real-world use cases**

Use the cloud service to look up a block, check a transaction receipt or fetch a contract ABI. The [Quick Start](./QuickStart.md) includes examples you can try without a wallet.

> `tools/list` shows which tools the service registers. A query also depends on the selected network’s RPC or indexer. [Troubleshoot a query that returns 404](./FAQ.md#query-404).

:::warning Important
The official cloud service only provides **read-only access**. It does **not support** transfers, contract writes, staking, or any other write operations. For full functionality, please use [Local Private Deployment](./LocalPrivatizedDeployment.md).
:::

---

## How to Connect

If your client accepts a remote MCP URL, enter `https://tron-mcp-server.bankofai.io/mcp` in its MCP settings using Streamable HTTP. The following project setup examples use `add-mcp` 2.6.1 with Node.js and `npx`.

### Method 1: Conversational Install (Easiest)

Give the following request to your assistant in the intended project.

```text
In this project, run npx --yes add-mcp@2.6.1 list -a codex.
If https://tron-mcp-server.bankofai.io/mcp is already registered, show its entry.
For a new entry use the command below. If tron-mcp-server is taken, append --name with an unused name before running it.
npx --yes add-mcp@2.6.1 https://tron-mcp-server.bankofai.io/mcp -a codex -y
List the Codex servers again and show the saved name and URL.
```

For Claude Code, replace `codex` with `claude-code` in the commands. For Cursor, use `cursor`. Run the commands in the project you will open with that client.

### Method 2: Quick Auto-Install (Command Line)

First run `npx --yes add-mcp@2.6.1 list -a codex` in the project. The install command below replaces the entire `tron-mcp-server` entry if that name already exists, including a local launch command or custom headers. Reuse an existing entry for this URL. To keep a different server under that name, add `--name tron-cloud` to the install command after checking that `tron-cloud` is free.

```bash
npx --yes add-mcp@2.6.1 https://tron-mcp-server.bankofai.io/mcp -a codex -y
npx --yes add-mcp@2.6.1 list -a codex
```

The `-a` option selects the target client explicitly. With only `-y`, the installer detects project markers and can select multiple clients. In a project with no markers it considers all clients with project configuration support. The following paths are relative to the directory where you run the command.

| Target client | Agent ID for `-a` | Project configuration |
| --- | --- | --- |
| Codex | `codex` | `.codex/config.toml` |
| Claude Code | `claude-code` | `.mcp.json` |
| Cursor | `cursor` | `.cursor/mcp.json` |

The list command reads the configuration. Open or reload the project in the selected client and run the query below to test the connection.

When installing to several clients, check the result for each one. An `Installed with errors` summary and exit code 1 can follow a successful write to one client. List the servers for each target, fix the failed configuration and retry only that client with `-a`.

### Method 3: Interactive Install (Most Control)

Run the installer in a terminal to select the clients and review the configuration before saving.

```bash
npx --yes add-mcp@2.6.1 https://tron-mcp-server.bankofai.io/mcp
```

:::tip
This guide demonstrates the installation process using terminal commands as an example.
:::

#### Installation Walkthrough

The installer will guide you through a few steps — just follow along:

**1️⃣ Identify the service source**

The installer automatically detects the remote MCP service URL and generates a server name:

```
◇  Source: https://tron-mcp-server.bankofai.io/mcp (remote)
│
●  Server name: tron-mcp-server
```

**2️⃣ Choose which AI tools to install to**

The installer detects AI tools from marker folders and files in the current directory (such as `.claude`, `.cursor`, `.vscode` or `.mcp.json`), for example Claude Code or Cursor. Use Space to select the ones you want:

```
◇  Detected 1 agent
│
◇  Select agents to install to
│  Claude Code
```

**3️⃣ Confirm installation details**

If every tool you selected supports both project and global config, the installer first asks **Installation scope** (`Project` / `Global`); the summary below is for `Project`. It then displays an installation summary. Review it and select `Yes` to proceed:

```
◇  Installation Summary ────╮
│                           │
│  Server: tron-mcp-server  │
│  Type: remote             │
│  Scope: Project           │
│  Agents: Claude Code      │
│                           │
├───────────────────────────╯
│
◇  Proceed with installation?
│  Yes
```

**4️⃣ Installation complete!**

When you see output like this, TRON MCP Server has been successfully installed to your selected AI tools:

```
◇  Installation complete
│
◇  Installed to 1 agent ──────────────────╮
│                                         │
│  ✓ Claude Code: ~/my-project/.mcp.json  │
│                                         │
├─────────────────────────────────────────╯
│
└  Done!
```

The installer has saved the configuration. Reopen the project in your client, check [project trust and server approval](./FAQ.md#failed-to-connect-to-mcp-server-in-your-mcp-client), then test the connection below.

---

## Verify Connection

Once connected, you can test by asking your AI Agent the following question:

```
Query the current block height of TRON mainnet
```

If you receive a normal response (e.g., showing the current block height), the connection is working.

If you encounter issues, please check [FAQ](./FAQ.md) for troubleshooting.

---

## Available Capabilities

The cloud service registers 68 read tools. The table groups them by purpose.

| Category | Example Capabilities |
| :--- | :--- |
| Balance Queries | Query an address’s TRX balance, check a specific TRC20 balance, or list the TRC20 balances returned by TronGrid |
| Transaction Queries | Look up transaction details, receipts, resource consumption |
| Block Data | Query by block number, by hash, latest block, batch queries |
| Account Info | Account details, resources, delegation info, bandwidth/energy |
| Smart Contract Reading | Call view/pure functions, get ABI, contract metadata |
| Event Queries | Query events by transaction, contract, block number |
| Network Status | Chain info, resource prices, supported networks |
| Governance | List Super Representatives, proposals, reward queries |
| Address Utilities | Format conversion, address validation |

For the Full Capability List, please refer to [Full Capability List](./ToolList.md).

---

## Next Steps

- Need transfers, staking, or contract writes? → [Local Private Deployment](./LocalPrivatizedDeployment.md)
- Want the detailed description of all 97 tools? → [Full Capability List](./ToolList.md)
