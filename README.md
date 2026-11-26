# opencode-rtk

OpenCode plugin that integrates [rtk](https://github.com/rtk-ai/rtk) — a high-performance CLI proxy that filters and summarizes command output before it reaches your LLM context, cutting token usage dramatically.

## What it does

Hooks OpenCode's `tool.execute.before` event and rewrites every shell command through rtk's own rewrite engine (`rtk hook opencode`):

| You / the agent runs | Actually executes |
|---|---|
| `ls -la` | `rtk ls -la` |
| `git status` | `rtk git status` |
| `grep -r foo .` | `rtk grep -r foo .` |
| `echo hello` | unchanged |

Commands rtk judges unsafe to rewrite (anything that would change OpenCode's permission semantics) pass through untouched.

## Install

Requires `rtk` on PATH (`brew install rtk` or see the rtk docs).

```sh
mkdir -p ~/.config/opencode/plugins
cp rtk.js ~/.config/opencode/plugins/
```

Restart OpenCode — plugins load at session start.

## How it works

Single source of truth is `rtk hook opencode <command>`, which outputs either `{"command":"rtk ..."}` or `{}` when a rewrite would change what OpenCode's own permission rules decide. The plugin never guesses — if rtk errors, times out, or isn't installed, the original command runs unchanged.
