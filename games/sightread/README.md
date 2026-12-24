# 豆芽視譜室 / Sprout Sight-Reading

Local preview only. No audio, melody, music sequence, MIDI, external assets or tracking. Each card is independent; intervals and chords are simultaneous. Teaching text is original; notation facts checked against musictheory.net lessons10/11 and Open Music Theory triads (source URLs in DECISIONS.md).

## Workflow / absolute inputs and outputs
Input directory: `C:/Users/nick5/Documents/ChatGPT/Portfolio 網站設置/.preview/sightread-game/games/sightread`.
Output: browser `http://127.0.0.1:4288/MyPortfolio/games/sightread/`; progress saved only in browser localStorage key `nicoa-sightread-v1`.
1. `[1/5]` isolate latest main and record start event.
2. `[2/5]` implement deterministic independent question bank, SVG notation and original Canvas art.
3. `[3/5]` run `node games/sightread/check.mjs` from this worktree; prints absolute source/report paths and per-stage progress. Report saved to `games/sightread/check-report.json`.
4. `[4/5]` run `$env:PORT=4288; node serve.mjs` from worktree root; test through homepage card, keyboard, actual320/390 CSS widths, retry, timer, pause, local save/clear. Screenshots/review report outside public files in sibling `.preview/sightread-evidence/`.
5. `[5/5]` save local Git snapshot and manifest, await user review; no push/deploy/version increment.

## Modules
`rules.js`: finite validated banks and session/statistics/clock transitions. `notation.js`: clefs, staff, ledger lines, key/explicit accidentals and independent note/chord cards. `art.js`: original pixel owl/library with computed face lighting, no sprite images. `game.js`: accessible UI, touch/keyboard, local-only persistence. `game.css`: responsive interface and reduced-motion. `check.mjs`: independent theory fixtures + bank/state/storage checks. `index.html`: entry point, bilingual UI selected with `?lang=en`.

## Scoring and limits
Only the first submitted answer per card counts in accuracy and reaction time; retries remain free. Hints in practice are marked assisted and excluded from first-try accuracy. Challenge cannot request hints. A skipped unanswered card counts as incorrect. Accuracy/weakness stats persist; practice has no lock/unlock gating. Challenge is60seconds, pauses when hidden. Independent tapping checks four equal intervals (five taps), not a melody or composed rhythm. All answers use concert-pitch names; enharmonic answer labels group equivalent pitch classes. Octave questions include octave numbers. Each card resets accidental context.

Full score performance, microphone analysis, physical MIDI and authorized score import are future options. No simulated import control, certification or full professional sight-playing claim.


## 本批動畫與自動換題

本機4290版：答對後約350ms自動進入下一張，答錯留在原卡解釋／重試；提示統計不變。切階段、語言、暫停、結束或清除時取消待換題；恢復當前正答卡才重新排程。卡片使用短淡入與位移，拍點與角色改為連續畫面時鐘。流程、絕對輸入輸出與驗證見../MOTION-README.md。
