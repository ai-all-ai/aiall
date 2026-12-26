# Contributing to AI.ALL

AI.ALL provides portable agent instructions, managed entrypoints, and product-pack routing. Keep changes within those responsibilities.

## Before you start

- Open an issue first for a new command, a new agent adapter or a change to the file format. Small fixes can go straight to a pull request.
- Read [docs/GLOSSARY.md](docs/GLOSSARY.md) for the terms used in the code and docs.

## Development

```bash
npm test            # node --test
npm run check       # syntax checks, ecosystem check, then tests
npm run verify      # what CI runs: format check, npm run check and npm pack --dry-run
bash scripts/smoke-test.sh  # install the packed CLI in an isolated project and run it
npm run ecosystem:sync -- --require-all  # regenerate the shared files; needs ds, ds7 and ui next to this folder
```

The package supports Node.js 18 or newer. The package has no runtime dependencies.

CI runs formatting, checks and the packed CLI smoke test on Node 18, 20, 22 and 24 on Linux, plus Node 22 on Windows for pushes and pull requests to `main`. Run the workflow manually to include the optional macOS Node 22 check (`.github/workflows/ci.yml`).

## Rules

- Code, comments, documentation and commit messages are in English. Documents follow the [documentation format](docs/DOCS-FORMAT.md).
- Do not add a runtime dependency without a clear reason in the pull request.
- The only network request is `upgrade --check`, which reads the npm registry. Do not add other network calls.
- Never overwrite a user's file without a tested rule for it. AI.ALL updates only its marked blocks in `ALL.md` and `.ai/ecosystem.md`; text outside them is preserved.
- A user-visible change needs a test and a line in `CHANGELOG.md` under `Unreleased`.

## Code style

- JavaScript, JSON and YAML are formatted with the Prettier version pinned in the `format` scripts of `package.json`, using the shared `.prettierrc.json`. Run `npm run format`, then `npm run format:check` before committing. CI checks it.
- Editor settings (indentation, line endings, final newline) come from `.editorconfig`.
- Markdown, shell scripts and Ruby files are not formatted by Prettier; keep them consistent with the files around them.

## Commits and pull requests

- One concern per commit. Subject in the imperative mood, under 72 characters. The body explains why.
- Commits use Igor Orlov as the author and contain no attribution trailers, including `Co-authored-by`, `Signed-off-by`, session/tool attribution, or `Generated with` lines.
- The pull request says what changed, why, and how it was checked.

## Release

Releases are made by the maintainer. **Pushing a release tag publishes the package**; see [docs/RELEASE.md](docs/RELEASE.md).
