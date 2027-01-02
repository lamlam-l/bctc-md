# Plan: live transcript viewer for the OCR agents

## Goal

A local web page that lists every OCR agent (running and finished) and shows each one's transcript live: prompt, agent text, tool calls, tool results, errors, turns, tokens and cost.

Scope: only the agents started by `node scripts/pdf-md.mjs ocr`. Subagents from interactive Claude Code chats are out of scope.

## How it works today

- `scripts/pdf-md.mjs` splits PDFs into page groups. `work()` builds a prompt and calls `runAgent(claude, { cwd, prompt })`, the only caller.
- `scripts/ocr-agents.mjs` spawns `claude -p --agent bctc-ocr --model haiku --output-format json --no-session-persistence ...`, buffers all of stdout and parses the final result. No transcript is kept.
- After each agent, `work()` appends one summary line to `.bctc-work/ocr-log/<SYMBOL>.jsonl`. The `cost` command and the `ocr` summary read these files.
- `.bctc-work/` is git-ignored. No `package.json` dependencies are needed or wanted: use Node built-ins only.

## Safety rules while building

An OCR run (SSB, NVB, GEE) may still be in progress.

- It has already imported `ocr-agents.mjs`, so editing the scripts does not change it. A **rerun** does load the new code, so never leave `scripts/` half-edited or untested.
- Do not edit `.claude/agents/bctc-ocr.md`: it is read again each time an agent starts.
- Do not run `pdf-md.mjs ocr`, stop any process, or write under `.bctc-work/ocr/`, `.bctc-work/ocr-log/*.jsonl` or `bctc-md/`.
- Test agents share the account's usage limit with the run. Use one agent on one or two pages.

## 1. Capture (`scripts/ocr-agents.mjs`)

1. Replace `--output-format json` with `--output-format stream-json --verbose`. Keep `--no-session-persistence`.
2. Read stdout line by line (buffer partial lines). Take the result from the line with `type: "result"`. The object returned by `runAgent` must keep exactly the same fields and meaning: `ok, text, error, cost, tokens, usage, turns, denied`.
3. Accept an optional `meta` argument (`symbol, file, pages, try`). When present, write `.bctc-work/ocr-log/transcripts/<id>.jsonl`, with `id` = start time + symbol + short random suffix, using only `[A-Za-z0-9_-]`:
   - first line: `{"type":"meta", id, time, symbol, file, pages, try, cwd, prompt, pid: process.pid}`
   - then each CLI event as it arrives, with a receive time added
   - last line: `{"type":"end", time, ...the returned result object}`
4. Before writing an event, recursively replace every base64 image or document payload with a placeholder that keeps the media type and byte size. Inspect a real event stream to find all the places such data appears; it may not be only inside `tool_result`.
5. A logging failure (disk full, locked file, unexpected event shape) must never fail or stop the OCR. Wrap it and carry on.

In `scripts/pdf-md.mjs`, the only change is passing `meta` from `work()`.

Transcripts are kept after the run. Add no automatic deletion.

## 2. Viewer (`scripts/agent-view.mjs`, new)

Run with `node scripts/agent-view.mjs [port]`, default 4777. It prints the URL. It is independent of the OCR process and only reads files.

Server:

- `node:http`, bound to `127.0.0.1` only. Reject requests whose `Host` is not localhost or 127.0.0.1.
- `GET /`: one self-contained HTML page (inline CSS and JS, no CDN).
- `GET /api/agents`: one row per transcript, newest first. Cache parsed files by size and mtime so polling stays cheap.
- `GET /api/agents/<id>?from=<line>`: events from that line on. Validate `id` against the character set above.
- `GET /pdf/<SYMBOL>/<file>`: serve the source PDF from `bctc/`. Reject anything that resolves outside `bctc/`.

Status of an agent:

- has an `end` line: **ok** or **failed** from its `ok` field
- no `end` line and `pid` is alive: **running**
- no `end` line and `pid` is gone: **interrupted**

Page (UI text in English):

- **List:** company, file, pages, try number, status, start time, duration, turns, tokens, cost. Filters for company and status. Totals for what is shown.
- **Detail:** the prompt, then the steps in order. Show each tool call with its input and, collapsed by default when long, its result. Highlight errors and permission denials. Image placeholders link to `/pdf/...#page=N`, taking N from the matching tool call when it can be determined.
- Poll every 2 seconds. Append new steps without resetting the scroll position or collapsed state; follow the bottom only if the user is already there.
- Tokens for a running agent: sum the usage of assistant messages, counting each message id once. Cost appears only when the agent ends.
- Transcript text comes from PDF contents and is untrusted: render it with `textContent`, never as HTML.

## 3. Docs

Add the viewer command to `README.md`, following its existing language and style. Code comments and console messages in `scripts/` are in Vietnamese; keep that.

## 4. Verify

1. `node --check` on all three scripts.
2. With a throwaway script in `.bctc-work/agent-view-test/`, call `runAgent` directly with `cwd` set to that folder (it must stay inside the project so `--agent bctc-ocr` resolves), a real PDF under `bctc/`, one or two pages, and `meta.symbol = "TEST"`. Use the prompt format from `work()`.
3. While it runs, open the viewer and confirm it shows **running** and new steps appear.
4. After it ends, confirm: the returned object has real `cost`, `tokens` and `turns`; the transcript has no base64 data and is reasonably small; the page files were written as before.
5. Kill a second test agent midway and confirm it shows as **interrupted**. Also feed `runAgent` a failing case (for example a nonexistent executable) and confirm it still resolves with `ok: false`.
6. Delete the test folder and the TEST transcripts.
7. `node scripts/pdf-md.mjs cost` still works with the `transcripts/` subfolder present.

## Done when

All checks above pass, the OCR output and summary logs are unchanged in format, and you report what was tested and what was not. Do not commit unless the user asks.
