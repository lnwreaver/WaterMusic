# Autonomous Execution Status — 2026-12-29

## Implemented in this feature branch

### P0
- Inspected current repository tree and host/guest/server control paths.
- Added `docs/P0_REGRESSION_CHECKLIST.md`.
- Existing queue move-up/down and host playback controls were confirmed in source; they were not reimplemented.

### P1 — implemented, requires device acceptance
- Host Minimal Mode toggle, persisted locally on the host device.
- Seek-back-10-seconds control using the YouTube IFrame player and host playback revision reporting.
- Optional 15-second intro skip, disabled by default and persisted locally on the host device. It skips only when duration is known and current position is before 15 seconds.
- Limitation: there is a global host toggle, not a per-song override yet.

### P2 — implemented, requires browser/device acceptance
- Thai voice search using Web Speech API when supported by the browser. Speech is used only as a search query; no transcript or audio is stored by this app.
- Browser speech recognition may send audio to the browser/vendor speech service; the guest UI now discloses this.
- Sequential, shuffle, and stop-after-current playback modes, stored in room state and broadcast to clients.
- Stop-after-current leaves the ended song visible and allows host to manually skip to the next queued item.

### P3 — partial implementation
- Six selectable synthesized tone patterns using Web Audio API (not prerecorded crowd/voice cheers).
- Celebration banner on song change.
- Completed-song count and last ten completed song titles are tracked in room state; a recap banner appears at each 10-song milestone.
- This is a lightweight recap, not a full report/export.

### P5 — partial implementation
- Added keyboard focus visibility and larger controls for touch/remote navigation.
- No dedicated authenticated second-screen/mirror page has been implemented.
- Android TV, phone, tablet, and duplicate-screen behavior still require physical device testing.

## Not implemented / release blockers

### P4 — not implemented
- MP3/MP4 shared playback, upload, vocal separation, and pitch shifting are not implemented.
- Current Render Free filesystem is ephemeral; it must not be used as durable media storage.
- A durable media storage target and authenticated media delivery design are required before upload routes can be safely enabled. No storage account, credentials, NAS, or public LAN/tunnel configuration was provided in this task.
- Local source separation also needs a measured worker setup on the target Lenovo Z510, including available RAM, CPU time, model footprint, and file limits. Do not install large AI packages or deploy a worker without validating those constraints.

### Production validation
- GitHub Actions syntax workflow passed for PR head commit `afd90fdb74a4b2141bbf0a618b807f99c97a42dc`:
  - `python -m py_compile server.py`
  - `node --check public/host.js`
  - `node --check public/guest.js`
  - `node --check public/landing.js`
- This is syntax validation only. No end-to-end tests, Render deploy, or physical device tests have been completed.
- Do not merge or deploy as production-ready until the manual regression checklist and device acceptance tests pass.

## Scope exclusions
- No subtitle display, lyric transcription, lyric timing, karaoke word highlighting, or subtitle synchronization.
- No YouTube downloading, audio extraction, or vocal separation.
- Changes are confined to the `lnwreaver/WaterMusic` fork and this feature branch.
