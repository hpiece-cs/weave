# Compose UI badges

> 한국어: [badges.ko.md](badges.ko.md)


In the compose tree demos, each skill row shows one or more single-letter badges separated by `|` between the checkbox and the skill name. The count and layout depend on which demo:

| Demo | Layout | Example |
|---|---|---|
| `demo/compose-workflow.js` (default) | `[complexity]\|[interactive]` | `Q\|I` |
| `demo/compose-tree.js` | `[complexity]\|[interactive]` | `M\|I` |
| `demo/compose-preview.js` | `[category] [complexity] [interactive]`, different placement | `[W] Q I` |

All values come from `core/scripts/discover.js` and are inferred from each SKILL.md's description, body size, and internal `Skill` invocations — there's no manual tagging.

## 1. Complexity — skill "weight"

Source: `discover.js::inferComplexity()`. Based on total body length + number of sub-skill invocations.

| Badge | Color | Meaning | Threshold |
|---|---|---|---|
| `Q` | cyan | **quick** — light and short | body < 1000 chars, 0 sub-skill invocations |
| `M` | yellow | **medium** — mid-weight | body ≥ 1000 chars OR 1+ invocations |
| `F` | red | **full** — orchestrator-scale | body ≥ 5000 chars OR 3+ invocations |

Examples:
- `Q`: `superpowers:verification-before-completion`, `gsd:help`
- `M`: `bmad:create-prd`
- `F`: `gsd:execute-phase`, `bmad:dev-story` (wraps many sub-skills)

## 2. Interactive — does it need user dialogue

Source: `discover.js::detectInteractive()`. Regex over description + body for `asks user`, `prompts`, `user selects/chooses/decides`, or literal `interactive`.

| Badge | Color | Meaning |
|---|---|---|
| `I` | yellow | **interactive** — pauses for user input during run (pauses even in `--auto` mode) |
| (blank) | — | non-interactive — runs to completion on its own |

Examples:
- `I`: `superpowers:brainstorming`, `bmad:create-prd`
- blank: `superpowers:test-driven-development`, `gsd:execute-phase`

## 3. Category — skill "personality" (compose-preview only)

Source: demo-level classification (not in discover.js). Pattern-matches name + description. Only `compose-preview.js` still renders this badge — `compose-tree.js` dropped the category badge (it keeps a `u`-toggleable utility hide instead), and the default `compose-workflow.js` never showed it.

| Badge | Color | Meaning | Example |
|---|---|---|---|
| `W` | green | **workflow** — produces artifacts (spec/plan/code) | `bmad:create-prd`, `gsd:plan-phase` |
| `P` | magenta | **persona** — role switch (BMad agent-*, GDS agent-*) | `bmad-agent-analyst`, `gds-agent-game-dev` |
| `C` | yellow | **control** — session control flow | `gsd:rollback`, `gsd:pause-work`, `superpowers:receiving-code-review` |
| `U` | dim | **utility** — config/helpers, hidden by default (`u` key toggles visibility) | `gsd:settings`, `gsd:help` |

## 4. compose-workflow inline markers (0.3.0)

The default picker (`demo/compose-workflow.js`) adds inline markers for skill relations and source filtering, beyond the badges above.

| Marker | Where | Meaning |
|---|---|---|
| `〜N` | right of the skill name | The skill belongs to a **substitution group** (skills that do the same job) of size N. When 2+ of the group are checked it turns `〜N⚠` (yellow) — a "duplicate alternative" warning. |
| `[n:source✓]` | the **source chip row** at the top | Per-source filter. `✓` = shown, dim = hidden. Toggle with number keys `1`–`9`, restore all with `0`, or press `f` for a focus mode (`←→` cursor, `Space` toggle, `Enter` solo). View-only — never changes what's checked or saved. |

Prerequisite/companion hints are not badges — they appear as text on the **status line** when you select a skill, and `c` adds any missing prerequisites.

## Related non-badge fields

Shown elsewhere in the UI (template header, detail view):

| Field | Values | Meaning |
|---|---|---|
| `[source]` | `superpowers`, `bmad`, `gsd`, `wds`, `gds`, `bmad-testarch`, `bmad-cis` | Owning plugin |
| `phase` | Discovery, Requirements, Design, Planning, Implementation, Review/QA, Completion, Control, Other, Phase 0–8 | Fine-grained workflow stage and sort key; the `compose-workflow` picker groups these into 11 `composeStage` bands for its headers |
| `defaultCheckpoint` | `auto`, `verify`, `decision` | After-step behavior: auto-advance / require user confirm / require user choice |
| `compactionAware` | true / false | Skill handles its own context-compaction recovery (weave can inject lighter restore) |

## Legend line

Every compose demo prints a compact legend near the bottom — if in doubt, read that line:

```
Badges:  Q=quick  M=medium  F=full  ·  I=interactive
```

(`compose-preview` adds `W=workflow P=persona C=control`.)
