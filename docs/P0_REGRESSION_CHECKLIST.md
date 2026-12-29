# WaterMusic P0 — Baseline and Regression Checklist

Date: 2026-12-29
Target: `lnwreaver/WaterMusic` fork, `main` baseline.
Scope: YouTube collaborative karaoke feature roadmap without subtitles or local-file audio.

## Repository baseline
- The repository contains `server.py`, browser assets under `public/`, and `requirements.txt`.
- No automated test directory, package manifest, or CI test workflow was present in the inspected main-branch tree.
- Host controls currently include play/pause, skip, restart, volume +/- , fullscreen, accept/reject guest submissions, song limit, clear queue, and close room.
- Host and guest queue renderers already expose move-up / move-down controls. Server endpoint `POST /wm/host/move` performs staff-authorized reordering.
- Guest search currently uses text query through `GET /wm/search`; no voice-search UI was found.
- Playback state is host-authoritative and synchronized through SSE. Host reports playback position through `POST /wm/host/pos`.
- The application uses the YouTube IFrame API for playback.
- Room host timeout is 10,800 seconds (3 hours); closed-room TTL is 300 seconds.
- No subtitle, lyric transcription, lyric timeline, or karaoke word-highlighting feature is included in the new scope.

## Manual regression checklist

### Room lifecycle and access
- [ ] Create a new room from host page.
- [ ] Re-open existing room with correct room credentials.
- [ ] Reject incorrect room credentials.
- [ ] Confirm QR code and guest URL resolve to the same room.
- [ ] Join as guest with PIN; reject invalid PIN.
- [ ] Host takeover flow works and old host loses authority.
- [ ] Host remains active under normal SSE reconnect.
- [ ] Host timeout closes room after 3 hours of no host heartbeat.
- [ ] Closed room is removed after configured 5-minute TTL.
- [ ] Refresh host and guest pages without corrupting room state.

### YouTube search and queue
- [ ] Search by Thai title.
- [ ] Search by English title.
- [ ] Add a YouTube URL.
- [ ] Add a result from search.
- [ ] Reject invalid YouTube URL.
- [ ] Reject age-restricted content.
- [ ] Enforce queue capacity.
- [ ] Enforce per-guest song limit.
- [ ] Stop accepting guest submissions and re-enable them.
- [ ] Guest can remove own queued item only.
- [ ] Host/admin can remove any queued item.
- [ ] Host can move queue item up and down; guest/admin permissions remain correct.
- [ ] Clear queue without stopping current song.

### Playback and synchronization
- [ ] First queued song starts when host player is active.
- [ ] Play and pause from host controls.
- [ ] Play and pause from authorized remote admin controls.
- [ ] Skip current song and advance to next.
- [ ] Restart current song from zero.
- [ ] Volume +/- persists for host device.
- [ ] Fullscreen and immersive fallback work.
- [ ] Playback position remains coherent after host reconnect.
- [ ] Guest progress display follows host playback state.
- [ ] Ended and unplayable videos advance safely.
- [ ] Browser autoplay restrictions show a usable tap-to-play fallback.
- [ ] Switching songs tears down previous player state.

### Responsive/device smoke tests
- [ ] Desktop Chrome/Edge.
- [ ] Android Chrome phone.
- [ ] iPhone/iPad Safari.
- [ ] Tablet landscape and portrait.
- [ ] Android TV browser / remote navigation (baseline only).

## Automated regression tests\n\nRun with `python -m unittest discover -s tests -v`. The suite checks room PIN verification, public room/queue state, guest-only room-state access, QR SVG generation, room-name validation, and the read-only second-screen route/SSE contract. CI also checks `screen.js` syntax.\n\n## P1 implementation acceptance gates
- Minimal Mode must not hide room identity, emergency stop/close controls, or queue visibility needed by the host.
- Seek-back-10-seconds must clamp to zero, use the existing host-authoritative playback revision path, and remain disabled when no current song exists.
- Intro skip must be opt-in, disabled by default, apply only once per track start, and clamp to known duration. Do not assume the first 15 seconds are always an intro.
- YouTube playback must continue using Official IFrame Embed. No download, extraction, or audio processing.

## P0 result
Repository structure and key endpoint/player paths were inspected. This is a manual regression baseline, not a claim that the checklist has been executed on live devices. No production code was changed in P0.
