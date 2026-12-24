# Release process

1. Review changes and run `npm run verify` (format check, `npm run check`, `npm pack --dry-run`).
2. Confirm package name `@ai.all/aiall`, the version, and repository metadata in `package.json`.
3. Check `npm view @ai.all/aiall versions --json` before choosing a new version.
4. Ensure `LICENSE`, `README.md`, `bin/`, `brand/`, `docs/`, `src/` and `templates/` are included in the npm tarball (`npm pack --dry-run`), and nothing else.
5. Review the Git diff and commit/push to the intended repository with owner permission.
6. Push the matching `vVERSION` tag only with explicit owner authorization. Pushing a `vX.Y.Z` tag runs `.github/workflows/publish.yml`, the workflow shared by all AI.ALL packages: it checks the tag against `package.json` and `CHANGELOG.md`, runs `npm run verify`, publishes to npm with provenance through trusted publishing (environment `npm`; final versions go to `latest`, `-beta.N` pre-releases to `next`), then creates the GitHub Release from the matching `CHANGELOG.md` section and, for final versions, asks `ai-all-ai/homebrew-tap` to update the formula. **Pushing a tag publishes the package**, so push it only when the release is approved. A manual fallback is `npm publish --access public --tag latest` with 2FA.
7. Verify `npm view @ai.all/aiall@VERSION version dist.tarball` and exercise `npx @ai.all/aiall@VERSION init` in a fresh temporary project.
8. Check that the GitHub Release for `vVERSION` exists and shows the CHANGELOG notes.

## Compatibility check before publishing

Run this once for each release, in an empty folder, with the tarball of the new version and the previous published version:

1. `npm pack @ai.all/aiall@PREVIOUS` (the last published release) and create a project with it: `npx aiall init --path project`.
2. Install the new tarball into the same project and run `aiall check --path project`. It must pass before any `sync`; a warning about an older `.ai/ecosystem.md` is expected.
3. Run `aiall sync --path project` and check again. Text you wrote outside the packs block must be unchanged.
4. If the release changes a command, flag or file format, the change must be a major version, or it must keep the old behaviour.

Homebrew needs no step from this repository. The release workflow notifies `ai-all-ai/homebrew-tap` when the secret `TAP_DISPATCH_TOKEN` is set; the tap also checks the npm `latest` version every six hours. Either way it opens a pull request that updates its formula. Review and merge that pull request after its checks pass.

The release workflow is generated from this repository into DS7, UI and DS by `npm run ecosystem:sync`; edit it here only.
