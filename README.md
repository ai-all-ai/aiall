<div align="center">
  <img src="https://raw.githubusercontent.com/ai-all-ai/aiall/main/brand/ai-all.svg" width="190" alt="AI.ALL" />
  <p><img src="https://raw.githubusercontent.com/ai-all-ai/aiall/main/brand/aiall.svg" width="56" alt="" /></p>
  <h1>AI.ALL</h1>
  <p><strong>One project instruction system for every AI agent.</strong><br />Portable rules, managed entrypoints, and independent product packs.</p>
  <p>
    <a href="https://www.npmjs.com/package/@ai.all/aiall"><img src="https://img.shields.io/npm/v/@ai.all/aiall?label=npm" alt="npm version" /></a>
    <a href="https://www.npmjs.com/package/@ai.all/aiall"><img src="https://img.shields.io/node/v/@ai.all/aiall?label=Node.js" alt="Node.js version" /></a>
    <a href="https://github.com/ai-all-ai/aiall/actions/workflows/ci.yml"><img src="https://github.com/ai-all-ai/aiall/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="MIT license" /></a>
  </p>
</div>

```bash
npm install --save-dev @ai.all/aiall
npx aiall init
```

AI.ALL creates a project-wide `ALL.md` registry and minimal native entrypoints, which point each coding agent to common rules. It does **not** claim that every agent automatically expands Markdown links, discovers arbitrary skill directories, or obeys all instructions. Real agent loading must be smoke-tested per product and version.

## Documentation map

| If you need to | Start with |
| --- | --- |
| Install and use the CLI | [Install](#install) · [Quick start](#quick-start) · [Commands](#commands) |
| Understand agent support | [Adapter notes](docs/COMPATIBILITY.md) · [Supported adapters](#supported-adapters-and-caveats) |
| Understand packs and product boundaries | [Packs](#packs) · [Ecosystem](docs/ECOSYSTEM.md) · [Glossary](docs/GLOSSARY.md) |
| Prepare a release or contribution | [Release process](docs/RELEASE.md) · [Contributing](CONTRIBUTING.md) · [Documentation format](docs/DOCS-FORMAT.md) |

## Install

<!-- install:begin -->
Requires Node.js 18 or newer. Run the commands in the root folder of your project.

**macOS** (Terminal):

```bash
brew install node                     # once, only if Node.js is missing
npm install --save-dev @ai.all/aiall
npx aiall init
```

**Windows** (PowerShell):

```powershell
winget install OpenJS.NodeJS.LTS      # once, only if Node.js is missing; then open a new window
npm install --save-dev @ai.all/aiall
npx aiall init
```

If PowerShell says that running scripts is disabled, run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, or type `npm.cmd` and `npx.cmd` instead of `npm` and `npx`.

On macOS the `aiall` command is also available outside a project through Homebrew: `brew install ai-all-ai/tap/aiall`.
<!-- install:end -->

## Quick start

After [Install](#install), run the commands in the root folder of your project:

```bash
npx aiall init     # creates the files listed below; existing files are kept
npx aiall check    # verifies managed files and links in ALL.md
```

Without installing, use `npx @ai.all/aiall` in place of `npx aiall`; the generated files do not need the package afterwards.

Then open `ALL.md` and add your project's own rules below the packs block. Commit the files (see [Git and team workflows](#git-and-team-workflows)).

AI.ALL has no third-party runtime dependencies.

To run from a source checkout instead, use `node ./bin/cli.js` in place of `npx @ai.all/aiall`, and pass `--path` with the project folder.

## Commands

| Command | Behavior | Writes files? |
| --- | --- | --- |
| `init` | Create missing `ALL.md`, initial guides, configured native entrypoints, `.ai/ecosystem.md` and `.ai/aiall.json`. With `--detect`, select the agents found on PATH or in the project | Yes; create-only |
| `packs` | `packs list`, `packs add <name>`, `packs remove <name>`: enable or disable packs and refresh the packs block in `ALL.md` | Yes; `--dry-run` previews |
| `detect` | Report detectable CLI installation, adapter-specific project files and configured selection separately | No |
| `sync` | Create missing baseline docs and entrypoints, and refresh managed ecosystem and packs blocks; preserves text outside them | Yes |
| `check` | Check required files, managed adapter differences, Markdown paths in `ALL.md` | No |
| `doctor` | `check` plus detection evidence | No |
| `upgrade` | Print the installed version. With `--check`, compare it with npm and print the upgrade command | No; `--check` reads the npm registry |
| `--version` | Print installed CLI version | No |

Common options:

```bash
npx aiall init --path /projects/shop
npx aiall init --path /projects/shop --all-agents --dry-run
npx aiall init --path /projects/shop --detect --dry-run
npx aiall init --path /projects/shop --agents codex,claude,gemini,cursor,copilot
npx aiall detect --path /projects/shop --json
npx aiall sync --path /projects/shop
npx aiall doctor --path /projects/shop
npx aiall check --path /projects/shop
npx aiall check --path /projects/shop --agents cursor
npx aiall packs add ds7/aiall-pack.json --path /projects/shop --dry-run
```

Default native adapters for a new project: `codex`, `claude`, `gemini`. Optional adapters: `cursor`, `copilot`, `windsurf`, `roo`, `antigravity`. `opencode` and some other coding agents can read `AGENTS.md` directly, so no duplicate native file is generated for them. `init --agents` and `sync --agents` save the selected list in `.ai/aiall.json`. Without an explicit option, `init` and `sync` use the saved list, or the defaults when no config exists. `check` and `doctor` follow the same rule; passing `--agents` to either performs a one-off check and does not change configuration.

`detect` reports CLI installation, project entrypoints and explicit selection as separate evidence, not proof that an agent loads the files. It does not inspect private application folders, install extensions or read secrets. The meaning of each field is in [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md#aiall-detection-and-adapter-selection).

### Safety and repeated runs

- `init` and `sync` create missing instructions and **never overwrite existing custom instructions**. An explicit `--agents` may update only `.ai/aiall.json`; removing an agent from that list never deletes its existing entrypoint.
- `.ai/ecosystem.md` is managed only between its markers; project text outside that block is preserved. A custom file without markers is left untouched and reported as a warning.
- `.ai/aiall.json` is validated before use. Invalid JSON, unsupported schema versions, malformed agent lists and unknown names are errors.
- Writes are preflighted; newly created files are rolled back if a later write fails. The configuration is replaced atomically. Concurrent external edits cannot be fully locked by a local CLI.
- `--dry-run` previews file creations and configuration changes without writes.
- `check` returns nonzero when required files are missing, managed files were edited or file links in `ALL.md` break. An `.ai/ecosystem.md` written by another AI.ALL release, or a guide that a newer release added, is only a warning; `sync` refreshes or adds it.
- Files checked out with Windows line endings (CRLF) pass `check`, and `sync` keeps the line endings of the file.
- `--check` works only with `upgrade`. Other commands reject it instead of writing files.
- `--json` returns one JSON object with `ok`, `command`, `code`, `errors`, `warnings`, `results`, and `issues`; diagnostics go to stdout as JSON without human-readable messages.
- For `detect`, `results` is the per-agent evidence list. For `doctor`, it contains both `files` (the check results) and `detected` (that evidence list).
- Custom entrypoints that do not contain AI.ALL's generated marker result in **warnings**, not destructive repairs; verify actual native loading in the IDE.
- The CLI refuses to read or write through symlinks in managed paths and flags unsafe or external `ALL.md` links.
- No network requests are made by default. `upgrade --check` reads the npm registry, and only when you pass the flag.
- No automatic Git operations or postinstall scripts are used.
- No direct generation of slashes/commands/skills for every IDE: their native discovery formats vary and must be proven per tool.

## Files

For a fresh project using defaults:

```text
project/
├── ALL.md                        # Single instruction router, edited by project agents/developers
├── AGENTS.md                     # Codex/OpenCode and other AGENTS.md consumers
├── CLAUDE.md                     # Native Claude import of ALL.md
├── GEMINI.md                     # Native Gemini import of ALL.md
├── .ai/
│   ├── aiall.json                # Selected native adapters
│   ├── ecosystem.md              # Product boundaries and compatibility
│   ├── GOVERNANCE.md             # Rules for updating the instruction system
│   ├── rules/
│   │   ├── security.md
│   │   ├── git.md
│   │   ├── coding.md
│   │   └── testing.md
│   ├── workflows/
│   │   ├── new-project.md        # Order of work for a new project
│   │   └── review.md
│   └── integrations/registry.md
└── ... original application files untouched
```

With optional `cursor,copilot,windsurf,roo,antigravity`, additional native shims appear at `.cursor/rules/aiall.mdc`, `.github/copilot-instructions.md`, `.windsurf/rules/aiall.md`, `.roo/rules/aiall.md` and `.agents/rules/aiall.md` respectively. In some IDE modes, loading several native files can cause duplicate routing text: prefer only necessary adapters and smoke-test.

The target project does **not** receive `src/`, `bin/`, generator code or a package dependency. The generated Markdown and adapter config are ordinary **tracked Git files**, usable after `git clone` even when the installer is absent.

### Example custom project docs and skills

```text
project/
├── ALL.md                         # Add precisely scoped routing rows here
├── docs/
│   ├── ARCHITECTURE.md
│   ├── SEO.md
│   └── DESIGN.md
├── .agents/skills/
│   ├── frontend/SKILL.md
│   └── performance/SKILL.md
└── src/
```

These custom docs and skills are **not generated by default**. The developer or project agent adds them only when genuinely needed and links each mandatory guide in `ALL.md` with an exact `When → Read` trigger. A file inside `.ai/` or `.agents/skills/` is not automatically executed. Some agents natively index Agent Skills; others require an explicit file read or native adapter.

## Packs

A **pack** is a named set of agent directives. AI.ALL ships the `aiall-core` pack. Other packs are npm packages with an `aiall-pack.json` file, or a project-relative `.json` file such as the one DS7 writes. `@ai.all/ds7` is the recommended engineering standard for web projects.

The project stores only the list of enabled packs, never their text:

```json
{ "packs": ["aiall-core", "ds7/aiall-pack.json"] }
```

`sync` renders the managed directive section of `ALL.md` from the enabled packs. Text you write outside that section is kept. To update a pack, run `npm install --save-dev <pack>@latest` and then `npx aiall sync`. For DS7, run `npx ds7 update` in between. The project state does not change, so no version is recorded in the project.

**Recommended for web projects:** install DS7 as well.

```bash
npx @ai.all/ds7
```

DS7 runs `aiall init` itself and adds the `ds7` pack. Install order does not matter. UI remains an independent package and can add its own optional pack.

## Choose what you use

AI.ALL decides nothing for the project. Switch each part on or off:

| Part | Default | Change it |
| --- | --- | --- |
| Agent entrypoints | `codex`, `claude`, `gemini` | `sync --agents <list>` saves your list; an entrypoint you no longer need is deleted by hand |
| Packs of other products | none; DS7 adds its own | `packs add <name>`, `packs remove <name>` |
| Guides in `.ai/` | created once | They are yours: change or shorten the text, `sync` never overwrites it. Keep the file, because `ALL.md` links to it. If a topic does not apply, write that in one line |
| Order of work for a new project | advice, no check behind it | Edit `.ai/workflows/new-project.md` |

Rules and checks for web sites belong to DS7, components to UI and the static build to DS; each documents its own settings.

## Managing permanent instructions

`ALL.md` is the primary read/route entrypoint, not a giant concatenation of all project docs. The template contains core rules, a task-routing table, a skills table and governance directions.

When a user wants a permanent rule: search existing references, avoid duplicates, prefer updating a related file, add or edit the applicable `ALL.md` routing row and validate links. An agent must not invent new enduring restrictions because it encountered an issue twice. The project owner decides policy changes. Read `.ai/GOVERNANCE.md` for details.

## Git and team workflows

Commit `ALL.md`, `AGENTS.md`, the selected native entrypoints, `.ai/`, and the project-owned skills. Do **not** commit API tokens or `.env` secrets. AI.ALL does not read or change `.gitignore`, does not change branches, does not stage files and does not commit. Add your own ignore rules for dependencies, build output and local secrets; the `.gitignore` of this repository is one example. For simultaneous agents, use separate worktrees and review diffs; `git status` is useful but is not a lock.

Optional CI workflow for the **target** repository (you add it yourself):

```yaml
name: AI instruction integrity
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npx --yes @ai.all/aiall@1.7.0 check
```

Pin a tested release and update deliberately; CI checks structure, **not** that each IDE loads the files.

## Supported adapters and caveats

| Agent | Native file | Delivery | Limitation |
| --- | --- | --- | --- |
| Codex | `AGENTS.md` | Requires agent to explicitly read `ALL.md` | Markdown link is not native import |
| Claude Code | `CLAUDE.md` | Native `@ALL.md` import | Check actual context and import behavior |
| Gemini CLI | `GEMINI.md` | Native `@./ALL.md` import | `/memory show` can confirm loaded memory |
| OpenCode V2 | `AGENTS.md` | Requires file-read of `ALL.md` | Direct config `instructions` can load ALL.md but may duplicate AGENTS.md |
| Cursor | `.cursor/rules/aiall.mdc` | `alwaysApply` directs read of `ALL.md` | Not a true import; may also read AGENTS.md |
| GitHub Copilot | `.github/copilot-instructions.md` | Directs read of `ALL.md` | Different IDE/cloud behaviors, possible duplication |
| Windsurf | `.windsurf/rules/aiall.md` | `always_on` routing text | Verify version's actual trigger support |
| Roo | `.roo/rules/aiall.md` | Routing text | May overlap with AGENTS.md in some versions |
| Antigravity | `.agents/rules/aiall.md` | Inline-file reference where supported | Verify native import semantics per release |

Vendor documentation is linked in [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md). Docs are current research starting points, not guarantees for every version.

## AI.ALL ecosystem

<!-- ecosystem:begin -->
### Product boundaries

| Product | npm `latest` | GitHub release | Responsibility |
| --- | --- | --- | --- |
| [AI.ALL](https://github.com/ai-all-ai/aiall) ([`@ai.all/aiall`](https://www.npmjs.com/package/@ai.all/aiall)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/aiall?label=latest)](https://www.npmjs.com/package/@ai.all/aiall) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/aiall?label=release)](https://github.com/ai-all-ai/aiall/releases) | AI agent instructions, pack routing, entrypoint synchronization, and ecosystem registry. |
| [DS7](https://github.com/ai-all-ai/ds7) ([`@ai.all/ds7`](https://www.npmjs.com/package/@ai.all/ds7)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/ds7?label=latest)](https://www.npmjs.com/package/@ai.all/ds7) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ds7?label=release)](https://github.com/ai-all-ai/ds7/releases) | Framework-independent web standards, architecture guidance, templates, and quality checks. |
| [UI](https://github.com/ai-all-ai/ui) ([`@ai.all/ui`](https://www.npmjs.com/package/@ai.all/ui)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/ui?label=latest)](https://www.npmjs.com/package/@ai.all/ui) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ui?label=release)](https://github.com/ai-all-ai/ui/releases) | Vue components, design tokens, a living Brandbook, developer tools, and the Media Engine. |
| [DS](https://github.com/ai-all-ai/ds) ([`@ai.all/ds`](https://www.npmjs.com/package/@ai.all/ds)) | [![npm latest](https://img.shields.io/npm/v/@ai.all/ds?label=latest)](https://www.npmjs.com/package/@ai.all/ds) | [![GitHub release](https://img.shields.io/github/v/release/ai-all-ai/ds?label=release)](https://github.com/ai-all-ai/ds/releases) | Static build orchestration, safe HTML optimization, optional document-matched CSS inlining, compression and size reporting, as a CLI, a Node API and a Nuxt module. |

See [ecosystem boundaries, dependencies, compatibility and verified versions](docs/ECOSYSTEM.md).
<!-- ecosystem:end -->

## Release

```bash
npm run verify                  # format check, syntax and ecosystem checks, tests, npm pack --dry-run
bash scripts/release-check.sh   # clean tree, unused tag, CHANGELOG section, unused npm version
```

**Pushing a `vX.Y.Z` tag publishes the package**: npm first, then the GitHub Release and the Homebrew formula. Push it only when the release is approved, and never republish an existing version. The full sequence and the shared workflow are described in [docs/RELEASE.md](docs/RELEASE.md).

## Graph navigation

When Graphify is installed, refresh project navigation after structural code or documentation changes:

```bash
npm run graphify:update
npm run graphify:check
npm run graphify:merge
```

Commit `graphify-out/graph.json`, `graphify-out/GRAPH_REPORT.md` and `graphify-out/wiki/index.md`.
Leave cache, HTML, hidden build state and generated community articles out of Git.

## Contributing and security

Contribution rules: [CONTRIBUTING.md](CONTRIBUTING.md). Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## License

MIT. See [LICENSE](LICENSE).
