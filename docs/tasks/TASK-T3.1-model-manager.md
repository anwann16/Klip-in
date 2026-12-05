# T3.1 — Model Manager (Whisper & ONNX Models)

- **Phase:** Phase 3: Local Transcription & Animated Word-Level Captions
- **Dependencies:** TASK-T1.1
- **Target Files:**
- `src-tauri/src/models/mod.rs`
- `src-tauri/src/models/manager.rs`
- `src-tauri/src/commands/models.rs`

## Implementation Instructions
1. Buat manager untuk memeriksa & mengunduh model ke `app_data_dir/models/`: Whisper GGML (`ggml-base.bin`, `ggml-small.bin`) dan YuNet ONNX (`face_detection_yunet_2023mar.onnx`).
2. Verifikasi ukuran/SHA256 file setelah download dan emit progress event `job:progress` ke frontend.

## Acceptance Criteria
- [ ] App dapat mengecek ketersediaan model, mengunduhnya dengan progress bar jika belum ada, dan memverifikasi integritas file.
