import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { run as coreRun } from '../src/core.js';
import { cleanup, cli, packageVersion, repository, run, temp } from './helpers.js';

function jsonRun(root, ...args) {
  const result = run(root, ...args, '--json');
  assert.equal(result.stderr, '');
  return { ...result, data: JSON.parse(result.stdout) };
}

test('ecosystem release badges exclude GitHub prereleases', () => {
  for (const file of ['README.md', 'docs/ECOSYSTEM.md', 'templates/ecosystem.md']) {
    const text = fs.readFileSync(path.join(repository, file), 'utf8');
    assert.doesNotMatch(text, /include_prereleases/);
  }
});

test('init creates complete base and check succeeds', () => {
  const root = temp();
  try {
    const init = run(root, 'init');
    assert.equal(init.status, 0, init.stderr);
    for (const file of [
      'ALL.md',
      'AGENTS.md',
      'CLAUDE.md',
      'GEMINI.md',
      '.ai/GOVERNANCE.md',
      '.ai/ecosystem.md',
      '.ai/aiall.json',
    ])
      assert.ok(fs.existsSync(path.join(root, file)), file);
    const result = run(root, 'check');
    assert.equal(result.status, 0, result.stdout + result.stderr);
  } finally {
    cleanup(root);
  }
});

test('init and sync save explicitly selected agents in configuration', () => {
  for (const command of ['init', 'sync']) {
    const root = temp();
    try {
      const result = run(root, command, '--agents', 'codex,cursor,copilot');
      assert.equal(result.status, 0, result.stderr);
      assert.deepEqual(
        JSON.parse(fs.readFileSync(path.join(root, '.ai/aiall.json'), 'utf8')).agents,
        ['codex', 'cursor', 'copilot'],
      );
      assert.ok(fs.existsSync(path.join(root, 'AGENTS.md')));
      assert.ok(fs.existsSync(path.join(root, '.cursor/rules/aiall.mdc')));
      assert.ok(fs.existsSync(path.join(root, '.github/copilot-instructions.md')));
      assert.equal(fs.existsSync(path.join(root, 'CLAUDE.md')), false);
    } finally {
      cleanup(root);
    }
  }
});

test('saved configuration is used by init, sync and check when --agents is omitted', () => {
  const root = temp();
  try {
    fs.mkdirSync(path.join(root, '.ai'), { recursive: true });
    fs.writeFileSync(
      path.join(root, '.ai/aiall.json'),
      JSON.stringify({ schemaVersion: 1, agents: ['cursor'] }),
    );
    let result = run(root, 'sync');
    assert.equal(result.status, 0, result.stderr);
    assert.ok(fs.existsSync(path.join(root, '.cursor/rules/aiall.mdc')));
    assert.equal(fs.existsSync(path.join(root, 'CLAUDE.md')), false);
    result = run(root, 'check');
    assert.equal(result.status, 0, result.stdout + result.stderr);
  } finally {
    cleanup(root);
  }
});

test('check --agents is a one-off override and leaves saved configuration unchanged', () => {
  const root = temp();
  try {
    run(root, 'init', '--agents', 'codex');
    const before = fs.readFileSync(path.join(root, '.ai/aiall.json'), 'utf8');
    const result = run(root, 'check', '--agents', 'cursor');
    assert.equal(result.status, 1);
    assert.match(result.stdout, /Missing: \.cursor\/rules\/aiall\.mdc/);
    assert.equal(fs.readFileSync(path.join(root, '.ai/aiall.json'), 'utf8'), before);
  } finally {
    cleanup(root);
  }
});

test('removing an agent from configuration never deletes its existing entrypoint', () => {
  const root = temp();
  try {
    run(root, 'init', '--agents', 'codex,claude');
    const claude = path.join(root, 'CLAUDE.md');
    const original = fs.readFileSync(claude, 'utf8');
    const result = run(root, 'sync', '--agents', 'codex');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.existsSync(claude), true);
    assert.equal(fs.readFileSync(claude, 'utf8'), original);
    assert.deepEqual(
      JSON.parse(fs.readFileSync(path.join(root, '.ai/aiall.json'), 'utf8')).agents,
      ['codex'],
    );
  } finally {
    cleanup(root);
  }
});

test('init and sync never overwrite user instructions', () => {
  const root = temp();
  try {
    run(root, 'init');
    fs.writeFileSync(path.join(root, 'ALL.md'), 'CUSTOM CONTENT');
    fs.writeFileSync(path.join(root, 'AGENTS.md'), 'CUSTOM AGENT');
    const result = run(root, 'sync');
    assert.equal(result.status, 0, result.stderr);
    const allText = fs.readFileSync(path.join(root, 'ALL.md'), 'utf8');
    assert.ok(allText.startsWith('CUSTOM CONTENT'));
    assert.ok(allText.includes('<!-- aiall:begin packs -->'));
    assert.equal(fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), 'CUSTOM AGENT');
  } finally {
    cleanup(root);
  }
});

test('sync refreshes the ecosystem block and preserves project text outside it', () => {
  const root = temp();
  try {
    assert.equal(run(root, 'init').status, 0);
    const file = path.join(root, '.ai/ecosystem.md');
    let text = fs.readFileSync(file, 'utf8');
    text += '\n## Project note\n\nKEEP ME\n';
    fs.writeFileSync(file, text);
    fs.writeFileSync(file, text.replace('# AI.ALL ecosystem', '# Stale ecosystem'));

    const stale = run(root, 'check');
    assert.equal(stale.status, 1);
    assert.match(stale.stdout, /Managed ecosystem document differs/);
    const result = run(root, 'sync');
    assert.equal(result.status, 0, result.stdout + result.stderr);
    text = fs.readFileSync(file, 'utf8');
    assert.ok(text.includes('# AI.ALL ecosystem'));
    assert.ok(text.includes('KEEP ME'));
    assert.equal(run(root, 'check').status, 0);
  } finally {
    cleanup(root);
  }
});

test('sync preserves a custom ecosystem file without managed markers', () => {
  const root = temp();
  try {
    assert.equal(run(root, 'init').status, 0);
    const file = path.join(root, '.ai/ecosystem.md');
    fs.writeFileSync(file, '# Project-owned ecosystem notes\n');
    assert.equal(run(root, 'sync').status, 0);
    assert.equal(fs.readFileSync(file, 'utf8'), '# Project-owned ecosystem notes\n');
    const result = run(root, 'check');
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /Custom ecosystem document/);
  } finally {
    cleanup(root);
  }
});

test('--dry-run previews config changes without writing files or changing configuration', () => {
  const root = temp();
  try {
    let result = run(root, 'init', '--agents', 'codex,cursor', '--dry-run');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.readdirSync(root).length, 0);
    fs.mkdirSync(path.join(root, '.ai'), { recursive: true });
    const config = path.join(root, '.ai/aiall.json');
    fs.writeFileSync(config, JSON.stringify({ schemaVersion: 1, agents: ['codex'] }));
    const before = fs.readFileSync(config, 'utf8');
    result = run(root, 'sync', '--agents', 'cursor', '--dry-run');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.readFileSync(config, 'utf8'), before);
    assert.equal(fs.existsSync(path.join(root, '.cursor')), false);
    assert.match(result.stdout, /would-update: \.ai\/aiall\.json/);
  } finally {
    cleanup(root);
  }
});

test('existing configuration is updated atomically for explicit --agents', () => {
  const root = temp();
  try {
    run(root, 'init', '--agents', 'codex');
    const result = run(root, 'sync', '--agents', 'cursor');
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(
      JSON.parse(fs.readFileSync(path.join(root, '.ai/aiall.json'), 'utf8')).agents,
      ['cursor'],
    );
    assert.ok(fs.existsSync(path.join(root, '.cursor/rules/aiall.mdc')));
    assert.equal(fs.existsSync(path.join(root, 'AGENTS.md')), true);
  } finally {
    cleanup(root);
  }
});

test('a late write failure rolls back new files and preserves an existing config', async () => {
  const root = temp(),
    second = temp();
  assert.equal(run(second, 'init', '--agents', 'codex').status, 0);
  const configPath = path.join(second, '.ai/aiall.json');
  const configBefore = fs.readFileSync(configPath, 'utf8');
  const original = fs.writeFileSync;
  const patched = mock.method(fs, 'writeFileSync', function (file, ...args) {
    if (
      String(file).endsWith(path.join('.ai', 'rules', 'security.md')) ||
      String(file).endsWith(path.join('.cursor', 'rules', 'aiall.mdc'))
    ) {
      const error = Error('simulated disk write failure');
      error.code = 'EIO';
      throw error;
    }
    return original.call(this, file, ...args);
  });
  try {
    await assert.rejects(coreRun(['init', '--path', root]), /simulated disk write failure/);
    assert.deepEqual(fs.readdirSync(root), []);
    await assert.rejects(
      coreRun(['sync', '--agents', 'claude,cursor', '--path', second]),
      /simulated disk write failure/,
    );
    assert.equal(fs.existsSync(path.join(second, 'CLAUDE.md')), false);
    assert.equal(fs.readFileSync(configPath, 'utf8'), configBefore);
    assert.equal(fs.existsSync(path.join(second, '.cursor')), false);
  } finally {
    patched.mock.restore();
    cleanup(root);
    cleanup(second);
  }
});

test('invalid, damaged and unsupported configuration is reported without writes', () => {
  const invalid = [
    ['not-json', 'Cannot read'],
    ['[]', 'expected a JSON object'],
    ['{"agents":"codex"}', 'agents must be an array'],
    ['{"agents":["unknown"]}', 'agents must be an array'],
    ['{"agents":["__proto__"]}', 'agents must be an array'],
    ['{"schemaVersion":2,"agents":["codex"]}', 'schemaVersion must be 1'],
    ['{"agents":["codex","codex"]}', 'duplicate agents'],
  ];
  for (const [contents, message] of invalid) {
    const root = temp();
    try {
      fs.mkdirSync(path.join(root, '.ai'), { recursive: true });
      fs.writeFileSync(path.join(root, '.ai/aiall.json'), contents);
      const result = jsonRun(root, 'sync');
      assert.equal(result.status, 1);
      assert.equal(result.data.ok, false);
      assert.equal(result.data.code, 1);
      assert.match(result.data.errors[0], new RegExp(message));
      assert.deepEqual(fs.readdirSync(root), ['.ai']);
    } finally {
      cleanup(root);
    }
  }
});

test('invalid command-line agent lists return structured JSON errors', () => {
  const root = temp();
  try {
    for (const value of ['', 'codex,', 'codex,unknown', 'codex,codex', '__proto__']) {
      const result = jsonRun(root, 'init', '--agents', value);
      assert.equal(result.status, 1);
      assert.equal(result.data.ok, false);
      assert.equal(result.data.code, 1);
      assert.equal(result.data.errors.length, 1);
      assert.deepEqual(fs.readdirSync(root), []);
    }
  } finally {
    cleanup(root);
  }
});

test('symlink targets are refused before writes and external files remain untouched', () => {
  const root = temp(),
    outside = temp();
  try {
    fs.writeFileSync(path.join(outside, 'sentinel'), 'untouched');
    fs.symlinkSync(
      outside,
      path.join(root, '.cursor'),
      process.platform === 'win32' ? 'junction' : 'dir',
    );
    const result = jsonRun(root, 'init', '--agents', 'cursor');
    assert.equal(result.status, 1);
    assert.match(result.data.errors[0], /Refusing symlink/);
    assert.equal(fs.existsSync(path.join(root, 'ALL.md')), false);
    assert.equal(fs.readFileSync(path.join(outside, 'sentinel'), 'utf8'), 'untouched');
  } finally {
    cleanup(root);
    cleanup(outside);
  }
});

test('symlinked config paths and external ALL.md links are never followed', () => {
  const root = temp(),
    outside = temp(),
    linksRoot = temp();
  try {
    fs.writeFileSync(
      path.join(outside, 'aiall.json'),
      JSON.stringify({ schemaVersion: 1, agents: ['codex'] }),
    );
    fs.symlinkSync(
      outside,
      path.join(root, '.ai'),
      process.platform === 'win32' ? 'junction' : 'dir',
    );
    let result = jsonRun(root, 'sync');
    assert.equal(result.status, 1);
    assert.match(result.data.errors[0], /Refusing symlink/);
    assert.equal(
      fs.readFileSync(path.join(outside, 'aiall.json'), 'utf8'),
      JSON.stringify({ schemaVersion: 1, agents: ['codex'] }),
    );
    fs.writeFileSync(path.join(linksRoot, 'ALL.md'), '[outside](../outside-secret.md)\n');
    result = jsonRun(linksRoot, 'check', '--agents', 'codex');
    assert.equal(result.status, 1);
    assert.ok(
      result.data.issues.some((issue) => issue.startsWith('Unsafe or invalid ALL.md link:')),
    );
    assert.equal(fs.existsSync(path.join(outside, 'outside-secret.md')), false);
  } finally {
    cleanup(root);
    cleanup(outside);
    cleanup(linksRoot);
  }
});

test('detect distinguishes installation, project entrypoints and explicit selection', () => {
  const root = temp();
  try {
    fs.writeFileSync(path.join(root, 'AGENTS.md'), 'shared instruction file');
    fs.mkdirSync(path.join(root, '.ai'), { recursive: true });
    fs.writeFileSync(
      path.join(root, '.ai/aiall.json'),
      JSON.stringify({ schemaVersion: 1, agents: ['claude'] }),
    );
    const result = spawnSync(process.execPath, [cli, 'detect', '--path', root, '--json'], {
      encoding: 'utf8',
      env: { ...process.env, PATH: '' },
    });
    assert.equal(result.status, 0, result.stderr);
    const agents = JSON.parse(result.stdout).results;
    const codex = agents.find((agent) => agent.name === 'codex');
    const claude = agents.find((agent) => agent.name === 'claude');
    assert.equal(codex.installed, false);
    assert.deepEqual(codex.projectFiles, ['AGENTS.md']);
    assert.equal(codex.selected, false);
    assert.equal(claude.installed, false);
    assert.deepEqual(claude.projectFiles, []);
    assert.equal(claude.selected, true);
  } finally {
    cleanup(root);
  }
});

test('JSON responses use one shape and emit no human-readable stdout on errors or warnings', () => {
  const root = temp();
  try {
    const bad = jsonRun(root, 'check');
    assert.equal(bad.status, 1);
    assert.deepEqual(Object.keys(bad.data), [
      'ok',
      'command',
      'code',
      'errors',
      'warnings',
      'results',
      'issues',
    ]);
    assert.equal(bad.data.command, 'check');
    assert.ok(bad.data.issues.length > 0);
    const parseError = run(root, 'init', '--agents', 'unknown', '--json');
    assert.equal(parseError.status, 1);
    assert.equal(parseError.stderr, '');
    const parsed = JSON.parse(parseError.stdout);
    assert.deepEqual(Object.keys(parsed), [
      'ok',
      'command',
      'code',
      'errors',
      'warnings',
      'results',
      'issues',
    ]);
    assert.equal(parsed.command, 'init');
    run(root, 'init');
    fs.writeFileSync(path.join(root, 'CLAUDE.md'), 'custom');
    const warning = jsonRun(root, 'check');
    assert.equal(warning.status, 0);
    assert.equal(warning.data.warnings.length, 1);
    assert.equal(warning.data.errors.length, 0);
  } finally {
    cleanup(root);
  }
});

test('check reports missing managed entrypoint and broken ALL.md link', () => {
  const root = temp();
  try {
    run(root, 'init');
    fs.rmSync(path.join(root, 'CLAUDE.md'));
    fs.appendFileSync(path.join(root, 'ALL.md'), '\n[Missing](docs/missing.md)\n');
    const result = run(root, 'check');
    assert.equal(result.status, 1);
    assert.match(result.stdout, /Missing: CLAUDE.md/);
    assert.match(result.stdout, /Broken ALL.md link/);
  } finally {
    cleanup(root);
  }
});

test('optional adapters and dry-run remain supported', () => {
  const root = temp();
  try {
    let result = run(root, 'init', '--agents', 'codex,cursor,copilot', '--dry-run');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(fs.readdirSync(root).length, 0);
    result = run(root, 'init', '--agents', 'codex,cursor,copilot');
    assert.equal(result.status, 0, result.stderr);
    assert.ok(fs.existsSync(path.join(root, '.cursor/rules/aiall.mdc')));
    assert.equal(run(root, 'check').status, 0);
  } finally {
    cleanup(root);
  }
});

// Rewrite every generated text file the way Git on Windows checks it out.
function toCrlf(root) {
  for (const name of fs.readdirSync(root, { recursive: true })) {
    const file = path.join(root, name);
    if (!fs.statSync(file).isFile()) continue;
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\r?\n/g, '\r\n'));
  }
}

test('files with Windows line endings pass check and keep them after sync', () => {
  const root = temp();
  try {
    assert.equal(run(root, 'init', '--all-agents').status, 0);
    toCrlf(root);
    const checked = run(root, 'check');
    assert.equal(checked.status, 0, checked.stdout + checked.stderr);
    assert.deepEqual(JSON.parse(checked.stdout).warnings, []);

    for (const [name, from] of [
      ['ALL.md', '## Directives from packs'],
      ['.ai/ecosystem.md', '# AI.ALL ecosystem'],
    ]) {
      const file = path.join(root, name);
      const text = fs.readFileSync(file, 'utf8');
      fs.writeFileSync(file, text.replace(from, '# Stale'));
      assert.equal(run(root, 'check').status, 1, `${name} must still be compared`);
      assert.equal(run(root, 'sync').status, 0);
      assert.equal(fs.readFileSync(file, 'utf8'), text);
    }
  } finally {
    cleanup(root);
  }
});

test('an ecosystem document from another release is a warning until sync', () => {
  const root = temp();
  try {
    assert.equal(run(root, 'init').status, 0);
    const file = path.join(root, '.ai/ecosystem.md');
    const current = fs.readFileSync(file, 'utf8');
    fs.writeFileSync(
      file,
      current.replace(/(snapshot checked:\*\*) \S+<br>/, '$1 2026-01-01<br>\nOlder text'),
    );
    const outdated = run(root, 'check');
    assert.equal(outdated.status, 0, outdated.stdout + outdated.stderr);
    assert.match(JSON.parse(outdated.stdout).warnings[0], /another AI\.ALL release/);

    assert.equal(run(root, 'sync').status, 0);
    assert.equal(fs.readFileSync(file, 'utf8'), current);
    assert.deepEqual(JSON.parse(run(root, 'check').stdout).warnings, []);
  } finally {
    cleanup(root);
  }
});

test('a guide added by a newer release is a warning until sync', () => {
  const root = temp();
  try {
    assert.equal(run(root, 'init').status, 0);
    const guide = path.join(root, '.ai/workflows/new-project.md');
    const all = path.join(root, 'ALL.md');
    const current = fs.readFileSync(all, 'utf8');
    assert.match(current, /`aiall\.new-project`/);
    fs.rmSync(guide);
    // Deleted in a project of this release: an error.
    const deleted = run(root, 'check');
    assert.equal(deleted.status, 1);
    assert.ok(JSON.parse(deleted.stdout).issues.includes('Missing: .ai/workflows/new-project.md'));

    // Never written, because the project comes from an older release: a warning.
    const older = current
      .replace(/^### aiall-core .*$/m, '### aiall-core 1.5.0')
      .replace(/^- \*\*.*`aiall\.new-project`.*\n/m, '');
    for (const text of [older, older.replace(/\n/g, '\r\n')]) {
      fs.writeFileSync(all, text);
      const outdated = run(root, 'check');
      assert.equal(outdated.status, 0, outdated.stdout + outdated.stderr);
      assert.match(JSON.parse(outdated.stdout).warnings[0], /New in this AI\.ALL release/);
    }
    // An edited block is still an error.
    fs.writeFileSync(all, older.replace('`aiall.git`', '`aiall.edited`'));
    assert.equal(run(root, 'check').status, 1);

    fs.writeFileSync(all, older);
    assert.equal(run(root, 'sync').status, 0);
    assert.equal(fs.readFileSync(all, 'utf8'), current);
    assert.deepEqual(JSON.parse(run(root, 'check').stdout).warnings, []);
  } finally {
    cleanup(root);
  }
});

test('--check is rejected outside upgrade and writes nothing', () => {
  const root = temp();
  try {
    for (const command of ['init', 'sync', 'check']) {
      const result = run(root, command, '--check');
      assert.equal(result.status, 1);
      assert.match(result.stderr, /--check is only supported by upgrade/);
    }
    assert.deepEqual(fs.readdirSync(root), []);
  } finally {
    cleanup(root);
  }
});

test('generated guides have no relative links that miss in the project', () => {
  const root = temp();
  try {
    assert.equal(run(root, 'init').status, 0);
    for (const name of fs.readdirSync(path.join(root, '.ai'), { recursive: true })) {
      const file = path.join(root, '.ai', name);
      // The ecosystem guide documents the AI.ALL repository itself.
      if (!name.endsWith('.md') || name === 'ecosystem.md') continue;
      for (const [, link] of fs.readFileSync(file, 'utf8').matchAll(/\]\(([^)#]+)[^)]*\)/g)) {
        if (/^https:/.test(link)) continue;
        assert.ok(fs.existsSync(path.resolve(path.dirname(file), link)), `${name}: ${link}`);
      }
    }
  } finally {
    cleanup(root);
  }
});

test('README examples pin the current version', () => {
  const readme = fs.readFileSync(path.join(repository, 'README.md'), 'utf8');
  for (const [, pinned] of readme.matchAll(/@ai\.all\/aiall@(\d+\.\d+\.\d+)/g))
    assert.equal(pinned, packageVersion);
});
