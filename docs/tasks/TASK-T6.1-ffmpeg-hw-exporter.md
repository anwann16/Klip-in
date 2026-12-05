# T6.1 — FFmpeg Filtergraph Builder & Hardware Encoder Auto-Detect

- **Phase:** Phase 6: Batch Hardware-Accelerated Export & Packaging
- **Dependencies:** TASK-T3.3, TASK-T4.2
- **Target Files:**
- `src-tauri/src/media/exporter.rs`

## Implementation Instructions
1. Deteksi encoder tersedia saat startup: `h264_videotoolbox` (macOS), `h264_nvenc` / `h264_qsv` / `h264_amf` (Windows), dengan fallback wajib ke `libx264`.
2. Bangun FFmpeg `filter_complex` per klip dari **file sumber resolusi penuh**: terapkan crop/scale/vstack sesuai `layout_mode` (`podcast`, `gaming`, `short`, `landscape`) dan filter `ass=...` (dengan path escaping aman untuk Windows & POSIX) jika caption aktif.

## Acceptance Criteria
- [ ] Satu klip dapat di-render untuk masing-masing 4 layout dengan caption animasi yang sinkron dan kualitas penuh.
