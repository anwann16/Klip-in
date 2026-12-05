# Klip-in — Gemini Agent Instructions

Sebelum memulai task apa pun di repository ini, **wajib baca dan ikuti seluruh aturan di [`AGENTS.md`](./AGENTS.md)**.

## Ringkasan Cepat
1. **Just-In-Time Context Loading**: Jangan membaca seluruh folder `docs/` sekaligus. Baca **hanya 1 file task** yang sedang dikerjakan (`docs/tasks/TASK-<ID>-*.md`), lalu rujuk dokumen arsitektur/PRD secara selektif sesuai tabel mapping di `AGENTS.md`.
2. **Patuhi Batas Layer & Keamanan**: Semua logika backend, SQLite, sidecar (`ffmpeg`, `ffprobe`, `yt-dlp`), `whisper-rs`, `ort`, dan AI API berada di `src-tauri/src/`.
3. **Verifikasi**: Jalankan `cargo check` / `cargo test` (untuk Rust) dan `tsc --noEmit` / `npm run build` (untuk TypeScript/React) setelah perubahan kode.
