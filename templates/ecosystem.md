<!-- ecosystem:begin -->
# AI.ALL ecosystem

<!-- Generated from src/ecosystem.json by scripts/sync-ecosystem.mjs. -->

**Registry snapshot checked:** 2026-12-02<br>
**Brand and organization:** AI.ALL · GitHub `ai-all-ai` · npm scope `@ai.all`<br>
**Maintainer metadata:** Igor Orlov

This file is generated from the AI.ALL product registry. Package names and repository URLs are identifiers; the public brand is **AI.ALL**.

## Product boundaries

| Product | Responsibility | Release status |
| --- | --- | --- |
| [AI.ALL](https://github.com/ai-all-ai/aiall) ([`@ai.all/aiall`](https://www.npmjs.com/package/@ai.all/aiall)) | AI agent instructions, pack routing, entrypoint synchronization, and ecosystem registry. | Published on npm `latest` |
| [DS7](https://github.com/ai-all-ai/ds7) ([`@ai.all/ds7`](https://www.npmjs.com/package/@ai.all/ds7)) | Framework-independent web standards, architecture guidance, templates, and quality checks. | Published on npm `latest` |
| [UI](https://github.com/ai-all-ai/ui) ([`@ai.all/ui`](https://www.npmjs.com/package/@ai.all/ui)) | Vue components, design tokens, a living Brandbook, developer tools, and the Media Engine. | Pre-release on npm `next` |
| [DS](https://github.com/ai-all-ai/ds) (`@ai.all/ds`, not published) | Planned production build and optimization engine; not yet published or supported as an installable package. | In development; not published |

## Dependency boundaries

### AI.ALL

- No product runtime dependencies.

### DS7

- `@ai.all/aiall`: Required for shared agent entrypoints and pack synchronization.
- `@ai.all/ui`: Required by the current Nuxt initializer and its Brandbook scaffold; standards and checks remain usable independently.

### UI

- `vue`: Required peer for Vue component exports.
- `nuxt`: Optional peer for the Nuxt module.
- `sharp`: Optional peer for media operations that need image processing.

### DS

- No product runtime dependencies.

## Compatibility and ownership

- AI.ALL works without DS7 or UI. Packs are opt-in and do not install other products by themselves.
- DS7 depends on UI because its current initializer creates a Nuxt application that consumes UI components, styles, and the Brandbook. Removing that dependency requires an explicit UI-free initializer profile and an integration migration.
- UI can be used without AI.ALL or DS7. Its AI.ALL pack is optional.
- DS7 currently provides responsive image generation as well as media validation. Moving generation to UI is a target, not a completed migration; keep the DS7 command until UI feature parity and consumer migration are verified.
- DS is a future production optimization engine. Do not describe it as a CSS-only package or imply that it is available today.

| Integration | Supported use |
| --- | --- |
| AI.ALL alone | Agent entrypoints, instruction routing, and checks without DS7 or UI. |
| AI.ALL + DS7 | Web standards delivered as a pack; DS7 also provides its CLI and QA checks. |
| UI alone | Vue components and styles without AI.ALL or DS7. |
| AI.ALL + UI | Optional UI pack and synchronization when AI.ALL is present. |
| DS7 + UI | Current Nuxt scaffold and Brandbook integration. DS7 depends on UI for this supported workflow. |
| DS | Planned production optimization engine; not installable or covered by a compatibility promise. |

## Version sources

The version columns are a dated snapshot, not inferred from package ranges. Local versions come from the checked-out manifests; npm values come from the registry dist-tags; GitHub values come from the latest public release; tested versions refer to the package version used by the recorded verification. Refresh the snapshot deliberately before a release.

| Product | Local manifest | npm `latest` | npm `next` | Latest GitHub release | Tested version |
| --- | --- | --- | --- | --- | --- |
| AI.ALL | 1.1.0 | 1.1.0 | No next tag | v1.1.0 | 1.1.0 |
| DS7 | 2.11.0 | 2.11.0 | No next tag | v2.11.0 | 2.11.0 |
| UI | 0.4.0-beta.4 | 0.4.0-beta.2 | 0.4.0-beta.4 | v0.4.0-beta.4 | 0.4.0-beta.4 |
| DS | Not available | Not published | No next tag | No release | Not tested |

## Release order

1. Release AI.ALL first when another package changes its pack contract or registry data.
2. Release UI before DS7 when DS7 changes its UI dependency range or Nuxt integration.
3. Release DS7 after the versions it depends on are available. The dependency range must remain installable from the public registry.
4. Release DS only after its package API, compatibility contract, and migration from existing DS7 behavior are verified.

## Shared repository conventions

- Use **AI.ALL**, **Igor Orlov**, GitHub organization `ai-all-ai`, and npm scope `@ai.all` in current public metadata and materials.
- Keep code, comments, commit messages, and technical documentation in English. Localize end-user text through the owning product's locale layer.
- Do not rewrite Git history, third-party authorship, or legally significant copyright notices without evidence and approval.
- Never add attribution trailers to commits in these repositories. Use the repository owner's configured identity and installed commit hooks.
- Keep canonical guidance in its owning package. Other products and target projects link to or consume that source rather than vendoring full copies.
- Do not publish packages or push Git changes without explicit approval.

## Source files

- Canonical machine-readable registry: `src/ecosystem.json` in `@ai.all/aiall`.
- Generated package guide: `docs/ECOSYSTEM.md`.
- Generated README summary: the managed `ecosystem` block in each product README.
- Generated brand assets: `brand/` in each product repository.
<!-- ecosystem:end -->
