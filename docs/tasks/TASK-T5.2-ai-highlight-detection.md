# T5.2 — AI Highlight Scoring & Local Energy/Silence Fallback

- **Phase:** Phase 5: AI Highlight Detection & Local Credential Discovery
- **Dependencies:** TASK-T3.2, TASK-T5.1
- **Target Files:**
- `src-tauri/src/ai/highlight.rs`
- `src-tauri/src/commands/ai.rs`
- `src/components/ai/HighlightPanel.tsx`

## Implementation Instructions
1. Format `transcript_words` menjadi blok teks ber-timestamp dan kirim dalam chunk ke provider AI terpilih dengan prompt JSON terstruktur (`start_ms`, `end_ms`, `title`, `hook_score`, `reason`).
2. Implementasikan local fallback berbasis RMS audio energy peaks + silence boundary splitting pada `audio_16k.wav` ketika user memilih mode offline/tanpa API key.
3. Simpan kandidat klip ke tabel `clips` dan tampilkan di `ClipListPanel`.

## Acceptance Criteria
- [ ] Klik **Auto-Detect Highlights** menghasilkan daftar klip rekomendasi (baik via Cloud AI maupun fallback lokal) yang langsung bisa di-preview dan di-export.
