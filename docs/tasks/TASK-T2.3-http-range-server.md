# T2.3 — Local HTTP Range Server untuk Video Preview

- **Phase:** Phase 2: Media Ingestion, Proxy & Timeline Playback
- **Dependencies:** TASK-T2.2
- **Target Files:**
- `src-tauri/src/server/mod.rs`
- `src-tauri/src/server/range.rs`
- `src-tauri/src/lib.rs`

## Implementation Instructions
1. Jalankan HTTP server lokal (`127.0.0.1:0` random port) saat app startup (mis. `axum` / `hyper`) yang melayani `GET /video/:project_id?token=...` dengan dukungan penuh HTTP `Range: bytes=...` (`206 Partial Content`).
2. Validasi session token acak pada setiap request dan pastikan bind hanya ke `127.0.0.1`.
3. Buat Tauri command `get_stream_url(project_id)` yang mengembalikan URL lokal + token sesi.

## Acceptance Criteria
- [ ] Elemen `<video>` di frontend dapat memutar dan melakukan seek ke posisi mana pun secara instan pada macOS WKWebView dan Windows WebView2.
