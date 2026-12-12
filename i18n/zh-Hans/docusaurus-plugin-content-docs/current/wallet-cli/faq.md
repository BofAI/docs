---
title: "Wallet CLI 常见问题"
sidebar_label: "常见问题"
description: "wallet-cli 的安装、钱包及支付问题。"
---

# Wallet CLI 常见问题

## 预览需要钱包吗？

`x402 pay --dry-run` 会读取报价。可以使用当前激活的账户，也可以用 `--account` 指定目标链上的公共地址；仅预览时无需导入私钥或解锁钱包。如果两者都没有，CLI 会在请求报价前返回 `missing_wallet_address`。实际付款需要能签名的账户；使用本地加密钱包时，通过安全输入渠道提供主密码。

## 支付失败可以重试吗？

如果 `command` 为 `"migration"`，请在钱包迁移完成后重新预览。若 `command` 为 `"x402.pay"`，再查看 `success`。命令成功时，查看 `data.settled` 和 `data.delivered`，并核对资源正文。若成功回执没有对应的 `data.payer` 和 `data.payment`，请先向服务方核实回执归属，再将交易计入账目。命令失败时，如果 `error.details.paymentStatus` 为 `"settled"`，原交易哈希在 `error.details.txHash` 中。缺少资源时，凭该哈希联系服务方。若结果未知且有候选交易，先到对应网络核查；若没有候选交易，请服务方追查原请求后再决定是否付款。[支付结果字段](./command-reference.md#x402-payment-result)。

B.AI 充值应先看在哪一步出错。如果创建预订单时未收到响应，可用 `bai recharge-orders` 核查是否已有待付款订单。若 `data.creditStatus` 为 `unconfirmed`，请查看 `data.code` 并核实原交易。若已超过补报期限（`RECHARGE_TX_TOO_OLD`），请凭原交易哈希联系 B.AI 支持。若只是报送暂时失败，可用原哈希和原收款账户信息补报。如果处理付款响应失败且 `error.details.paymentStatus` 为 `"settled"`，补报所需的原哈希和收款账户信息在 `error.details` 中。[补报已付款的充值](./command-reference.md#report-existing-recharge)。

## Skill 安装器会安装 CLI 吗？

`npx skills add` 只安装 Skill 定义，使用该命令时需要单独安装匹配版本的 CLI。Skills 3.1.0 提供的 `wallet-cli/install.sh` 可以同时安装 Skill 和 wallet-cli 4.16.0。使用 `--dry-run` 可先预览安装内容。[Skills 快速入门](/zh-Hans/McpServer-Skills/SKILLS/QuickStart/)。
