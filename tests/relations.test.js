// Tests for core/scripts/relations.js
// Spec: docs/src-notes/core_scripts_relations.md

'use strict';

const { test } = require('node:test');
const assert = require('node:assert');

const relations = require('../core/scripts/relations.js');

// Synthetic corpus covering curated-chain members + invokes.
const SKILLS = [
  { id: 'gsd:research-phase', macroIndex: 1, stageIndex: 3, invokes: ['plan-phase'] },
  { id: 'gsd:plan-phase', macroIndex: 5, stageIndex: 8, invokes: ['review'] }, // review not a candidate
  { id: 'gsd:execute-phase', macroIndex: 0, stageIndex: 15 }, // mi lower than plan on purpose
  { id: 'superpowers:brainstorming', macroIndex: 0, stageIndex: 2 },
  { id: 'superpowers:writing-plans', macroIndex: 1, stageIndex: 13, invokes: ['subagent-driven-development'] },
  { id: 'superpowers:subagent-driven-development', macroIndex: 2, stageIndex: 15 },
  { id: 'solo:thing', macroIndex: 0, stageIndex: 0, invokes: ['solo:thing'] }, // self-ref noise
];

test('companionsOf: prerequisites = earlier curated-chain members', () => {
  const { prerequisites } = relations.companionsOf('gsd:execute-phase', SKILLS);
  assert.deepStrictEqual(prerequisites, ['gsd:research-phase', 'gsd:plan-phase']);
});

test('companionsOf: chain head has no prerequisites', () => {
  assert.deepStrictEqual(relations.companionsOf('superpowers:brainstorming', SKILLS).prerequisites, []);
});

test('companionsOf: recommended resolves invokes, drops non-candidate / prereq / self', () => {
  // plan-phase invokes "review" → not a candidate → dropped.
  assert.deepStrictEqual(relations.companionsOf('gsd:plan-phase', SKILLS).recommended, []);
  // writing-plans invokes subagent-driven-development (a candidate, later in chain → not a prereq) → kept.
  assert.deepStrictEqual(
    relations.companionsOf('superpowers:writing-plans', SKILLS).recommended,
    ['superpowers:subagent-driven-development']
  );
  // self-reference dropped.
  assert.deepStrictEqual(relations.companionsOf('solo:thing', SKILLS).recommended, []);
});

test('companionsOf: unknown skill → empty companions', () => {
  assert.deepStrictEqual(relations.companionsOf('nope:nope', SKILLS), { prerequisites: [], recommended: [] });
});

test('topoOrder: curated chain constraint overrides lifecycle spine', () => {
  // By spine alone, execute (mi 0) would sort first. Chain forces research,plan before execute.
  const order = relations.topoOrder(['gsd:execute-phase', 'gsd:plan-phase', 'gsd:research-phase'], SKILLS);
  assert.deepStrictEqual(order, ['gsd:research-phase', 'gsd:plan-phase', 'gsd:execute-phase']);
});

test('topoOrder: unconstrained skills follow macroIndex→stageIndex spine', () => {
  const order = relations.topoOrder(['superpowers:subagent-driven-development', 'superpowers:brainstorming'], SKILLS);
  assert.deepStrictEqual(order, ['superpowers:brainstorming', 'superpowers:subagent-driven-development']);
});

test('topoOrder: partial chain selection stays consistent', () => {
  const order = relations.topoOrder(['gsd:execute-phase', 'gsd:plan-phase'], SKILLS);
  assert.deepStrictEqual(order, ['gsd:plan-phase', 'gsd:execute-phase']);
});

test('inferRequiresOutputsFrom: curated prerequisites present earlier in order', () => {
  const ordered = [
    { skillId: 'gsd:research-phase' },
    { skillId: 'gsd:plan-phase' },
    { skillId: 'gsd:execute-phase' },
  ];
  assert.deepStrictEqual(relations.inferRequiresOutputsFrom(ordered), [[], [0], [0, 1]]);
});

test('inferRequiresOutputsFrom: only-present prerequisites are referenced', () => {
  const ordered = [
    { skillId: 'gsd:plan-phase' },     // research not selected
    { skillId: 'gsd:execute-phase' },
  ];
  // execute requires plan (idx 0); research absent so not referenced.
  assert.deepStrictEqual(relations.inferRequiresOutputsFrom(ordered), [[], [0]]);
});

test('inferRequiresOutputsFrom: adjacent chain pair links via requiresOutputsFrom', () => {
  const ordered = [{ skillId: 'superpowers:writing-plans' }, { skillId: 'superpowers:subagent-driven-development' }];
  // writing-plans is a curated prereq of subagent-driven-development and is present at idx 0.
  // brainstorming (also a prereq of subagent) is absent → not referenced.
  assert.deepStrictEqual(relations.inferRequiresOutputsFrom(ordered), [[], [0]]);
});

test('inferRequiresOutputsFrom: no invokes-based deps (recommended never becomes a requirement)', () => {
  // plan-phase invokes nothing usable; research→plan is the only chain link, research absent here.
  const ordered = [{ skillId: 'gsd:plan-phase' }];
  assert.deepStrictEqual(relations.inferRequiresOutputsFrom(ordered), [[]]);
});

// ── C1: substitution groups ──

test('substitutionGroupOf: returns the group for a member, null otherwise', () => {
  const g = relations.substitutionGroupOf('gds:code-review');
  assert.ok(g);
  assert.ok(g.members.includes('bmad:code-review'));
  assert.strictEqual(relations.substitutionGroupOf('gsd:execute-phase'), null);
});

test('substitutesOf: other members excluding self', () => {
  assert.deepStrictEqual(relations.substitutesOf('bmad:sprint-status'), ['gds:sprint-status']);
  const cr = relations.substitutesOf('gstack:review');
  assert.ok(cr.includes('bmad:code-review') && !cr.includes('gstack:review'));
  assert.deepStrictEqual(relations.substitutesOf('nope:nope'), []);
});

test('SUBSTITUTION_GROUPS: every group has >=2 members and no duplicate membership', () => {
  const seen = new Set();
  for (const g of relations.SUBSTITUTION_GROUPS) {
    assert.ok(g.members.length >= 2, `group ${g.job} needs >=2 members`);
    for (const m of g.members) {
      assert.ok(!seen.has(m), `member ${m} appears in multiple groups`);
      seen.add(m);
    }
  }
});
