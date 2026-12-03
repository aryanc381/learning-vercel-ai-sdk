<p align="center">
  <a href="https://ai-sdk.dev">
    <img src="https://ai-sdk.dev/og/docs?title=AI%20SDK" alt="Vercel AI SDK" width="600">
  </a>
</p>

# Learning the Vercel AI SDK

A learning repo. The goal: understand the [Vercel AI SDK](https://ai-sdk.dev) by building a **provider-agnostic coding agent harness** for the terminal, one phase at a time.

## What's inside

| Folder | What it is |
|---|---|
| [`chat-completion-tools/`](./chat-completion-tools) | First steps: a streaming chat in the terminal with tools (`weather`, unit conversion), multi-step calls, and a custom Cloudflare Workers AI provider |
| [`coding-agent-loop/`](./coding-agent-loop) | The main project: a terminal coding agent that reads files, edits code, runs scripts and loops until the task is done. Its README has the phase plan, tools and file structure |
| [`harness-dummy-repo/`](./harness-dummy-repo) | A small repo the agent built as a test of the harness (the `venv/` inside is generated and not tracked) |

## The coding agent in one picture

```
You type a task
      │
      ▼
cli.ts ──► agent.ts (streamText + stopWhen) ──► model (swap in model.ts)
              │   ▲
   tool call  │   │ result
              ▼   │
   list_files · read_file · write_file · edit_file · bash
              │
   path jail · deny list · y/n approval
```

## Progress

| Phase | Topic | Status |
|---|---|---|
| 0-1 | Setup, model and chat | Done |
| 2-3 | Read-only tools, agent loop | Done |
| 4-5 | Write tools, run scripts | Done |
| 6 | System prompt | Done |
| 7 | Safety (approval, deny list) | Done |
| 8 | Polish (Ctrl+C, usage, sessions, output) | Done |
| 9 | Provider swap | Next |

## Vercel AI SDK docs

| Page | Used for |
|---|---|
| [Introduction](https://ai-sdk.dev/docs/introduction) | The big picture |
| [Generating text](https://ai-sdk.dev/docs/ai-sdk-core/generating-text) | `generateText`, `streamText`, messages |
| [Tools and tool calling](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling) | `tool()`, zod schemas, multi-step loops (`stopWhen`) |
| [Agents](https://ai-sdk.dev/docs/agents/overview) | Building agents on the tool loop |
| [MCP tools](https://ai-sdk.dev/docs/ai-sdk-core/mcp-tools) | Plugging in external tool servers (optional later) |
| [Cookbook](https://ai-sdk.dev/cookbook) | Ready recipes |

The AI SDK changes between major versions, so check the docs against the `ai` version in `package.json` (currently `^7`).

## Run it

```bash
cd coding-agent-loop
pnpm install
pnpm run sunday
```

Create a `.env` in `coding-agent-loop/` first (it is gitignored) with:

```
CLOUDFLARE_ACCOUNT_ID=...
CLOUDFLARE_API_TOKEN=...
CLOUDFLARE_AI_MODEL=...
```

The agent edits files and runs shell commands, so try it in a scratch folder. It asks for your `y` / `n` before every write, edit and command.
