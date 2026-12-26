# Release process

How the maintainer releases `@ai.all/aiall`. The section [Publish](#publish) describes the workflow shared by all AI.ALL packages.

## Before the release

1. Move the `Unreleased` lines of `CHANGELOG.md` to a new version heading with the date, and set the same version in `package.json`.
2. Run `npm run ecosystem:sync`, so the registry and the generated files show the new version. `npm test` fails when the README pins another one.
3. Run `npm run verify`: format check, syntax and ecosystem checks, tests and `npm pack --dry-run`. The archive must contain `LICENSE`, `README.md`, `bin/`, `brand/`, `docs/`, `src/` and `templates/`, and nothing else.
4. Run the [compatibility check](#compatibility-check).
5. Commit, then run `bash scripts/release-check.sh`. It checks for a clean tree, an unused tag, the `CHANGELOG.md` section and an unused npm version.

## Publish

Push the release commit and wait until CI passes on `main`:

```bash
git push origin main
```

**Pushing a tag publishes the package and cannot be undone.** Do it only with the explicit approval of the owner. Replace `X.Y.Z` with the version in `package.json`:

```bash
git tag -a vX.Y.Z -m "Release X.Y.Z"
git push origin vX.Y.Z
```

The tag runs `.github/workflows/publish.yml`, which does the following in order:

1. Checks the tag against `package.json` and `CHANGELOG.md`, and runs `npm run verify`.
2. Publishes to npm with provenance through trusted publishing, in the environment `npm`. Final versions go to the dist-tag `latest`, pre-releases such as `X.Y.Z-beta.N` to `next`.
3. Creates the GitHub Release with the matching `CHANGELOG.md` section as its notes.
4. For final versions, notifies `ai-all-ai/homebrew-tap` when the secret `TAP_DISPATCH_TOKEN` is set. The tap also checks npm every six hours. Either way it opens a pull request with the new formula; merge it after its checks pass.

Never republish a version or move a published tag. If a release is wrong, fix it in a new patch version.

The workflow is generated from this repository into DS7, UI and DS by `npm run ecosystem:sync`. Edit it here only.

## After the release

1. Check that npm has the version: `npm view @ai.all/aiall@X.Y.Z version dist.tarball`.
2. Run `npx @ai.all/aiall@X.Y.Z init` in an empty folder.
3. Check that the GitHub Release for `vX.Y.Z` exists and shows the notes.

## Compatibility check

Run this once for each release, in an empty folder, with the archive of the new version and the last published version:

1. Install the last published version and create a project with it: `npx aiall init --path PROJECT`, where `PROJECT` is a new folder.
2. Install the new archive in the same place and run `npx aiall check --path PROJECT`. It must pass before any `sync`; a warning about an older `.ai/ecosystem.md` is expected.
3. Run `npx aiall sync --path PROJECT` and check again. Text you wrote outside the packs block must be unchanged.
4. A release that changes a command, a flag or a file format must be a major version or keep the old behavior.
