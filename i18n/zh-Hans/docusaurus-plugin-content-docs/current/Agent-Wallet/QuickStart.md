import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 快速开始

:::note
Agent Wallet 文档介绍现有 SDK、服务端和社区集成所使用的 `@bankofai/agent-wallet` 3.x SDK 与 CLI。官方新用户的钱包配置入口是 [wallet-cli](../wallet-cli/quickstart.md)。Agent-wallet 可以连结 wallet-cli 账户（下文路径 A），但绝不会导入或解密 wallet-cli 的密钥。
:::

从零开始，配好一个能让 AI 代理或你自己的代码签名的 Agent-wallet。二选一：

- **路径 A —— 连结 wallet-cli 账户（真实资金推荐）。** 私钥留在 wallet-cli 的加密 keystore 中。
- **路径 B —— 导入原始私钥（仅限开发）。** 私钥或助记词会**以明文**保存在 `~/.agent-wallet/wallets_config.json` 中。

Privy 用户：参见 [CLI 命令行手册 → Privy](./Developer/CLI-Reference.md#privy-wallets)。

:::tip 前置条件 & CLI 命令详解
- 你的 AI 代理支持执行 Shell 命令（OpenClaw、Telegram 机器人、网页聊天、Claude Code、Cursor 等），或者你要在自己的代码里集成 SDK。
- 本页只带你走最短路径。所有命令与参数请查阅 [CLI 命令行手册](./Developer/CLI-Reference.md)。
:::

:::caution 从 2.x 升级？
3.0 移除了 `local_secure`、主密码、`AGENT_WALLET_PASSWORD` 和 `runtime_secrets.json`；配套的 `agent-wallet` / `bankofai-guide` 对话式 Skill 也已在 Skills 3.0.0 中移除。已有的 `local_secure` 钱包不会被转换。升级前请先阅读 [常见问题](./FAQ.md#upgrade-from-2x)。
:::

---

## 第一步：安装

### 1.1 准备环境：安装 Node.js

按本指南操作请使用 **Node.js 22.23.4+（22.x）、24.22.1+（24.x）或 26.12.1+**。wallet-cli 4.16.0 和 Agent Wallet 3.1 都要求这些版本。默认安装的 Agent Wallet 包为 **3.0.0**，该包自身声明 Node.js `>=18.0.0`。参见 [SDK 版本要求](./Developer/SDK-Guide.md#sdk-version-requirements)。

打开终端（Mac 用户按 `Command + 空格` 搜索"终端"），输入：

```bash
node -v
```

- **如果显示 `v22.23.4`+（22.x）、`v24.22.1`+（24.x）或 `v26.12.1`+：** 很好，直接跳到 1.2！
- **如果没有输出、报错或版本较旧：** 前往 **[Node.js 官网](https://nodejs.org)** 下载最新的 **LTS** 安装包。装完后关闭并重新打开终端，再执行一次 `node -v` 确认。

<details>
<summary>开发者推荐：通过 nvm 安装（新手可跳过）</summary>

```bash
# 1. 安装 nvm（已有可跳过）
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# 2. 重新加载终端配置
source ~/.bashrc   # zsh 用户：source ~/.zshrc

# 3. 安装并切换到当前的 Node.js LTS
nvm install --lts && nvm use --lts
```

</details>

### 1.2 安装 Agent-wallet

```bash
npm install -g @bankofai/agent-wallet
```

验证安装：
```bash
agent-wallet --help
```

看到 `Usage: agent-wallet <command> [options]` 以及后面的命令列表，就说明装好了。

---

## 第二步：创建钱包

<Tabs>
<TabItem value="wallet-cli" label="路径 A：wallet-cli（推荐）" default>

**2.1 安装兼容版本的 wallet-cli**（Agent-wallet 3.x 支持 `>=4.13.0 <5.0.0`）：

```bash
npm install -g @tron-walletcli/wallet-cli@4.16.0
wallet-cli --version
```

**2.2 创建或导入 wallet-cli 账户。** 首次使用时，wallet-cli 会初始化 `~/.wallet-cli` 并提示设置主密码。请避免在密码首尾使用空格。无论直接输入密码还是通过脚本读取，Agent Wallet 都会去掉首尾的空格。

```bash
wallet-cli create --label main-1 -o json
```

wallet-cli 4.16.0 的 `import mnemonic` 使用英文 BIP-39 词表并检查校验和，不支持 BIP-39 附加口令。如果原钱包设置过附加口令，请先查看[恢复说明](./FAQ.md#忘了-wallet-cli-密码怎么办)。

如果要恢复已有钱包，改为执行 `wallet-cli import mnemonic --label main-1 -o json` 或 `wallet-cli import private-key --label main-1 -o json`。助记词、私钥和密码都通过隐藏提示输入——绝不要放进命令参数、环境变量、日志或聊天里。备份方法见 [wallet-cli 软件账户备份](../wallet-cli/quickstart.md#back-up-account)。

先检查 JSON 中的 `command`。如果是 `migration`，本次没有创建或导入账户，即使退出码为 `0`。`data.upgraded` 为 `true` 时，重新执行原命令。`data.cancelled` 为 `true` 时，升级仍未完成。只有原命令成功并返回 `data.accountId` 后，才继续下一步。

**2.3 写一个密码脚本**，这样 wallet-cli 密码不会落到 Agent-wallet 的配置里。脚本只负责把密码打印到 stdout——例如使用 1Password CLI：

```bash
#!/bin/sh
op read 'op://Private/wallet-cli-password/password'
```

将 `op://…` 替换为保存该 wallet-cli 主密码的条目引用。如果 `~/bin` 目录尚不存在，先创建目录，再将脚本保存为 `~/bin/fetch-wallet-cli-password.sh`，运行 `chmod 700 "$HOME/bin/fetch-wallet-cli-password.sh"`。代理运行脚本时也需要有权读取该密码。

**2.4 将账户绑定到 Agent Wallet。** 将下方的 `<account-id>` 替换为步骤 2.2 返回的 `data.accountId`。首次导入助记词会恢复索引 `0`。若原账户使用其他索引，先用导入返回的账户 ID [派生原索引](./FAQ.md#derive-wallet-cli-account)，再将 `derive` 返回的 `data.accountId` 填入下方命令。

创建、导入或派生软件账户都会切换 wallet-cli 的激活账户。重复导入助记词可能会切回索引 `0`。如果导入返回 `data.status: "existing"`，wallet-cli 会保留原标签，指定的 `main-1` 可能属于另一个账户。恢复旧账户时，请在绑定前核对 `data.addresses` 中对应链的地址与原记录是否一致。

```bash
agent-wallet start wallet_cli \
  --wallet-id my_cli_wallet \
  --account '<account-id>' \
  --cli-password-exec "$HOME/bin/fetch-wallet-cli-password.sh"
```

Agent Wallet 会检查 wallet-cli 版本和账户，并保存规范的账户 ID 和脚本路径。绑定账户和运行 `resolve-address` 时都不会执行密码脚本。请用第三步的测试签名确认脚本能运行、密码能解锁账户。`start` 的输出末尾应包含以下内容。

```
Wallet 'my_cli_wallet' created:
...
Active wallet: my_cli_wallet

Quick guide:
...
```

:::tip 不用脚本、直接输入密码
运行 `agent-wallet start wallet_cli` 时不带 `--cli-password-exec`，在密码来源提示中选择 `direct`。密码会以明文字符串保存在 `wallets_config.json`（文件权限 `0600`）中。`inspect` 始终显示为 `[redacted]`，但任何能读取该文件的程序都能读到密码。在命令行中传 `--cli-password <密码>` 会被拒绝。
:::

</TabItem>
<TabItem value="raw-secret" label="路径 B：raw_secret（仅限开发）">

:::danger 明文存储
`raw_secret` 会把你的私钥或助记词**不加密**地写入 `~/.agent-wallet/wallets_config.json`。任何能读取你主目录文件的程序都能读到它。只能使用一次性测试私钥。
:::

Agent-wallet 3.x 不生成私钥——请导入一把已有的测试私钥：

```bash
agent-wallet start raw_secret --wallet-id dev_wallet
```

按提示选择 `private_key` 或 `mnemonic` 并输入测试凭据。导入助记词时，填写原测试钱包使用的地址索引。`Derive mnemonic as` 提示会让你选择 `eip155` 或 `tron`。Agent Wallet 3.0.0 不保存这个选择，仍会按各自的路径派生两条链的地址。它使用空的 BIP-39 附加口令，即使助记词校验和有误也可能派生出地址。使用钱包前，请按第三步将地址与原地址核对。

预期输出：

```
Warning: Raw secret material will be stored in plaintext in wallets_config.json.
...
Wallet 'dev_wallet' created:
...
Active wallet: dev_wallet

Quick guide:
...
```

</TabItem>
</Tabs>

---

## 第三步：检查钱包

**核对刚创建的钱包地址。** 下面两条命令使用路径 A 中的 `my_cli_wallet`。如果选了路径 B，把两条命令中的 ID 都换成 `dev_wallet`。

```bash
agent-wallet resolve-address my_cli_wallet
```

`raw_secret` 钱包和支持双链的钱包账户会显示 EVM 和 TRON 两个地址。请根据要测试的链，核对相应地址是否与账户记录一致。

```
Wallet  my_cli_wallet
Type    wallet_cli

Addresses
EVM   0x...
TRON  T...
```

**签署测试消息。** 验证 EVM 地址时使用 BSC 测试网，传入 `-n eip155:97` 并把 `domain.chainId` 设为 `97`。要验证 Nile 上的 TRON 地址，将这两处分别改为 `-n tron:3448148188` 和 `"chainId":3448148188`。本指南中的两种钱包都会在本地签署这条消息。

```bash
agent-wallet sign typed-data '{"types":{"EIP712Domain":[{"name":"name","type":"string"},{"name":"chainId","type":"uint256"}],"Message":[{"name":"contents","type":"string"}]},"primaryType":"Message","domain":{"name":"AgentWallet","chainId":97},"message":{"contents":"hello"}}' -n eip155:97 -w my_cli_wallet
```

成功时会打印 `Signature: <hex>`。

---

## 第四步：让代理用上这个钱包

新建的 SDK provider 会从指定目录读取 `wallets_config.json`。如果集成使用默认签名钱包，用 `agent-wallet list` 核对带 `*` 的钱包。路径 A 可用 `agent-wallet use my_cli_wallet` 选中，路径 B 使用 `agent-wallet use dev_wallet`。如果代理已持有 provider 或签名对象，重启代理以读取新选择。[SDK 钱包解析](./Developer/SDK-Guide.md#resolve-a-wallet)

- 如果你用 `--dir` 把钱包放在了别处，请在代理运行的环境中把 `AGENT_WALLET_DIR` 设为该目录。
- 如果你使用了 `--cli-password-exec`，请确保脚本在那个环境里同样能运行（例如代理运行所用的用户也已登录 1Password CLI）。
- 修改环境变量后，重启你的 AI 代理后台服务使其生效。

---

## 你已经跑通了全流程

| 我想… | 去这里 |
| :--- | :--- |
| 更喜欢命令行？ | [CLI 命令行手册](./Developer/CLI-Reference.md) |
| 要自己写代理？ | [SDK 接入指南](./Developer/SDK-Guide.md) |
| 想找现成的代码？ | [完整代码示例](./Developer/SDK-Cookbook.md) |
| 了解安全设计 | [简介](./Intro.md) |
| 查看常见问题 | [常见问题](./FAQ.md) |
