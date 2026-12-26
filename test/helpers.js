import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const repository = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const cli = path.join(repository, 'bin/cli.js');
export const packageVersion = JSON.parse(
  fs.readFileSync(path.join(repository, 'package.json'), 'utf8'),
).version;

export const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'aiall-test-'));
export const cleanup = (root) => fs.rmSync(root, { recursive: true, force: true });
export const run = (root, ...args) =>
  spawnSync(process.execPath, [cli, ...args, '--path', root], { encoding: 'utf8' });
