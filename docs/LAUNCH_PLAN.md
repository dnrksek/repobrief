# Launch Plan

The 10K-star path is not "build a big framework." It is a small developer tool with a one-command demo, a clear before/after, and obvious value for the current AI coding workflow.

## Positioning

`repobrief` is the missing `README` for AI coding agents.

Tagline options:

- "One command. One context file. Better AI coding sessions."
- "Generate the first briefing every coding agent asks for."
- "Stop making agents rediscover your repo."

## Why This Category

- AI repositories, coding agents, MCP servers, and LLM tooling are among the most visible GitHub categories in 2026.
- Developers are adopting multiple coding agents and need portable project context that is not tied to one vendor.
- The tool can start as a zero-dependency CLI, then expand into MCP, editor, and CI surfaces without changing the core promise.

Market references:

- OSSInsight tracks AI agents, LLM tools, MCP servers, coding agents, RAG, inference, vector DB, vibe coding, and AI assistants in its 2026 AI trending leaderboard: https://ossinsight.io/trending/ai
- GitTrend lists AI Agent, AI Coding Assistant, AI Infrastructure, AI Memory, and AI Skills as visible topic categories while tracking repository engagement daily: https://gittrend.io/
- TechTarget's June 1, 2026 GitHub trending summary says AI-focused learning, agent, and productivity tools continue to dominate the leaderboard: https://www.techtarget.com/searchapparchitecture/tip/What-repos-are-trending-on-GitHub

## First Release Scope

Ship a useful v0.1 in public:

- `npx repobrief --output CONTEXT.md`
- Markdown and JSON output
- Stack and package manager detection
- Script and command detection
- Entry point hints
- Directory and language summaries
- `.repobriefignore`
- CI, issue templates, license, and contribution docs

## GitHub Setup

Recommended repository name:

```text
repobrief
```

Description:

```text
Generate compact, agent-ready briefings for any codebase.
```

Topics:

```text
ai-agents, coding-agents, context-engineering, developer-tools, cli, mcp, codex, claude-code, cursor
```

Homepage:

```text
https://github.com/<owner>/repobrief#readme
```

## First Week Checklist

Day 0:

- Publish GitHub repository.
- Add a real generated `CONTEXT.md` from this repo.
- Create release `v0.1.0`.
- Publish npm package if the name is available.

Day 1:

- Post a short demo GIF or terminal recording.
- Share on Hacker News, Reddit r/programming, Reddit r/LocalLLaMA, X, LinkedIn, and relevant Discords.
- Open 5 beginner-friendly issues.

Day 2-3:

- Add `repobrief diff`.
- Add examples for Next.js, Python, Rust, and Go projects.
- Add a "compare before/after agent prompt" section to README.

Day 4-7:

- Build MCP server mode.
- Add VS Code/Cursor command docs.
- Ask early users for briefs from real repositories and turn gaps into issues.

## Star Mechanics

The README should make three things immediate:

- What it does in one sentence.
- The exact command to try.
- A concrete output preview above the fold.

Avoid burying value under architecture. The first release should feel finished even if the roadmap is large.

## 10K-Star Milestones

- 100 stars: validate one-command demo and README clarity.
- 500 stars: publish npm package, add examples, improve detection accuracy.
- 1,000 stars: add MCP server and PR diff mode.
- 3,000 stars: add editor integrations and CI artifact mode.
- 10,000 stars: become the default portable context layer for coding agents.
