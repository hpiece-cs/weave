// Tests for core/scripts/skill-cache.js
// Spec: docs/src-notes/core_scripts_skill-cache.md

'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const skillCache = require('../core/scripts/skill-cache.js');

test('loadCache returns null for old cache schemas after schema v12 bump', () => {
  const projectRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'weave-skill-cache-'));
  try {
    const cachePath = path.join(projectRoot, '.weave', 'cache', 'skill-groups.json');
    fs.mkdirSync(path.dirname(cachePath), { recursive: true });
    for (const schemaVersion of [3, 4, 5, 6, 7, 8, 9, 10, 11]) {
      fs.writeFileSync(cachePath, JSON.stringify({
        schemaVersion,
        generatedAt: '2026-05-07T00:00:00.000Z',
        methodologies: {},
        groups: [],
      }));

      assert.strictEqual(skillCache.loadCache(projectRoot), null);
    }
  } finally {
    fs.rmSync(projectRoot, { recursive: true, force: true });
  }
});

test('saveCache writes v12 project-scoped cache', () => {
  const projectRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'weave-skill-cache-'));
  try {
    skillCache.saveCache({ __locale: { lang: 'en' } }, [], projectRoot);
    const cachePath = path.join(projectRoot, '.weave', 'cache', 'skill-groups.json');
    const saved = JSON.parse(fs.readFileSync(cachePath, 'utf8'));

    assert.strictEqual(saved.schemaVersion, 12);
    assert.deepStrictEqual(saved.groups, []);
    assert.deepStrictEqual(saved.methodologies.__locale, { lang: 'en' });
  } finally {
    fs.rmSync(projectRoot, { recursive: true, force: true });
  }
});
