# T3.2 — Integrasi `whisper.cpp` (`whisper-rs`) Word-Level Transcription

- **Phase:** Phase 3: Local Transcription & Animated Word-Level Captions
- **Dependencies:** TASK-T2.2, TASK-T3.1
- **Target Files:**
- `src-tauri/src/transcribe/mod.rs`
- `src-tauri/src/transcribe/whisper.rs`
- `src-tauri/src/commands/transcribe.rs`

## Implementation Instructions
1. Integrasikan `whisper-rs` (aktifkan feature `metal` di macOS, `vulkan`/CPU AVX2 di Windows sesuai target) di dalam `tokio::task::spawn_blocking`.
2. Jalankan transkripsi pada `audio_16k.wav` dengan token/word-level timestamps (`start_ms`, `end_ms`, `word`, `confidence`), lalu simpan hasilnya ke tabel `transcript_words`.
3. Buat commands: `run_transcription(project_id, model_name, language)`, `get_transcript(project_id)`, `update_transcript_words(project_id, words)`.

## Acceptance Criteria
- [ ] Transkripsi menghasilkan kata beserta `start_ms` & `end_ms` yang akurat, tidak memblokir UI thread, dan tersimpan di SQLite.
