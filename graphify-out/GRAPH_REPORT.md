# Graph Report - aiall  (2026-12-27)

## Corpus Check
- 37 files · ~21,207 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 392 nodes · 540 edges · 25 communities (16 shown, 9 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9bf64fac`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- core.js
- README.md
- steps
- steps
- Changelog
- package.json
- cli.test.js
- sync-ecosystem.mjs
- AI.ALL ecosystem
- AI.ALL ecosystem
- updates
- Documentation format
- .prettierrc.json
- AI Governance — maintaining instructions
- ALL.md — Project AI Instructions
- pull_request_template.md
- release-check.sh
- smoke-test.sh
- coding.md
- git.md
- integrations.md
- new-project.md
- review.md
- security.md
- testing.md

## God Nodes (most connected - your core abstractions)
1. `run()` - 17 edges
2. `check()` - 11 edges
3. `Changelog` - 11 edges
4. `scripts` - 10 edges
5. `safePath()` - 10 edges
6. `syncTarget()` - 9 edges
7. `maybeStat()` - 9 edges
8. `syncProject()` - 9 edges
9. `steps` - 8 edges
10. `loadPack()` - 8 edges

## Surprising Connections (you probably didn't know these)
- `jsonRun()` --calls--> `run()`  [EXTRACTED]
  test/cli.test.js → test/helpers.js

## Import Cycles
- None detected.

## Communities (25 total, 9 thin omitted)

### Community 0 - "core.js"
Cohesion: 0.10
Nodes (50): addedIn, AGENTS, allMdEntry(), applyPlan(), check(), checkPacksBlock(), cliNames, compareVersions() (+42 more)

### Community 1 - "README.md"
Cohesion: 0.04
Nodes (41): Before you start, Code style, Commits and pull requests, Contributing to AI.ALL, Development, Release, Rules, Adapter sources and verification notes (+33 more)

### Community 2 - "steps"
Cohesion: 0.06
Nodes (41): concurrency, cancel-in-progress, group, GH_TOKEN, TAG, TOKEN, if, needs (+33 more)

### Community 3 - "steps"
Cohesion: 0.06
Nodes (37): concurrency, cancel-in-progress, group, node, os, jobs, macos, test (+29 more)

### Community 4 - "Changelog"
Cohesion: 0.06
Nodes (31): [0.3.0] — 2026-11-14, [1.0.0] — 2026-11-14, [1.1.0] — 2026-12-02, [1.2.0] — 2026-12-03, [1.3.0] — 2026-12-03, [1.4.0] — 2026-12-09, [1.4.1] — 2026-12-10, [1.5.0] — 2026-12-24 (+23 more)

### Community 5 - "package.json"
Cohesion: 0.06
Nodes (31): author, bin, aiall, bugs, url, description, engines, node (+23 more)

### Community 6 - "cli.test.js"
Cohesion: 0.14
Nodes (12): jsonRun(), documents, headings(), withoutCode(), cleanup(), cli, packageVersion, repository (+4 more)

### Community 7 - "sync-ecosystem.mjs"
Cohesion: 0.18
Nodes (22): assert(), assets, badges(), check, ecosystemDocument(), installSection(), link(), main() (+14 more)

### Community 8 - "AI.ALL ecosystem"
Cohesion: 0.15
Nodes (12): AI.ALL, AI.ALL ecosystem, Compatibility and ownership, Dependency boundaries, DS, DS7, Product boundaries, Release order (+4 more)

### Community 9 - "AI.ALL ecosystem"
Cohesion: 0.15
Nodes (12): AI.ALL, AI.ALL ecosystem, Compatibility and ownership, Dependency boundaries, DS, DS7, Product boundaries, Release order (+4 more)

### Community 10 - "updates"
Cohesion: 0.17
Nodes (11): patterns, prefix, actions, interval, updates, commit-message, directory, groups (+3 more)

### Community 11 - "Documentation format"
Cohesion: 0.25
Nodes (8): Commands, Documentation format, Headings, Other guides, README, Requirements, Text, Which document owns which topic

### Community 12 - ".prettierrc.json"
Cohesion: 0.25
Nodes (7): arrowParens, endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma

### Community 13 - "AI Governance — maintaining instructions"
Cohesion: 0.25
Nodes (7): Add a skill, Add an MCP or plugin, Add or update a rule, AI Governance — maintaining instructions, Parallel Git work, Safety, Update an agent adapter

### Community 14 - "ALL.md — Project AI Instructions"
Cohesion: 0.29
Nodes (6): 1. Core rules — every task, 2. Project-specific documentation, 3. Project skills, 4. Instruction maintenance, 5. Completion, ALL.md — Project AI Instructions

### Community 15 - "pull_request_template.md"
Cohesion: 0.50
Nodes (3): How it was checked, What changed, Why

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Documentation format` connect `Documentation format` to `README.md`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **Should `core.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09803921568627451 - nodes in this community are weakly interconnected._
- **Should `README.md` be split into smaller, more focused modules?**
  _Cohesion score 0.044326241134751775 - nodes in this community are weakly interconnected._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.05807200929152149 - nodes in this community are weakly interconnected._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.059743954480796585 - nodes in this community are weakly interconnected._
- **Should `Changelog` be split into smaller, more focused modules?**
  _Cohesion score 0.0625 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.0625 - nodes in this community are weakly interconnected._