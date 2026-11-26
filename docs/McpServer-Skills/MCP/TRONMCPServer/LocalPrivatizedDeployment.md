# Local Private Deployment

:::info Source and npm versions
As of **2026-11-12**, source tag **v1.1.11** and npm `latest` **1.1.7** differ. The Mainnet RPC override, dependency overrides, input limits, and Docker behavior described for v1.1.11 below apply to the source build. Use **Option B** for those updates; `npx ...@latest` still runs 1.1.7.
:::

## What is Local Private Deployment?

Local private deployment means running TRON MCP Server on your own machine, giving your AI assistant **full read and write access** to the TRON blockchain.

With the [official cloud service](./OfficialServerAccess.md), you can query all publicly available on-chain data. But once you need actual asset operations — sending TRX to an address, calling state-changing functions on smart contracts, staking TRX for energy, voting for Super Representatives — these operations require signing transactions with your private key. For security reasons, private keys can only be managed locally and are never uploaded to any remote service.

**The core purpose of local deployment is to run a complete MCP Server on your machine, securely holding wallet credentials, so the AI assistant can sign and broadcast transactions on your behalf.**

### What Can Local Deployment Do?

Compared to the read-only cloud service, local deployment unlocks full write operation capabilities:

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

The requirement is the `engines` field in `package.json`: on a source checkout, `npm install` under another Node.js version prints an `EBADENGINE` warning but still installs, and the server does not check the Node.js version at runtime.

### Security Principles

Before configuring your wallet, make sure to understand the following security principles:

:::danger Security Warning
**Never** save private keys or mnemonic phrases directly in MCP configuration files. These files are often unencrypted and could be accidentally shared or committed to Git. Always use system environment variables or encrypted wallets.
:::

---
## Installation Steps
### Step 1: Configure Wallet

The wallet determines which identity the AI assistant uses to perform on-chain operations. TRON MCP Server uses [Agent Wallet](../../../Agent-Wallet/Intro.md) for secure wallet management. If no wallet is configured, write tools return a wallet error when called (see [FAQ](./FAQ.md#write-tools-wallet-error)).

#### Agent Wallet

TRON MCP Server uses [Agent Wallet](../../../Agent-Wallet/Intro.md) for wallet management. Private keys are encrypted and stored on local disk, never exposed as plaintext in environment variables. Even if environment variables are leaked, the attacker still needs the encrypted keystore file to access funds. Agent Wallet also supports **multi-wallet management** and runtime wallet switching via the `select_wallet` tool.

| Feature | Description |
| :--- | :--- |
| Security Level | High (encrypted storage) |
| Multi-Wallet Support | Yes |
| Runtime Wallet Switching | Yes |
| Recommended For | All use cases |

> TRON MCP Server depends on Agent Wallet **2.x** (source v1.1.11: `@bankofai/agent-wallet ^2.4.0`, locked to 2.4.0; npm 1.1.7: `^2.3.0`). The [Agent-Wallet documentation](../../../Agent-Wallet/Intro.md) describes 3.x, which this server does not use yet — follow the 2.x commands on this page.

First, install the Agent Wallet 2.x CLI:

```bash
npm install -g @bankofai/agent-wallet@2
```

The `@2` pin installs the latest 2.x release (2.4.0 at the time of writing). Without it, npm installs 3.x, which has no `local_secure` wallets, no master password, and no `--save-runtime-secrets`, so the steps below would not work.

Then, choose one of the following two paths depending on your situation:

#### Path 1: Generate a New Wallet (Recommended for New Users)

If you don't have an existing private key, use `agent-wallet start local_secure` to generate a new wallet with an encrypted keystore and master password:

```bash
agent-wallet start local_secure --save-runtime-secrets
```

Follow the interactive prompts to set your master password and generate a wallet. Agent Wallet manages the encrypted keystore for you, but the server still needs the password at signing time. `--save-runtime-secrets` writes it to `~/.agent-wallet/runtime_secrets.json`; without the flag it is not persisted, and you must instead export `AGENT_WALLET_PASSWORD` in the environment the MCP server runs in.

If you already ran `agent-wallet start` without the flag, do not run it again to fix this: with wallets present it only offers `add`, which creates a new wallet and makes it the active one, or `exit`, which saves nothing. Export `AGENT_WALLET_PASSWORD`, or save the password with one of these commands:

- `agent-wallet sign msg hello -n tron --save-runtime-secrets` — asks for the password, saves it, then signs a test message with the active wallet. It saves the password before checking it, so if it prints `Wrong password`, delete `~/.agent-wallet/runtime_secrets.json` and run it again.
- `agent-wallet add local_secure --save-runtime-secrets` — checks the password before saving it, but also creates an additional wallet (the active wallet stays the same).

Without a saved or exported password, unlocking a `local_secure` wallet fails when a write tool is called. Use `AGENT_WALLET_DIR` if your keystore lives outside `~/.agent-wallet`.

#### Path 2: Import an Existing Private Key

If you already have a private key you want to use, set it via the `AGENT_WALLET_PRIVATE_KEY` environment variable (Agent Wallet also accepts the alias `TRON_PRIVATE_KEY`, and a mnemonic via `AGENT_WALLET_MNEMONIC` or `TRON_MNEMONIC`). Note the precedence: the env-var path is only reached when no password resolves (neither `runtime_secrets.json` nor `AGENT_WALLET_PASSWORD`) **and** the wallet directory holds no wallets. If you already ran Path 1, saved a runtime password, or ran the Openclaw installer, the keystore path wins and these variables are silently ignored.

Enter the key locally with hidden terminal input so its value is not written into shell history:

```bash
printf 'Private key (hidden input): '
read -r -s AGENT_WALLET_PRIVATE_KEY
printf '\n'
export AGENT_WALLET_PRIVATE_KEY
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
# Add to ~/.zshrc or ~/.bashrc
export TRONGRID_API_KEY="<your-TronGrid-API-Key>"
```

Register for free at [trongrid.io](https://www.trongrid.io/). Without a Mainnet RPC override, the defaults are:

| Network | `TRONGRID_API_KEY` set | `TRONGRID_API_KEY` not set |
| :--- | :--- | :--- |
| **Mainnet** | `https://api.trongrid.io`, with your key sent as `TRON-PRO-API-KEY` (your own quota) | Source v1.1.11: falls back to `https://hptg.bankofai.io`. npm `1.1.7` (what `npx` runs): `https://api.trongrid.io` without a key |
| **Nile** | `https://nile.trongrid.io` (key header also sent) | `https://nile.trongrid.io` |
| **Shasta** | `https://api.shasta.trongrid.io` (key header also sent) | `https://api.shasta.trongrid.io` |

The server works without a key, but keyless requests to TronGrid (Mainnet on npm `1.1.7`, and Nile / Shasta) share TronGrid's public rate limits, so high-frequency use can hit rate-limit errors. Set one if you want Mainnet traffic to go to TronGrid under your own quota.

#### Mainnet RPC Override (Source v1.1.11)

Set `MCP_MAINNET_RPC_URL` in the server's deployment environment to override all three Mainnet RPC hosts: full node, solidity node, and event server. It takes precedence over `TRONGRID_API_KEY`, applies to `mainnet`, `tron`, and `trx`, and leaves Nile and Shasta unchanged. It cannot be set through MCP tool arguments.

For example, a test deployment can explicitly use this Mainnet RPC:

```bash
export MCP_MAINNET_RPC_URL="https://tg.ops.sunpump.xyz"
```

This still connects to Mainnet. Leave the variable unset in production to retain the default selection above. Only absolute HTTP/HTTPS URLs without credentials, query strings, or fragments are accepted; a base path is allowed. Restart the server after changing the setting because RPC clients are cached. For Docker, set it in `.env.docker` or pass `-e MCP_MAINNET_RPC_URL=https://tg.ops.sunpump.xyz` to `docker run`.

Source v1.1.11 attaches `TRON-PRO-API-KEY` only when the configured RPC URL has an official HTTPS TronGrid origin (`https://api.trongrid.io`, `https://nile.trongrid.io`, or `https://api.shasta.trongrid.io`). Other RPC origins receive no TronGrid key, even if `TRONGRID_API_KEY` is set.


---

### Step 3: Local Private Deployment

Use Option B for the reviewed v1.1.11 source and its security updates. Option A runs the older published npm package.

#### Option A: Run the published package with npx

No clone is needed. This runs the published npm package (currently 1.1.7), rather than source v1.1.11. This is also the command used in the [Configuration Notes](#configuration-notes) below.

```bash
npx -y @bankofai/mcp-server-tron
```

#### Option B: Clone from Source

Build the reviewed source tag with its lockfile and security overrides:

```bash
git clone --branch v1.1.11 --depth 1 https://github.com/BofAI/mcp-server-tron.git
cd mcp-server-tron
npm ci
npm run build
```

Source v1.1.11 pins **TronWeb 6.5.2**, uses MCP SDK **^1.32.2** and Zod **^4.6.7**, and keeps Agent Wallet on **2.x**. Its root overrides patch TronWeb's Axios and force Agent Wallet's parser onto the server's Zod 4; preserve `package-lock.json` and the overrides. The npm 1.1.7 package does not include these source-project overrides.

#### Option C: Run in HTTP Mode

Start the server in read-only HTTP mode, then connect your MCP client to its HTTP endpoint. The published npm package accepts both flags in one command.

```bash
npx -y @bankofai/mcp-server-tron --http --readonly
```

:::caution `-h` starts HTTP mode — it does not print help
The launcher treats `-h` as the short alias for `--http`, and `-r` as the short alias for `--readonly`. There is no help flag; typing `-h` starts the HTTP server.
:::

From a source checkout (Option B) you can use the script instead:

```bash
npm run start:http -- --readonly
```

Connect your MCP client to `http://localhost:3001/mcp`. The server uses stateless Streamable HTTP. It returns `405` for `GET` and `DELETE` on `/mcp`, and serves server information at `GET /`. The released npm 1.1.7 and v1.1.11 source builds use `--readonly` to suppress write tools. Use `MCP_HOST=127.0.0.1` to restrict the listener to your own machine.

In source v1.1.11, HTTP accepts **uncompressed JSON up to 1 MiB**. Compressed request bodies return **415**; oversized bodies return **413**. In both stdio and HTTP modes, tool arguments have a combined limit of **10,000 array elements and object keys**, checked before schema validation. These are source v1.1.11 limits, not guarantees for npm 1.1.7 or an unverified hosted deployment.

You can customize the port and host via environment variables:

```bash
export MCP_PORT=3001      # default: 3001
export MCP_HOST=0.0.0.0   # default: 0.0.0.0
```

The Docker and source-checkout start scripts also read `MCP_LOG_DIR` (default `/app/logs` in the container, `./logs` from a checkout). The published npm package ships only `build/`, `bin/`, `package.json`, `README.md` and `LICENSE`, so that variable does not apply to the `npx` route above.

##### HTTP write mode in the unreleased source {#unreleased-http-write}

The reviewed development commit starts Streamable HTTP in read-only mode by default and supports Bearer authentication for writes. The v1.1.11 checkout from Option B ignores `--allow-write` and `MCP_HTTP_WRITE_TOKEN`. Running the write command there would enable write tools without checking a token. Use a separate checkout for this example.

```bash
git clone https://github.com/BofAI/mcp-server-tron.git mcp-server-tron-write &&
  cd mcp-server-tron-write &&
  git checkout --detach 510df91abad70b3ab7b68e265fcb66f00ffd1908 &&
  npm ci
```

Provide a high-entropy `MCP_HTTP_WRITE_TOKEN` through the service environment. Run both lines together from the new checkout. The revision check stops startup if the checkout is at a different commit.

```bash
test "$(git rev-parse --verify HEAD)" = 510df91abad70b3ab7b68e265fcb66f00ffd1908 &&
  MCP_HOST=127.0.0.1 npm run start:http -- --allow-write
```

This example binds the service to loopback. For remote clients, run an HTTPS reverse proxy on the same host and forward the client's `Authorization: Bearer <token>` header to the service on each `POST /mcp`. With a missing or incorrect token, a valid MCP POST receives HTTP `401`. The service refuses to start write mode without a valid token. `--readonly` or `-r` takes precedence over `--allow-write`.

The development branch's Debian 13 Distroless image also starts HTTP read-only. It runs as UID/GID `1000:1000`, omits npm from the runtime, and keeps `/app/logs` writable for the service. [Reviewed MCP source](https://github.com/BofAI/mcp-server-tron/tree/510df91abad70b3ab7b68e265fcb66f00ffd1908).

#### Option D: Docker Deployment

Run TRON MCP Server in a Docker container for isolated, reproducible environments. The Docker image always runs in **read-only HTTP mode**: `docker-start.sh` passes `--readonly`, and there is no switch to turn it off.

```bash
# 1. Create a .env file for sensitive variables (never commit this file)
cat > .env.docker << 'EOF'
TRONGRID_API_KEY=your-key-here
EOF

# 2. Build the image (requires the source checkout from Option B —
#    the Dockerfile is not part of the published npm package)
docker build -t mcp-server-tron .

mkdir -p logs
# Ensure the host logs directory is writable by UID/GID 1000:1000.

# 3. Run the container with --env-file
docker run -d \
  -p 3001:3001 \
  -v "$(pwd)/logs:/app/logs" \
  --env-file .env.docker \
  mcp-server-tron
```

:::warning
Use `--env-file` with a file excluded from version control (add `.env.docker` to `.gitignore`) to keep literal keys out of shell commands. Docker administrators can still inspect container environment variables; an env file does not hide them from `docker inspect`.
:::

The v1.1.11 image runs as **`node` (UID/GID 1000:1000)**. Application files are root-owned; within `/app`, only `/app/logs` is writable by the service. A bind mount replaces the image directory permissions, so prepare host log-directory ownership before starting. Do not mount host credential directories or the Docker socket; host log collectors must avoid following links into credential files.

The container exposes port 3001 and writes date-stamped logs to the mounted `logs/` directory. A health check endpoint is available at `http://localhost:3001/health`.

:::tip
The Docker image is designed for read-only deployments. For local write operations such as transfers or staking, use stdio with Option A or B and a configured Agent Wallet.
:::

#### Configuration Notes

If you're configuring an MCP client to point to your local server:

- **Published npm package (Option A)**: Use `command: "npx"` with `args: ["-y", "@bankofai/mcp-server-tron@latest"]` (currently 1.1.7).
- **Source stdio build (Option B)**: Use `command: "node"` with `args: ["/absolute/path/to/mcp-server-tron/build/index.js"]`; replace the path with your checkout's absolute path after building. This runs the source build directly.
- **If running in HTTP mode or Docker**: Point your client to `http://localhost:3001/mcp` via the HTTP URL configuration option

If your MCP client does not inherit system environment variables, you'll need to configure them explicitly in the client settings. **Make sure any configuration file storing credentials is never shared or committed to version control**.

---

### Step 4: Verify Connection

After completing configuration, **fully exit and restart** your AI client, then try:

```
What is the address of my configured wallet?
```

If everything is working, the AI will call the `get_wallet_address` tool and return your wallet's Base58 and Hex addresses.

You can also try a testnet transfer (make sure you have test TRX on Nile):

```
Transfer 1 TRX to address TNPee...xxxxx on the Nile testnet
```

:::info Getting Test TRX
You can get free test TRX for the Nile testnet from the TRON faucet. Visit [nile.tronscan.org](https://nile.tronscan.org) and look for the faucet option, or search for "TRON Nile faucet" online.
:::

---

## Next Steps

- Want to see detailed parameters and usage for each tool? → [Full Capability List](./ToolList.md)
- Encountering issues? → [FAQ](./FAQ.md)
