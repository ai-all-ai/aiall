# Graphify workflow

Optional Graphify automation shared by AI.ALL, DS7, UI and DS. This guide is the single home for Graphify commands and tracked artifacts.

## Update and check

Run from the root folder of the package when Graphify is installed:

```bash
npm run graphify:update
npm run graphify:check
```

To build a merged ecosystem graph across sibling checkouts, run in the `aiall` repository:

```bash
npm run graphify:merge
```

## Tracked artifacts

Commit only these review artifacts:

- `graphify-out/graph.json`
- `graphify-out/GRAPH_REPORT.md`
- `graphify-out/wiki/index.md`

Leave `graphify-out/cache/`, `graphify-out/graph.html`, hidden build state and the remaining wiki articles out of Git. The graph is a review artifact, not a source of truth.
