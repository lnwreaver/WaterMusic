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

### P3 — implemented in feature branch
- Six selectable synthesized tone patterns using a reusable Web Audio context (not prerecorded crowd/voice cheers).
- Celebration banner on song change.
- Completed-song count and last ten completed song titles are tracked in room state; a recap banner appears at each 10-song milestone.
- Host can mute/unmute cheer audio and set cheer volume from 0–100%; preferences persist locally. Active effects obey live mute/volume changes, and overlapping cheer playback is rejected.\n- Banner appears only when a cheer actually starts.\n- This is a lightweight recap, not a full report/export.

### P4 — implemented in feature branch; device validation pending
- Added keyboard focus visibility and larger controls for touch/remote navigation.
- Added `/screen/<room>` read-only viewer, protected by the existing guest session cookie. The viewer consumes guest `/wm/room` and `/wm/events` only.\n- Viewer displays current title/artist, thumbnail, play state, progress, and queue. It has no YouTube iframe, player, host token, or mutation controls; the host remains the only playback authority.\n- Host page exposes the second-screen URL. The second device must first join the room through the QR/PIN flow, then open the display URL.
- Android TV, phone, tablet, and duplicate-screen behavior still require physical device testing.

## Production validation

- GitHub Actions now runs syntax checks and `python -m unittest discover -s tests -v` on the current feature head:
  - `python -m py_compile server.py`
  - `node --check public/host.js`
  - `node --check public/guest.js`
  - `node --check public/landing.js`
- Syntax validation is not a substitute for end-to-end or physical-device testing.
- Automated regression tests cover room PIN verification, room state and queue serialization, guest-only room-state access, QR SVG generation, room-name validation, and read-only second-screen/SSE contracts.\n- Browser/device acceptance (desktop playback, second device guest join, Android/iOS/tablet/TV) remains a manual requirement and has not been claimed as passed.\n- No production deploy is authorized by this status update.
- Do not claim production readiness until the manual regression checklist and device acceptance tests pass.

## Scope exclusions
- No MP3/MP4 upload, shared local-file playback, vocal separation, or pitch shifting.
- No subtitle display, lyric transcription, lyric timing, karaoke word highlighting, or subtitle synchronization.
- No YouTube downloading, audio extraction, or vocal separation.
- Changes are confined to the `lnwreaver/WaterMusic` fork and this feature branch.
