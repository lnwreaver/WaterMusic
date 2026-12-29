# WaterMusic AI Karaoke — Architecture and Delivery Plan

Status: design specification only. This document does not claim that AI transcription, stem separation, MP3 upload, or karaoke playback is implemented.

## Product goal
Extend WaterMusic without breaking the existing YouTube queue, guest join flow, host controls, SSE synchronization, room PIN, or room cleanup.

Support two media types:
- YouTube: keep the current YouTube IFrame Player path. Never attempt to extract or download audio from YouTube.
- User-provided audio: accept MP3 files only when the uploader has the rights or permission to use them. Store and play these as first-party media.

## AI lyric workflow
1. Ingest an authorized MP3 and validate file type, size, duration, and metadata.
2. Run source separation on a worker, producing vocal and instrumental stems (for example, Demucs). Do not run this model inside the Render Free web service.
3. Run Thai-capable ASR on the vocal stem to draft lyrics. Singing transcription is error-prone; preserve confidence and segment metadata.
4. Align recognized lyrics to audio. Use a Thai-capable forced-alignment approach where validated; Thai word boundaries require explicit tokenization and must not be assumed from whitespace.
5. Produce line-level and word-level timestamps. If alignment confidence is low, mark the track as needing review instead of displaying misleading karaoke highlighting.
6. Save a versioned lyric timeline (JSON) and optionally export LRC for line-level compatibility.
7. Host player reads the timeline and highlights the current word using the authoritative playback position.

## Playback architecture
- Keep YouTube playback in the existing IFrame player. YouTube tracks may show karaoke lyrics only when a compatible lyric timeline has been provided/created through a permitted source; do not promise automatic access to YouTube audio.
- Add a separate HTMLAudioElement-based player for authorized MP3 assets.
- Extend the queue item schema with a discriminated media type (youtube or audio) and stable asset/lyrics IDs. Preserve legacy YouTube queue items.
- The host remains the playback authority. Broadcast media type, item ID, position, duration, and play/pause state through the existing room state/SSE mechanism.
- Guests can submit YouTube links as before. MP3 upload should be host/admin-only initially to control storage and abuse.
- Do not mix audio-player and YouTube-player state. Switching queue item must tear down the previous player and reset lyric rendering.

## Storage and deployment
Render Free's ephemeral filesystem is not durable and its resource limits are unsuitable for AI models or large media uploads.
Recommended split:
- Render web service: room coordination, auth, queue, SSE, metadata, small lyric timeline records.
- Local worker on the user's Lenovo Z510 or another authorized computer: separation, transcription, alignment, audio QC. Model download happens once; processing runs locally/offline where supported.
- Persistent media storage: choose an object store or a self-hosted storage endpoint before enabling MP3 uploads. Never store user MP3s in the Render ephemeral filesystem.
- Worker must authenticate to the service with a revocable secret; never expose that secret to guest browsers.
- Add retention and deletion tied to room expiry; define quotas, max file size, and allowed formats.

## UI proposal
Host screen:
- Media badge: YouTube / MP3.
- Karaoke overlay with two lines, current word highlight, and adjustable font size.
- Toggle lyrics on/off and instrumental/original audio where available.
- Processing status: queued, separating, transcribing, aligning, review required, ready, failed.
Guest screen:
- Keep existing YouTube add flow.
- MP3 upload is not enabled until durable storage, quotas, and rights confirmation are implemented.

## Delivery phases and acceptance criteria
### Phase 0 — design and compatibility
- Keep this specification and map existing host player / server state boundaries.
- No change to production playback behavior.

### Phase 1 — playback foundation
- Add media-type abstraction and local MP3 playback using test fixtures.
- Preserve YouTube playback, queue ordering, auto-advance, pause/resume, skip, and SSE sync.
- Test host reconnect and room expiry.

### Phase 2 — lyric timeline
- Add a versioned word/line timestamp schema and karaoke overlay.
- Test seeking, pause/resume, drift correction, long Thai lines, missing lyrics, and low-confidence alignment.
- Do not silently show guessed timestamps as verified.

### Phase 3 — local AI worker
- Build a local worker with separation, Thai ASR, alignment, retries, job status, and cancellation.
- Measure actual RAM, CPU, and processing time on target hardware before choosing model sizes.
- Include a manual correction path for transcription and timing errors.

### Phase 4 — durable media and security
- Select persistent storage, quotas, file validation, authenticated upload, retention, and deletion.
- Restrict upload to authorized room staff initially.
- Verify that no audio is sourced from YouTube or third-party videos without permission.

### Phase 5 — end-to-end release
- Test a licensed MP3 end-to-end: upload → stems → Thai lyrics → word timing → host playback → queue auto-advance.
- Test YouTube queue regression independently.
- Only enable production UI after all acceptance tests pass.

## Non-goals / constraints
- No YouTube Data API requirement is introduced.
- No YouTube audio extraction or download.
- No claim of perfect Thai singing transcription; human correction remains necessary for high accuracy.
- No AI processing on Render Free.
- No MP3 uploads to ephemeral disk.
- No automatic publishing or external distribution of uploaded audio.