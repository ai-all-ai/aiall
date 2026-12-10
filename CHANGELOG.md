# Changelog

All notable changes to AI.ALL are recorded here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow [Semantic Versioning](https://semver.org/). Earlier versions are in the git history.

## [Unreleased]

## [1.4.1] — 2026-12-10

### Changed

- Remove npm `next`-channel badges from ecosystem documentation and its source template.

## [1.4.0] — 2026-12-09

### Added
- `ecosystem:sync` takes each product's release version from the package.json of the repository next to AI.ALL, so the registry never needs a hand-typed local version.

### Changed
- The registry lists DS 1.0.0 (promoted from `next` to `latest`), DS7 2.15.0 and UI 1.1.1 as tested versions; the DS description no longer names a version or beta status.
- The shared release workflow is now `.github/workflows/publish.yml`, matching the npm trusted publisher setting.

## [1.3.0] — 2026-12-03

### Changed
- Ecosystem tables now show live npm and GitHub release badges instead of hand-written versions, in every product README, `docs/ECOSYSTEM.md` and the tap.
- Generated workflows and CI use `actions/setup-node` v7.

### Fixed
- The generated install block keeps a space before the comment on the winget line.

## [1.2.0] — 2026-12-03

### Added
- Register DS as a tested beta package published on npm `next`.
- Synchronize the DS brand asset and render unpublished prerelease candidates distinctly from npm releases.

### Changed
- One release workflow for every AI.ALL package, generated into each repository: verify, publish to npm with provenance (`latest` for final versions, `next` for pre-releases), then the GitHub Release and the Homebrew formula. AI.ALL now publishes to npm from its release tag as well, through the new `npm run verify` script.
- A generated install block in every package README with macOS (Terminal) and Windows (PowerShell) commands.
- Mark a product as "Release pending" in the generated tables until its version reaches npm.
- Show each product's release version in the generated README tables and add the version table to every package's `docs/ECOSYSTEM.md`.
- Treat beta package repositories as active prerelease products instead of planned work, while keeping unpublished versions separate from npm releases.

## [1.1.0] — 2026-12-02

### Added
- A canonical product registry with generated ecosystem documentation, package README sections and shared brand assets.
- A managed `.ai/ecosystem.md` snapshot that updates without replacing project text outside its markers.

### Changed
- Add a task-oriented documentation index to the README.
- Include `docs/` in the npm package so the documentation linked from the README is available after installation.
- Align current public branding and maintainer metadata with AI.ALL and Igor Orlov.

## [1.0.0] — 2026-11-14

### Added
- `upgrade --check`: compares the installed version with npm on request. Without the flag, `upgrade` makes no network request.
- `init --detect`: selects the agents found on PATH or present in the project and saves them to `.ai/aiall.json`. Cannot be combined with `--agents`.
- `scripts/release-check.sh`: checks a clean tree, the tag, the CHANGELOG section and the npm version before a release.
- `.github/workflows/release.yml`: creates or updates the GitHub Release for a tag, with notes taken from the CHANGELOG section.
- `CONTRIBUTING.md`, `SECURITY.md` and a pull request template for the repository.

### Compatibility
- Projects made with 0.3.0 pass `check` without changes. The packs block is compared without the pack versions in its headings, so a new release of a pack does not fail `check` by itself. `sync` still updates the headings.
- `upgrade` prints the installed version; `upgrade --check` compares it with npm.
- Commands, flags and file formats from 0.3.0 are unchanged.

### Notes
- From 1.0.0, the `aiall-pack.json` format, the CLI flags and the `--json` output follow semantic versioning. Breaking changes need a new major version.

## [0.3.0] — 2026-11-14

### Added
- Packs: `packs list`, `packs add` and `packs remove`. `aiall-core` is built in. Pack manifest: `aiall-pack.json`.
- `--dry-run` for `packs`, and tests for packs.
- `docs/GLOSSARY.md`.

### Changed
- `sync` replaces only the packs block in `ALL.md`; your text is kept.
- The `ALL.md` template no longer has a routing table; sections are renumbered.
- Package metadata: public npm access, homepage and bug tracker.

[Unreleased]: https://github.com/ai-all-ai/aiall/compare/v1.4.1...HEAD
[1.4.1]: https://github.com/ai-all-ai/aiall/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/ai-all-ai/aiall/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/ai-all-ai/aiall/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/ai-all-ai/aiall/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/ai-all-ai/aiall/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/ai-all-ai/aiall/compare/v0.3.0...v1.0.0
[0.3.0]: https://github.com/ai-all-ai/aiall/releases/tag/v0.3.0
