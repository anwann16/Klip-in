# T2.2 — 720p Fast-Seek Proxy, 16kHz Audio & Waveform Generator

- **Phase:** Phase 2: Media Ingestion, Proxy & Timeline Playback
- **Dependencies:** TASK-T2.1
- **Target Files:**
- `src-tauri/src/media/proxy.rs`

## Implementation Instructions
1. Generate `proxy.mp4` (`-vf scale=-2:720 -c:v libx264 -preset veryfast -g 30 -movflags +faststart -c:a aac`) jika source bukan MP4 H.264 atau resolusi > 720p.
2. Ekstrak `audio_16k.wav` (`-ar 16000 -ac 1 -c:a pcm_s16le`) untuk Whisper & analisis audio fallback.
3. Hitung array waveform peaks (mis. 100 samples/detik) dari `audio_16k.wav` dan simpan sebagai `waveform.json` di folder project.

## Acceptance Criteria
- [ ] File `.mkv` atau `4K .mp4` menghasilkan `proxy.mp4`, `audio_16k.wav`, dan `waveform.json` tanpa error.
