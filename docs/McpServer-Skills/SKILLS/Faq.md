# FAQ

:::note
For new setup, follow the [Skills quick start](/McpServer-Skills/SKILLS/QuickStart/). Legacy wallet and installer references below are for existing integrations, not wallet-cli setup instructions.
:::

Questions are ordered by urgency — the ones you're most likely to hit first are at the top, concepts at the bottom.

---

## Something Went Wrong

### The AI says "skill not found" or gives a completely wrong answer

Point the assistant at the installed `SKILL.md`. This example uses the shared global directory. Substitute the actual path for your installation.

```
Please read ~/.agents/skills/sunswap-dex-trading/SKILL.md and check the current price of TRX.
```

If that works, the issue was just the AI's auto-matching. Add clearer keywords next time, like "use the sunswap skill."

If that doesn't work either, check these in order:

1. If you installed with `npx skills`, run `npx skills@1.7.4 list -g` for a user-level installation, or omit `-g` for a project installation. If the Skill is listed, open `SKILL.md` in the directory shown for your client when installation finished.
2. Check the dependency for the Skill you selected. For the SunSwap price example above, `sun --version` should report `1.2.2`. SunPump uses the same version. For SunPerp, TronScan, and USDD, run `npm install` in each installed Skill directory. [Skills quick start](./QuickStart.md)
3. The SunSwap price query works without wallet credentials. For a command that signs or requires an API key, check the settings for that Skill. [Credential setup](#how-do-i-configure-credentials)

### Installation failed

Skills require a program called "Node.js" on your computer (similar to how some apps need Java). If installation fails, it's most likely missing or outdated.

**Simplest fix:** Go to [nodejs.org](https://nodejs.org/), download the latest LTS version (install it like any normal app — just click "Next" through the wizard), then try again.

:::tip Already have Node.js but still getting errors?
Run `node --version` in your terminal. Skills require **22.23.4+ (22.x), 24.22.1+ (24.x), or 26.12.1+**. If your version is too old, download the latest from the official site and install over the old one.
:::

### How do I know the skills installed successfully?

List the installed Skills.

```bash
npx skills@1.7.4 list -g
```

Use `list` without `-g` in the project for project-level installations. Check that the selected Skill’s directory contains `SKILL.md`, then run a read-only example in the intended client. For instance, ask the SunSwap Skill for a TRX quote. For a Codex installation made by the dedicated wallet-cli shell script, check `~/.codex/skills/wallet-cli/SKILL.md` directly, or the path printed for `--skills-dir`. With its default settings, `skills@1.7.4 list -g` can return an empty list even when that file is present. If both Codex copies exist, `npx skills@1.7.4 remove wallet-cli -g` removes the copy under `~/.agents/skills` and leaves the shell-installed copy in place.

---

## Is My Money Safe?

### Will the AI secretly transfer my funds?

For a mainnet transfer, the `wallet-cli` Skill previews the network, recipient, amount, and estimated fee, then asks you to confirm. On Nile or Shasta, a clear request can authorize one ordinary transfer without another prompt.

That said, we recommend using a dedicated wallet with only the funds you intend to trade. Don't load your life savings — just like you wouldn't carry all your cash to the grocery store.

### What if my private key is compromised?

Stop using the exposed key for new activity. The same private key produces the same TRON address on Nile, Shasta, and Mainnet. Even if you only remember using Nile, check the address on Mainnet and each testnet you used. [TRON accounts and keys](https://developers.tron.network/docs/account).

1. Check balances and review any accounts where that address is listed as an Owner or Active signer, including multisig accounts.
2. Create a wallet with a fresh key on a trusted device. Move any assets you control with the exposed key to the new wallet. For shared accounts, coordinate with the other signers to replace the exposed key and keep the signing threshold reachable. [TRON account permissions](https://developers.tron.network/docs/multi-signature).
3. Update the wallet used by your Skills and any saved receiving addresses. Retire the exposed key on every network.

:::tip Prevention is better than cure
Keep separate keys for Mainnet and testing. The wallet-cli setup stores the private key in a local, password-protected keystore. [Wallet CLI quick start](/wallet-cli/quickstart/).
:::

### What should I check when asked to confirm? {#why-does-the-ai-ask-for-confirmation-before-every-transaction}

Check the network, signing account, recipient or contract, amount, fees, and any token approvals against your request. The `wallet-cli` Skill also asks for confirmation before high-risk operations such as account permission changes on any network.

### How do I switch between testnet and mainnet?

Name the Skill and network in your request. For example, the standalone SunSwap Skill supports swaps on Nile through `sun-cli`.

```
Use the standalone SunSwap Skill to quote a swap of 100 TRX for USDT on Nile.
```

In `sun-cli` 1.2.2, `--network nile` selects the Nile router for `swap:quote`. The `pool list` and `pool top-apy` commands use the same SUN analytics API for Mainnet and Nile and send no network parameter. Their results cannot establish which pools are on Nile.

If you use the `wallet-cli` Skill, its `sunswap swap` command supports Mainnet only. You can test transfers and SunSwap V2/V3/V4 liquidity operations on Nile.

The standalone TronScan Skill queries Mainnet. To check a Nile transaction, set `TX_ID` to its transaction ID and run `wallet-cli tx info --txid "$TX_ID" --network tron:3448148188 -o json`. For Shasta use `tron:2494104990`.

### Why is there a difference between the quoted and actual price?

A quote reflects the route and price at the time of the request. The price can change before execution. By default, `wallet-cli sunswap swap` calculates the minimum output from the quote for that run and a 0.5% slippage tolerance. Use `--dry-run` to review the expected output, minimum output, and any approvals before a mainnet swap.

To require a fixed minimum, pass the same `--min-out` in both the preview and execution, in the output token’s smallest units. The CLI returns `slippage_exceeded` if the quote falls below that amount. Changing the minimum or widening the tolerance calls for a new preview and confirmation. [Wallet CLI command reference](/wallet-cli/command-reference/#tron-transaction-execution)

---

## Configuration

### How do I configure credentials?

Use the [wallet-cli setup flow](/wallet-cli/quickstart/) for the official wallet and payment entry. Other Skills keep their own API-key and signing requirements; these settings are not automatically shared with wallet-cli. Never paste a private key or master password into chat, or store the wallet-cli master password in an environment variable.

### Which AI tools support Skills?

Skills 1.7.4 copies files when installing to one client. With default settings, global installs for Codex use `~/.agents/skills` and those for Claude Code use `~/.claude/skills`. Clients with different directories can share files through symlinks when installed together, or receive separate copies with `--copy`. Within each scope, `skills list` groups same-name installations into one entry and shows one path. If you installed separate copies, use the destination shown for your client when installation finished. The separate OpenClaw one-click installer is paused.

---

## Customization

### Can I modify a skill's rules?

To lower SunPerp’s default 20x leverage cap, open the SunPerp directory installed for your client and edit `safety.max_leverage` in `resources/sunperp_config.json`. The script checks this cap when you request a leverage change. To check the leverage already set on the exchange, use `position.js get_leverage` with the contract code and margin mode.

### How do I uninstall or update?

**Uninstall a named Skill.** For a global SunSwap installation managed by `npx skills`, run the following in a terminal. This removes the named Skill across clients at that scope, including its managed links and installation record. For a project installation, run both commands in that project and omit `-g`.

```bash
npx skills@1.7.4 remove sunswap-dex-trading -g
npx skills@1.7.4 list -g
```

**Update a named Skill.** Reinstall from the stable branch with the original client and scope. This example updates SunSwap for Claude Code. Save any local edits you want to keep before reinstalling. For SunPerp, TronScan and USDD, rerun `npm install` in the refreshed Skill directory.

```bash
npx --yes skills@1.7.4 add https://github.com/BofAI/skills/tree/main --skill "SunSwap DEX Trading" -a claude-code -g -y
```

---

## Concepts (for the Curious)

### What's the relationship between "skills" and the "toolbox"?

An MCP server exposes tools to connected clients. Each BANK OF AI Skill describes how to run its own workflow. For example, the standalone SunSwap Skill gets a quote with `sun swap:quote`, and the TronScan Skill runs Node.js scripts. Both work independently of an MCP server. [Skill dependencies](./QuickStart.md)

### Will installing lots of skills slow things down?

Clients that support on-demand loading read Skill names and descriptions first, then load the full instructions for the selected Skill. Startup overhead depends on the client and the number of installed Skills.
