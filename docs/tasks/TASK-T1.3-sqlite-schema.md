# T1.3 — SQLite Schema & Project Repository Layer

- **Phase:** Phase 1: Project Scaffold, Database & Sidecar Setup
- **Dependencies:** TASK-T1.1
- **Target Files:**
- `src-tauri/src/db/mod.rs`
- `src-tauri/src/db/migrations.rs`
- `src-tauri/src/db/queries.rs`
- `src-tauri/src/commands/projects.rs`

## Implementation Instructions
1. Buat migrasi SQLite saat startup di `app_data_dir/clipper.db` untuk tabel: `projects`, `transcript_words`, `clips`, `ai_providers`.
2. Aktifkan `PRAGMA foreign_keys = ON;` dan `PRAGMA journal_mode = WAL;`.
3. Implementasikan CRUD Tauri commands: `create_project`, `list_projects`, `get_project`, `delete_project`.

## Acceptance Criteria
- [ ] Project baru tersimpan di SQLite, tetap ada setelah restart app, dan `delete_project` ikut menghapus data terkait via `ON DELETE CASCADE`.
- [ ] Unit test di `db/queries.rs` lulus.
