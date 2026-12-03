# Coding agent (terminal)

A terminal agent built with the Vercel AI SDK that understands a task, reads files, changes or adds code, runs scripts, and loops until done.

## Phases

| # | Phase | You learn | You build | Done when |
|---|---|---|---|---|
| 0 | Setup | Project layout, tsx, env | `coding-agent-loop/` with `package.json`, `.env`, `src/` | `pnpm tsx src/index.ts` prints hello |
| 1 | Model + chat | Provider isolation | `model.ts`, `agent.ts` (plain `streamText`), `cli.ts` | You chat in the terminal with history |
| 2 | Read-only tools | `tool()`, zod schemas, `execute`, how the model sees results | `list_files`, `read_file`, `lib/paths.ts` | "What does this project do?" makes it explore and answer |
| 3 | Agent loop | `stopWhen`, steps, `onStepEnd` logging | Multi-step run, step logging | You can watch each tool call and its step |
| 4 | Write tools | Exact-match edits, tool errors the model can retry | `write_file`, `edit_file` | "Add a function to X" changes the file correctly |
| 5 | Run scripts | Child processes, timeouts, error output as data | `bash` tool, `lib/truncate.ts` | It runs code, sees an error, fixes it, and reruns |
| 6 | System prompt | Prompting a coding agent (explore, plan, act, verify) | `prompt.ts` | Fewer wasted steps, and it verifies its work |
| 7 | Safety | Approval flow, path jail, command blocklist | `lib/approve.ts`, a deny list | Edits and bash need your "y" |
| 8 | Polish | Session save/load, Ctrl+C abort, cost and step display | `AbortSignal`, a sessions file | You can resume yesterday's session |
| 9 | Provider swap | Proving the provider layer works | Second provider via env var | Same agent runs on 2 providers with no other change |

## Tools

Each tool is `{ description, inputSchema (zod), execute }`. The model sends JSON arguments, the SDK validates them, and `execute` runs. Every tool returns text or `{ error }` as data, so the model can read a failure and retry instead of crashing the run.

| Tool | Phase | File | Input | Logic | Returns |
|---|---|---|---|---|---|
| `list_files` | 2 | `tools/list-file.tools.ts` | `dir` (default `.`) | `resolveInRoot(dir)` → `readdir` with file types → folders get a trailing `/` | Array of names, or `{ error }` |
| `read_file` | 2 | `tools/read-file.tools.ts` | `path` | `resolveInRoot(path)` → read as UTF-8 → if over 20,000 characters, cut and add a `[truncated: file has N characters]` note | File text, or `{ error }` |
| `write_file` | 4 | `tools/write-file.tools.ts` | `path`, `content` | `resolveInRoot(path)` → create parent folders (`mkdir` recursive) → write the file, creating or fully overwriting it | `wrote <path> (N characters)`, or `{ error }` |
| `edit_file` | 4 | `tools/edit-file.tools.ts` | `path`, `old`, `new` | `resolveInRoot(path)` → read file → `matches = text.split(old).length - 1` → 0: error "not found", 2 or more: error "matches N times", exactly 1: `text.replace(old, () => new)` and write | `edited <path>`, or `{ error }` |
| `bash` | 5 | `tools/bash.tools.ts` (planned) | `command` | Run in the project root with a timeout, capture stdout and stderr, truncate long output | `{ stdout, stderr }` or `{ error }` |

### Shared logic

- **Path jail** (`lib/paths.ts`): `resolveInRoot(p)` makes the path absolute, then throws if it is not the project root or inside `root + path.sep`. Every file tool calls it first, so `../../etc/passwd` is refused before any filesystem call.
- **Errors as data**: each `execute` wraps its work in `try/catch` and returns `{ error: message }`. The model sees "not found" or "outside project" and chooses a next step.
- **Exact-match edits**: `edit_file` refuses to guess. Zero matches means the model copied the text wrong, and two or more means the text is ambiguous, so it must add surrounding lines. The `() => new` replacer inserts the new text literally, so `$` characters are not treated as patterns.
- **How `edit_file` counts matches**: `text.split(old)` cuts the text at every place `old` appears, so it returns one more piece than the number of cuts. `matches = pieces - 1`.

  ```
  old  = "workersai"
  text = ...const [workersai] = createWorkersAI(...)...export const model = [workersai](...)
                   ✂ cut 1                                                   ✂ cut 2

  pieces:  before | between | after   → 3 pieces
  matches = 3 - 1 = 2
  ```

  | Cuts (matches) | Pieces from `split` | `matches` | Result |
  |---|---|---|---|
  | 0 | 1 (nothing cut) | `1 - 1 = 0` | Error: "old text not found" |
  | 1 | 2 | `2 - 1 = 1` | Replace |
  | 2 | 3 | `3 - 1 = 2` | Error: "matches 2 times" |

  `split` only counts. The swap itself is `text.replace(old, () => new)`, and it runs only when `matches === 1`. `replace` keeps the text before `old`, puts `new` in its place, and keeps the text after.

  ```
  BEFORE:  [ text before ] + [ old ] + [ text after ]
  AFTER:   [ text before ] + [ new ] + [ text after ]
  ```

- **Which to use**: new file or full rewrite uses `write_file`. A small change uses `read_file`, then `edit_file`.

```
model sends tool call
      │
      ▼
 zod validates input ──invalid──► SDK returns the validation error to the model
      │ ok
      ▼
 execute()
   ├─ resolveInRoot(path) ──outside root──► { error } ──┐
   ├─ filesystem call  ──────fails────────► { error } ──┤
   └─ success ──► result text ──────────────────────────┤
                                                        ▼
                                          back to the model, next step
```

## Optional later

- Context compaction
- Subagents with a `delegate` tool
- MCP tools
- Evals on small tasks

## File structure

```
src/
├── index.ts          entry: start the CLI
├── cli.ts            readline loop (outer loop)
├── agent.ts          streamText + stopWhen (inner loop)
├── model.ts          provider setup (the one place to swap)
├── prompt.ts         system prompt
├── tools/
│   ├── index.ts      combine all tools into one object
│   ├── list-file.tools.ts
│   ├── read-file.tools.ts
│   ├── write-file.tools.ts
│   ├── edit-file.tools.ts
│   └── bash.tools.ts
└── lib/
    ├── paths.ts      path jail (stay inside project)
    ├── approve.ts    ask y/n before edits and bash
    └── truncate.ts   cut long tool output
```
