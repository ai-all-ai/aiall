import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const registry = JSON.parse(fs.readFileSync(path.join(root, 'src/ecosystem.json'), 'utf8'));
const check = process.argv.includes('--check');
const requireAll = process.argv.includes('--require-all');
const start = '<!-- ecosystem:begin -->';
const end = '<!-- ecosystem:end -->';
const generated = '<!-- Generated from src/ecosystem.json by scripts/sync-ecosystem.mjs. -->';
const productDirs = new Map([
  ['aiall', root],
  ['ds7', path.resolve(root, '../ds7')],
  ['ui', path.resolve(root, '../ui')],
  ['ds', path.resolve(root, '../ds')],
]);
const releaseWorkflow = '.github/workflows/publish.yml';
const assets = ['ai-all.svg', 'aiall.svg', 'ds.svg', 'ds7.svg', 'ui.svg'];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function link(product) {
  const repo = `https://github.com/${registry.brand.githubOrganization}/${product.githubRepository}`;
  if (!product.releaseChannel)
    return `[${product.name}](${repo}) (\`${product.package}\`, not published)`;
  return `[${product.name}](${repo}) ([\`${product.package}\`](https://www.npmjs.com/package/${product.package}))`;
}

const shields = 'https://img.shields.io';

function badges(product) {
  const org = registry.brand.githubOrganization;
  const npm = `https://www.npmjs.com/package/${product.package}`;
  const repo = `https://github.com/${org}/${product.githubRepository}`;
  return {
    latest:
      product.releaseChannel === 'latest'
        ? `[![npm latest](${shields}/npm/v/${product.package}?label=latest)](${npm})`
        : '',
    release: `[![GitHub release](${shields}/github/v/release/${org}/${product.githubRepository}?label=release)](${repo}/releases)`,
  };
}

function productRows() {
  return registry.products
    .map((product) => {
      const badge = badges(product);
      return `| ${link(product)} | ${badge.latest} | ${badge.release} | ${product.summary} |`;
    })
    .join('\n');
}

const productHeader = `| Product | npm \`latest\` | GitHub release | Responsibility |
| --- | --- | --- | --- |`;

function versionTable() {
  const rows = registry.products
    .map((product) => {
      const badge = badges(product);
      return `| ${product.name} | ${product.versions.local ?? 'Not available'} | ${badge.latest} | ${badge.release} | ${product.versions.tested ?? 'Not tested'} |`;
    })
    .join('\n');
  return `| Product | Release version | npm \`latest\` | Latest GitHub release | Tested version |
| --- | --- | --- | --- | --- |
${rows}`;
}

function readmeSection() {
  return `### Product boundaries

${productHeader}
${productRows()}

See [ecosystem boundaries, dependencies, compatibility and verified versions](docs/ECOSYSTEM.md).`;
}

function ecosystemDocument(id = 'aiall') {
  const products = `${productHeader}\n${productRows()}`;
  if (id !== 'aiall') {
    const product = registry.products.find((entry) => entry.id === id);
    const dependencies = product.dependencies.length
      ? product.dependencies
          .map((dependency) => `- \`${dependency.package}\`: ${dependency.reason}`)
          .join('\n')
      : '- No product runtime dependencies.';
    const responsibilities = product.responsibilities.map((item) => `- ${item}`).join('\n');
    return `# ${product.name} and the AI.ALL ecosystem

${generated}

**Registry snapshot checked:** ${registry.checkedOn}<br>
**Canonical registry:** [AI.ALL ecosystem guide](https://github.com/ai-all-ai/aiall/blob/main/docs/ECOSYSTEM.md)

This generated summary describes current package boundaries. The AI.ALL guide is the single source for the full dependency matrix, version sources and coordinated release order.

## Products

${products}

## Versions

Release versions come from the checked-out manifests; npm and GitHub columns are live badges and update on their own.

${versionTable()}

## ${product.name} ownership

${responsibilities}

## Dependencies

${dependencies}

## Integration notes

${registry.integrationNotes.map((note) => `- ${note}`).join('\n')}

Refresh this summary from the canonical AI.ALL repository with \`npm run ecosystem:sync -- --require-all\`.`;
  }

  const dependencies = registry.products
    .map((product) => {
      const entries = product.dependencies.length
        ? product.dependencies
            .map((dependency) => `- \`${dependency.package}\`: ${dependency.reason}`)
            .join('\n')
        : '- No product runtime dependencies.';
      return `### ${product.name}\n\n${entries}`;
    })
    .join('\n\n');
  const notes = registry.integrationNotes.map((note) => `- ${note}`).join('\n');
  return `# AI.ALL ecosystem

${generated}

**Registry snapshot checked:** ${registry.checkedOn}<br>
**Brand and organization:** ${registry.brand.name} · GitHub \`${registry.brand.githubOrganization}\` · npm scope \`${registry.brand.npmScope}\`<br>
**Maintainer metadata:** ${registry.brand.owner}

This file is generated from the AI.ALL product registry. Package names and repository URLs are identifiers; the public brand is **AI.ALL**.

## Product boundaries

${products}

## Dependency boundaries

${dependencies}

## Compatibility and ownership

${notes}

| Integration | Supported use |
| --- | --- |
| AI.ALL alone | Agent entrypoints, instruction routing, and checks without DS7 or UI. |
| AI.ALL + DS7 | Web standards delivered as a pack; DS7 also provides its CLI and QA checks. |
| UI alone | Vue components and styles without AI.ALL or DS7. |
| AI.ALL + UI | Optional UI pack and synchronization when AI.ALL is present. |
| DS7 + UI | Current Nuxt scaffold and Brandbook integration. DS7 depends on UI for this supported workflow. |
| DS alone | Stable 1.x CLI, Node API and Nuxt module for any static generator, without AI.ALL, DS7 or UI. |
| DS7 + DS | \`ds7 build\` and \`ds7 ds\` run the DS commands; a project's own DS version takes precedence. |

## Version sources

Release versions come from the checked-out manifests and are the versions each product is releasing. The npm and GitHub columns are live shields.io badges read from the registry dist-tags and the latest public release, so they never need manual edits. Tested versions refer to the package version used by the recorded verification.

${versionTable()}

## Release order

1. Release AI.ALL first when another package changes its pack contract or registry data.
2. Release UI before DS7 when DS7 changes its UI dependency range or Nuxt integration.
3. Release DS7 after the versions it depends on are available. The dependency range must remain installable from the public registry.
4. Release DS before DS7 when DS7 changes its DS dependency range. DS follows semantic versioning; pre-releases go to the npm \`next\` dist-tag.

## Shared repository conventions

- Use **AI.ALL**, **Igor Orlov**, GitHub organization \`ai-all-ai\`, and npm scope \`@ai.all\` in current public metadata and materials.
- Keep code, comments, commit messages, and technical documentation in English. Localize end-user text through the owning product's locale layer.
- Do not rewrite Git history, third-party authorship, or legally significant copyright notices without evidence and approval.
- Never add attribution trailers to commits in these repositories. Use the repository owner's configured identity and installed commit hooks.
- Write documents in the shared [documentation format](https://github.com/ai-all-ai/aiall/blob/main/docs/DOCS-FORMAT.md).
- Keep canonical guidance in its owning package. Other products and target projects link to or consume that source rather than vendoring full copies.
- Do not publish packages or push Git changes without explicit approval.

## Source files

- Canonical machine-readable registry: \`src/ecosystem.json\` in \`@ai.all/aiall\`.
- Generated package guide: \`docs/ECOSYSTEM.md\`.
- Generated README summary: the managed \`ecosystem\` block in each product README.
- Generated brand assets: \`brand/\` in each product repository.`;
}

function templateDocument() {
  return `${start}\n${ecosystemDocument('aiall')}\n${end}\n`;
}

function replaceBlock(text, content, file, name = 'ecosystem') {
  const open = `<!-- ${name}:begin -->`;
  const close = `<!-- ${name}:end -->`;
  const first = text.indexOf(open);
  const last = text.indexOf(close);
  assert(first >= 0 && last > first, `${file} must contain the ${name} markers`);
  assert(
    text.indexOf(open, first + open.length) === -1 &&
      text.indexOf(close, last + close.length) === -1,
    `${file} must contain exactly one ${name} marker pair`,
  );
  return `${text.slice(0, first + open.length)}\n${content}\n${text.slice(last)}`;
}

function nodeRequirement(manifest) {
  const match = /^>=\s*(\d+)(?:\.(\d+))?/.exec(manifest.engines?.node ?? '');
  assert(match, `${manifest.name}: engines.node must be a ">=" range`);
  return match[2] && match[2] !== '0' ? `${match[1]}.${match[2]}` : match[1];
}

function installSection(product, manifest) {
  const { install } = product;
  const spec = install.distTag ? `${product.package}@${install.distTag}` : product.package;
  const add = `npm install ${install.dev ? '--save-dev ' : ''}${spec}`;
  const width =
    Math.max(
      add.length,
      install.start.length,
      'brew install node'.length,
      'winget install OpenJS.NodeJS.LTS'.length,
    ) + 2;
  const line = (command, comment) => (comment ? `${command.padEnd(width)}# ${comment}` : command);
  return `Requires Node.js ${nodeRequirement(manifest)} or newer. Run the commands in the root folder of your project.

**macOS** (Terminal):

\`\`\`bash
${line('brew install node', 'once, only if Node.js is missing')}
${add}
${install.start}
\`\`\`

**Windows** (PowerShell):

\`\`\`powershell
${line('winget install OpenJS.NodeJS.LTS', 'once, only if Node.js is missing; then open a new window')}
${add}
${install.start}
\`\`\`

If PowerShell says that running scripts is disabled, run \`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned\` once, or type \`npm.cmd\` and \`npx.cmd\` instead of \`npm\` and \`npx\`.

On macOS the \`${install.bin}\` command is also available outside a project through Homebrew: \`brew install ai-all-ai/tap/${product.githubRepository}\`.`;
}

const normalize = (s) => (typeof s === 'string' ? s.replace(/\r\n/g, '\n') : s);

function writeOrCheck(file, expected) {
  const actual = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (check) {
    assert(
      normalize(actual) === normalize(expected),
      `Generated file is stale: ${path.relative(root, file)}`,
    );
    return;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, expected);
}

function syncTarget(id, dir) {
  const product = registry.products.find((entry) => entry.id === id);
  const manifestPath = path.join(dir, 'package.json');
  if (!fs.existsSync(manifestPath)) return false;

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert(manifest.name === product.package, `${id}: package name does not match the registry`);
  assert(
    manifest.author === registry.brand.owner,
    `${id}: package author must be ${registry.brand.owner}`,
  );
  assert(
    manifest.version === product.versions.local,
    `${id}: local version does not match the registry`,
  );

  const documented = new Set(product.dependencies.map((dependency) => dependency.package));
  for (const name of Object.keys(manifest.dependencies ?? {}))
    assert(
      !name.startsWith(`${registry.brand.npmScope}/`) || documented.has(name),
      `${id}: dependency ${name} is missing from the registry`,
    );

  if (id === 'aiall') {
    assert(
      !manifest.dependencies?.['@ai.all/ds7'] && !manifest.dependencies?.['@ai.all/ui'],
      'AI.ALL must not require DS7 or UI at runtime',
    );
  }
  if (id === 'ui') {
    assert(
      !manifest.dependencies?.['@ai.all/aiall'] && !manifest.dependencies?.['@ai.all/ds7'],
      'UI must not require AI.ALL or DS7 at runtime',
    );
    assert(manifest.peerDependencies?.vue, 'UI must declare Vue as a peer dependency');
    assert(manifest.peerDependencies?.nuxt, 'UI must declare Nuxt as a peer dependency');
    assert(
      manifest.peerDependenciesMeta?.nuxt?.optional === true,
      'UI Nuxt peer dependency must remain optional',
    );
  }

  const readme = normalize(fs.readFileSync(path.join(dir, 'README.md'), 'utf8'));
  if (id === 'aiall') {
    for (const [, pinned] of readme.matchAll(/@ai\.all\/aiall@(\d+\.\d+\.\d+)/g))
      assert(
        pinned === manifest.version,
        `aiall/README.md pins @ai.all/aiall@${pinned}, expected ${manifest.version}`,
      );
  }
  if (id === 'ui') {
    const packPath = path.join(dir, 'aiall-pack.json');
    if (fs.existsSync(packPath)) {
      const pack = JSON.parse(fs.readFileSync(packPath, 'utf8'));
      assert(
        pack.version === manifest.version,
        `ui/aiall-pack.json has version ${pack.version}, expected ${manifest.version}`,
      );
    }
  }
  if (id === 'ds7') {
    for (const [rel, re] of [
      ['ALL.md', /\*\*Version:\*\*\s*(\d+\.\d+\.\d+)/],
      ['SPEC.md', /^Version\s+(\d+\.\d+\.\d+)\./m],
      ['README.md', /site\.yml@v(\d+\.\d+\.\d+)/],
      ['.github/workflows/site.yml', /site\.yml@v(\d+\.\d+\.\d+)/],
    ]) {
      const file = path.join(dir, rel);
      if (!fs.existsSync(file)) continue;
      const match = re.exec(fs.readFileSync(file, 'utf8'));
      if (match)
        assert(
          match[1] === manifest.version,
          `ds7/${rel} has version ${match[1]}, expected ${manifest.version}`,
        );
    }
  }
  const withEcosystem = replaceBlock(readme, readmeSection(), `${id}/README.md`);
  const readmeContent = replaceBlock(
    withEcosystem,
    installSection(product, manifest),
    `${id}/README.md`,
    'install',
  );
  writeOrCheck(path.join(dir, 'README.md'), readmeContent);
  writeOrCheck(path.join(dir, 'docs/ECOSYSTEM.md'), ecosystemDocument(id));
  if (id !== 'aiall')
    writeOrCheck(
      path.join(dir, releaseWorkflow),
      fs.readFileSync(path.join(root, releaseWorkflow), 'utf8'),
    );
  for (const asset of assets) {
    const source = path.join(root, 'brand', asset);
    const target = path.join(dir, 'brand', asset);
    const expected = fs.readFileSync(source, 'utf8');
    writeOrCheck(target, expected);
  }
  return true;
}

// `versions.local` always mirrors the package.json of the repository next to this one,
// so a release never needs a hand-typed version here. `tested` stays a deliberate edit.
function refreshLocalVersions() {
  if (check) return;
  let changed = false;
  for (const [id, dir] of productDirs) {
    const manifestPath = path.join(dir, 'package.json');
    if (!fs.existsSync(manifestPath)) continue;
    const { version } = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const product = registry.products.find((entry) => entry.id === id);
    if (product.versions.local !== version) {
      product.versions.local = version;
      changed = true;
    }
  }
  if (changed)
    fs.writeFileSync(
      path.join(root, 'src/ecosystem.json'),
      `${JSON.stringify(registry, null, 2)}\n`,
    );
}

function main() {
  refreshLocalVersions();
  const template = templateDocument();
  writeOrCheck(path.join(root, 'templates/ecosystem.md'), template);

  let count = 0;
  for (const [id, dir] of productDirs) {
    if (syncTarget(id, dir)) count++;
  }
  if (requireAll)
    assert(
      count === productDirs.size,
      `Expected all ${productDirs.size} product repositories; found ${count}`,
    );
  console.log(`ecosystem: ${check ? 'checked' : 'synchronized'} ${count} product repositories`);
}

try {
  main();
} catch (error) {
  console.error(`ecosystem: ${error.message}`);
  process.exitCode = 1;
}
