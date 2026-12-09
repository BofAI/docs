---
title: "Wallet CLI 快速入门"
sidebar_label: "快速入门"
description: "安装 wallet-cli 并预览 x402 支付。"
---

# Wallet CLI 快速入门

需要 Node.js 22.23.4+（22.x）、24.22.1+（24.x）或 26.12.1+。

## 安装和检查

```bash
npm install -g @tron-walletcli/wallet-cli@4.16.0
wallet-cli --version
wallet-cli x402 pay --json-schema -o json
```

Skills 3.1.0 的 `wallet-cli` Skill 使用同一 CLI 版本。参见 [Skill 安装步骤](/zh-Hans/McpServer-Skills/SKILLS/QuickStart/)。

:::tip 安装时报权限错误？
在 macOS 或 Linux 上，如果 `npm install -g` 报权限错误（如 `EACCES`），请参考 npm 官方文档：[Resolving EACCES permissions errors when installing packages globally](https://docs.npmjs.com/resolving-eacces-permissions-errors-when-installing-packages-globally)。
:::

从 4.14.0 起，帮助、版本和 schema 查询不读取钱包数据。返回 `command: "migration"` 时，即使退出码为 0，也要检查 `data.upgraded`。值为 `true` 表示升级成功，可以重新运行原命令。如果 `data.cancelled` 为 `true`，旧数据仍待升级。这两种结果都会返回 `data.originalCommandExecuted: false`。

## 准备钱包

先在自己的终端列出当前 wallet-cli 目录中的账户。

```bash
wallet-cli list -o json
```

新钱包目录会返回 `data: []`。即使退出码为 0，也要查看 `meta.warnings`。如果其中列出了因格式无法识别而跳过的账户，列表可能只显示部分账户，也可能为空。请用支持这些账户格式的 wallet-cli 版本，在同一钱包目录重新查询。

要创建第一个软件账户，运行下面的命令，并在隐藏提示中设置主密码。如果列表中已有要使用的账户，可用 `wallet-cli use <账户ID>` 选中它。要导入已有钱包，可查看 `wallet-cli import --help`。

```bash
wallet-cli create --label main-1 -o json
```

创建或选中账户后，用 `wallet-cli current -o json` 核对 ID 和地址。没有当前账户时，这条命令返回 `missing_wallet_address`。导入、备份、删除及修改密码请由本人在终端完成。请勿将密码或恢复材料粘贴到聊天中。

### 备份软件账户 {#back-up-account}

在自己的终端切换到代码仓库之外的私有备份目录。把 `<account-id>` 替换为上一步已核对地址的账户所对应的 `data.accountId`。

```bash
wallet-cli backup '<account-id>' --out ./wallet-backup.json
```

如果出现格式选项，选择 **Native wallet backup** 并将文件离线保管。恢复时按文件中的 `secretType` 选择命令：用 `wallet-cli import mnemonic` 在隐藏提示中输入 `mnemonic`，或用 `wallet-cli import private-key` 输入 `privateKey`。原生备份中的助记词或私钥以明文保存。

如需加密的 Web3 密钥库，导出时加上 `--keystore`，并用 `--network` 选择网络。恢复时在终端运行 `wallet-cli import keystore <path>`，先输入目标 wallet-cli 密钥库的主密码，再输入导出时使用的密码。HD 账户以这种方式恢复的是所选链族的一把私钥。请核对该链族的地址。另一链族的地址会从导入的私钥生成，可能与原 HD 账户的地址不同。

备份 HD 钱包前，请记录使用过的地址索引。在新环境中，`wallet-cli import mnemonic` 会恢复索引 0。其他标准索引需另行派生，并与原地址逐个核对。[恢复指定地址索引的示例](../Agent-Wallet/FAQ.md#忘了-wallet-cli-密码怎么办)。

如果备份中有 `passphraseSet: true`，请另行保管原 BIP-39 附加口令。备份只记录是否设置过口令。恢复这类助记词需要支持输入附加口令的钱包，4.16.0 的 `import mnemonic` 命令没有此选项。

如果原生备份提示某些 TRON 子账户使用旧版派生路径，请在仍能访问钱包时按提示逐个导出。默认的助记词导入流程无法还原这些子账户的原地址。

如果 `backup` 返回 `audit_append_failed`，备份文件已经写入，失败的是本地导出日志。使用 JSON 输出时，从 `error.details.out` 找到并妥善保管该文件。用相同的 `--out` 路径重试会返回 `output_exists`，并保留第一次导出的文件。

## 预览支付

先按[卖家快速入门](/zh-Hans/x402/getting-started/quickstart-for-sellers/)在 4021 端口启动配置为 Nile 的 TRON 资源服务端，或使用你控制的测试接口。以下命令读取支付要求，**不签名、不付款**。下面的命令使用当前选中的账户。若只想查看报价，也可以在命令末尾加上 `--account` 和一个 TRON 公共地址，即使本机还没有导入该地址。

```bash
wallet-cli x402 pay http://localhost:4021/credit \
  --method GET \
  --network tron:3448148188 \
  --token USDT \
  --scheme exact \
  --max-amount 1 \
  --dry-run -o json
```

实际付款会重新获取报价。如果授权限定为预览中显示的收款地址，请使用能在签名前校验 `payTo` 的客户端。确认网络、收款地址、金额和费用后才能付款。实际付款去掉 `--dry-run`，使用 `--password-stdin` 从已授权的安全来源输入主密码；不要把密码放到命令行参数中。GasFree 需要单独限制 `--max-gasfree-fee`。在 TRON 上，某个代币的首次 `exact` 付款可能会先从账户广播 `approve(Permit2, MaxUint256)`（端点代付授权时除外）：这会消耗账户自己的 Energy 或 TRX，并给 Permit2 留下该代币的无限额度授权。结果会在 `data.approval` 中说明。

当前命令返回 `command: "x402.pay"` 时，分别检查付款和交付状态。成功回执若没有对应的 `data.payer` 和 `data.payment`，说明它来自首次未签名请求。若已取得回执但资源缺失，请保存交易哈希并联系服务方。[支付结果字段](./command-reference.md#x402-payment-result)。

[完整命令与结果说明](/zh-Hans/wallet-cli/command-reference/) · [常见问题](/zh-Hans/wallet-cli/faq/)
