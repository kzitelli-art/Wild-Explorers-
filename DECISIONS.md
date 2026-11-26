# Decisions

One line per call made where the handoff was silent. Newest at the bottom.

- 2026-11-26 Tests use `node --test` with the Playwright library, driving the game through the DOM only, so the same loop runs against build `e` and every later build.
- 2026-11-26 WebKit is not installed in the build environment and could not be added, so tests run Chromium only. `npm test` picks WebKit up automatically if `playwright install webkit` has been run.
