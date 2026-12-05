# T2.1 — Local File Import, `yt-dlp` URL Downloader & `ffprobe` Metadata

- **Phase:** Phase 2: Media Ingestion, Proxy & Timeline Playback
- **Dependencies:** TASK-T1.2, TASK-T1.3
- **Target Files:**
- `src-tauri/src/media/ingest.rs`
- `src-tauri/src/commands/ingest.rs`

## Implementation Instructions
1. Implementasikan `import_local_video(path)` yang membaca metadata (`duration_ms`, `width`, `height`, `fps`, `codec`) via `ffprobe` dan menyimpan record `projects`.
2. Implementasikan `import_url_video(url)` menggunakan `yt-dlp --newline --progress` ke folder `projects/<id>/source.<ext>`, sambil memancarkan Tauri event `job:progress` ke frontend.
3. Dukung cancellation token agar download URL dapat dibatalkan kapan saja.

## Acceptance Criteria
- [ ] Drag-drop file lokal (`MP4`, `MKV`, `MOV`, `WebM`) maupun input URL YouTube menghasilkan entry project valid di database dan memancarkan progress real-time.
