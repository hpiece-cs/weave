// Tests for core/scripts/workflow-skill-filter.js
// Spec: docs/src-notes/core_scripts_workflow-skill-filter.md

'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const filter = require('../core/scripts/workflow-skill-filter.js');

test('isWeaveProvidedSkill detects weave source and id forms', () => {
  const weaveSkills = [
    { id: 'superpowers:other', source: 'weave' },
    { id: 'weave-compose:weave-compose', source: 'weave-compose' },
    { id: 'weave:compose', source: 'claude' },
    { id: 'command:weave-compose', source: 'command' },
  ];

  for (const skill of weaveSkills) {
    assert.strictEqual(filter.isWeaveProvidedSkill(skill), true, skill.id);
  }
});

test('isVisibleWorkflowCandidate hides weave-provided skills only', () => {
  assert.strictEqual(filter.isVisibleWorkflowCandidate({ id: 'weave:compose', source: 'weave' }), false);
  assert.strictEqual(
    filter.isVisibleWorkflowCandidate({ id: 'superpowers:brainstorming', source: 'superpowers', name: 'brainstorming' }),
    true
  );
  assert.strictEqual(filter.isVisibleWorkflowCandidate(null), false);
});

test('isVisibleWorkflowCandidate rejects non-skill-like entries', () => {
  const invalidEntries = [
    {},
    { id: 'sample:mystery' },
    { source: 'sample' },
    { id: 'sample:mystery', source: 'sample' },
  ];

  for (const entry of invalidEntries) {
    assert.strictEqual(filter.isVisibleWorkflowCandidate(entry), false);
  }

  assert.strictEqual(
    filter.isVisibleWorkflowCandidate({ id: 'sample:mystery', source: 'sample', description: 'A real workflow skill' }),
    true
  );
});
