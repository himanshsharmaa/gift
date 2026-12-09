# Git Branch & Reference Inventory

**Repository:** `D:\Projects\gift`  
**Remote (`origin`):** `https://github.com/himanshsharmaa/gift.git` (fetch/push; **not fetched** during audit per safety rules, so `origin/main` reflects last local sync state and remote may have newer commits unknown locally)  
**Checked-out Branch at Inspection Time:** `main` at `e4464808b8a755737209f60fe57858bf54c4ec7b` (working tree clean — zero uncommitted modifications or untracked files)

---

## 1. Branch Inventory Table

| Branch | Type | Last Commit | Date | Author | Unique Commits vs `main` | Upstream | Status | Notes |
|---|---|---|---|---|---|---|---|---|
| `main` | Local + Default (`HEAD -> main`) | `e446480` — *feat: Integrate chapters 02 to 08 components and enhance NotFoundPage handling* | `2026-12-09 01:04:27 +0530` | Himansh Sharma | `0` (baseline) | `origin/main` (0 ahead / 0 behind) | **Active / Stable Scroll Documentary** | Complete 9-chapter scroll documentary (`Chapter00Cover`–`Chapter08Epilogue`), Canvas petals, Lenis + ScrollTrigger, SSR + Prerender + QA scripts. |
| `remotes/origin/main` | Remote-tracking | `e446480` — *feat: Integrate chapters 02 to 08 components and enhance NotFoundPage handling* | `2026-12-09 01:04:27 +0530` | Himansh Sharma | `0` | N/A | **In Sync Locally (Remote Unfetched)** | Identical commit SHA to local `main`. Fresh `git fetch` was intentionally omitted to preserve local read-only state. |
| `feat/cinematic-birthday-film` | Local Feature Branch | `f53714a` — *feat: add filmTransitions module and styles for cinematic transitions* | `2026-12-09 22:05:39 +0530` | Himansh Sharma | **`2` commits ahead** (`42943a4`, `f53714a`); `0` behind | **None** (unpushed local branch) | **Active / Most Complete Implementation** | Strict fast-forward descendant of `main`. Transforms site into the Three-Act Romantic Film (`OpeningAct`, 2x `BlackoutCurtain`, `MemoryAct`, `EndingAct`, `FilmDirector`, `FilmControls`) plus fallback Archive mode. |

---

## 2. Historical & Internal Agent Checkpoint References (`git show-ref`)

Alongside the 2 local Git branches and 1 remote-tracking branch, `git show-ref` exposed **4 internal host session checkpoint refs** under `refs/agents/107b456f-4e80-49c6-92d2-10c9247e9781/checkpoints/turn/*`:

| Ref | Tip SHA | Date | Contents Compared to `main` (`e446480`) | Assessment |
|---|---|---|---|---|
| `refs/agents/.../turn/0` | `c8918c3` | `2026-12-09 01:02:59 +0530` | Pre-`e446480` baseline snapshot | Superseded by `main`. |
| `refs/agents/.../turn/1` | `de61ad2` | `2026-12-09 01:27:04 +0530` | Identical tree (`0` diff against `e446480`) | Exact snapshot of `main`. |
| `refs/agents/.../turn/2` | `de93f43` | `2026-12-09 02:15:33 +0530` | Added storyboard PNG, `src/lib/filmClock.ts`, earlier `filmScenes.ts` (`cutscene-*` + chapters), `filmTransitions.ts` (unwired) | Partial pre-integration scaffold. |
| `refs/agents/.../turn/3` | `f336081` | `2026-12-09 10:03:44 +0530` | Same as `turn/2` + unwired `src/components/cutscene/CutsceneScenery.tsx` (`CherryGardenBackdrop`, `CherryGirlFigure`, `FallingCherryLeaf`) | Experimental unwired SVG art only; not integrated into `App.tsx` or Vite build. |

*(Tags: none present. Worktrees prior to/after audit: only `D:/Projects/gift` at `e446480`.)*

---

## 3. Commit Graph & Ancestry Evidence

- **`git merge-base main feat/cinematic-birthday-film`**: `e4464808b8a755737209f60fe57858bf54c4ec7b` (`main`).
- **`git log --oneline feat/cinematic-birthday-film..main`**: empty (`0` commits behind).
- **`git log --oneline main..feat/cinematic-birthday-film`**:
  1. `42943a4` (`2026-12-09 01:58:57 +0530`) — `src/lib/filmScenes.ts` (initial automatic chapter-list registry).
  2. `f53714a` (`2026-12-09 22:05:39 +0530`) — 28 files touched (`4,243` insertions, `389` deletions): replaced initial scene list with Three-Act `THREE_ACT_SCENES`, added `src/components/film/*`, `SakuraBackdrop.tsx`, `filmClock.ts`, `filmTransitions.ts`, `film.css`, `sync-audio-flag.mjs`, `audioFlag.ts`, updated `App.tsx`, `Chapter00Cover.tsx`, `ChapterNav.tsx`, `MemoryGardenCanvas.tsx`, `storyConfig.ts`, `motion.ts`, `main.tsx`, `base.css`, `qa-suite.mjs`, and `docs/`.

---

## 4. Evidence Provenance & Limitations

- **Source-code evidence:** Directly observed via `git status`, `git branch -avv`, `git show-ref`, `git log --all`, and `git diff --stat`.
- **Unverified assumptions / limitations:** `git fetch` was not executed against `origin` in compliance with strict read-only audit rules, so remote changes pushed after local checkout/push cannot be excluded without explicit user authorization to fetch.
