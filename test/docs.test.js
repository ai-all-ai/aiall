import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { repository } from './helpers.js';

const documents = [
  ...fs.readdirSync(repository).filter((name) => name.endsWith('.md')),
  ...fs.readdirSync(path.join(repository, 'docs')).map((name) => `docs/${name}`),
];
const read = (name) => fs.readFileSync(path.join(repository, name), 'utf8').replace(/\r\n/g, '\n');
const withoutCode = (text) => text.replace(/^```[\s\S]*?^```$/gm, '');
const headings = (text) => [...withoutCode(text).matchAll(/^(#+) (.+)$/gm)];
// The anchor GitHub gives a heading.
const anchor = (title) =>
  title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');

test('links between documents lead to existing files and headings', () => {
  for (const name of documents) {
    for (const [, target] of withoutCode(read(name)).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?|mailto):/.test(target)) continue;
      const [file, hash] = target.split('#');
      const linked = file ? path.posix.join(path.posix.dirname(name), file) : name;
      assert.ok(fs.existsSync(path.join(repository, linked)), `${name}: ${target}`);
      if (!hash) continue;
      const anchors = headings(read(linked)).map(([, , title]) => anchor(title));
      assert.ok(anchors.includes(hash), `${name}: ${target}`);
    }
  }
});

test('documents are in English and headings do not skip a level', () => {
  for (const name of documents) {
    const text = read(name);
    assert.doesNotMatch(text, /\p{Script=Cyrillic}/u, name);
    let previous = 0;
    for (const [, marks, title] of headings(text)) {
      if (previous) assert.ok(marks.length <= previous + 1, `${name}: ${title}`);
      previous = marks.length;
    }
  }
});
