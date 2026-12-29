# WaterMusic — Karaoke Feature Roadmap (No Subtitles)

Status: revised product scope. This roadmap excludes subtitle and lyric-display work.

## Non-negotiable compatibility
- Work only in the `lnwreaver/WaterMusic` fork; never push changes to the upstream `Tonwalter888/WaterMusic` repository.
- Preserve the current YouTube Official IFrame Embed path. Do not download, extract, proxy, or separate audio from YouTube.
- Preserve room creation, QR join, room PIN, guest song submission, host/admin controls, SSE state sync, queue limits, room expiry, and the 3-hour host timeout.
- Keep the current YouTube queue working throughout every phase.
- Do not add subtitle rendering, lyric transcription, lyric timing, karaoke word highlighting, or subtitle synchronization.

## Confirmed existing capabilities from current main branch
- Host screen has play/pause, skip, restart, volume up/down, fullscreen, accepting/closing submissions, queue clear, and close room controls.
- Host and guest queue renderers already expose move-up / move-down actions.
- Guest screen already has YouTube text search and admin queue controls.
- QR / room join and live room state are part of the current product.
- Queue move actions are already wired to the server endpoint; do not rebuild them as if missing. A later UX improvement may add drag-and-drop after regression tests.

## Feature scope from the reference
1. QR join and collaborative queue: retain; verify queue reorder, seek back 10 seconds, restart, and skip behavior on real devices.
2. Lyrics/subtitle display synchronized to the large screen: OUT OF SCOPE and removed.
3. Automatic 15-second intro skip: add as an optional host setting, disabled by default until tested; allow per-song override and never seek beyond known duration.
4. Search by remembered song title, typed phrase, or Thai voice query: improve search input. Voice input must be opt-in, show microphone state, and explain if browser speech recognition uses a remote service. Search phrase is only a query; do not display or generate lyrics.
5. Minimal mode: large, high-contrast touch controls suitable for remote control and older users.
6. Shuffle and continuous-play modes: sequential, shuffle, and stop-after-current. Define deterministic queue behavior and host-only mode control.
7. Party experience: six configurable cheer sound effects, short on-screen celebration banners, and a session recap after each 10 completed songs. Effects must be locally hosted assets; provide mute/volume controls.
8. Key/pitch and vocal controls: only for user-provided files the uploader is authorized to use. Keep YouTube playback untouched. Support MP3/MP4 playback only after durable storage, upload security, size/duration limits, and deletion policy are designed. Vocal reduction / stem separation must run on a local worker, not Render Free. Pitch shifting should be evaluated separately from source separation.
9. PC, phone, tablet, Android TV, and duplicate-screen/kiosk mode: responsive layout and browser compatibility testing. Define whether duplicate screen means mirrored display or a second synchronized viewer; do not assume it means two independent playback authorities.

## Delivery sequence

### P0 — Baseline and regression map
- Capture current main branch behavior and endpoint contracts.
- Add automated/manual regression checklist for room lifecycle, QR join, PIN, YouTube search/add, queue reorder, playback controls, SSE reconnect, and host timeout.
- No feature changes until baseline checks are recorded.

### P1 — Control and usability
- Verify and improve queue reordering; add drag-and-drop only if it can preserve existing move endpoint semantics.
- Add seek-back-10-seconds control with server-authoritative playback position handling.
- Add Minimal Mode with large controls and accessible focus states.
- Add optional 15-second intro skip, disabled by default, with per-song override.
- Acceptance: YouTube playback, pause/resume, skip, restart, queue order, host reconnect, and guest updates remain correct.

### P2 — Search and queue modes
- Improve text search UX and retain typed search history locally where safe.
- Add optional Thai voice-to-search with explicit permission and visible microphone state; no voice recording storage.
- Add sequential, shuffle, and stop-after-current modes.
- Acceptance: queue remains intact after refresh/reconnect; mode transitions are deterministic; no lyric display or transcription.

### P3 — Party experience
- Add six locally hosted cheer effects, configurable volume/mute, celebration banner, and 10-song session recap.
- Acceptance: effects never block playback, respect mute, and do not expose guest-controlled script or HTML.

### P4 — Authorized local media
- Design durable storage before enabling uploads; Render Free filesystem must not be treated as persistent.
- Add authenticated host-only upload for authorized MP3/MP4, strict file validation, quotas, retention, and deletion.
- Add a separate local media player without mixing its state with YouTube IFrame state.
- Add local-worker vocal separation and evaluate pitch shifting on the Lenovo Z510 with measured RAM/CPU/time.
- Acceptance: media rights confirmation, secure upload, deletion, queue sync, and YouTube regression all pass before production enablement.

### P5 — Device and kiosk compatibility
- Test PC, iOS/Android phones, tablets, and Android TV browsers.
- Implement a deliberate mirrored/second-screen mode with one playback authority.
- Acceptance: no duplicate playback, no competing host authority, controls remain usable at TV distance, and reconnection restores the current room state.

## Security and deployment constraints
- No YouTube Data API dependency is required for these features.
- No YouTube audio extraction, download, or vocal separation.
- Do not place uploaded media on Render Free ephemeral storage.
- Do not expose host/admin/worker secrets to guest clients.
- Apply rate limits to voice/text search and room actions.
- All new features must have a feature flag or be disabled until acceptance tests pass.
- Do not claim production readiness based only on code review; require deploy and device-level verification.
