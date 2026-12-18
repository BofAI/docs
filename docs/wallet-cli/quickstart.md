---
title: "Wallet CLI Quick Start"
sidebar_label: "Quick Start"
description: "Install wallet-cli and preview an x402 payment."
---

# Wallet CLI Quick Start

Requires Node.js 22.23.4+ (22.x), 24.22.1+ (24.x), or 26.12.1+.

## Install and inspect

```bash
npm install -g @tron-walletcli/wallet-cli@4.16.0
wallet-cli --version
wallet-cli x402 pay --json-schema -o json
```

The same CLI version is used by the `wallet-cli` Skill in Skills 3.1.0. [Install the Skill](/McpServer-Skills/SKILLS/QuickStart/).

:::tip Permission error on install?
If `npm install -g` fails with a permission error (such as `EACCES`) on macOS or Linux, see npm's official guide: [Resolving EACCES permissions errors when installing packages globally](https://docs.npmjs.com/resolving-eacces-permissions-errors-when-installing-packages-globally).
:::

Since 4.14.0, help, version, and schema discovery do not read wallet data. When a command returns `command: "migration"`, check `data.upgraded` even on exit 0. If `true`, the upgrade finished and you can run your original command. If `data.cancelled` is `true`, the existing data is unchanged and the upgrade is still pending. Both outcomes report `data.originalCommandExecuted: false`.

## Prepare an account

In your own terminal, list the accounts in the current wallet-cli home.

```bash
wallet-cli list -o json
```

A new wallet directory returns `data: []`. Check `meta.warnings` even when the command exits 0. If it names accounts skipped because of an unrecognized wallet format, the list can be partial or empty. Open the same directory with a wallet-cli version that supports those accounts and list them again.

To create your first software account, run the following command and set its master password at the hidden prompts. If the intended account is already listed, select it with `wallet-cli use <account-id>`. To import an existing wallet, see `wallet-cli import --help`.

```bash
wallet-cli create --label main-1 -o json
```

After creating or selecting an account, check its ID and address with `wallet-cli current -o json`. With no active account this command returns `missing_wallet_address`. Perform imports, backups, deletions and password changes yourself in your terminal. Keep passwords and recovery material out of chat.

### Back up a software account {#back-up-account}

In your own terminal, switch to a private backup directory outside your source repository. Replace `<account-id>` with the `data.accountId` for the address you verified above.

```bash
wallet-cli backup '<account-id>' --out ./wallet-backup.json
```

Choose **Native wallet backup** if prompted and store the file offline. It contains the recovery phrase or private key in plaintext. To restore it, enter its `mnemonic` in the hidden prompt of `wallet-cli import mnemonic`, or its `privateKey` in `wallet-cli import private-key`, according to the file’s `secretType`.

For an encrypted Web3 keystore, export with `--keystore` and select the network with `--network`. Restore the file in your terminal with `wallet-cli import keystore <path>`. Enter the destination wallet-cli master password, then the password used at export. An HD account’s keystore restores one private key for the selected chain family. Compare the restored address for that family with your records. The other family’s address is derived from the imported key and can differ from the original HD address.

Before backing up an HD wallet, record its address indices. A fresh `wallet-cli import mnemonic` restores index 0. Derive the other standard indices and compare each address with your records. [Restore a specific address index](../Agent-Wallet/FAQ.md#what-if-i-forget-the-wallet-cli-password).

If the backup has `passphraseSet: true`, keep the original BIP-39 passphrase separately. The backup records only the flag. Restoring this mnemonic requires a wallet that accepts the passphrase. The 4.16.0 `import mnemonic` command has no passphrase option.

If the native backup warns about a legacy TRON derivation path, follow its per-account export instructions while you still have access. A default mnemonic import will not recreate those sub-account addresses.

If `backup` returns `audit_append_failed`, the export file was written but the local export log could not record it. Read the path from `error.details.out` in JSON output and secure the file there. Retrying the same `--out` path returns `output_exists` and preserves the first file.

## Preview a payment

Start the TRON resource server from the [seller quickstart](/x402/getting-started/quickstart-for-sellers/) on port 4021, configured for Nile, or use a test endpoint you control. This reads its payment requirements **without signing or paying**. The command below uses the active account. To preview with a public TRON address, append `--account` followed by that address. The address can be used before importing a wallet.

```bash
wallet-cli x402 pay http://localhost:4021/credit \
  --method GET \
  --network tron:3448148188 \
  --token USDT \
  --scheme exact \
  --max-amount 1 \
  --dry-run -o json
```

A real payment fetches the offer again. If authorization is restricted to the exact recipient shown in the preview, use a client that checks `payTo` before signing. Before paying, confirm the network, recipient, amount, and fees. Remove `--dry-run` only for the authorized payment, and supply the master password through `--password-stdin` from an approved secure source, never a password argument. Cap GasFree fees separately with `--max-gasfree-fee`. On TRON, a first `exact` payment in a token may broadcast `approve(Permit2, MaxUint256)` from the account before paying, unless the endpoint sponsors the approval: it burns the account's Energy or TRX and leaves an unlimited Permit2 allowance on that token. The result reports it in `data.approval`.

For a result with `command: "x402.pay"`, check settlement and delivery separately. A successful receipt with neither `data.payer` nor `data.payment` came from the initial unsigned request. Keep the transaction hash and contact the provider if the resource is missing. [Payment result fields](./command-reference.md#x402-payment-result).

[Command and result reference](/wallet-cli/command-reference/) · [FAQ](/wallet-cli/faq/)
