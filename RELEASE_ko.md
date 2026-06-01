# 릴리스 노트

> English: [RELEASE.md](RELEASE.md)

## v0.3.0 — compose 픽커 개선 (그룹 단순화 · 스킬 관계 · 소스 필터)

**릴리스 일자:** 2026-06-01

`weave-compose` 트리 픽커를 크게 손봤습니다. 세분된 phase 를 더 큰 단계로 묶어 한눈에 보이게 하고, 스킬 사이의 관계(선행·동반·대체)를 화면에 드러내며, 출처(source)별로 목록을 걸러 보는 필터를 더했습니다.

### 주요 변경

- **compose 그룹 단순화 (30 phase → 11 단계).** 픽커가 세분된 30개 canonical phase 대신 11개 compose 단계(시작/정렬 · 탐색/리서치 · 요구사항 · 설계 · 계획 · 테스트 전략 · 구현 · 리뷰/QA · 출시/사용자 검증 · 회고/진화 · 지원/기타)로 묶어 보여줍니다. 30개 phase 는 정렬 기준과 preset 세부 메타로 그대로 유지됩니다.
- **스킬 관계 힌트 (선행 · 동반 · 대체).** 스킬을 고르면 선행으로 필요한 스킬과 함께 자주 쓰이는 스킬을 상태줄에 안내하고, `c` 로 누락된 선행 스킬을 한 번에 추가합니다. 같은 일을 하는 대체 스킬은 `〜N` 마커로 묶여 보이며, 둘 이상을 함께 고르면 "대체 중복" 경고가 뜹니다.
- **소스 종류별 필터.** 화면 상단 소스 칩 줄에서 스킬 출처(`bmad`·`gsd`·`superpowers` 등)별로 트리를 걸러 봅니다. 숫자키 `1`–`9` 로 토글, `0` 으로 전체 복원. 소스가 10개를 넘으면 `f` 로 포커스 모드에 들어가 `←→` 커서로 어떤 소스든 토글하고(`Space` 토글, `Enter` 솔로), `Esc` 로 나옵니다. 필터는 보기에만 영향을 주고 체크·저장 결과는 보존됩니다.

### 호환성

- skill cache schema 가 v10 → v12 로 올라갑니다. 다음 실행 시 자동 재생성되며, 수동 조치는 필요 없습니다.
- 저장된 preset 의 실행에는 영향이 없습니다 — 이번 변경은 picker 화면(표시·선택)에만 적용됩니다.

### 업그레이드

```bash
git pull
node install.js --target=<your-target>
```

## v0.2.0 — 워크플로우 리스트 개선

**릴리스 일자:** 2026-05-08

`weave-compose` 와 워크플로우 편집 시 보이는 후보 목록을 정리했습니다. Weave 가 제공하는 자체 명령어는 picker 에서 숨기고, Other phase 분류를 더 정확하게 잡고, 스킬이 아닌 항목이 후보에 섞이는 경우도 방어합니다.

### 주요 변경

- **Weave 제공 스킬을 후보에서 숨김.** `weave-compose` 와 `weave-edit-session` 의 후보 목록에 Weave 자체 명령어가 더 이상 노출되지 않습니다. 이미 저장된 preset 이 Weave 스킬을 참조하는 경우는 그대로 실행됩니다 — 이번 변경은 새 선택/삽입 후보에만 적용됩니다.
- **Other phase 분류 보정.** `discover` 가 block-scalar description 기반으로 stage 를 추론하고, phase 점수 결정성을 강화하며, Other outlier 를 재분류하고 helper command 를 제외합니다.
- **phase 헤더 정리.** compose phase group 에 `sourceSummary` 를 추가해 출처 표기를 명확히 합니다.
- **비스킬 entry 방어 필터.** 신규 `workflow-skill-filter` 모듈이 compose / edit-session 양쪽에서 스킬이 아닌 entry 를 후보 목록에 넣지 않도록 막습니다.

### 호환성

- skill cache schema 가 v3 → v10 으로 올라갑니다. 다음 실행 시 자동 재생성되며, 수동 조치는 필요 없습니다.
- 이미 저장된 preset 에 Weave 스킬이 들어 있어도 실행은 정상 동작합니다 — 이번 필터는 신규 후보 선택에만 영향을 줍니다.

### 업그레이드

```bash
git pull
node install.js --target=<your-target>
```

## v0.1.2 — Codex 지원

**릴리스 일자:** 2026-04-25

이제 Weave 를 **Codex CLI** 에도 정식으로 설치할 수 있습니다 — Claude Code · Gemini CLI · opencode · Copilot CLI 와 동급의 설치 타겟으로 추가됐습니다.

### 무엇이 달라지나

다른 CLI 에서 쓰던 Weave preset 을 Codex 에서도 그대로 실행할 수 있습니다. 별도 설정 없이, 설치만 하면 Codex 의 기본 skill 목록에 Weave 가 잡힙니다.

### 설치

쓰는 방식에 맞춰 scope 를 고르세요:

```bash
# 일반적인 경우 — 한 번 설치, 어디서나 사용
node install.js --target=codex

# 프로젝트 단위 설치 (예: 팀 공유 preset 을 레포에 커밋)
node install.js --target=codex --scope=project
```

| Scope | 설치 위치 | 언제 쓰나 |
|---|---|---|
| `global` (기본값) | `~/.codex/skills/` | 모든 프로젝트에서 쓰는 개인 워크플로우 |
| `project` | `<cwd>/.agents/skills/` | 레포에 커밋해 팀과 공유하는 설정 |

> `--scope=project` 는 현재 Codex 에서만 지원합니다. 다른 타겟 (claude · gemini · opencode) 은 전역 설치만 지원합니다.

### Codex 에서 사용하기

Codex 는 `/weave:run` 같은 슬래시 커맨드 대신 **skill mention** 방식을 씁니다.

1. Codex 에서 `/skills` 를 입력해 설치된 Weave skill 을 둘러보거나,
2. 아래처럼 직접 호출하세요:

   ```
   $weave-run my-preset
   $weave-status
   $weave-compose
   ```

치트시트 — CLI 별 호출 방식:

| 다른 CLI 에서 | Codex 에서 |
|---|---|
| `/weave:run` | `$weave-run` |
| `/weave:status` | `$weave-status` |
| `/weave:compose` | `$weave-compose` |
| `/weave:list` | `$weave-list` |

> 참고: Codex 에서는 커스텀 `/weave:*` 슬래시 진입점이 보장되지 않습니다. `/skills` 또는 `$skill-name` 을 사용하세요.

### 제거

```bash
node install.js --uninstall --target=codex                  # 전역
node install.js --uninstall --target=codex --scope=project  # 프로젝트 로컬
```

## v0.1.1 — 패치 릴리스

**릴리스 일자:** 2026-04-22

스킬 디스커버리와 preset 적용 안정성을 다듬은 버그 수정 릴리스.

### 수정 사항

- **프로젝트 경로 스킬 디스커버리.** workflow 스킬 자동 디스커버리에서 프로젝트 경로 기반 스킬 조회 로직 오류 수정.
- **Preset 적용 검증.** preset 이 참조하는 스킬이 설치돼 있지 않을 때 누락 여부를 확인하도록 체크 로직 추가.

## v0.1.0 — 첫 공개 릴리스

**릴리스 일자:** 2026-04-19

Weave 의 첫 공개 릴리스 — 에이전트 코딩 CLI 에 설치된 스킬을 자동 디스커버해 재사용 가능한 preset 으로 엮고, 세션 상태를 디스크에 남긴 채 step 단위로 실행을 오케스트레이션하는 워크플로우 컴포저.

### 하이라이트

- **멀티 CLI 지원.** 설치 타겟: `claude`, `opencode`, `gemini`. Copilot CLI 는 `~/.claude/skills/` 를 스캔하도록 설계돼 있어 자동 노출.
- **스킬 디스커버리 통합.** 공통 생애주기 맵 위에서 서로 다른 방법론(superpowers, GSD, BMAD, WDS, GDS, …)의 스킬이 **같은 단계의 대안**으로 나란히 보인다.
- **슬래시 커맨드 13 개.** compose, run, list, status, history, ref, note, next, rollback, debug, manage, edit-session, help.
- **컨텍스트 생존성.** 세션 상태가 디스크에 있어 compaction · crash · 새 터미널 이후에도 `/weave:status` 로 현재 step 의 맥락을 복원.
- **재사용 가능한 preset.** 검증된 하이브리드 플로우를 JSON 파일 하나로 고정. project preset 은 커밋해서 팀과, global preset 은 개인 레시피로.
- **되돌릴 수 있는 실행.** `/weave:rollback` 은 step 포인터만 되돌림 (파일은 git 담당, 실행은 weave 담당).
- **자율과 안전의 균형.** `checkpoint=auto/verify/decision` + `interactive` 플래그로 "어디서 사람이 붙을지" 가 preset 에 새겨진다. `--auto` 는 **명시적으로 건너뛰어도 되는 step 만** 건너뛴다.

### 포함 내용

**런타임 (`core/`)**

- `scripts/` — `paths`, `storage`, `discover`, `guard`, `runtime`, `context-bridge`, `cli-detect`, `skill-cache`, `source-registry`, `spawn`
- `adapters/` — 설치 타겟용 어댑터 (`claude`, `gemini`, `opencode`, `codex`, `copilot`)
- `hooks/weave-statusline.js` — 선택적 상태줄 훅
- `references/guard-defaults.json` — 기본 전제조건

**슬래시 커맨드 (SKILL.md 13 개)**

| 커맨드 | 용도 |
|---|---|
| `/weave:compose` | 새 preset 생성 (새 터미널 창의 트리 픽커). |
| `/weave:list` | 저장된 preset 목록 (project + global). |
| `/weave:run <name>` | preset step 별 실행. `--auto` 로 자율 모드. |
| `/weave:status` | 현재 세션 상태 / compaction 후 복원. |
| `/weave:history` | 완료된 step 과 산출물. |
| `/weave:ref <query>` | 산출물 검색 (keyword / step / type 기준). |
| `/weave:note <text>` | 현재 step 에 메모 추가. |
| `/weave:next` | 자동 advance 가 멈췄을 때 수동 진행. |
| `/weave:rollback` | 이전 step 으로 되돌림 (파일은 건드리지 않음). |
| `/weave:debug` | 세션 + 설정 + git 상태 덤프. |
| `/weave:manage` | preset 편집 / 복제 / 삭제 / promote / demote. |
| `/weave:edit-session` | **진행 중** 세션 수정 — 대기 step skip / 새 스킬 insert. |
| `/weave:help` | 상황 적응형 도움말. |

**설치 스크립트 (`install.js`)**

- `--target` 생략 시 구성된 CLI 자동 감지, 또는 `--target=claude,opencode` 로 지정 설치.
- Idempotent — 재실행해도 안전.
- `--dry-run` 으로 쓰기 없이 미리보기.
- `--uninstall` 로 어댑터 범위 스킬 + 런타임 제거. 사용자 데이터 (`~/.weave/workflows/`) 는 **항상 보존**.

### 지원 환경

- **Node:** 18+
- **CLI:** Claude Code, opencode, Gemini CLI, Copilot CLI

### 설치

```bash
git clone https://github.com/hpiece-cs/weave.git
cd weave
node install.js
```

자세한 옵션은 [../README.ko.md](../README.ko.md) 참고.


### 라이선스

MIT
