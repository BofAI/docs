---
title: "AI Agent 支付快速入门"
description: "使用 wallet-cli 配置 Agent 的支付入口。"
---

# AI Agent 支付快速入门

本教程使用 **wallet-cli 4.16.0** 内置的 `x402 pay`。钱包配置与签名由 wallet-cli 管理，Agent 负责选择命令、预览支付并解释结果。如果使用 **wallet-cli 5.0.0**，请先安装 `@bankofai/wallet-cli-x402-plugin@1.0.0`，运行 `wallet-cli plugin list -o json` 确认 `x402` 的 `state` 为 `"ok"`。[Wallet CLI 版本说明](/zh-Hans/wallet-cli/#wallet-cli-5-plugins)。

1. 按 [Wallet CLI 快速入门](/zh-Hans/wallet-cli/quickstart/)安装 CLI，在本地配置账户并核对地址。
2. 如需 Skill，按 [Skills 快速入门](/zh-Hans/McpServer-Skills/SKILLS/QuickStart/)选择安装；核对 Skill 的依赖版本与 CLI 一致。
3. 向服务方获取接口 URL，用 `--dry-run -o json` 预览报价。下方命令以本地 Nile `/credit` 接口为例。先检查返回的 `command`。若为 `"migration"` 且 `data.originalCommandExecuted` 为 `false`，CLI 尚未请求该接口。迁移完成后重新运行预览，预览命令本身返回 `command: "x402.pay"`。
4. 预览返回 `data.paymentRequired: true` 时，向用户展示 `data.selected` 中的网络、收款地址、代币合约、以最小单位计的金额。本例使用 Nile `exact`，还应展示其付款授权时长（`maxTimeoutSeconds`）。若缺少收款地址，或授权时长不是买家批准范围内的正整数，请让服务方更正报价后再付款。此 Nile `exact` 预览不含单独授权代币所需的网络费用。实际付款会重新获取报价，要确保收款地址和授权时长都符合买家批准的条件，请使用能在签名前核对这两项的客户端，并从已批准的安全来源读取签名所需的密码。[买家示例中的 30 至 300 秒授权时长检查](/zh-Hans/x402/getting-started/quickstart-for-human/)
5. 先确认返回的 `command` 为 `"x402.pay"`。若 `success` 为 `true`，分别检查 `data.settled` 和 `data.delivered`，保存成功回执中的 `data.paymentResponse.transaction`。若回执来自首次请求的非 402 响应，结果中没有 `data.payer` 和 `data.payment`，请勿将它记为本次付款。若命令失败但 `error.details.paymentStatus` 为 `"settled"`，保留 `error.details.txHash`。资源缺失或回执归属不清时，凭原哈希向服务方核对。[支付结果字段](/zh-Hans/wallet-cli/command-reference/#x402-payment-result)。

```bash
wallet-cli x402 pay http://localhost:4021/credit \
  --network tron:3448148188 --scheme exact --token USDT --max-amount 1 --dry-run -o json
```

收到匹配的 HTTP 402 报价时，预览返回 `data.dryRun: true` 和 `data.selected`。即使该 402 响应同时带有 `PAYMENT-RESPONSE`，预览也只显示报价。如果服务方已返回过付款回执，请先核对原交易再付款。若首次请求直接返回 HTTP 200，CLI 会返回资源响应。即使该响应附有结算回执，这次预览也没有提交付款。

可以这样要求 Agent：

> 使用 wallet-cli 查看本地测试接口 `http://localhost:4021/credit`。先用 `--dry-run` 预览 TRON Nile（`tron:3448148188`）的 USDT 支付要求，上限 1 USDT，不要签名或付款。

不要把私钥或主密码输出到聊天、日志或命令参数中。无需为了验证配置而执行 `echo` 打印私钥。测试支付应使用你控制的测试网收费接口；生产服务可能只支持主网。

若 `error.details.retryPayment` 为 `false`，请停止自动重试。预览报 `no_matching_requirement` 且 `paymentStatus` 为 `"not_sent"` 时，核对报价与所选网络、代币和方案是否匹配。实际付款若返回 `paymentStatus: "unknown"`，请在对应网络查询候选交易，或联系服务方追查原请求。

实际发起 Nile 付款后，即使返回 `paymentStatus: "not_sent"`，单独的 Permit2 额度授权也可能已经广播。若等待额度授权确认超时，请用 `error.details.txId` 在 Nile 查询该笔交易，并核对钱包的 USDT 授权额度后再重试。

- [命令参考](/zh-Hans/wallet-cli/command-reference/)
- [为服务端接入 x402](/zh-Hans/x402/getting-started/quickstart-for-sellers/)
- [x402 SDK](/zh-Hans/x402/sdk-features/)
