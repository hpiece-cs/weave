// Tests for demo/compose-workflow.js
// Spec: docs/src-notes/demo_compose-workflow.md

'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

function loadComposeForTest() {
  const mod = path.resolve(__dirname, '../demo/compose-workflow.js');
  delete require.cache[mod];
  return require(mod);
}

test('buildPerPhaseBrowseTemplatesFull groups by composeStage and shows eligible Other entries', () => {
  const compose = loadComposeForTest();
  const groups = compose.buildPerPhaseBrowseTemplatesFull([
    {
      id: 'weave:list',
      source: 'weave',
      phase: 'Other',
      stageIndex: 30,
      composeStage: 'Support & Other',
      composeStageIndex: 10,
      name: 'list',
      description: 'List workflows',
    },
    {
      id: 'weave-compose:weave-compose',
      source: 'weave-compose',
      phase: 'Other',
      stageIndex: 30,
      composeStage: 'Support & Other',
      composeStageIndex: 10,
      name: 'weave-compose',
      description: 'Compose workflows',
    },
    {
      id: 'sample:mystery',
      source: 'sample',
      phase: 'Other',
      stageIndex: 30,
      composeStage: 'Support & Other',
      composeStageIndex: 10,
      name: 'mystery',
      description: 'Unclassified workflow',
    },
    {
      id: 'sample:not-skill',
      source: 'sample',
      phase: 'Other',
      stageIndex: 30,
      composeStage: 'Support & Other',
      composeStageIndex: 10,
    },
    {
      id: 'superpowers:brainstorming',
      source: 'superpowers',
      phase: 'Discovery',
      stageIndex: 2,
      composeStage: 'Discovery & Research',
      composeStageIndex: 1,
      name: 'brainstorming',
      description: 'Brainstorm',
    },
    {
      id: 'gds:ideate',
      source: 'gds',
      phase: 'Discovery',
      stageIndex: 2,
      composeStage: 'Discovery & Research',
      composeStageIndex: 1,
      name: 'ideate',
      description: 'Ideate',
    },
    {
      id: 'weave:run',
      source: 'weave',
      phase: 'Control',
      stageIndex: 27,
      composeStage: 'Support & Other',
      composeStageIndex: 10,
      name: 'run',
      description: 'Run workflows',
    },
  ], new Map());

  const other = groups.find((group) => group.composeStage === 'Support & Other');
  const discovery = groups.find((group) => group.composeStage === 'Discovery & Research');
  assert.ok(discovery, 'Discovery & Research group should be visible');
  assert.match(discovery.source, /Discovery|탐색/);
  assert.match(discovery.sourceSummary, /gds/);
  assert.match(discovery.sourceSummary, /superpowers/);
  assert.strictEqual(discovery.intent, undefined);
  assert.ok(other, 'Support & Other group should be visible when a non-weave Other skill remains');
  assert.match(other.source, /Support|지원/);
  assert.deepStrictEqual(other.skills.map((skill) => skill.id), ['sample:mystery']);
  assert.match(other.sourceSummary, /sample/);
  assert.deepStrictEqual(
    groups.flatMap((group) => group.skills.map((skill) => skill.id)),
    ['superpowers:brainstorming', 'gds:ideate', 'sample:mystery']
  );
});

test('buildPerPhaseBrowseTemplatesFull still excludes weave sources outside Other', () => {
  const compose = loadComposeForTest();
  const groups = compose.buildPerPhaseBrowseTemplatesFull([
    {
      id: 'weave-compose:weave-compose',
      source: 'weave-compose',
      phase: 'Planning — Stories',
      stageIndex: 12,
      composeStage: 'Planning',
      composeStageIndex: 4,
      name: 'weave-compose',
      description: 'Compose workflows',
    },
  ], new Map());

  assert.deepStrictEqual(groups, []);
});

test('buildPerPhaseBrowseTemplatesFull collapses multiple phases into one composeStage group', () => {
  const compose = loadComposeForTest();
  const groups = compose.buildPerPhaseBrowseTemplatesFull([
    {
      id: 'bmad:create-prd',
      source: 'bmad',
      phase: 'Requirements — Spec',
      stageIndex: 5,
      composeStage: 'Requirements',
      composeStageIndex: 2,
      name: 'create-prd',
      description: 'Create PRD',
    },
    {
      id: 'bmad:validate-prd',
      source: 'bmad',
      phase: 'Requirements — Validation',
      stageIndex: 6,
      composeStage: 'Requirements',
      composeStageIndex: 2,
      name: 'validate-prd',
      description: 'Validate PRD',
    },
  ], new Map());

  assert.strictEqual(groups.length, 1);
  assert.strictEqual(groups[0].composeStage, 'Requirements');
  assert.deepStrictEqual(groups[0].skills.map((skill) => skill.id), ['bmad:create-prd', 'bmad:validate-prd']);
});

test('buildPerPhaseBrowseTemplatesFull sorts groups by composeStageIndex', () => {
  const compose = loadComposeForTest();
  const groups = compose.buildPerPhaseBrowseTemplatesFull([
    {
      id: 'bmad:dev-story',
      source: 'bmad',
      phase: 'Implementation — Dev',
      stageIndex: 15,
      composeStage: 'Implementation',
      composeStageIndex: 6,
      name: 'dev-story',
      description: 'Develop story',
    },
    {
      id: 'superpowers:brainstorming',
      source: 'superpowers',
      phase: 'Discovery',
      stageIndex: 2,
      composeStage: 'Discovery & Research',
      composeStageIndex: 1,
      name: 'brainstorming',
      description: 'Brainstorm',
    },
  ], new Map());

  assert.deepStrictEqual(groups.map((group) => group.composeStage), ['Discovery & Research', 'Implementation']);
});

test('buildVisibleRows emits no macro rows for composeStage groups', () => {
  const compose = loadComposeForTest();
  const rows = compose.buildVisibleRowsForTest([
    {
      id: 'stage-1-discovery-research',
      source: '01. Discovery & Research',
      name: 'Discovery & Research',
      composeStage: 'Discovery & Research',
      composeStageIndex: 1,
      expanded: false,
      skills: [],
    },
  ]);

  assert.deepStrictEqual(rows.map((row) => row.type), ['template', 'separator', 'action', 'action']);
});

// ── Source filter (상단 칩 줄) — TC-COMPOSE-010 ~ 016 ──
// Spec: docs/src-notes/demo_compose-workflow.md (2026-06-01 소스 종류별 필터)

function sk(id, source, checked = false) {
  return { id, data: { source, name: id.split(':')[1] || id }, available: true, checked };
}
function tmpl(composeStage, idx, skills) {
  return {
    id: `compose-stage-${idx}`,
    source: `0${idx}. ${composeStage}`,
    name: '',
    composeStage,
    composeStageIndex: idx,
    expanded: true,
    crossSource: true,
    skills,
  };
}

test('TC-COMPOSE-010 deriveSources returns distinct, sorted source list', () => {
  const c = loadComposeForTest();
  const templates = [
    tmpl('Discovery', 1, [sk('gds:b', 'gds'), sk('bmad:a', 'bmad')]),
    tmpl('Implementation', 2, [sk('bmad:c', 'bmad'), sk('superpowers:d', 'superpowers')]),
  ];
  assert.deepStrictEqual(c.__test.deriveSources(templates), ['bmad', 'gds', 'superpowers']);
});

test('TC-COMPOSE-011 source filter hides matching skills and omits emptied stages', () => {
  const c = loadComposeForTest();
  const templates = [
    tmpl('Discovery', 1, [sk('bmad:a', 'bmad'), sk('gds:b', 'gds')]),
    tmpl('Implementation', 2, [sk('gds:c', 'gds')]),
  ];
  c.__test.setState({
    templates,
    allSources: ['bmad', 'gds'],
    sourceFilter: new Set(['bmad']),
    checkedIds: new Set(),
  });
  const rows = c.__test.buildVisibleRows();
  // Implementation (only gds) is fully filtered out → its header is omitted.
  assert.strictEqual(rows.filter((r) => r.type === 'template').length, 1);
  assert.deepStrictEqual(
    rows.filter((r) => r.type === 'skill').map((r) => r.skill.id),
    ['bmad:a']
  );
});

test('TC-COMPOSE-012 hiding a source keeps checkedIds intact (view-only filter)', () => {
  const c = loadComposeForTest();
  const templates = [tmpl('Discovery', 1, [sk('bmad:a', 'bmad', true), sk('gds:b', 'gds', true)])];
  c.__test.setState({
    templates,
    allSources: ['bmad', 'gds'],
    sourceFilter: new Set(['gds']),
    checkedIds: new Set(['bmad:a', 'gds:b']),
  });
  const rows = c.__test.buildVisibleRows();
  assert.deepStrictEqual(rows.filter((r) => r.type === 'skill').map((r) => r.skill.id), ['gds:b']);
  // Hidden bmad:a stays selected.
  assert.ok(c.__test.getState().checkedIds.has('bmad:a'));
  assert.ok(c.__test.getState().checkedIds.has('gds:b'));
});

test('TC-COMPOSE-013 hiddenCheckedCount counts checked skills under hidden sources', () => {
  const c = loadComposeForTest();
  const templates = [
    tmpl('Discovery', 1, [sk('bmad:a', 'bmad', true), sk('gds:b', 'gds', true), sk('gds:c', 'gds', false)]),
  ];
  c.__test.setState({
    templates,
    allSources: ['bmad', 'gds'],
    sourceFilter: new Set(['gds']),
    checkedIds: new Set(['bmad:a', 'gds:b']),
  });
  // Only bmad:a is both checked and hidden.
  assert.strictEqual(c.__test.hiddenCheckedCount(), 1);
});

test('TC-COMPOSE-014 number keys toggle a source; 0 restores all', () => {
  const c = loadComposeForTest();
  const templates = [tmpl('Discovery', 1, [sk('bmad:a', 'bmad'), sk('gds:b', 'gds')])];
  c.__test.setState({
    templates,
    allSources: ['bmad', 'gds'],
    sourceFilter: new Set(['bmad', 'gds']),
    checkedIds: new Set(),
  });
  c.__test.applySourceNumberKey('2'); // hide gds
  assert.deepStrictEqual([...c.__test.getState().sourceFilter].sort(), ['bmad']);
  c.__test.applySourceNumberKey('2'); // show gds again
  assert.deepStrictEqual([...c.__test.getState().sourceFilter].sort(), ['bmad', 'gds']);
  c.__test.applySourceNumberKey('1'); // hide bmad
  c.__test.applySourceNumberKey('0'); // restore all
  assert.deepStrictEqual([...c.__test.getState().sourceFilter].sort(), ['bmad', 'gds']);
  // Out-of-range number key is ignored, not crashing.
  c.__test.applySourceNumberKey('9');
  assert.deepStrictEqual([...c.__test.getState().sourceFilter].sort(), ['bmad', 'gds']);
});

test('TC-COMPOSE-015 countChecked and toggleAll operate on visible skills only', () => {
  const c = loadComposeForTest();
  const templates = [tmpl('Discovery', 1, [sk('bmad:a', 'bmad', true), sk('gds:b', 'gds', true)])];
  const tm = templates[0];
  c.__test.setState({
    templates,
    allSources: ['bmad', 'gds'],
    sourceFilter: new Set(['gds']),
    checkedIds: new Set(['bmad:a', 'gds:b']),
  });
  // Only gds:b is visible & checked.
  assert.strictEqual(c.__test.countChecked(tm), 1);
  // toggleAll clears the visible (all-checked) set, leaving the hidden skill untouched.
  c.__test.toggleAllInTemplate(tm);
  assert.strictEqual(tm.skills.find((s) => s.id === 'gds:b').checked, false);
  assert.strictEqual(tm.skills.find((s) => s.id === 'bmad:a').checked, true);
});

test('TC-COMPOSE-016 hiding all sources empties tree but preserves selection; 0 restores', () => {
  const c = loadComposeForTest();
  const templates = [tmpl('Discovery', 1, [sk('bmad:a', 'bmad', true), sk('gds:b', 'gds', true)])];
  c.__test.setState({
    templates,
    allSources: ['bmad', 'gds'],
    sourceFilter: new Set(),
    checkedIds: new Set(['bmad:a', 'gds:b']),
  });
  const rows = c.__test.buildVisibleRows();
  assert.strictEqual(rows.filter((r) => r.type === 'template').length, 0);
  assert.strictEqual(rows.filter((r) => r.type === 'skill').length, 0);
  assert.ok(c.__test.getState().checkedIds.has('bmad:a'));
  assert.ok(c.__test.getState().checkedIds.has('gds:b'));
  c.__test.applySourceNumberKey('0');
  assert.strictEqual(c.__test.buildVisibleRows().filter((r) => r.type === 'skill').length, 2);
});

// ── Source filter focus mode (f 키 + 커서 이동) — TC-COMPOSE-017 ~ 022 ──
// Spec: docs/src-notes/demo_compose-workflow.md (2026-06-01 소스 필터 포커스 모드)

// 10개 초과 소스 환경(11개) — 숫자키로 닿지 못하는 10번째+ 를 커서로 다룬다.
const ELEVEN = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10', 's11'];

test('TC-COMPOSE-017 moveSourceCursor moves and clamps within [0, len-1]', () => {
  const c = loadComposeForTest();
  c.__test.setState({ templates: [], allSources: ELEVEN.slice(), sourceFilter: new Set(ELEVEN), filterMode: true, sourceCursor: 0 });
  c.__test.moveSourceCursor(-1); // 경계 아래로 — 0 유지
  assert.strictEqual(c.__test.getState().sourceCursor, 0);
  c.__test.moveSourceCursor(+1);
  assert.strictEqual(c.__test.getState().sourceCursor, 1);
  for (let i = 0; i < 20; i++) c.__test.moveSourceCursor(+1); // 끝 너머 — 마지막에 클램프
  assert.strictEqual(c.__test.getState().sourceCursor, ELEVEN.length - 1);
});

test('TC-COMPOSE-018 toggleFocusedSource toggles the focused source incl. the 11th', () => {
  const c = loadComposeForTest();
  c.__test.setState({ templates: [], allSources: ELEVEN.slice(), sourceFilter: new Set(ELEVEN), filterMode: true, sourceCursor: 10 });
  c.__test.toggleFocusedSource(); // s11 끄기 (숫자키로는 불가능했던 10번째+)
  assert.ok(!c.__test.getState().sourceFilter.has('s11'));
  c.__test.toggleFocusedSource(); // 다시 켜기
  assert.ok(c.__test.getState().sourceFilter.has('s11'));
});

test('TC-COMPOSE-019 soloFocusedSource keeps only the focused source', () => {
  const c = loadComposeForTest();
  c.__test.setState({ templates: [], allSources: ELEVEN.slice(), sourceFilter: new Set(ELEVEN), filterMode: true, sourceCursor: 6 });
  c.__test.soloFocusedSource();
  assert.deepStrictEqual([...c.__test.getState().sourceFilter], ['s07']);
});

test('TC-COMPOSE-020 handleFilterModeKey routes mode keys and reports handled', () => {
  const c = loadComposeForTest();
  c.__test.setState({ templates: [], allSources: ELEVEN.slice(), sourceFilter: new Set(ELEVEN), filterMode: true, sourceCursor: 0 });
  const k = c.__test.keys;
  // → 이동
  assert.strictEqual(c.__test.handleFilterModeKey(k.RIGHT), true);
  assert.strictEqual(c.__test.getState().sourceCursor, 1);
  // Space 토글 (s02 끄기)
  c.__test.handleFilterModeKey(k.SPACE);
  assert.ok(!c.__test.getState().sourceFilter.has('s02'));
  // Enter 솔로 (현재 포커스 s02)
  c.__test.handleFilterModeKey(k.ENTER);
  assert.deepStrictEqual([...c.__test.getState().sourceFilter], ['s02']);
  // 0 전체 복원
  c.__test.handleFilterModeKey('0');
  assert.strictEqual(c.__test.getState().sourceFilter.size, ELEVEN.length);
  // Esc 모드 해제
  c.__test.handleFilterModeKey(k.ESC);
  assert.strictEqual(c.__test.getState().filterMode, false);
});

test('TC-COMPOSE-021 chipWindow keeps the focused chip within the visible window', () => {
  const c = loadComposeForTest();
  // 좁은 폭에서 뒤쪽(10번째) 포커스 → 표시 범위에 포함되어야 함.
  const win = c.__test.chipWindow(ELEVEN.slice(), 10, 30);
  assert.ok(win.indices.includes(10), 'focused chip index must be visible');
  assert.ok(win.start <= 10);
});

test('TC-COMPOSE-022 number keys still work outside filter mode (mode does not intercept)', () => {
  const c = loadComposeForTest();
  c.__test.setState({ templates: [], allSources: ['bmad', 'gds'], sourceFilter: new Set(['bmad', 'gds']), filterMode: false });
  // filterMode=false 면 handleFilterModeKey 는 아무것도 처리하지 않는다.
  assert.strictEqual(c.__test.handleFilterModeKey('1'), false);
  // 모드 밖 숫자키는 기존 경로 그대로.
  c.__test.applySourceNumberKey('2');
  assert.deepStrictEqual([...c.__test.getState().sourceFilter].sort(), ['bmad']);
});
