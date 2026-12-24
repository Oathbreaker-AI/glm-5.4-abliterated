# GLM-5.4 Uncensored API: GLM-5.4 Abliterated

A guide to **GLM-5.4 Abliterated**, the uncensored version of Z.ai's newest flagship: what it is, what it costs, and tested setup files for Claude Code, Codex, OpenCode, OpenClaw and Hermes.

[Oathbreaker AI](https://oathbreaker.ai/models/glm-5-4-abliterated?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=intro) hosts it as a prepaid API that works with OpenAI and Anthropic clients. It went live on December 23, 2026, the day Z.ai released the weights. You send ordinary requests, with no jailbreak prompt to maintain and no GPU to run.

| | |
|---|---|
| Model ID | `oathbreaker-glm-5.4` |
| Base URL | `https://oathbreaker.ai/v1` |
| API formats | Chat Completions, Responses, Anthropic Messages |
| Context window | 1,048,576 tokens |
| Input | Text and images |
| Price per 1M tokens | $3.00 input, $0.30 cached input, $4.00 output |

**[Get an API key](https://oathbreaker.ai/dashboard?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=key)** · [Quick start](#quick-start) · [Agent setup](#set-up-glm-54-in-your-coding-agent) · [Questions](#questions)

## Contents

- [What is GLM-5.4 Abliterated?](#what-is-glm-54-abliterated)
- [What is new in GLM-5.4?](#what-is-new-in-glm-54)
- [Do you need a GLM-5.4 jailbreak?](#do-you-need-a-glm-54-jailbreak)
- [GLM-5.4, GLM-5.3 or GLM-5.3 Flash?](#glm-54-glm-53-or-glm-53-flash)
- [What we tested on launch day](#what-we-tested-on-launch-day)
- [Quick start](#quick-start)
- [Prices and limits](#prices-and-limits)
- [Set up GLM-5.4 in your coding agent](#set-up-glm-54-in-your-coding-agent): [Claude Code](#claude-code) · [Codex](#codex) · [OpenCode](#opencode) · [OpenClaw](#openclaw) · [Hermes](#hermes) · [Any OpenAI-compatible client](#any-openai-compatible-client)
- [Send GLM-5.4 a screenshot](#send-glm-54-a-screenshot)
- [Settings worth having before an agent gets a shell](#settings-worth-having-before-an-agent-gets-a-shell)
- [Questions](#questions)
- [How this repo is checked](#how-this-repo-is-checked)

## What is GLM-5.4 Abliterated?

GLM-5.4 Abliterated is Z.ai's GLM-5.4 with its trained refusals reduced by an edit to the model's weights. That edit is called abliteration. Your agent's own instructions work as written, and a long job is far less likely to stop at a refusal halfway through.

People use two words for this kind of model:

- **Uncensored** describes the result: a model that answers ordinary requests the original would decline.
- **Abliterated** describes the method: the change is made inside the weights, so it's there on every request.

The [abliterated models guide](https://oathbreaker.ai/guides/abliterated-models?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=what-is) covers the idea in more depth.

## What is new in GLM-5.4?

- **Its layers loop.** GLM-5.4 stores 78 layers and runs the middle 28 of them twice, so every token passes through 106. It's Z.ai's first flagship built this way, and it gets a deeper model out of the same number of parameters, about 754 billion.
- **It reads images.** Hand it a screenshot, a diagram or a photo of a whiteboard. GLM-5.3 takes text.
- **It's built for work done through code:** large software projects, security research, games and 3D models.

Z.ai launched the model in November 2026 and released [the original weights](https://huggingface.co/zai-org/GLM-5.4) on December 23.

## Do you need a GLM-5.4 jailbreak?

No. A jailbreak is a prompt written to talk a model out of refusing, and it has to be rewritten each time the model or its host changes. With GLM-5.4 Abliterated the change is already in the model, so you send a normal request with no special system prompt.

| | Jailbreak prompt | Abliterated model |
|---|---|---|
| Where the change is | In your prompt | In the weights |
| Upkeep | Rewrite it when it stops working | None |
| Your system prompt | Shared with the jailbreak | All yours |
| Tokens | Paid for on every request | None added |

There are no jailbreak prompts in this repo because the model doesn't need them. More on the difference: [jailbreak vs abliterated, model by model](https://oathbreaker.ai/guides/jailbreak-vs-abliterated?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=jailbreak).

## GLM-5.4, GLM-5.3 or GLM-5.3 Flash?

All three are abliterated, take up to 1,048,576 tokens of context and run on the same key and balance, so you can switch per request.

| Model | Pick it for | Input |
|---|---|---|
| `oathbreaker-glm-5.4` | Long coding and agent work, and anything that starts from an image | Text and images |
| `oathbreaker-glm-5.3` | Everyday coding and agent tasks, at the same price as GLM-5.4 | Text |
| `oathbreaker-glm-5.3-flash` | Background jobs, summaries and bulk runs at the lowest GLM price | Text and images |

A good pairing for coding agents is GLM-5.4 for the main work and GLM-5.3 Flash for background tasks. The Claude Code files here are set up that way, and the OpenCode files offer both.

## What we tested on launch day

We ran these on the live model on December 23, 2026, through the same gateway code your requests use:

- **The full context window.** One prompt of 1,021,083 tokens with three codes hidden in it. All three came back.
- **Tool calls deep in a conversation.** A forced tool call after 98 messages, then an answer built on the tool's result.
- **A whole file in one call.** 300 lines written through a single streamed tool call, complete to the last line.
- **An agent job.** A small task over four turns, with the model choosing its own tools.
- **Images.** PNG, JPEG, WebP and GIF, and a screenshot handed back by a tool.
- **Caching.** A 117,046-token history sent twice. The second time, 116,992 of those tokens were billed at the cached rate, a tenth of the input price.
- **Speed.** A short request started answering in 0.8 seconds and wrote 96 tokens a second.

## Quick start

1. Create an account, add at least $5 of prepaid credit and create an API key in the [console](https://oathbreaker.ai/dashboard?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=quickstart). The key is shown once.
2. Put the key in your environment at a hidden prompt, so it stays out of your shell history:

   ```sh
   printf 'Oathbreaker API key: '; read -rs OATHBREAKER_API_KEY; export OATHBREAKER_API_KEY; printf '\n'
   ```

   PowerShell 7.2 or later:

   ```powershell
   $env:OATHBREAKER_API_KEY = Read-Host -MaskInput "Oathbreaker API key"
   ```

3. Send one small request ([`examples/curl.sh`](examples/curl.sh)):

   ```sh
   curl https://oathbreaker.ai/v1/chat/completions \
     -H "Authorization: Bearer $OATHBREAKER_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{"model":"oathbreaker-glm-5.4","messages":[{"role":"user","content":"Write a failing test for a CSV import that drops the last row."}],"max_tokens":2048,"reasoning_effort":"low"}'
   ```

Credit is prepaid. A one-time purchase never refills on its own, and a request your balance can't cover is refused with HTTP 402 and costs nothing.

Already in a coding agent? Paste this and it sets itself up:

```text
Read https://oathbreaker.ai/connect.md and set me up with Oathbreaker AI. Use oathbreaker-glm-5.4 as the main model.
```

## Prices and limits

USD per one million tokens. [`scripts/verify.mjs`](scripts/verify.mjs) compares these tables with the live model list every week. You can read that list yourself, without a key: `curl https://oathbreaker.ai/v1/models`.

<!-- prices:start -->
| Model | Input | Cached input | Output |
|---|---|---|---|
| `oathbreaker-glm-5.4` | $3.00 | $0.30 | $4.00 |
| `oathbreaker-glm-5.3` | $3.00 | $0.30 | $4.00 |
| `oathbreaker-glm-5.3-flash` | $0.40 | $0.05 | $1.20 |
<!-- prices:end -->

[Members](https://oathbreaker.ai/pricing?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=pricing) on any monthly plan pay 25% less, which makes GLM-5.4 $2.25 input, $0.225 cached input and $3.00 output. Output includes reasoning tokens.

<!-- cost:start -->
**What an agent step costs:** 48,000 tokens of context with 84% of it cached, plus a 425-token reply, comes to about 3.7 cents, or 2.8 cents for members. $5 of credit covers roughly 135 of those steps.
<!-- cost:end -->

Coding agents send the whole conversation again on every step, so most of their input is text the model has already seen. That's why the cached price matters more than the headline one.

<!-- limits:start -->
| Limit | `oathbreaker-glm-5.4` |
|---|---|
| Context window | 1,048,576 tokens, shared by input, a safety margin and the output you ask for |
| Maximum output | 32,768 tokens per request, including reasoning; 8,192 if you don't set `max_tokens` |
| Function calling | Up to 128 tool definitions, streamed or not |
| Reasoning effort | `low`, `high` or `max`. If you leave it out: `high` for a plain question, `low` for an agent step with tools |
| Images | PNG, JPEG, WebP and GIF, up to 64 per request |
| Request size | 6,291,456 bytes (6 MiB), up to 2,048 messages |
<!-- limits:end -->

The same key also reaches Kimi K3.1 Pro, DeepSeek V4.1 Flash and Qwen 4. [Every model, price and limit](https://oathbreaker.ai/models?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=models).

## Set up GLM-5.4 in your coding agent

Each file reads your key from `OATHBREAKER_API_KEY`, so set it first ([step 2 above](#quick-start)) and start the agent from the same terminal.

### Claude Code

Claude Code speaks the Anthropic Messages format, which the API serves directly. Every model alias points at GLM-5.4, and background tasks go to GLM-5.3 Flash.

```sh
source configs/claude-code/env.sh
claude -p "Reply with OK"
```

In PowerShell, run `. configs/claude-code/env.ps1`. The files: [`env.sh`](configs/claude-code/env.sh), [`env.ps1`](configs/claude-code/env.ps1). Full guide: [GLM-5.4 and other uncensored models in Claude Code](https://oathbreaker.ai/agents/claude-code?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=claude-code).

### Codex

Codex uses the Responses API. Merge [`configs/codex/config.toml`](configs/codex/config.toml) into `~/.codex/config.toml`, keeping its first four lines above any `[section]`, then:

```sh
codex exec "Reply with OK"
```

The file gives Codex the full 1,048,576-token window and compacts the conversation at 70% of it. Full guide: [Codex setup](https://oathbreaker.ai/agents/codex?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=codex).

### OpenCode

Check your version with `opencode --version`, then merge the matching file into `~/.config/opencode/opencode.json` or your project's `opencode.json`:

- OpenCode 1.x: [`configs/opencode/opencode.json`](configs/opencode/opencode.json)
- OpenCode 2.x: [`configs/opencode/opencode.v2.json`](configs/opencode/opencode.v2.json)

```sh
opencode run --model oathbreaker/oathbreaker-glm-5.4 "Reply with OK"
```

Image input is switched on in both files, so you can attach a screenshot. Full guide: [OpenCode setup](https://oathbreaker.ai/agents/opencode?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=opencode).

### OpenClaw

OpenClaw connects through Oathbreaker's provider plugin. GLM-5.4 needs `openclaw-oathbreaker` 2026.12.24 or later:

```sh
openclaw plugins install clawhub:@jirwincline/openclaw-oathbreaker
openclaw onboard --auth-choice oathbreaker-api-key
openclaw models set oathbreaker/oathbreaker-glm-5.4
openclaw infer model run --prompt "Reply with OK"
```

The plugin gives GLM-5.4 its whole 1,048,576-token window and switches on image input. Full guide: [OpenClaw setup](https://oathbreaker.ai/agents/openclaw?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=openclaw).

### Hermes

Outside any Hermes conversation, run `hermes model`, choose **Custom endpoint** and enter:

<!-- hermes:start -->
| Prompt | Value |
|---|---|
| API base URL | `https://oathbreaker.ai/v1` |
| API key | your key, at Hermes's masked prompt |
| API mode | Chat Completions |
| Model | `oathbreaker-glm-5.4` |
| Context length | `1048576` |
<!-- hermes:end -->

Start a new conversation and send `Reply with OK`. Full guide: [Hermes setup](https://oathbreaker.ai/agents?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=hermes#hermes).

### Any OpenAI-compatible client

Set the base URL to `https://oathbreaker.ai/v1` and the model to `oathbreaker-glm-5.4`.

- Python, with the `openai` package: [`examples/chat.py`](examples/chat.py)
- JavaScript, with the `openai` package: [`examples/chat.mjs`](examples/chat.mjs)
- curl: [`examples/curl.sh`](examples/curl.sh)

Each example sends one request and waits up to 650 seconds, enough for a long answer at high effort.

## Send GLM-5.4 a screenshot

[`examples/screenshot.py`](examples/screenshot.py) sends an image with a question:

```sh
python examples/screenshot.py broken-page.png "What is wrong with this layout, and which CSS would fix it?"
```

The image goes inside the request as a base64 data URL:

```json
{
  "model": "oathbreaker-glm-5.4",
  "messages": [{
    "role": "user",
    "content": [
      { "type": "text", "text": "What is wrong with this layout?" },
      { "type": "image_url", "image_url": { "url": "data:image/png;base64,iVBORw0KGgo..." } }
    ]
  }],
  "max_tokens": 4096
}
```

Images are billed as input tokens. A 1,280 by 800 screenshot is about 1,000 tokens, or a third of a cent. A tool can hand one back too, so an agent can take a screenshot, look at the result and fix what it sees.

## Settings worth having before an agent gets a shell

An agent acts on text you didn't write, whatever model it runs. These four settings suit any model:

- **Ask before shell commands,** and allow only the few you're happy to run unattended.
- **Run unattended jobs in a container** with just the project folder mounted.
- **Commit before a long run,** so you can review the whole change as one diff.
- **Give the agent its own API key** with a spending limit, set in your console.

Use the model for lawful work you're authorized to do. The [terms](https://oathbreaker.ai/terms?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=terms) apply to every request.

## Questions

### Is there an uncensored GLM-5.4 API?

Yes. Oathbreaker AI serves GLM-5.4 Abliterated as `oathbreaker-glm-5.4` at `https://oathbreaker.ai/v1`, with streaming, function calling and image input, for $3.00 input, $0.30 cached input and $4.00 output per million tokens.

### Is GLM-5.4 Abliterated the same as GLM-5.4 Uncensored?

They're two names for the same kind of model. "Uncensored" is what people search for, and "abliterated" is how it's made: by editing the weights to reduce trained refusals.

### Can I use GLM-5.4 in Claude Code?

Yes. Set `ANTHROPIC_BASE_URL` to `https://oathbreaker.ai`, `ANTHROPIC_AUTH_TOKEN` to your Oathbreaker AI key and `ANTHROPIC_MODEL` to `oathbreaker-glm-5.4`, or source [`configs/claude-code/env.sh`](configs/claude-code/env.sh). Claude Code's own tools and file edits work as they are.

### How much context does GLM-5.4 take?

Up to 1,048,576 tokens, shared by the input, a safety margin and the output you ask for. Input is counted with GLM's own tokenizer, so the number you plan with is the number the model sees.

### Can I run GLM-5.4 Abliterated locally?

The 8-bit weights are about 780 GB, so running it yourself takes a server with several large GPUs. The hosted API needs no hardware at all. For a model that fits your own machine, the [hardware checker](https://oathbreaker.ai/local?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=local) suggests a build and installs it.

### How do I switch from GLM-5.3?

Change the model name to `oathbreaker-glm-5.4` and keep everything else. The key, the balance and the price per token are the same.

### Who runs this?

Oathbreaker AI, operated by Formacha LLC. GLM-5.4 itself comes from Z.ai; Oathbreaker AI runs the API, accounts, keys and billing. For help, email support@oathbreaker.ai with the error message and request ID, and leave your key out of it.

## How this repo is checked

- **Every week, automatically.** `node scripts/verify.mjs` (Node.js 22 or later, no key needed) compares the setup files, prices, context and output limits and the cost example above with the live `GET /v1/models`. It runs on every push and every Monday.
- **In the agents themselves.** On December 24, 2026, Claude Code 2.1.358, Codex 0.180.0 and OpenCode 1.19.6 each loaded these files and connected to the API. OpenClaw 2026.12.20 installed the plugin and listed GLM-5.4 with its full context and image input.

Something not working? Open an issue with the tool, its version and the error message, without your key.

## More from Oathbreaker AI

- [GLM-5.4 Abliterated, tested on launch day](https://huggingface.co/blog/Oathbreaker-AI/uncensored-glm-5-4-api), the longer write-up on Hugging Face
- [Quality report](https://oathbreaker.ai/benchmarks?utm_source=github&utm_medium=readme&utm_campaign=glm-5-4-abliterated&utm_content=benchmarks): refusals, tool calls and agent tasks, with every answer published
- Setup repos for [GLM-5.3](https://github.com/Oathbreaker-AI/glm-5.3-abliterated), [Kimi K3.1 Pro](https://github.com/Oathbreaker-AI/kimi-k3.1-pro-abliterated), [DeepSeek V4.1 Flash 1214](https://github.com/Oathbreaker-AI/deepseek-v4.1-flash-1214-abliterated) and [Qwen 4](https://github.com/Oathbreaker-AI/qwen4-35b-a3b-abliterated)
- [Oathburn](https://github.com/Oathbreaker-AI/oathburn), the open-source tool for making your own abliterated models

## License

MIT. See [LICENSE](LICENSE).
