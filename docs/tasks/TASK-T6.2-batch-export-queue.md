# T6.2 — Batch Export Queue & Progress UI

- **Phase:** Phase 6: Batch Hardware-Accelerated Export & Packaging
- **Dependencies:** TASK-T6.1
- **Target Files:**
- `src-tauri/src/commands/export.rs`
- `src/components/export/ExportQueueModal.tsx`

## Implementation Instructions
1. Implementasikan antrean batch export dengan concurrency limit (`tokio::sync::Semaphore`) dan progress event (`job:progress` per klip berdasarkan `out_time_ms` dari FFmpeg `-progress pipe:1`).
2. Sediakan tombol Cancel (mematikan child process FFmpeg) dan *Open Output Folder* di UI.

## Acceptance Criteria
- [ ] User dapat mencentang beberapa klip dan mengekspornya sekaligus dengan progress bar akurat dan hasil video siap putar di folder tujuan.
