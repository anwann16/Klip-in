# T1.1 — Scaffold Tauri v2 + React/TypeScript + Tailwind + Zustand

- **Phase:** Phase 1: Project Scaffold, Database & Sidecar Setup
- **Dependencies:** None
- **Target Files:**
- `package.json`
- `src/`
- `src-tauri/Cargo.toml`
- `src-tauri/tauri.conf.json`

## Implementation Instructions
1. Inisialisasi project Tauri v2 dengan template React + TypeScript (Vite).
2. Tambahkan Tailwind CSS dan Zustand di frontend.
3. Tambahkan crate dasar di `Cargo.toml`: `tokio`, `serde`, `serde_json`, `rusqlite` (atau `sqlx` dengan SQLite), `uuid`, `anyhow`, `thiserror`.
4. Siapkan struktur folder `src/` dan `src-tauri/src/` sesuai `architecture-and-structure.md`.

## Acceptance Criteria
- [x] `npm run tauri dev` berhasil membuka window aplikasi kosong tanpa error kompilasi di macOS/Windows.
- [x] `tsc --noEmit` dan `cargo check` lulus tanpa error.
