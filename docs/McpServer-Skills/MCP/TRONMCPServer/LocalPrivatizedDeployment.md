# Local Private Deployment

:::info Source and npm versions
The npm examples on this page pin **1.1.7**. Option B builds the **v1.1.11** source tag, which includes the Mainnet RPC override, dependency overrides, input limits and Docker changes described below.
:::

## What is Local Private Deployment?

A local TRON MCP Server can serve read-only queries. To send transfers, stake TRX, or write to contracts, enable write tools and configure a signing wallet for the server process. The [official cloud service](./OfficialServerAccess.md) provides read-only queries.

On `main`, stdio registers write tools by default and accepts `--readonly` for queries only. Streamable HTTP starts read-only. To enable HTTP writes on that revision, set `MCP_HTTP_WRITE_TOKEN`, start with `--allow-write`, and send the matching Bearer token with each `POST /mcp`. [Version-specific HTTP write instructions](#unreleased-http-write).

With `local_secure` or a key supplied through the environment, Agent Wallet signs locally. Agent Wallet 2.4.0 also supports existing Privy wallets with chain type `tron`. In that setup the server sends the transaction digest to Privy for signing, then broadcasts the signed transaction to TRON. [Privy setup for Agent Wallet 2.4.0](https://github.com/BofAI/agent-wallet/blob/v2.4.0/doc/how-to-add-privy-wallet.md).

### What Can Local Deployment Do?

With write tools enabled, a local deployment supports the following operations.

- **Transfers**: Send TRX and TRC20 tokens
- **Smart Contracts**: Deploy new contracts, call state-changing functions, manage contract settings
- **Staking & Delegation**: Freeze TRX for energy/bandwidth, delegate resources to other addresses
- **Governance**: Vote for Super Representatives, create and approve proposals
- **Wallet Management**: Multi-wallet switching, message signing, account permission updates
- **Transaction Construction**: Create unsigned transactions, broadcast signed transactions

Of course, all read-only query capabilities are also fully retained.

---

## Before You Start

### Environment Requirements

| Requirement | Description |
| :--- | :--- |
| **Node.js** | Source v1.1.11 requires **22.23.4+ (22.x) or 24.22.1+ (24.x)** ([download](https://nodejs.org/)); 20.x, 23.x, 25.x, and 26.x are outside its declared range. npm 1.1.7 declares `>=20`, but use the supported 22.x/24.x security baseline for either route. |
| **TronGrid API Key** | Optional but recommended ([apply here](https://www.trongrid.io/)) |

Verify your Node.js version:

```bash
node --version  # recommended: v22.23.4+ or v24.22.1+
```

The source checkout declares these versions in `package.json` under `engines`. npm normally warns about an unsupported version (`EBADENGINE`). With `engine-strict` enabled, installation can fail.

### Security Principles

Before configuring your wallet, make sure to understand the following security principles:

:::danger Security Warning
**Never** save private keys or mnemonic phrases directly in MCP configuration files. These files are often unencrypted and could be accidentally shared or committed to Git. Always use system environment variables or encrypted wallets.
:::

---
## Installation Steps
### Step 1: Configure Wallet

For read-only chain queries, continue to Step 2. To use tools that sign transactions, configure [Agent Wallet](../../../Agent-Wallet/Intro.md) for the server process. Those tools resolve the wallet when called. [Wallet troubleshooting](./FAQ.md#write-tools-wallet-error).

#### Agent Wallet

| Agent Wallet setup | How the server gets signing credentials |
| :--- | :--- |
| Path 1 · `local_secure` | Agent Wallet decrypts the key when it loads the wallet. Even in read-only mode, `get_wallet_address` needs the master password for an encrypted wallet. Public chain queries need no password. |
| Path 2 · Environment variables | Agent Wallet reads a plaintext private key or mnemonic from the server process environment. Anyone who can read that value has the signing secret. This provider uses a single active wallet. |

> TRON MCP Server depends on Agent Wallet **2.x** (source v1.1.11: `@bankofai/agent-wallet ^2.4.0`, locked to 2.4.0; npm 1.1.7: `^2.3.0`). The [Agent-Wallet documentation](../../../Agent-Wallet/Intro.md) describes 3.x, which this server does not use yet — follow the 2.x commands on this page.

#### Path 1: Generate a New Wallet (Recommended for New Users)

Choose an empty directory for a new MCP wallet. Run the commands below, set a master password and select the option to generate a wallet. The command runs Agent Wallet 2.4.0 through `npx` and can coexist with an installed 3.x CLI.

```bash
export AGENT_WALLET_DIR="$HOME/.agent-wallet-tron-mcp"
npx --yes @bankofai/agent-wallet@2.4.0 start local_secure --save-runtime-secrets
```

`--save-runtime-secrets` stores the master password in plaintext in `runtime_secrets.json` in the selected directory. To supply the password only to the running process, omit that flag at setup and provide `AGENT_WALLET_PASSWORD` in the server environment. [Enter the password in Bash](./FAQ.md#wallet-error-messages).

If you already have an encrypted 2.x wallet, use its existing directory and master password. The server process must use the same `AGENT_WALLET_DIR`. When launching from a desktop client, put the absolute directory path in the server configuration’s `env`. After restarting the server, call `get_wallet_address` and check that `base58` matches the expected address before using a signing tool.

#### Path 2: Use an existing key from the environment {#path-2-import-an-existing-private-key}

Agent Wallet 2.4.0 checks the server’s `AGENT_WALLET_DIR` first. It uses environment keys only if that directory contains no configured wallets and neither `runtime_secrets.json` nor `AGENT_WALLET_PASSWORD` supplies a nonempty password. To use a different wallet source, give the server a separate empty directory and leave the password unset.

Set either `AGENT_WALLET_PRIVATE_KEY` (alias `TRON_PRIVATE_KEY`) or `AGENT_WALLET_MNEMONIC` (alias `TRON_MNEMONIC`). For a mnemonic, the server uses TRON derivation with account index `0` by default. For another index, set `AGENT_WALLET_MNEMONIC_ACCOUNT_INDEX` (alias `TRON_ACCOUNT_INDEX`) to a nonnegative integer. Restart the server and check `get_wallet_address` before signing.

Run this line in the Bash session that will start the service. Wait for the prompt, then paste the private key and press Enter. Bash hides the input and keeps the key out of command history.

```bash
IFS= read -r -s -p 'Private key: ' AGENT_WALLET_PRIVATE_KEY && export AGENT_WALLET_PRIVATE_KEY && printf '\n'
```

:::tip
Verify only whether the variable is present; never print its value. For persistent storage, use the encrypted Agent Wallet setup in Path 1 instead of writing private keys into shell startup files.

```bash
node -e 'console.log(Boolean(process.env.AGENT_WALLET_PRIVATE_KEY))'
```
:::

---

### Step 2: Configure Network (Optional)

#### TronGrid API Key

On source v1.1.11, the API Key decides the default Mainnet endpoint when `MCP_MAINNET_RPC_URL` is unset. For frequent on-chain queries, it is recommended to configure a free TronGrid API Key:

```bash
# Run in the Bash session that will start the service.
IFS= read -r -s -p 'TronGrid API key: ' TRONGRID_API_KEY && export TRONGRID_API_KEY && printf '\n'
```

Register for free at [trongrid.io](https://www.trongrid.io/). Without a Mainnet RPC override, the defaults are:

| Network | `TRONGRID_API_KEY` set | `TRONGRID_API_KEY` not set |
| :--- | :--- | :--- |
| **Mainnet** | `https://api.trongrid.io`, with your key sent as `TRON-PRO-API-KEY` (your own quota) | Source v1.1.11: falls back to `https://hptg.bankofai.io`. npm `1.1.7` (what `npx` runs): `https://api.trongrid.io` without a key |
| **Nile** | `https://nile.trongrid.io` (key header also sent) | `https://nile.trongrid.io` |
| **Shasta** | `https://api.shasta.trongrid.io` (key header also sent) | `https://api.shasta.trongrid.io` |

Without a key, requests to TronGrid share its public rate limits. If a query fails, check that the selected endpoint supports the required API. [Troubleshoot a 404 response](./FAQ.md#query-404).

#### Mainnet RPC Override (Source v1.1.11)

Set `MCP_MAINNET_RPC_URL` in the server's deployment environment to override all three Mainnet RPC hosts: full node, solidity node, and event server. It takes precedence over `TRONGRID_API_KEY`, applies to `mainnet`, `tron`, and `trx`, and leaves Nile and Shasta unchanged. It cannot be set through MCP tool arguments.

For example, a test deployment can explicitly use this Mainnet RPC:

```bash
export MCP_MAINNET_RPC_URL="https://tg.ops.sunpump.xyz"
```

Choose an endpoint that serves Mainnet. `get_chain_info` derives the chain ID from the network name. For indexed data, the endpoint must also serve the relevant TronGrid APIs, including `/v1/accounts/{address}/transactions` for account history and `/v1/contracts/{address}/events` for contract events.

Leave the variable unset to use the defaults above. Use an absolute HTTP or HTTPS URL without credentials, a query string, or a fragment. A base path is allowed. Restart the server after changing the setting because RPC clients are cached. For Docker, set it in `.env.docker` or pass `-e MCP_MAINNET_RPC_URL=https://tg.ops.sunpump.xyz` to `docker run`.

Source v1.1.11 attaches `TRON-PRO-API-KEY` only when the configured RPC URL has an official HTTPS TronGrid origin (`https://api.trongrid.io`, `https://nile.trongrid.io`, or `https://api.shasta.trongrid.io`). Other RPC origins receive no TronGrid key, even if `TRONGRID_API_KEY` is set.


---

### Step 3: Local Private Deployment

Use Option B for the reviewed v1.1.11 source and its security updates. Option A runs the older published npm package.

#### Option A: Run the published package with npx

Use the following command as the client’s stdio launcher to run npm 1.1.7. [Client configuration](#configuration-notes).

```bash
npx -y @bankofai/mcp-server-tron@1.1.7
```

#### Option B: Clone from Source

Run these commands together from the parent directory. The build and the HTTP launch script need development dependencies (`typescript` and `tsx`), even when `NODE_ENV=production`.

```bash
git clone --branch v1.1.11 --depth 1 https://github.com/BofAI/mcp-server-tron.git &&
  cd mcp-server-tron &&
  npm ci --include=dev &&
  npm run build
```

Source v1.1.11 pins **TronWeb 6.5.2**, uses MCP SDK **^1.32.2** and Zod **^4.6.7**, and keeps Agent Wallet on **2.x**. Its root overrides patch TronWeb's Axios and force Agent Wallet's parser onto the server's Zod 4; preserve `package-lock.json` and the overrides. The npm 1.1.7 package does not include these source-project overrides.

#### Option C: Run in HTTP Mode

Start the server in read-only HTTP mode, then connect your MCP client to its HTTP endpoint. The published npm package accepts both flags in one command.

```bash
MCP_HOST=127.0.0.1 npx -y @bankofai/mcp-server-tron@1.1.7 --http --readonly
```

:::caution `-h` starts HTTP mode — it does not print help
The launcher treats `-h` as the short alias for `--http`, and `-r` as the short alias for `--readonly`. There is no help flag; typing `-h` starts the HTTP server.
:::

From a source checkout (Option B) you can use the script instead:

```bash
MCP_HOST=127.0.0.1 npm run start:http -- --readonly
```

Connect to `http://127.0.0.1:3001/mcp`. Both examples bind to loopback. The server uses stateless Streamable HTTP, returns `405` for `GET` and `DELETE` on `/mcp` and serves server information at `GET /`. Keep `--readonly` on npm 1.1.7 and source tag v1.1.11. Without it, both register write tools by default and accept requests without a Bearer token.

In source v1.1.11, HTTP accepts **uncompressed JSON up to 1 MiB**. Compressed request bodies return **415**; oversized bodies return **413**. In both stdio and HTTP modes, tool arguments have a combined limit of **10,000 array elements and object keys**, checked before schema validation. These are source v1.1.11 limits, not guarantees for npm 1.1.7 or an unverified hosted deployment.

You can customize the port and host via environment variables:

```bash
export MCP_PORT=3001      # default: 3001
export MCP_HOST=127.0.0.1   # default: 0.0.0.0
```

`npx` and `npm run start:http` write to the process’s stdout and stderr. The logging wrappers read `MCP_LOG_DIR`. The source checkout’s `start.sh` uses it for PM2 logs (default `./logs`), and the Docker entrypoint uses it for container logs (default `/app/logs`).

##### HTTP write mode on `main` {#unreleased-http-write}

The [HTTP write changes in PR #21](https://github.com/BofAI/mcp-server-tron/pull/21) are on `main`. The commit below and tag `v1.1.11` both report `1.1.11` in `initialize` and `GET /`. Check the Git commit to identify the build.

npm 1.1.7 and the `v1.1.11` checkout from Option B ignore `--allow-write` and `MCP_HTTP_WRITE_TOKEN`. To use authenticated HTTP writes, check out the pinned commit in a separate directory.

```bash
git clone https://github.com/BofAI/mcp-server-tron.git mcp-server-tron-write &&
  cd mcp-server-tron-write &&
  git checkout --detach 510df91abad70b3ab7b68e265fcb66f00ffd1908 &&
  npm ci --include=dev
```

Set `MCP_HTTP_WRITE_TOKEN` in the service environment to a high-entropy random string. The server accepts only letters A–Z and a–z, digits and the characters `._~+/=-`. Run both lines together in the new checkout. The revision check stops startup if the checkout is at a different commit.

```bash
test "$(git rev-parse --verify HEAD)" = 510df91abad70b3ab7b68e265fcb66f00ffd1908 &&
  MCP_HOST=127.0.0.1 npm run start:http -- --allow-write
```

This example binds the service to loopback. For remote clients, run an HTTPS reverse proxy on the same host and forward the client's `Authorization: Bearer <token>` header to the service on each `POST /mcp`. With a missing or incorrect token, a valid MCP POST receives HTTP `401`. The service refuses to start write mode without a valid token. `--readonly` or `-r` takes precedence over `--allow-write`.

A successful `select_wallet` changes the signing wallet for every client of the process. Agent Wallet 2.4.0 also saves the selection in `wallets_config.json`. To keep wallets independent, run separate processes with distinct `AGENT_WALLET_DIR` paths.

The Debian 13 Distroless image built from this commit also starts HTTP in read-only mode. It runs as UID/GID `1000:1000`, omits npm from the runtime, and keeps `/app/logs` writable for the service. [Reviewed MCP source](https://github.com/BofAI/mcp-server-tron/tree/510df91abad70b3ab7b68e265fcb66f00ffd1908).

#### Option D: Docker Deployment

Both Docker entrypoints enforce **read-only HTTP**. In v1.1.11, `docker-start.sh` passes `--readonly` directly. On the commit above, the shell script starts `docker-start.cjs`, which supplies the same flag.

Create `.env.docker` in a text editor, replace the placeholder with your TronGrid key, and exclude the file from version control.

```dotenv
TRONGRID_API_KEY=your-key-here
```

```bash
# Build the image (requires the source checkout from Option B —
#    the Dockerfile is not part of the published npm package)
docker build -t mcp-server-tron .

mkdir -p logs
# Ensure the host logs directory is writable by UID/GID 1000:1000.

# Run the container with --env-file
docker run -d \
  -p 127.0.0.1:3001:3001 \
  -v "$(pwd)/logs:/app/logs" \
  --env-file .env.docker \
  mcp-server-tron
```

:::warning
Use `--env-file` with a file excluded from version control (add `.env.docker` to `.gitignore`) to keep literal keys out of shell commands. Docker administrators can still inspect container environment variables; an env file does not hide them from `docker inspect`.
:::

The v1.1.11 image runs as **`node` (UID/GID 1000:1000)**. Application files are root-owned; within `/app`, only `/app/logs` is writable by the service. A bind mount replaces the image directory permissions, so prepare host log-directory ownership before starting. Do not mount host credential directories or the Docker socket; host log collectors must avoid following links into credential files.

Check the HTTP service at `http://127.0.0.1:3001/health`. In the mounted `logs/` directory, the v1.1.11 entrypoint appends stdout to `mcp-server-tron-YYYY-MM-DD-combined.log` and stderr to `mcp-server-tron-YYYY-MM-DD-error.log`. Both filenames use the date when the container starts. After midnight, look for new entries in those same files until the next restart.

:::tip
The Docker image is designed for read-only deployments. For local write operations such as transfers or staking, use stdio with Option A or B and a configured Agent Wallet.
:::

#### Configuration Notes

These project configurations launch npm 1.1.7 (Option A) over stdio with read-only tools. Add the `tron-local` entry alongside your existing servers.

**Codex** uses the project’s `.codex/config.toml`.

```toml
[mcp_servers.tron-local]
command = "npx"
args = ["-y", "@bankofai/mcp-server-tron@1.1.7", "--readonly"]
```

**Claude Code** uses the project’s `.mcp.json`, and **Cursor** uses `.cursor/mcp.json`. Both use the same JSON entry.

```json
{
  "mcpServers": {
    "tron-local": {
      "command": "npx",
      "args": ["-y", "@bankofai/mcp-server-tron@1.1.7", "--readonly"]
    }
  }
}
```

For Option B, set `command` to `node` and `args` to `["/absolute/path/to/mcp-server-tron/build/index.js", "--readonly"]`, using the absolute path to your built entrypoint. To enable write tools, configure a signing wallet in Step 1 and remove `--readonly` from the stdio arguments. For an HTTP or Docker deployment, point the client at the running server URL, such as `http://127.0.0.1:3001/mcp`.

For stdio, pass the settings to the process that launches the server. In [Codex](https://developers.openai.com/codex/mcp/), add `env_vars = ["AGENT_WALLET_DIR", "AGENT_WALLET_PASSWORD"]` under `[mcp_servers.tron-local]` if you use Path 1 with an environment password. Start Codex from the shell where you exported those variables. For HTTP, configure the wallet on the server host. Keep passwords, private keys and mnemonics out of project files.

---

### Step 4: Verify Connection

After restarting the MCP client, call `get_supported_networks` to check that the client can invoke a tool. The server returns its built-in network list. For HTTP deployments, `/health` checks that the HTTP service is up. Both checks work even when the node is offline.

```json
{ "supportedNetworks": ["mainnet", "nile", "shasta"] }
```

To test the node connection, call `get_chain_info` with `{"network":"nile"}`, or use `{"network":"mainnet"}` to test a Mainnet override. On success, the result includes the node’s `blockNumber` as a decimal string and the configured `rpcUrl`. An RPC failure returns a tool result with `isError: true`. These checks need no wallet.

If you configured a signing wallet, call `get_wallet_address` to check its Base58 and Hex addresses. A Nile test transfer also requires write mode and enough test TRX in the sending wallet.

:::info Getting Test TRX
Open the [Nile faucet](https://nileex.io/join/getJoinPage) and enter the test wallet’s public Base58 address to request test TRX. [TRON’s testnet token guide](https://developers.tron.network/docs/getting-testnet-tokens-on-tron) also lists other ways to request tokens.
:::

---

## Next Steps

- Want to see detailed parameters and usage for each tool? → [Full Capability List](./ToolList.md)
- Encountering issues? → [FAQ](./FAQ.md)
