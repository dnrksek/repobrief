# repobrief

[English](README.md) | [한국어](README_KO.md)

Turn any repository into a compact briefing for AI coding agents.

`repobrief` scans a local codebase and writes the context a coding agent usually needs first: stack, commands, entry points, directory map, language mix, risk notes, and a compact file index. It runs offline, has no dependencies, and works before a project has perfect docs.

```bash
npx repobrief --output CONTEXT.md
```

## Why

AI coding agents are strongest when they get the right context early. Most repositories make agents spend tool calls rediscovering the same basics: where the app starts, which commands matter, what stack is in use, and what files are safe to inspect first.

`repobrief` makes that first handoff explicit.

## Example Output

```md
# RepoBrief: demo-app

## Snapshot

- Files indexed: 82 of 82
- Stack: Next.js, React, TypeScript, Tailwind CSS
- Package manager: pnpm

## Start Here

- `src/app/page.tsx`
- `src/server/index.ts`
- `package.json`

## Commands

- test: `pnpm run test`
- build: `pnpm run build`
```

## Install

Use it without installing:

```bash
npx repobrief --output CONTEXT.md
```

Install globally:

```bash
npm install -g repobrief
repobrief --output CONTEXT.md
```

Use from source:

```bash
git clone https://github.com/your-name/repobrief.git
cd repobrief
npm install
npm test
node ./bin/repobrief.js --output CONTEXT.md
```

## CLI

```bash
repobrief [path] [options]
```

Options:

| Option | Description |
| --- | --- |
| `-o, --output <file>` | Write the brief to a file instead of stdout |
| `-f, --format <type>` | `markdown` or `json` |
| `--root <path>` | Repository root to scan |
| `--max-files <number>` | Maximum file records to include |
| `--include-hidden` | Include hidden files and folders |
| `--init` | Create a `.repobriefignore` template |
| `-v, --version` | Print the version |
| `-h, --help` | Show help |

## Ignore Rules

Create a local ignore file:

```bash
repobrief --init
```

`.repobriefignore` supports simple path, folder, and `*` wildcard patterns:

```gitignore
node_modules
dist
coverage
*.snap
fixtures/
```

## JSON Mode

```bash
repobrief --format json --output repobrief.json
```

JSON output is useful for editor extensions, MCP servers, bots, and CI checks that want structured repository context.

## Good Uses

- Attach `CONTEXT.md` to issues before assigning an AI coding agent.
- Add `repobrief` to onboarding docs so contributors can inspect a repo quickly.
- Generate a fresh brief before large refactors.
- Keep a machine-readable `repobrief.json` artifact in CI for internal automation.

## Roadmap

- Configurable scoring for entry points and risky areas.
- `repobrief diff` for PR-sized context packs.
- MCP server mode for live repository brief retrieval.
- Optional token-budgeted output for specific models.
- Language-aware import graph summaries.

## Contributing

This project is intentionally small and dependency-free. Contributions should keep the first run fast, local, and predictable.

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT
