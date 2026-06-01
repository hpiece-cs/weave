// relations.js — companion/prerequisite inference for workflow skills (pure functions).
// Spec: docs/src-notes/core_scripts_relations.md
//
// Hybrid model (data-grounded 2026-06-01):
//   - invokes (filtered) → soft "recommended companion"
//   - CURATED_CHAINS     → hard prerequisite + requiresOutputsFrom
//   - macroIndex→stageIndex → lifecycle spine for ordering
// output↔input matching is NOT used (0 matches in the real corpus).

'use strict';

// Hard prerequisite chains. Each array is ordered; adjacent (earlier)→(later) pairs
// are prerequisites. Verified to exist in the corpus.
const CURATED_CHAINS = [
  ['gsd:research-phase', 'gsd:plan-phase', 'gsd:execute-phase'],
  ['superpowers:brainstorming', 'superpowers:writing-plans', 'superpowers:subagent-driven-development'],
  ['bmad:product-brief', 'bmad:create-prd', 'bmad:create-epics-and-stories', 'bmad:create-story', 'bmad:dev-story'],
];

// Substitutable skill groups — same job via different methodology; pick one.
// Curated from a 247-skill multi-agent analysis (2026-05-31), filtered to members
// that are real workflow candidates. All 15 groups are same-phase, so step A's phase
// grouping already co-locates them. See docs/src-notes/feature_compose-taxonomy-relations.md §C.
const SUBSTITUTION_GROUPS = [
  { job: 'project-context', members: ['bmad:generate-project-context', 'gds:generate-project-context'] },
  { job: 'sprint-planning', members: ['bmad:sprint-planning', 'gds:sprint-planning'] },
  { job: 'sprint-status', members: ['bmad:sprint-status', 'gds:sprint-status'] },
  { job: 'test-review', members: ['bmad-testarch:test-review', 'gds:test-review'] },
  { job: 'create-story', members: ['bmad:create-story', 'gds:create-story'] },
  { job: 'ux-design', members: ['wds:4-ux-design', 'bmad:create-ux-design', 'gds:create-ux-design', 'gsd:ui-phase'] },
  { job: 'architecture', members: ['bmad:create-architecture', 'gds:game-architecture'] },
  { job: 'domain-research', members: ['bmad:domain-research', 'gds:domain-research'] },
  { job: 'test-design', members: ['bmad-testarch:test-design', 'gds:test-design'] },
  { job: 'code-review', members: ['bmad:code-review', 'gds:code-review', 'gstack:review', 'gstack:codex'] },
  { job: 'implementation-readiness', members: ['bmad:check-implementation-readiness', 'gds:check-implementation-readiness'] },
  { job: 'retrospective', members: ['bmad:retrospective', 'gds:retrospective', 'gstack:retro'] },
  { job: 'document-project', members: ['bmad:document-project', 'gds:document-project'] },
  { job: 'epics-and-stories', members: ['bmad:create-epics-and-stories', 'gds:create-epics-and-stories'] },
  { job: 'project-brief', members: ['wds:1-project-brief', 'bmad:product-brief', 'gds:create-game-brief'] },
];

// ── private ──

// Return { chainIdx, posIdx } for the first chain containing skillId, else null.
function chainIndexOf(skillId) {
  for (let c = 0; c < CURATED_CHAINS.length; c++) {
    const pos = CURATED_CHAINS[c].indexOf(skillId);
    if (pos !== -1) return { chainIdx: c, posIdx: pos };
  }
  return null;
}

// Resolve an invoke token to a workflow-candidate id: exact match or ":token" suffix.
function resolveInvoke(token, idSet) {
  if (!token) return null;
  if (idSet.has(token)) return token;
  for (const id of idSet) {
    if (id.endsWith(`:${token}`)) return id;
  }
  return null;
}

function buildIdSet(skills) {
  return new Set((skills || []).map((s) => s.id));
}

// ── public ──

// All curated-chain members that come before skillId in its chain.
function chainPrerequisites(skillId) {
  const loc = chainIndexOf(skillId);
  if (!loc) return [];
  return CURATED_CHAINS[loc.chainIdx].slice(0, loc.posIdx);
}

function companionsOf(skillId, skills) {
  const list = skills || [];
  const idSet = buildIdSet(list);
  const prerequisites = chainPrerequisites(skillId);
  const prereqSet = new Set(prerequisites);

  const recommended = [];
  const self = list.find((s) => s.id === skillId);
  if (self && Array.isArray(self.invokes)) {
    const seen = new Set();
    for (const token of self.invokes) {
      const resolved = resolveInvoke(token, idSet);
      if (!resolved) continue;            // not a workflow candidate
      if (resolved === skillId) continue; // self-reference noise
      if (prereqSet.has(resolved)) continue; // already a hard prerequisite
      if (seen.has(resolved)) continue;
      seen.add(resolved);
      recommended.push(resolved);
    }
  }
  return { prerequisites, recommended };
}

// Lifecycle spine: macroIndex → stageIndex → original input order (stable).
// Curated-chain prerequisite pairs (both selected) are enforced as hard constraints.
function topoOrder(selectedIds, skills) {
  const list = skills || [];
  const byId = new Map(list.map((s) => [s.id, s]));
  const ids = (selectedIds || []).filter((id, i, arr) => arr.indexOf(id) === i); // dedupe, keep order
  const inputPos = new Map(ids.map((id, i) => [id, i]));

  const spineRank = (id) => {
    const s = byId.get(id) || {};
    const mi = s.macroIndex != null ? s.macroIndex : Number.POSITIVE_INFINITY;
    const si = s.stageIndex != null ? s.stageIndex : Number.POSITIVE_INFINITY;
    return [mi, si, inputPos.get(id)];
  };
  const spineCompare = (a, b) => {
    const ra = spineRank(a);
    const rb = spineRank(b);
    for (let i = 0; i < ra.length; i++) {
      if (ra[i] !== rb[i]) return ra[i] - rb[i];
    }
    return 0;
  };

  // Build prerequisite edges (prereq → dependent) from curated chains, both selected.
  const selected = new Set(ids);
  const prereqsOf = new Map(ids.map((id) => [id, new Set()]));
  for (const chain of CURATED_CHAINS) {
    const present = chain.filter((id) => selected.has(id));
    for (let i = 1; i < present.length; i++) {
      // every earlier present member is a prerequisite of present[i]
      for (let j = 0; j < i; j++) prereqsOf.get(present[i]).add(present[j]);
    }
  }

  // Kahn topological sort with spine order as the tiebreak among ready nodes.
  const remaining = new Set(ids);
  const result = [];
  let guard = ids.length + 1;
  while (remaining.size > 0 && guard-- > 0) {
    const ready = [...remaining].filter((id) => {
      for (const p of prereqsOf.get(id)) if (remaining.has(p)) return false;
      return true;
    });
    if (ready.length === 0) {
      // Constraint contradiction (shouldn't happen for DAG chains) — fall back to spine.
      const rest = [...remaining].sort(spineCompare);
      result.push(...rest);
      break;
    }
    ready.sort(spineCompare);
    const next = ready[0];
    result.push(next);
    remaining.delete(next);
  }
  return result;
}

// For ordered steps ([{ skillId }]), each step's prior-step indices that are its
// curated prerequisites AND present earlier in the order. Curated chains only.
function inferRequiresOutputsFrom(orderedSteps) {
  const steps = orderedSteps || [];
  const indexById = new Map();
  steps.forEach((s, i) => { indexById.set(s.skillId, i); });

  return steps.map((step) => {
    const prereqs = chainPrerequisites(step.skillId);
    const out = [];
    for (const p of prereqs) {
      const idx = indexById.get(p);
      if (idx != null && idx < indexById.get(step.skillId)) out.push(idx);
    }
    return out.sort((a, b) => a - b);
  });
}

// Group that skillId belongs to, or null.
function substitutionGroupOf(skillId) {
  return SUBSTITUTION_GROUPS.find((g) => g.members.includes(skillId)) || null;
}

// Other members of skillId's substitution group (self excluded). [] if none.
function substitutesOf(skillId) {
  const g = substitutionGroupOf(skillId);
  return g ? g.members.filter((m) => m !== skillId) : [];
}

module.exports = {
  CURATED_CHAINS,
  SUBSTITUTION_GROUPS,
  companionsOf,
  topoOrder,
  inferRequiresOutputsFrom,
  chainPrerequisites,
  substitutionGroupOf,
  substitutesOf,
};
