# 常见问题

先回答你最担心的几件事，再聊日常使用的细节。

---

## 💰 AI 会不会把我的钱包掏空？

可以给代理创建专用账户，只存放这次任务所需的资金。在自己的终端中创建账户。

```bash
wallet-cli create --label agent-small -o json
```

确认结果包含 `success: true`、`command: "create"` 和 `data.status: "created"` 后再继续。如果标签已被占用，换一个标签重新创建。如果 `command` 是 `"migration"`，完成升级后重新运行 `create`。将下面的整个占位符 `wlt_<seed-id>.0` 替换为本次创建成功后返回的 `data.accountId`。

```bash
agent-wallet add wallet_cli --wallet-id agent_small --account 'wlt_<seed-id>.0' \
  --cli-password-exec "$HOME/bin/fetch-wallet-cli-password.sh" &&
  agent-wallet resolve-address agent_small
```

此处使用[快速开始](./QuickStart.md)中的密码脚本。将解析出的地址与 `wallet-cli create` 返回的地址核对。两个 CLI 分别记录当前账户。`wallet-cli create` 会将新建的账户设为 wallet-cli 的当前账户。如果 Agent Wallet 已有激活钱包，`agent-wallet add` 会保留该选择。之后可用 `wallet-cli use <原账户ID>` 切回原账户，`agent_small` 仍关联刚创建的账户。单次 CLI 签名可显式传入 `-w agent_small`。如要把它设为该 Agent Wallet 目录的默认钱包，运行 `agent-wallet use agent_small`，再让已缓存签名对象的集成重新加载。

---

## 🔌 断网了，AI 还能签名吗？

`raw_secret` 钱包在进程内签名。`wallet_cli` 软件账户在本机签名，只要密码来源也能离线访问，就能离线签名。`privy` 钱包将签名请求发往 Privy API，需要联网。

可选的 wallet-cli 集成提供 TRON 转账辅助函数。该函数需要连接节点获取构建交易所需的最新链上数据，并在签名后广播。

---

## 🔑 还有主密码吗？忘了怎么办？

### 我在 2.x 用的是 `local_secure` 和 `AGENT_WALLET_PASSWORD`，现在怎么办？ {#upgrade-from-2x}

Agent-wallet 3.0 移除了 `local_secure` 钱包类型、agent-wallet 主密码、`AGENT_WALLET_PASSWORD`、`runtime_secrets.json`，以及 `init`、`change-password` 和 `sign msg` 命令。3.x 不会读取或转换 `local_secure` 钱包。

1. 备份 2.x 实际使用的钱包目录。路径由 `--dir` 或 `AGENT_WALLET_DIR` 指定，默认为 `~/.agent-wallet`。运行 `agent-wallet list` 确认钱包类型。2.4.0 新增了 `agent-wallet resolve-address <id>`。本地钱包要记录 EVM 和 TRON 两个地址，Privy 钱包只返回一个地址。若 CLI 早于 2.4.0，请使用原有地址记录，或用 2.4.0 CLI 运行 `agent-wallet resolve-address <id> --dir <backup-copy>`，在备份副本上核对。
2. 用 `--dir` 或 `AGENT_WALLET_DIR` 为 3.x 指定单独的空目录。含有 `local_secure` 条目的配置无法通过 3.x 校验。核对新配置期间，保留原 2.x 目录及其密码。
3. **迁移 `local_secure` 钱包。** Agent Wallet 2.4.0 用同一把私钥生成 EVM 和 TRON 地址。用助记词导入时，这把私钥由当时选定的 `eip155` 或 `tron` 派生类型和地址索引决定。请从原记录核对这两项信息。`agent-wallet inspect <id>` 只显示密钥文件引用，不显示派生类型和索引。
   - **有原私钥时**，将它导入 wallet-cli 即可保留两个地址。用 `agent-wallet start wallet_cli` 关联第一个账户，用 `agent-wallet add wallet_cli` 关联其余账户。隔离的开发环境也可以用 `raw_secret` 导入同一把私钥。
   - **重新导入 `local_secure` 的原助记词时**，wallet-cli 4.16.0 的软件钱包和 Agent Wallet 3.0.0 的 `raw_secret` 会为两个链族分别派生私钥。即使使用原地址索引，也只有原派生类型对应的地址相同。请保留能使用另一侧原地址的 2.x 环境。[恢复 wallet-cli 账户](#忘了-wallet-cli-密码怎么办)
4. **迁移 `raw_secret` 钱包。** 2.4.0 已经会按链族从助记词分别派生私钥。用 `agent-wallet inspect <id>` 查看地址索引。3.x 的 `raw_secret` 使用相同助记词和索引可以恢复两个地址。若原来导入的是私钥，则两个链族使用同一把私钥。
5. 对于原本就托管在 Privy 的钱包，用 `agent-wallet start privy` 或 `agent-wallet add privy` 关联已有的 Privy 钱包 ID，再核对地址。
6. 停用旧环境前，逐个核对每个钱包的地址，在使用的各个网络上签署测试用的类型化数据，并用 `agent-wallet use <id>` 选定默认钱包。如果地址不符或取不到原密钥材料，请保留能正常使用的 2.x 钱包及其备份。

同时更新环境变量：`TRON_PRIVATE_KEY`、`TRON_MNEMONIC` 和 `TRON_ACCOUNT_INDEX` 已不再读取——请改用 `AGENT_WALLET_PRIVATE_KEY`、`AGENT_WALLET_MNEMONIC` 和 `AGENT_WALLET_MNEMONIC_ACCOUNT_INDEX`。网络值必须是规范格式（`tron:728126428`、`tron:3448148188`、`eip155:1` 等）。

### 忘了 wallet-cli 密码怎么办？

先检查关联账户配置的密码来源，例如密码管理器。若确实取不到密码，在原 wallet-cli 密钥库里执行导入仍会要求输入旧密码。

如果已备份助记词或私钥，在本地终端将 `WALLET_CLI_HOME` 指向一个**新的空目录**。核对期间保留原密钥库。

- **私钥。** 运行 `wallet-cli import private-key -o json`，按提示设置新主密码。
- **助记词。** 先查看原生备份中的 `passphraseSet`。如果为 `true`，请用支持 BIP-39 附加口令的钱包，按原派生路径用助记词和原附加口令恢复，并核对地址。wallet-cli 4.16.0 的 `import mnemonic` 不接受附加口令，在其他钱包恢复后也不会生成 wallet-cli 账户 ID。下方的派生和绑定步骤只适用于已在 wallet-cli 中恢复的账户。

如果原助记词是未设置附加口令的英文 BIP-39 助记词，运行 `wallet-cli import mnemonic --label restored -o json`，按提示设置新的 wallet-cli 主密码。此时恢复的是地址索引 `0`。wallet-cli 4.16.0 会检查英文词表和助记词校验和。

#### 恢复非零地址索引 {#derive-wallet-cli-account}

如果通过 `wallet-cli import mnemonic` 恢复的助记词原来使用了非零地址索引，请在导入助记词时使用的同一个 wallet-cli 目录中运行以下 Bash 示例。将 `<imported-account-id>` 替换为导入返回的 `data.accountId`，将 `3` 改为原索引。按提示输入这个目录的主密码。

```bash
(
  IFS= read -r -s -p 'wallet-cli 主密码： ' restored_password || exit 1
  printf '\n' >&2
  printf '%s\n' "$restored_password"
) | wallet-cli derive --account '<imported-account-id>' --index 3 --password-stdin -o json
```

`derive` 会在 wallet-cli 中激活派生出的账户，即使 `data.status` 为 `existing`。请核对 `data.index`、`data.derivationPath` 和 `data.addresses`，确认与原记录一致后再绑定这次返回的 `data.accountId`。较早创建的 TRON 账户在同一索引下也可能派生出不同地址。[旧版 TRON 派生路径说明](https://github.com/tronprotocol/wallet-cli/blob/wallet-cli-4.16.0/ts/docs/troubleshooting/legacy-derivation-recovery.md)

#### 绑定恢复的账户

在 wallet-cli 中确认恢复的地址与原记录一致后，再用 `agent-wallet add wallet_cli` 关联恢复的账户。请使用新的 Agent Wallet ID、核对过的 wallet-cli 账户 ID 和对应的密码来源。让代理使用同一个 `WALLET_CLI_HOME`，签名时指定恢复后的钱包 ID。该进程中的所有 wallet-cli 账户都从这个目录读取密钥库。`AGENT_WALLET_DIR` 单独指定 Agent Wallet 配置目录。`wallet-cli backup --keystore` 导出的备份文件仍需用加密时的密码解锁。

---

## 日常使用

### Agent-wallet 到底是什么？

一个面向 AI 代理的签名层。它为你的代码提供统一的接口——`getAddress`、`signTransaction`、`signTypedData`——并把每个请求交给你配置的密钥后端（`wallet_cli`、`privy` 或 `raw_secret`）。`signTransaction` 将签好名的交易返回给调用方。要一次完成 TRON 转账的构建、签名和广播，可使用 wallet-cli 集成提供的 `signAndBroadcast`。[TRON 广播行为](./Developer/SDK-Guide.md#tron-broadcast-compatibility)。

### Agent-wallet 和 wallet-cli，我该用哪个？

- **wallet-cli** 负责保管私钥（加密 keystore），是新用户和 BANK OF AI 工具的官方配置入口。参见 [wallet-cli](../wallet-cli/quickstart.md)。
- **Agent-wallet** 面向基于 `@bankofai/agent-wallet` SDK 构建的代码。使用 `wallet_cli` 类型时，它通过你的 wallet-cli 账户签名，两者可以共用同一把私钥。

### CLI 和 SDK，我该用哪个？

- **CLI** — 命令行工具，用于配置钱包和手动测试签名
- **SDK** — TypeScript 库，用于在你自己的代码里直接调用签名

SDK 读取的就是 CLI 创建的配置。

### 能签名一段普通消息吗？

不能。3.x 只签名交易和 EIP-712 / TIP-712 结构化数据；`sign msg`、`signMessage()` 和 `signRaw()` 都已移除。

### 一台电脑能建几个钱包？

不限。你可以为不同的 AI 代理、不同的链、不同的用途分别配置钱包。用 `agent-wallet add` 添加，用 `agent-wallet use` 切换。

---

## 钱包类型

### `wallet_cli`、`privy` 和 `raw_secret` 有什么区别？

| | `wallet_cli` | `privy` | `raw_secret` |
| :--- | :---: | :---: | :---: |
| **私钥存储** | ✅ wallet-cli 加密 keystore | ☁️ Privy 云端托管 | ❌ 明文保存在 `wallets_config.json` |
| **代理读到 Agent-wallet 的配置** | ✅ 里面没有私钥（只有 wallet-cli 账户 ID 和密码来源） | ✅ 里面没有私钥（API 凭据，其中 app secret 可用 exec 脚本） | ❌ 私钥瞬间被盗 |
| **签名是否需要联网** | 取决于密码来源是否需要联网 | 是（Privy API） | 否 |
| **适用场景** | ✅ 本机生产签名 | ✅ 使用 Privy 的服务端代理 | ⚠️ 仅限完全隔离的开发环境 |

:::danger `raw_secret` 会以明文暴露你的私钥
任何能读取你主目录文件的进程都能读到私钥。只在完全隔离的测试环境中配合一次性私钥使用 `raw_secret`。
:::

:::tip 用 exec 脚本保存 wallet-cli 和 Privy 的凭据
使用 `--cli-password-exec` / `--app-secret-exec`，让凭据在需要时（例如从 1Password）读取，而不是写进 `wallets_config.json`。在 `direct` 提示中输入的密码会以明文保存在那里（文件权限 `0600`）。
:::

### `network` 参数可以填哪些值？

只接受精确的规范 CAIP-2 标识：

| 值 | 说明 |
| :--- | :--- |
| `tron:728126428` | TRON 主网 |
| `tron:3448148188` | TRON Nile 测试网 |
| `tron:2494104990` | TRON Shasta 测试网 |
| `eip155:1` | Ethereum 主网 |
| `eip155:56` | BSC 主网 |
| `eip155:97` | BSC 测试网 |
| `eip155:137` | Polygon 主网 |
| `eip155:8453` | Base 主网 |
| `eip155:42161` | Arbitrum 主网 |

> 支持 `eip155:<chainId>` 和 `tron:<chainId>` 两种格式。链 ID 必须由 1 至 32 位十进制数字组成，首位为 `1` 至 `9`。例如，`eip155:1` 有效，`eip155:01` 和 `tron:0` 会触发 `NetworkError`。
>
> 用 `wallet-cli networks -o json` 查看当前安装实际支持的网络。`wallet_cli` 需要匹配网络标识、链族和链 ID。其 EVM 链 ID 最大为 `9007199254740991`，超过上限会先触发 `NetworkError`。 如果标识格式有效，但已安装的 wallet-cli 没有列出该网络，适配器会返回 `network_mismatch`。

---

## 安全

### 私钥会离开我的电脑吗？

`raw_secret` 和 `wallet_cli` 钱包都在本机签名——Agent-wallet 签名时不发起网络请求。`privy` 钱包是例外：私钥由 Privy 托管（从不出现在你的磁盘上），签名请求发往 Privy API。

### `wallet_cli` 钱包是如何处理密码的？

Agent-wallet 从不读取或解密 wallet-cli 的 keystore。每次签名时，它会固定所配置的账户和网络，获取密码（每次都重新执行 exec 脚本，默认 10 秒超时），只把密码写入这一次 wallet-cli 子进程的 stdin，并核对返回的签名者与账户一致。密码从不出现在命令行参数中。

### 怎样安全地保存凭据？

- ✅ 使用密码管理器（1Password、Bitwarden），并通过 exec 脚本引用
- ❌ 不要把凭据硬编码在源码里，也不要作为命令行参数传入
- ❌ 不要把 `~/.agent-wallet/wallets_config.json` 或 `.env` 文件提交到 git

---

## 安装与环境

### 支持哪些操作系统？

支持 macOS、Linux 和 Windows。Node.js 版本需同时满足所用 Agent Wallet 软件包与已安装的 wallet-cli。参见 [SDK 版本要求](./Developer/SDK-Guide.md#sdk-version-requirements)。

在支持 Unix 权限的平台上，Agent Wallet 保存钱包配置时会尝试将文件权限设为 `600`、目录权限设为 `700`。读取已有配置时不会修改权限。在 Windows 上，请将 `AGENT_WALLET_WALLET_CLI_PATH` 指向 wallet-cli 的 JavaScript 入口。

### `npm install -g` 报权限错误？

在 macOS / Linux 上很常见。两种解决方法：

**方法一（推荐）：用 nvm 管理 Node.js**——它把全局包装在你的用户目录下，不需要 `sudo`。

**方法二：未使用 nvm 时，将 npm 全局安装目录改到用户目录下**

```bash
mkdir -p ~/.npm-global
npm config set prefix "$HOME/.npm-global"
export PATH="$HOME/.npm-global/bin:$PATH"
```

要让新终端也能找到命令，请将上面的 `export` 语句加入当前 shell 读取的启动文件，例如交互式 Bash 的 `~/.bashrc` 或 Zsh 的 `~/.zshrc`。

### 代理提示"wallet not found"或"network is required"？

最常见的原因：

1. **存储目录不对**：创建钱包时用了 `--dir`，但代理查找的是默认路径。在代理的运行环境中设置 `AGENT_WALLET_DIR="/your/custom/path"` 并重启代理。
2. **列表中没有 `*` 标记。** 运行 `agent-wallet list`。如果列出了钱包却没有星号，请从列表中选择一个 ID，执行 `agent-wallet use <id>`。CLI 签名时若省略 `-w`，必须有有效的激活钱包。SDK 仅在未设置激活 ID 或 ID 为空时默认使用第一个条目。如果 ID 指向的钱包已不存在，SDK 会抛出 `WalletNotFoundError`。
3. **缺少网络或网络不规范**：`raw_secret` 和 `wallet_cli` 钱包需要 `tron:3448148188`、`eip155:56` 这样的网络。

### 添加 `wallet_cli` 钱包时提示 `wallet-cli not found`？

安装兼容版本（`npm install -g '@tron-walletcli/wallet-cli@^4.13.0'`）。Agent Wallet 3.x 要求 wallet-cli `>=4.13.0 <5.0.0`。如果 `wallet-cli --version` 正常但 Agent Wallet 仍报错，请检查代理运行环境中的 `AGENT_WALLET_WALLET_CLI_PATH`。即使该路径已失效或指向不兼容的版本，它也优先于本地安装的包和 `PATH`。修正或取消设置后重启代理。

### 找不到 `agent-wallet` 命令？

在 macOS 或 Linux 上，先在当前终端加入 npm 的全局可执行目录，再检查命令位置。

```bash
export PATH="$(npm prefix -g)/bin:$PATH"
command -v agent-wallet
```

如果能找到命令，将上面的 export 语句写入 shell 启动文件，放在 npm 初始化之后。在 Windows 上，可执行目录就是 `npm prefix -g` 输出的路径。可以用 PowerShell 的 `Get-Command agent-wallet` 检查命令位置。

---

## OpenClaw 集成

### 必须用 OpenClaw 吗？

不是。Agent-wallet 是独立的签名工具，可以单独通过 CLI 或 SDK 使用。

### OpenClaw 提示"签名失败"或"钱包未连接"？

按以下顺序排查：

1. 确认你使用的工具确实是通过 Agent-wallet 3.x 签名的——新的 BANK OF AI 配置直接使用 [wallet-cli](../wallet-cli/quickstart.md)。
2. 确认已配置钱包：`agent-wallet list` 应至少显示一个钱包，并用 `*` 标出激活钱包。
3. 确认代理的运行环境使用同一个钱包目录（`AGENT_WALLET_DIR`），修改后重启代理。
4. 使用已配置的 EVM 钱包运行 CLI 参考里的 [BSC 测试网消息签名示例](./Developer/CLI-Reference.md#test-message)。成功时终端会打印 `Signature:` 和十六进制签名；这一步只签署示例消息。

### 签名需要付 Gas 吗？

签名本身不花 Gas。只有把签好的交易广播到区块链时才会产生 Gas 费。

---

## 下一步

- 没写过代码？ → [快速开始](./QuickStart.md)
- 喜欢敲命令？ → [CLI 命令行手册](./Developer/CLI-Reference.md)
- 要自己写代理？ → [SDK 接入指南](./Developer/SDK-Guide.md)
- 找现成代码？ → [完整代码示例](./Developer/SDK-Cookbook.md)
- 了解 OpenClaw Extension → [OpenClaw Extension 简介](../Openclaw-extension/Intro.md)
