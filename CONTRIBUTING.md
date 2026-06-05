# Contributing

Thanks for helping improve `repobrief`.

## Development

```bash
npm install
npm test
npm run check
node ./bin/repobrief.js --output CONTEXT.md
```

The package has no runtime dependencies. Please keep new dependencies out of the main CLI unless they unlock a major capability.

## Pull Requests

Good pull requests usually include:

- A focused change.
- Tests for scanner or renderer behavior.
- A README update when CLI behavior changes.
- Before/after output when formatting changes.

## Design Principles

- Local first.
- Fast on medium-sized repositories.
- Useful before a project has great docs.
- Plain Markdown by default.
- Structured JSON for integrations.
