# CLI 命令行手册

`agent-wallet` 3.x 全部命令的完整参考。无论是查阅基础用法，还是配置自动化脚本，都能在这里找到答案。

:::tip 刚开始？
如果你还没有创建钱包，请先去 [快速开始](../QuickStart.md)。
:::

```
Usage: agent-wallet <command> [options]

Commands:
  start             Quick setup: init + configure wallet
  add               Add a wallet configuration
  list              List all configured wallets
  use [id]          Set the active wallet
  inspect <id>      Show wallet details
  resolve-address [id]  Resolve wallet addresses
  remove [id]       Remove a wallet
  sign              Sign transactions or typed data
  reset             Delete all wallet data
```

所有命令都支持 `--dir, -d <path>` 和 `--help, -h`。可通过 `agent-wallet start wallet_cli -h` 查看关联账户的参数。3.0.0 的 `remove` 和 `reset` 帮助输出省略了这两个命令支持的 `-y` / `--yes`。

:::caution 3.0 中已移除
`init`、`change-password`、`sign msg`、`local_secure` 钱包类型，以及 `-p/--password`、`--save-runtime-secrets` 参数都已不存在；`-g/--generate` 仍会被解析但被忽略——3.x 不生成私钥。Agent-wallet 3.x 没有主密码，也不生成私钥。
:::

---

## 基础命令

### `agent-wallet start`（创建钱包并设为激活）

```bash
agent-wallet start                       # 交互式：选择钱包类型
```

按需创建钱包目录，添加一个钱包，并把它设为**激活**钱包。如果已存在钱包，`start` 会先询问要 `add`（再加一个）还是 `exit`；传 `--override` 可跳过这个询问。

在后台创建钱包时，写出钱包类型，用 `-w` 指定新 ID，并提供该类型需要的凭据。如果目录里已有钱包，还要传 `--override`。如果指定的 ID 已存在，`start` 会以状态码 1 退出并保留原配置。要选用已有钱包，请运行 `agent-wallet use <id>`。

| 参数 | 适用于 | 说明 |
| :--- | :--- | :--- |
| `-w, --wallet-id <id>` | 全部 | 要创建的钱包 ID。提示中的默认值：`default_raw`、`default_privy`、`default_cli` |
| `--override` | 仅 `start` | 已有钱包时跳过"已初始化"提示 |
| `-k, --private-key <hex>` | `raw_secret` | 导入十六进制私钥 |
| `-m, --mnemonic <words>` | `raw_secret` | 导入 BIP-39 助记词 |
| `-mi, --mnemonic-index <n>` | `raw_secret` | 助记词的地址索引。与 `-m` 配合使用，输入 `0` 到 `2147483647` 之间的十进制整数，默认 `0`。 |
| `--derive-as <profile>` | `raw_secret` | `eip155` 或 `tron`；用于回答助记词派生方式的提示（3.0.0 会校验取值但不保存，因此不影响派生出的地址） |
| `--app-id <id>` | `privy` | Privy app ID |
| `--app-secret <secret>` | `privy` | Privy app secret（明文；建议改用 `--app-secret-exec`） |
| `--app-secret-exec <path>` | `privy` | 输出 Privy app secret 的可执行脚本 |
| `--privy-wallet-id <id>` | `privy` | 已有的 Privy 钱包 ID |
| `--account <account>` | `wallet_cli` | 已有的 wallet-cli 账户 ID 或标签。在终端中省略时会提示选择账户，直接按回车使用 wallet-cli 当前激活账户。非交互模式下省略时直接使用该激活账户。 |
| `--cli-password-exec <path>` | `wallet_cli` | 输出 wallet-cli keystore 密码的可执行脚本 |
| `-d, --dir <path>` | 全部 | 钱包目录 |

#### `wallet_cli` 钱包

用标签或 ID 关联已有的 [wallet-cli](../../wallet-cli/quickstart.md) 账户。将 `<account-id>` 替换为已核对地址对应的 `data.accountId`。通过 `wallet-cli create` 创建的软件账户可以在 TRON 和 EVM 上签名。只读账户也能关联并查询其公开地址，但签名时会报 `watch-only account cannot sign`。

```bash
agent-wallet start wallet_cli \
  --wallet-id my_cli_wallet \
  --account '<account-id>' \
  --cli-password-exec /absolute/path/to/fetch-password.sh
```

- 需要 `@tron-walletcli/wallet-cli` `>=4.13.0 <5.0.0`。Agent-wallet 按以下顺序查找：`AGENT_WALLET_WALLET_CLI_PATH`、与 Agent-wallet 一起作为本地包依赖安装的副本，最后是 `PATH` 中的 `wallet-cli`。找不到时命令会打印安装指引并以 1 退出。
- 在收集任何密码**之前**，会先向 wallet-cli 确认账户存在；保存的是规范账户 ID，之后 wallet-cli 切换激活账户也不会影响这个钱包。
- 使用 `--cli-password-exec` 或交互提示输入密码。CLI 会拒绝 `--cli-password`，但在命令行输入过的密码仍可能被 shell 历史记录或出现在进程列表中。不带 `--cli-password-exec` 时，交互提示会让你选择 `direct`（以明文保存在 `wallets_config.json`，权限 `0600`）或 `exec`。

#### Privy 钱包 {#privy-wallets}

连结已有的 [Privy](https://privy.io) 服务端钱包。你的磁盘上不保存私钥；签名会调用 Privy API，因此需要联网。

在运行命令的 shell 中，把 `PRIVY_APP_ID` 和 `PRIVY_WALLET_ID` 设为 Privy 中对应的 ID，把 `PRIVY_SECRET_SCRIPT` 设为输出 App Secret 的可执行脚本的绝对路径。这三个变量供下面的命令展开。

```bash
agent-wallet start privy -w default_privy \
  --app-id "${PRIVY_APP_ID:?Set PRIVY_APP_ID}" \
  --app-secret-exec "${PRIVY_SECRET_SCRIPT:?Set PRIVY_SECRET_SCRIPT}" \
  --privy-wallet-id "${PRIVY_WALLET_ID:?Set PRIVY_WALLET_ID}"
```

`start` 保存本地配置后即可返回成功。运行 `agent-wallet resolve-address default_privy` 才会通过 Privy 查询地址；请核对输出是否与预期的钱包一致。

#### `raw_secret` 钱包

:::danger 真实资金请勿使用 `raw_secret`
该类型把你的私钥或助记词**不加密**地保存在 `wallets_config.json` 中——任何有文件系统访问权限的程序都能直接读取。只在隔离的测试环境中配合一次性私钥使用。
:::

运行下列命令后，在终端选择私钥或助记词，并在隐藏输入提示中输入测试凭据。通过 `-k` 或 `-m` 传入的值会出现在进程参数中。

```bash
agent-wallet start raw_secret -w default_raw
```

脚本导入助记词时，请在调用 `start` 或 `add` 前检查 `--mnemonic-index`。3.0.0 可以成功保存 `1.5`，但随后整份配置中的钱包都无法加载。`2147483648` 也能保存，但派生地址时会失败。该版本仅支持空的 BIP-39 附加口令，原钱包若使用了附加口令，在这里会得到其他地址。

### `agent-wallet add`（再添加一个钱包）

```bash
agent-wallet add
```

子命令和参数与 `start` 相同（`--override` 除外）。只有在此前没有激活钱包时，新钱包才会成为激活钱包；切换请用 `use`。

### `agent-wallet sign`（核心签名操作）

CLI 从钱包目录的 `wallets_config.json` 选择签名钱包。可传 `-w <wallet-id>`，或用 `agent-wallet use` 设置激活钱包。仅设置 `AGENT_WALLET_PRIVATE_KEY` 的环境变量回退适用于 SDK 的 `resolveWallet()`；使用 CLI 前需配置钱包。

```text
agent-wallet sign tx '<json>' -n <network> [-w <wallet-id>]
agent-wallet sign typed-data '<json>' -n <network> [-w <wallet-id>]
```

| 参数 | 缩写 | 说明 |
| :--- | :--- | :--- |
| `--network` | `-n` | 规范 CAIP-2 网络：`eip155:<chainId>` 或 `tron:<chainId>`。**`raw_secret` 和 `wallet_cli` 必填。** `privy` 可省略（EVM 交易使用 payload 中的 `chainId`），但如果提供也必须是规范格式 |
| `--wallet-id` | `-w` | 用哪个钱包签名（默认为激活钱包） |
| `--dir` | `-d` | 钱包目录 |

例如，TRON 主网使用 `tron:728126428`，Nile 使用 `tron:3448148188`，Shasta 使用 `tron:2494104990`，BSC 测试网使用 `eip155:97`。链 ID 必须由 1 至 32 位十进制数字组成，首位为 `1` 至 `9`。例如，`eip155:1` 有效，`eip155:01` 和 `tron:0` 会触发 `NetworkError`。 使用 `wallet_cli` 钱包前，运行 `wallet-cli networks -o json` 核对该标识。[SDK 网络参数](./SDK-Guide.md#网络)

**签名 Nile 交易。** 从 Nile 节点取得未签名交易，核对转账内容后保存为 `unsigned-nile.json`。保留完整的 `raw_data`、`raw_data_hex` 和匹配的 `txID`。使用 `wallet_cli` 钱包时，Agent Wallet 3.0.0 会将这份 JSON 交给 wallet-cli 4.16.0 离线签名。`-n` 选择签名使用的网络。要确认交易引用的区块属于 Nile，需通过 Nile 节点核对。签名前，示例会检查交易是否过期，以及 `txID` 是否等于 `raw_data_hex` 对应字节的 SHA-256。

```bash
nile_tx=$(node -e '
  const json = require("node:fs").readFileSync("unsigned-nile.json", "utf8");
  const tx = JSON.parse(json);
  const expiration = tx?.raw_data?.expiration;
  if (!Number.isSafeInteger(expiration) || expiration <= Date.now()) {
    throw new Error("交易到期时间缺失、无效或已过期，请重新构建交易。");
  }
  const raw = tx.raw_data_hex;
  if (typeof raw !== "string" || !/^(?:[0-9a-f]{2})+$/i.test(raw)) {
    throw new Error("raw_data_hex 必须包含完整的十六进制字节");
  }
  const id = require("node:crypto").createHash("sha256").update(Buffer.from(raw, "hex")).digest("hex");
  if (typeof tx.txID !== "string" || tx.txID.toLowerCase() !== id) {
    throw new Error("交易 ID 与 raw_data_hex 不符");
  }
  process.stdout.write(json);
') && agent-wallet sign tx "$nile_tx" -n tron:3448148188
```

**签名 BSC 测试网交易。** 将已核对的传统 BNB 转账保存为 `unsigned-bsc.json`。这个示例只接受六个字段，即收款地址 `to`、数字 `chainId: 97`、发送方的待处理 `nonce`、`gas`、`gasPrice` 和以 wei 为单位的 `value`。

数量为零时使用 JSON 数字 `0`。Agent Wallet 3.0.0 的 `raw_secret` 签名器会把字符串 `"0"` 和 `"0x0"` 编码成非规范的 RLP 整数。当 `value` 或 `gasPrice` 超出 JavaScript 安全整数范围时，使用十六进制字符串，例如 `"0x20000000000001"`。写成数字 `9007199254740993` 会在解析时被舍入为 `9007199254740992`，Privy 适配器会将舍入后的值发给服务端。

`raw_secret` 和 Privy 都使用交易中的链 ID。示例在签名前检查链 ID、收款地址格式和数量格式，并拒绝 `chain_id` 和嵌套的 `transaction` 等额外字段。为兼容 wallet-cli 使用的 ethers，示例还将 `nonce` 限制在 JavaScript 安全整数范围内。请使用节点估算的 `gas`，简单转账至少需要 `21000`。

```bash
bsc_tx=$(node -e '
  const json = require("node:fs").readFileSync("unsigned-bsc.json", "utf8");
  const tx = JSON.parse(json, (key, value, context) => {
    if (typeof value === "number" && context?.source && !/^[0-9]+$/.test(context.source)) {
      throw new Error("请使用非负整数，字段为 " + key);
    }
    return value;
  });
  const maxUint256 = (1n << 256n) - 1n;
  const limits = {
    nonce: [0n, BigInt(Number.MAX_SAFE_INTEGER)],
    gas: [21_000n, (1n << 64n) - 1n],
    gasPrice: [0n, maxUint256],
    value: [0n, maxUint256],
  };
  const fields = ["chainId", "to", ...Object.keys(limits)];
  if (tx?.chainId !== 97 || Object.keys(tx).some(key => !fields.includes(key)) ||
      typeof tx.to !== "string" || !/^0x[0-9a-fA-F]{40}$/.test(tx.to)) {
    throw new Error("需要一笔 chainId 为数字 97 的 BSC 测试网 BNB 转账");
  }
  for (const [key, [min, max]] of Object.entries(limits)) {
    const q = tx[key];
    const integer = Number.isSafeInteger(q) && q >= 0;
    const encoded = typeof q === "string" && /^(?:0x[1-9a-fA-F][0-9a-fA-F]{0,63}|[1-9][0-9]{0,77})$/.test(q);
    if (!integer && !encoded) throw new Error("缺少数量字段或数值格式不正确 " + key);
    const n = BigInt(q);
    if (n < min || n > max) throw new Error("数值超出范围 " + key);
  }
  process.stdout.write(json);
') && agent-wallet sign tx "$bsc_tx" -n eip155:97
```

#### 在 BSC 测试网签名 EIP-712 消息 {#test-message}

签署其他应用提供的结构化数据前，请核对 `domain.chainId` 是否为已确认的网络。使用 3.0.0 的 `raw_secret` 时，即使 `-n` 指向另一条 EVM 链，签名仍采用传入的域。

```bash
agent-wallet sign typed-data '{
  "types": {
    "EIP712Domain": [{"name":"name","type":"string"},{"name":"chainId","type":"uint256"}],
    "Message": [{"name":"contents","type":"string"}]
  },
  "primaryType": "Message",
  "domain": {"name":"Agent Wallet CLI example","chainId":97},
  "message": {"contents":"Check testnet signing"}
}' -n eip155:97
```

TRON 命令在 `Signed tx:` 后输出已签名的交易 JSON。EVM 命令在同一前缀后输出不带 `0x` 的原始交易。结构化数据签名以 `Signature:` 开头，后接不带 `0x` 的十六进制签名。

:::note 不支持消息签名
`sign msg` 已在 3.0 中移除。Agent-wallet 只签名交易和结构化数据。
:::

---

## 钱包管理

管理多个钱包——添加、切换、查看、删除。

**列出所有钱包**（`*` 标记激活钱包）：
```bash
agent-wallet list
```

**切换激活钱包**（省略 ID 时从列表中选择）：
```bash
agent-wallet use my-bsc-wallet
```

3.0.0 提示找不到钱包时，先在同一目录运行 `agent-wallet list`。即使 ID 存在，配置文件写入失败也会报同样的错误。请检查 `wallets_config.json` 的写权限，重新执行 `use`，再核对 `*` 标记。

**查看钱包详情**（敏感信息始终显示为 `[redacted]`）：
```bash
agent-wallet inspect my-bsc-wallet
```

要用指定钱包签署[上面的测试消息](#test-message)，在该命令末尾加上 `-w my-bsc-wallet`（替换为你的钱包 ID），保留 `-n eip155:97` 以匹配消息域的链 ID。此次选择只对这条命令生效。

**删除钱包**（省略 ID 时从列表中选择）：
```bash
agent-wallet remove my-bsc-wallet
```

| 参数 | 缩写 | 说明 |
| :--- | :--- | :--- |
| `--yes` | `-y` | 跳过确认提示（**在非交互 / 代理环境中必须使用**） |

移除 `wallet_cli` 或 `privy` 条目会解除它与 Agent Wallet 的关联。如果移除的是激活钱包且还有其他条目，交互式 CLI 会询问是否选择新的激活钱包。在后台运行时，激活钱包 ID 会被清空。运行 `agent-wallet use <剩余钱包ID>` 可为后续签名选定钱包。

### `agent-wallet resolve-address`（解析钱包地址）

不签名，只显示钱包对应的链上地址：

- `raw_secret` 返回 EVM 和 TRON 两个地址。导入私钥时，两者使用同一把私钥。导入助记词时，两个链族分别使用自己的派生路径和所选账户索引。
- `wallet_cli` 钱包在 wallet-cli 账户同时拥有两条链地址时显示两个地址（否则显示一个），不会索要密码。
- `privy` 钱包显示 Privy 返回的单个地址。

```bash
agent-wallet resolve-address my-wallet
```

省略钱包 ID 时，CLI 会给出交互式列表供你选择。

输出示例：
```
Wallet  my-wallet
Type    raw_secret

Addresses
EVM   0x…
TRON  T…
```

---

## 非交互式执行（适用于自动化和后台服务）

目录中已有钱包时，使用 `agent-wallet add wallet_cli` 可保留当前激活钱包。要激活新钱包并跳过已有配置的提示，使用 `agent-wallet start wallet_cli --override`。把 `--override` 放在钱包类型之后，否则 CLI 会把紧跟该选项的钱包类型当作选项值。

- **创建钱包。** 指定类型并传入 `-w <新ID>`。`raw_secret` 使用 `-k`，或使用 `-m` 并指定 `--derive-as`。`privy` 同时传入 `--app-id`、`--privy-wallet-id` 和 `--app-secret-exec`（或 `--app-secret`），就能跳过凭据提示。`wallet_cli` 传入 `--cli-password-exec`，可通过 `--account` 指定账户。省略时，wallet-cli 必须已选中一个账户，Agent Wallet 会保存该账户的 ID。
- **凭据脚本。** 给 `--cli-password-exec` 或 `--app-secret-exec` 传入可执行文件的绝对路径。Agent Wallet 不会展开路径中的 `~`，也不会解析内联 shell 命令。脚本继承进程环境变量，默认超时为 10 秒。标准输出中只应包含凭据。Agent Wallet 会去掉首尾的 ASCII 空白字符，每次签名都会重新运行 `wallet_cli` 的密码脚本。
- **签名：** 始终传 `-n`；如果不想依赖激活钱包，再加 `-w`。
- **移除或重置。** 用 `agent-wallet remove <id> -y` 移除指定条目。省略 ID 时，即使传了 `-y`，也需要交互选择。清空整份配置使用 `agent-wallet reset -y`。
- **检查参数拼写：** CLI 会直接忽略无法识别的参数而不报错，拼错的参数（例如 `--walet-id`）会静默退回到提示或默认值。

`wallets_config.json` 通过 `wallets` 保存各个钱包条目，键为钱包 ID。可选字段 `active_wallet` 保存当前选中的 ID。字段缺失或值为 `null` 表示没有激活钱包。每个条目有 `type` 和 `params`：`raw_secret` 为 `source`（`private_key`，或 `mnemonic` 加 `account_index`）；`privy` 为 `app_id`、`app_secret`、`wallet_id`；`wallet_cli` 为 `account`（可选）和 `password`。`app_secret` 和 `password` 可以是字符串，也可以是 exec 引用（`private_key` 和 `mnemonic` 只能是字符串）（`timeout` 以毫秒为单位，可选）：

```json
{ "exec": "/absolute/path/to/fetch-password.sh", "timeout": 10000 }
```

### 自定义存储目录

所有命令都可通过 `--dir` 选择钱包目录。要让 CLI 和 SDK 使用同一目录，请将 `AGENT_WALLET_DIR` 设为该目录的绝对路径。要使用 `~/.agent-wallet`，请取消设置此变量。若设置 `AGENT_WALLET_DIR=""` 且未另行指定目录，3.0.0 CLI 会读取当前工作目录中的 `wallets_config.json`，而 SDK 会从 `~/.agent-wallet` 查找配置。

```bash
agent-wallet start raw_secret --dir /Volumes/MyUSB/agent-wallet
agent-wallet list --dir /Volumes/MyUSB/agent-wallet
```

### 环境变量

| 变量 | 用途 |
| :--- | :--- |
| `AGENT_WALLET_DIR` | 默认钱包目录（CLI 和 SDK） |
| `AGENT_WALLET_WALLET_CLI_PATH` | 指定 wallet-cli 可执行文件或 JavaScript 入口的路径。优先级高于本地安装的包和 `PATH`。 |
| `AGENT_WALLET_PRIVATE_KEY` / `AGENT_WALLET_MNEMONIC` / `AGENT_WALLET_MNEMONIC_ACCOUNT_INDEX` | 仅用于 SDK 的环境变量回退（没有配置任何钱包时才使用）——参见 [SDK 接入指南](./SDK-Guide.md#environment-variable-fallback) |

---

## 危险操作

:::danger 以下操作不可逆，请务必谨慎！
:::

<a id="agent-wallet-reset"></a>

### `agent-wallet reset`（删除本地钱包配置） {#agent-wallet-reset-reset-all-data}

删除钱包目录中的 `wallets_config.json`——所有钱包配置，包括其中保存的 `raw_secret` 私钥，都会被删除。目录中的其他文件保持不动。wallet-cli 账户和 Privy 钱包本身不受影响。CLI 会**两次**确认；在自动化中传 `-y/--yes` 跳过两次提示。

```bash
agent-wallet reset
```

---

## 实战示例：在 Shell 脚本中签名

这个 Bash 脚本以非交互方式签署结构化数据。它检查输出是否为单行 `Signature: ` 加 130 个十六进制字符，并将这 130 个字符存入 `SIGNATURE`。命令失败或输出格式异常时，脚本以状态码 1 退出。

```bash
#!/bin/bash
# 严格模式：出错、使用未定义变量、管道中任一命令失败时都立即停止
set -euo pipefail

# 要签名的结构化数据（由你自己的逻辑构建）
TYPED_DATA='{"types":{"EIP712Domain":[{"name":"name","type":"string"},{"name":"chainId","type":"uint256"}],"Message":[{"name":"contents","type":"string"}]},"primaryType":"Message","domain":{"name":"MyScript","chainId":56},"message":{"contents":"Hello from my script"}}'

echo "正在调用本地 Agent-wallet 签名..."

# 签名失败时 CLI 以非零码退出，并输出原因（如 "Wallet 'my-bsc-wallet' not found"）
if ! OUTPUT=$(agent-wallet sign typed-data "$TYPED_DATA" -n eip155:56 -w my-bsc-wallet); then
  printf '签名失败：%s\n' "$OUTPUT" >&2
  exit 1
fi

signature_line='^Signature: ([0-9a-fA-F]{130})$'
if [[ ! $OUTPUT =~ $signature_line ]]; then
  echo "签名输出格式不符合预期" >&2
  exit 1
fi
SIGNATURE=${BASH_REMATCH[1]}

echo "✅ 签名成功！"
# 将 "$SIGNATURE" 传给请求签名的调用方。
```

---

## 下一步

- 刚接触？ → [快速开始](../QuickStart.md)
- 要自己写代理？ → [SDK 接入指南](./SDK-Guide.md)
- 想找现成代码？ → [完整代码示例](./SDK-Cookbook.md)
- 常见问题 → [常见问题](../FAQ.md)
