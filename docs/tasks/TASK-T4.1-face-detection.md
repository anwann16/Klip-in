# T4.1 — Native Rust Face Detection (`ort` + YuNet) & Smoothing Engine

- **Phase:** Phase 4: Face Detection (`ort`) & 4 Output Layouts
- **Dependencies:** TASK-T2.2, TASK-T3.1
- **Target Files:**
- `src-tauri/src/vision/mod.rs`
- `src-tauri/src/vision/detector.rs`
- `src-tauri/src/vision/tracker.rs`

## Implementation Instructions
1. Implementasikan frame sampler via FFmpeg pipe (`-vf fps=3,scale=640:-2 -f rawvideo -pix_fmt rgb24`).
2. Jalankan inferensi `ort` dengan model YuNet untuk mendapatkan bounding box wajah (`x, y, w, h, score`) per sampled timestamp.
3. Implementasikan scene-cut detector (histogram/pixel diff antar frame) + EMA smoothing pada koordinat crop agar pergerakan kamera halus dan langsung snap saat pindah adegan.

## Acceptance Criteria
- [ ] Mengembalikan timeline koordinat wajah yang stabil (tanpa jitter) untuk klip berdurasi 30–60 detik tanpa dependency Python.
