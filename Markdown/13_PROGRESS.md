# Project progress tracker
Blueprint authored 25 December 2026. Phase 1 implementation is ready for design review. Approval and production milestones below remain open.

## Phase 1 follow-up · 2026-12-26

- [x] Web animation settings now support following the OS, explicitly enabling motion or disabling it. The browser stores the visual preference only. Added screenshot comparison for the reduced-motion override.

- [x] Web landscape layers animate automatically on the dashboard and public pages, respond to scrolling and pointer movement, and respect reduced motion. The session setting can disable background animation.

- [x] Aligned the Flutter home screen with the web layout, including the greeting, balance illustration, cash flows, expandable daily estimate, recent activity and bottom navigation. Added mouse dragging to Flutter web.
- [x] Verified bidirectional website scroll entrances, independent landscape movement and reduced motion in Chromium. Added a public demo section for category exploration and links to chat and planning.
- [x] Verified the Flutter disclosure at 320 px, fixed header overflow and ran all six Flutter tests.

- [x] Built the Flutter browser preview and verified demo entry and frame resizing at 320, 390 and 430 px in Chromium. The native Android dictation control is hidden on Flutter web.

- [x] Added scroll entrances and layered landscape parallax on web and Flutter. Chromium verified the relative layer offsets and reduced motion. Flutter widget tests verified panel entry and the reduced-motion setting.

- [x] Added pointer spotlight, restrained perspective and feature transitions in web and Flutter. Chromium tests check pointer tilt and reduced-motion behavior.
- [x] Route Indonesian questions, greetings and help before transaction parsing. Handle missing prices with a follow-up message or cancellation, recognize spoken amounts and preserve explicit confirmation.
- [x] Verified digit-free questions and two-turn coffee entry on Chromium and Flutter. The local demo uses rules and synthetic data. No external model was enabled.

## Phase 1 checkpoint · 2026-12-25

### Chat and voice review

- [x] Added session chat, balance and spending replies, editable transaction drafts and opt-in local Indonesian dictation on web and Android at user request. No cloud fallback.
- [x] Web lint, Playwright flows and build passed. Flutter analysis, four tests and Android debug build passed. Automated voice checks use simulated recognition results and verify that dictation does not send automatically.
- [ ] Validate real microphone access, language pack availability, transcription accuracy and permission denial on supported devices. See [review steps](PHASE1.md#chat-dan-dikte).

### Interaction review

- [x] Web transaction detail dialog and mobile bottom sheet, interactive spending categories with history filters, touch and keyboard price controls, and simplified planning navigation.
- [x] Flutter Home shortcuts, simulated price slider and presets, adaptive padding and keyboard-aware navigation. Rebuilt debug APK.
- [x] Chromium passed the 16-view overflow sweep at 320, 390, 701, 820, 900, 1024 and 1440 px. Added checks for detail dismissal, category filtering, preset prices and slider keyboard input. Flutter analysis and three tests passed, including a preset change without a balance mutation.

### Foundation

- [x] Inspect documentation, assets and available SDKs. No existing application, Git branch or supplied logo was available.
- [x] Build responsive Next.js and Flutter Android prototypes with a shared synthetic fixture and local adapters.
- [x] Add manual and conversational draft review, cancellation, explicit confirmation, filtered history, masking, virtual wallets, budgets, goals and simulation.
- [x] Provide selectable loading, empty, error, offline and quota scenarios.
- [x] Verify web lint, TypeScript and production build. Playwright checked horizontal overflow across 16 views at 1440, 820, 390 and 320 px. Tested draft editing, cancellation, confirmation, masking, filtering, simulation, offline retry and spending summary. Axe reported no violations on desktop overview, assistant and landing in the final run.
- [x] Verify Flutter analysis, three tests including widget layouts at 320 and 390 px, and debug APK build. No device run.
- [ ] Review web and Android designs, official branding and usability. Verify screen readers, zoom and physical devices.

See [Phase 1 guide](PHASE1.md) for commands, screenshots, files, component map and known limitations. After review and explicit approval, proceed to Phase 2 foundation and shared contracts following document 11. No backend work has started.

## Product and release gates

- [ ] Product/market assumptions validated
- [ ] Visual direction and logo asset confirmed
- [ ] Web UI/UX prototype approved
- [ ] Flutter UI/UX prototype approved
- [ ] Repo and CI scaffold
- [ ] Auth/RLS/migrations verified
- [ ] Manual ledger and reports
- [ ] Budget, goals, commitments, finance engine
- [ ] AI local parser and mock, draft confirmation
- [ ] Provider synthetic demo integration
- [ ] Android + web sync
- [ ] Security/privacy approval (mandatory before real pilot)
- [ ] Demo to Pak Abul
- [ ] Pilot feedback and metrics
- [ ] Scope review and next release

## Decision log
| Date | Decision | Status |
|---|---|---|
| 2026-12-25 | Fixed Jakarta demo date, session memory, text wordmark, one synthetic owner | prototype only |
| 2026-12-25 | Next.js shared REST + Flutter + Supabase | proposed |
| 2026-12-25 | Mock/local-first; provider synthetic-only until review | proposed mandatory gate |
| 2026-12-25 | IDR, age 18+, Android-first, personal finance | proposed |
| 2026-12-25 | No investment recommendations or fund transfers in MVP | proposed |
| 2026-12-25 | Basic/Plus/Pro price hypotheses | unvalidated |

## Task report template
Phase:
Files changed:
Acceptance criteria:
Commands and test results:
Known issues:
Decisions needing approval:
Next step:
