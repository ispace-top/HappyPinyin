# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HappyPinyin (快乐拼音) is a Vue 3 + TypeScript SPA that teaches children pinyin through interactive games and a syllable builder. It is a pure static frontend with zero backend dependencies, served via any static file server or Docker+Nginx.

## Commands

```bash
npm install          # Install dependencies (Node.js >= 20)
npm run dev          # Start Vite dev server → http://localhost:5173
npm run build        # Type-check (vue-tsc) + production build → dist/
npm run preview      # Preview production build locally
npm test             # Run the Vitest regression suite
```

Tests live in `tests/` (pinyin data, game round generation, storage migration,
stickers and audio fallback). There is no linter currently configured.

## Architecture

### Routing (Hash Mode)

`src/router/index.ts` — Vue Router 4 with `createWebHashHistory`. All routes are lazy-loaded. Zone routes (`/game/forest`, `/game/workshop`, `/game/typing`, `/game/bubble`) and `/game/play/:gameId` have `beforeEnter` guards that check `isZoneUnlocked()` from `kingdomStorage.ts`. The dynamic route handles individual game sessions.

### App Shell

`src/App.vue` provides a standard layout: `AppHeader` (desktop top nav), `<RouterView>` with fade transitions keyed by `route.fullPath`, `MobileNav` (bottom tab bar), `AppFooter`. Responsive breakpoints at 640px and 1024px.

### Page Architecture

| Route | Page | Description |
|-------|------|-------------|
| `/` | `HomePage` | Landing page |
| `/browser` | `BrowserPage` | Browse 63 pinyin elements by category |
| `/builder` | `BuilderPage` | Step-by-step syllable builder (initial → final → tone → result) |
| `/game` | `kingdom/KingdomPage` | Game hub showing 4 themed zones |
| `/game/forest` | `kingdom/ForestPage` | Recognition games for initials & finals |
| `/game/workshop` | `kingdom/WorkshopPage` | Spelling games (pick initial + final for a heard character) |
| `/game/typing` | `kingdom/TypingPage` | Keyboard typing games |
| `/game/bubble` | `kingdom/BubblePage` | Bubble pop recognition games |
| `/game/play/:gameId` | `kingdom/GamePlayPage` | Generic game session — loads the right mechanic component based on `GameConfig.mechanic` |
| `/about` | `AboutPage` | About page |
| `/preview` | `PreviewPage` | Public release preview page for the typing arcade modes (linked from the home page and header) |

### Game Engines (Two Generations)

**Legacy engine** (`src/composables/useGameEngine.ts` + `src/types/game.ts` + `src/utils/gameStorage.ts`):
- The original 6-level bubble-popping engine is NOT mounted by the router any more (`pages/GamePage.vue` and its lobby/sticker components are unreachable). Kept only as a reference and as a v1 migration source.
- Simple state machine: `idle → countdown → playing → feedback → result`.
- Pure recognition mechanic: hear a pinyin sound, tap the matching bubble.
- Persists to localStorage key `happypinyin_game_data` (version 1).

**Kingdom engine** (`src/composables/useKingdomGameEngine.ts` + `src/types/kingdom.ts` + `src/utils/kingdomStorage.ts`):
- Powers the zone-based games (forest, workshop, typing, bubble).
- Same phase state machine but supports multiple mechanics: `recognition`, `spelling`, `typing`, `bubble`.
- Round generation differs by mechanic: recognition generates bubble-option rounds; spelling/typing generate initial+final selection rounds with optional tone.
- Persists to localStorage key `happypinyin_kingdom_data` (version 2) and migrates legacy v1 `levels` 1–4 into `bubble-1`…`bubble-4`. Saved v2 objects are normalized on load (missing fields are filled, stars are recomputed).
- Zone unlocking is gated by total earned stars across all games.

**Scoring** has one source of truth: `src/utils/scoring.ts`. First-try=10pts, second-try=6pts, third+=3pts, combo bonuses at 3 and 6 streak. Stars: ≥100=3⭐, ≥65=2⭐, ≥40=1⭐ (the perfect 10-round score is 134). Both engines call `calculateScoreAward`/`calculateStars`, not their own constants. `GameScoreBar` (live score/stars/next target) and `GameFeedbackToast` (+N / star-up / retry feedback) are the shared HUD pieces. `KingdomGameState` also tracks `baseScore`, `comboBonusScore` and `lastScoreGain` for result breakdown and feedback.

### Builder State Machine

`src/composables/useBuilder.ts` — A Redux-like reducer pattern. State flows through steps: `initial → final → tone → result`. The `medial` (介母) is a filter within the `final` step, not a separate step. `SELECT_MEDIAL` stays on the `final` step. Available medials/finals are dynamically filtered from `syllableCombinations` + `getAvailableTones`; a final with no validated tone example is not offered.

### Speech & Audio

**TTS fallback chain** (`useSpeech.ts` → `speechService.ts` + `pinyinAudio.ts`):
1. Try local MP3 from `/public/audio/{initials|finals|whole-syllables}/{text}*.mp3` (`pinyinAudio.ts` owns the `ü→v` mapping and whole-syllable `*1.mp3` naming).
2. Fall back to browser `SpeechSynthesis` API (zh-CN voice, rate 0.7).
3. `pinyinToSpeech()` in `pinyinFilter.ts` translates Latin pinyin letters to Chinese characters so TTS reads "b" as "播" not "bee".

`pinyinAudio.ts` returns `'ended' | 'failed' | 'cancelled'`; older audio requests are resolved as cancelled so their callbacks cannot start TTS for a new round. `useSpeech.ts` uses a generation guard and falls back to TTS if the local clip fails. `sfxManager.play()` lazily preloads its buffers on the first user gesture.

`syllableChars.ts` maps pinyin syllables to example Chinese characters/words for display and TTS context.
Typing presentation: `TypingGame.vue` owns the shared input/timing/scoring flow and
chooses its scene from `GameConfig.typingMode`: the classic `FallingCard` (apple with
particle blast), `AppleBlastScene` (4 character apples; decoys from
`buildAppleChoices()` in `typingArcade.ts`), or `FrogRiverScene` (2-row lily-pad
route where `state.currentRound` moves the frog). The special modes use the same
10-round engine, 10/6/3 scoring, star thresholds, sticker and storage records.

### Data Layer

All content is static TypeScript data under `src/data/`:

- `initials.ts`, `finals.ts`, `wholeSyllables.ts` — 63 pinyin `PinyinElement[]` (23 initials, 24 finals, 16 whole syllables)
- `syllableCombinations.ts` — 389 legal pinyin combinations with tone variants
- `syllableChars.ts` — tone-marked syllable → example character/words. `REJECTED_TONE_KEYS` holds 56 mismatched entries excluded from the final lookup table; five common readings were restored at the correct tone (`dé/lěng/luán/fǒu/tè`).
- `zones.ts` — 4 zone configs with unlock requirements
- `games.ts`, `forestGames.ts`, `workshopGames.ts`, `typingGames.ts`, `bubbleGames.ts` — per-zone game configs
- `typingGames.ts` — 9 typing games; `typingMode: 'apple'` (`typing-8`, 4 apples with Chinese characters) and `'frog'` (`typing-9`, 10 lily pads + moving frog) share the normal typing round engine, while other configs default to the classic single-card mode
- `stickers.ts`, `achievements.ts` — reward system definitions
- `kingdom.ts` — barrel re-export for all kingdom data

### Styling

CSS Custom Properties defined in `src/styles/variables.css` — brand colors, category colors (声母 blue, 单韵母 pink, 复韵母 green, 整体认读 yellow), tone colors, spacing (4px base), typography scale. Components use scoped CSS (`<style scoped>`), not CSS Modules. Do not introduce a CSS-in-JS library.

### Key Types

- `PinyinElement` (`src/types/pinyin.ts`) — the core data shape: `{ id, text, category, subCategory, pronunciation, ... }`
- `BuilderState` / `BuilderAction` — reducer state machine types
- `GameConfig` (`src/types/kingdom.ts`) — zone game configuration with mechanic, pool, option count, etc.
- `KingdomSaveData` — localStorage persistence schema (version 2)

### Build & Deploy

- `vite.config.ts` — `@` path alias → `./src`, Vue plugin, and injects `__APP_VERSION__` from `package.json`
- `Dockerfile` — multi-stage: Node build → Nginx serve (port 80)
- `nginx.conf` — SPA mode (try_files $uri /index.html), gzip, cache headers for audio/assets
- `vercel.json` — Vercel deploy config
- GitHub Actions (`release.yml`) — on release published, builds multi-arch Docker image (amd64+arm64), pushes to Docker Hub with semver tags
