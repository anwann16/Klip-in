# T3.3 — Caption Editor UI, `.ass` Animated Generator & `.srt` Exporter

- **Phase:** Phase 3: Local Transcription & Animated Word-Level Captions
- **Dependencies:** TASK-T3.2, TASK-T2.4
- **Target Files:**
- `src-tauri/src/media/captions.rs`
- `src/components/editor/CaptionEditor.tsx`
- `src/components/editor/VideoPreview.tsx`

## Implementation Instructions
1. Buat `captions.rs` yang mengelompokkan `transcript_words` dalam rentang klip menjadi frase (2–4 kata) dan men-generate file `.ass` dengan tag karaoke/active-word highlight (`\kf` atau per-word `\c` override) + support export `.srt`.
2. Di UI `CaptionEditor.tsx`, user dapat mengedit teks kata, memilih preset style (font, warna utama, warna highlight aktif, posisi Y), dan melihat live preview caption di atas `VideoPreview`.

## Acceptance Criteria
- [ ] Editan kata dan pilihan style langsung terlihat di preview player dan menghasilkan file `.ass` & `.srt` yang valid.
- [ ] Unit test di `captions.rs` memverifikasi format timestamp `.ass` dan `.srt`.
