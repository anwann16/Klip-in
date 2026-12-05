# T1.2 — Konfigurasi Sidecar Binaries (`ffmpeg`, `ffprobe`, `yt-dlp`)

- **Phase:** Phase 1: Project Scaffold, Database & Sidecar Setup
- **Dependencies:** TASK-T1.1
- **Target Files:**
- `src-tauri/tauri.conf.json`
- `src-tauri/binaries/`
- `src-tauri/src/media/sidecar.rs`
- `src-tauri/src/commands/models.rs`

## Implementation Instructions
1. Daftarkan `externalBin` di `tauri.conf.json` untuk `ffmpeg`, `ffprobe`, dan `yt-dlp` sesuai target triple (`aarch64-apple-darwin`, `x86_64-apple-darwin`, `x86_64-pc-windows-msvc`).
2. Buat helper Rust `sidecar.rs` untuk memanggil sidecar secara async, menangkap stdout/stderr line-by-line, dan mendukung cancellation (`Child::kill`).
3. Tambahkan script helper `src-tauri/scripts/fetch-sidecars.sh` untuk mempermudah download binary saat dev/CI.

## Acceptance Criteria
- [ ] Tauri command `check_binaries` mengembalikan versi `ffmpeg`, `ffprobe`, dan `yt-dlp` yang valid.
- [ ] Kill/cancel pada proses sidecar langsung menghentikan child process tanpa zombie process.
