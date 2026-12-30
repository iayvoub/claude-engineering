<picture>
  <source media="(max-width: 543px), (min-width: 768px) and (max-width: 839px)" srcset=".github/assets/hero-narrow.svg">
  <source media="(max-width: 1117px)" srcset=".github/assets/hero-mid.svg">
  <img src=".github/assets/hero-wide.svg" width="100%" alt="Claude Code engineering harness. Stop chatting with AI. Start engineering with it. One session runs in five steps: 01 Start, a hook loads the last retro and the memory index. 02 Plan, the main session owns the plan and the limits. 03 Delegate, subagents search, test and read the docs. 04 Verify, nothing is done until the check has run. 05 Stop, a hook asks for the retro before it stops. The next session starts from that retro.">
</picture>

This is the setup I use to run Claude Code for 8+ hours a day on SaaS projects. It is one `CLAUDE.md` template plus the hooks, subagents and memory files that template relies on. Copy it into your project and replace the placeholders.

[How a session runs](#how-a-session-runs) · [Set it up](#set-it-up) · [What is in the repo](#what-is-in-the-repo) · [What I get from it](#what-i-get-from-it)

## How a session runs

A session runs in five steps, and the sections below follow them in order.

<picture>
  <source media="(max-width: 543px), (min-width: 768px) and (max-width: 839px)" srcset=".github/assets/step-start-narrow.svg">
  <source media="(max-width: 1117px)" srcset=".github/assets/step-start-mid.svg">
  <img src=".github/assets/step-start-wide.svg" width="100%" alt="Step 1 of 5: start">
</picture>

### Start: load the retro

Every session opens by reading where the last one stopped, so you never brief the model twice. A `SessionStart` hook prints two files into the context:

| File | What it holds |
| --- | --- |
| `memory/MEMORY.md` | The memory index: one line per stored fact, pointing at files named `user_`, `feedback_` or `project_` |
| The newest file in `docs/retros/` | What changed last time, what was decided, and where to pick up |

The hook is [`session-start.sh`](harness/.claude/hooks/session-start.sh). It caps each file at 6,000 bytes to keep the context small.

<picture>
  <source media="(max-width: 543px), (min-width: 768px) and (max-width: 839px)" srcset=".github/assets/step-plan-narrow.svg">
  <source media="(max-width: 1117px)" srcset=".github/assets/step-plan-mid.svg">
  <img src=".github/assets/step-plan-wide.svg" width="100%" alt="Step 2 of 5: plan">
</picture>

### Plan: the hub decides

The main session is the hub. In my setup that is Opus. It owns the plan, the architecture decisions and the memory, and it stays small because it does not read the codebase itself.

It plans inside hard limits, written into `CLAUDE.md`:

| Change | Limit |
| --- | --- |
| Bug fix | 50 changed lines per session, one fix per commit |
| New feature | 300 lines per session |
| Any file | 500 lines, then extract |

The template also carries an ownership matrix, so each folder has one owner and one mandatory check, and a short list of files nobody edits without a human: middleware, auth configuration and payment handlers.

<picture>
  <source media="(max-width: 543px), (min-width: 768px) and (max-width: 839px)" srcset=".github/assets/step-delegate-narrow.svg">
  <source media="(max-width: 1117px)" srcset=".github/assets/step-delegate-mid.svg">
  <img src=".github/assets/step-delegate-wide.svg" width="100%" alt="Step 3 of 5: delegate">
</picture>

### Delegate: spokes do the legwork

Search results and test logs are what fill a context window. They go to subagents on cheaper models, and only the conclusion comes back to the hub.

- [`grep-agent`](harness/.claude/agents/grep-agent.md) runs on Haiku. It searches the code and answers in five bullets with file paths. It cannot edit anything.
- [`test-agent`](harness/.claude/agents/test-agent.md) runs on Sonnet. It writes and runs unit tests for the files you name, and it may edit test files only.
- [`doc-agent`](harness/.claude/agents/doc-agent.md) runs on Sonnet. It finds current docs for the library versions you use. It cannot edit anything.

<picture>
  <source media="(max-width: 543px), (min-width: 768px) and (max-width: 839px)" srcset=".github/assets/step-verify-narrow.svg">
  <source media="(max-width: 1117px)" srcset=".github/assets/step-verify-mid.svg">
  <img src=".github/assets/step-verify-wide.svg" width="100%" alt="Step 4 of 5: verify">
</picture>

### Verify: show the output

The rule in the template is one line: never claim a task is done without running the verify command and showing its output. You set that command per project, for example `npx tsc --noEmit` for a TypeScript frontend.

For auth and payments the template adds a consensus panel. A phrase you choose asks Gemini Pro, Gemini Flash and Sonnet to review the plan or the diff in parallel. This repo defines the trigger only. You need your own way to call Gemini from Claude Code, such as an MCP server.

Secrets follow the same idea. Claude may read `.env` files for context, but it masks the values in anything it prints.

<picture>
  <source media="(max-width: 543px), (min-width: 768px) and (max-width: 839px)" srcset=".github/assets/step-stop-narrow.svg">
  <source media="(max-width: 1117px)" srcset=".github/assets/step-stop-mid.svg">
  <img src=".github/assets/step-stop-wide.svg" width="100%" alt="Step 5 of 5: stop">
</picture>

### Stop: write the retro

A `Stop` hook checks two things when Claude is about to stop: whether at least 30 lines changed since the last commit, and whether `docs/retros/` has a file dated today. If there is work and no retro, it blocks the stop once and asks for one, written from [`TEMPLATE.md`](harness/docs/retros/TEMPLATE.md). New facts worth keeping go into `memory/` and get a line in the index.

The next session loads that retro, and the loop closes. The hook is [`stop-retro.sh`](harness/.claude/hooks/stop-retro.sh). Change `MIN_LINES` at the top to move the threshold.

## Set it up

You need git, bash and Claude Code.

The copy commands use `-n`, so they never overwrite a file your project already has.

```bash
git clone https://github.com/iayvoub/claude-engineering
cp -n claude-engineering/CLAUDE_EXAMPLE.md your-project/CLAUDE.md
cp -Rn claude-engineering/harness/. your-project/
```

Then:

1. Replace every `[Placeholder]` in `CLAUDE.md` with your stack, your ownership matrix and your verify commands. Delete the sections that do not apply to you.
2. If your project already had a `.claude/settings.json`, a `memory/MEMORY.md` or a `CLAUDE.md`, the copy left yours alone. Merge the `hooks` block from [the harness settings](harness/.claude/settings.json) into your own by hand, or the two hooks will not run.
3. Read the two hook scripts before you run them. They are short.
4. Start Claude Code in the project.

Optional: I also use [claude-flow](https://github.com/ruvnet/ruflo) (now called ruflo) and graphify alongside this. The harness works without them.

## What is in the repo

- [`CLAUDE_EXAMPLE.md`](CLAUDE_EXAMPLE.md) is the context template, with placeholders. It becomes your `CLAUDE.md`.
- [`harness/.claude/settings.json`](harness/.claude/settings.json) wires the two hooks to their scripts.
- [`harness/.claude/hooks/`](harness/.claude/hooks) holds `session-start.sh` and `stop-retro.sh`.
- [`harness/.claude/agents/`](harness/.claude/agents) holds the three subagents.
- [`harness/memory/`](harness/memory) holds the memory index and one example entry.
- [`harness/docs/retros/TEMPLATE.md`](harness/docs/retros/TEMPLATE.md) is the retro template.

Everything under `harness/` is laid out as it sits in your project, so `harness/.claude/hooks/` becomes `.claude/hooks/`.

The template has nine sections:

1. Platform and mission
2. Team and ownership matrix
3. Execution hard limits
4. Local-first deployment
5. Data and machine learning discipline
6. Environment and security hygiene
7. Subagent orchestration
8. Memory, continuity and retros
9. Database and timezone rules

## What I get from it

These are my own results on my own projects, on the 5x Max plan. I have not benchmarked them.

- No quota hits, even with heavy tool use.
- No fake fixes, because nothing counts as done without the verify output.
- Fewer repeated questions. The model follows the project's standards without being reminded.

## Credit and licence

The setup grew out of discussions on r/ClaudeAI, r/claude and r/vibecoding.

[MIT](LICENSE). Made by [Ayoub Chalabi](https://github.com/iayvoub).
