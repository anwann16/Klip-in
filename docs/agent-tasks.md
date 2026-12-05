# Agent-Ready Implementation Tasks (Master Index)

Setiap task telah dipecah menjadi file terpisah di folder [`tasks/`](./tasks/) agar coding agent dapat membaca konteks per-fitur secara fokus.

| Task ID | Fitur / Judul | Phase | Dependencies | File |
| :--- | :--- | :--- | :--- | :--- |
| `T1.1` | Scaffold Tauri v2 + React/TypeScript + Tailwind + Zustand | Phase 1: Project Scaffold, Database & Sidecar Setup | None | [`TASK-T1.1-tauri-scaffold.md`](./tasks/TASK-T1.1-tauri-scaffold.md) |
| `T1.2` | Konfigurasi Sidecar Binaries (`ffmpeg`, `ffprobe`, `yt-dlp`) | Phase 1: Project Scaffold, Database & Sidecar Setup | TASK-T1.1 | [`TASK-T1.2-sidecar-binaries.md`](./tasks/TASK-T1.2-sidecar-binaries.md) |
| `T1.3` | SQLite Schema & Project Repository Layer | Phase 1: Project Scaffold, Database & Sidecar Setup | TASK-T1.1 | [`TASK-T1.3-sqlite-schema.md`](./tasks/TASK-T1.3-sqlite-schema.md) |
| `T2.1` | Local File Import, `yt-dlp` URL Downloader & `ffprobe` Metadata | Phase 2: Media Ingestion, Proxy & Timeline Playback | TASK-T1.2, TASK-T1.3 | [`TASK-T2.1-media-ingest.md`](./tasks/TASK-T2.1-media-ingest.md) |
| `T2.2` | 720p Fast-Seek Proxy, 16kHz Audio & Waveform Generator | Phase 2: Media Ingestion, Proxy & Timeline Playback | TASK-T2.1 | [`TASK-T2.2-proxy-waveform.md`](./tasks/TASK-T2.2-proxy-waveform.md) |
| `T2.3` | Local HTTP Range Server untuk Video Preview | Phase 2: Media Ingestion, Proxy & Timeline Playback | TASK-T2.2 | [`TASK-T2.3-http-range-server.md`](./tasks/TASK-T2.3-http-range-server.md) |
| `T2.4` | Frontend: Project Library & Timeline Editor UI | Phase 2: Media Ingestion, Proxy & Timeline Playback | TASK-T2.3 | [`TASK-T2.4-timeline-ui.md`](./tasks/TASK-T2.4-timeline-ui.md) |
| `T3.1` | Model Manager (Whisper & ONNX Models) | Phase 3: Local Transcription & Animated Word-Level Captions | TASK-T1.1 | [`TASK-T3.1-model-manager.md`](./tasks/TASK-T3.1-model-manager.md) |
| `T3.2` | Integrasi `whisper.cpp` (`whisper-rs`) Word-Level Transcription | Phase 3: Local Transcription & Animated Word-Level Captions | TASK-T2.2, TASK-T3.1 | [`TASK-T3.2-whisper-transcription.md`](./tasks/TASK-T3.2-whisper-transcription.md) |
| `T3.3` | Caption Editor UI, `.ass` Animated Generator & `.srt` Exporter | Phase 3: Local Transcription & Animated Word-Level Captions | TASK-T3.2, TASK-T2.4 | [`TASK-T3.3-animated-captions.md`](./tasks/TASK-T3.3-animated-captions.md) |
| `T4.1` | Native Rust Face Detection (`ort` + YuNet) & Smoothing Engine | Phase 4: Face Detection (`ort`) & 4 Output Layouts | TASK-T2.2, TASK-T3.1 | [`TASK-T4.1-face-detection.md`](./tasks/TASK-T4.1-face-detection.md) |
| `T4.2` | 4-Layout Crop Solver (`Podcast`, `Gaming`, `Short`, `Landscape`) | Phase 4: Face Detection (`ort`) & 4 Output Layouts | TASK-T4.1, TASK-T2.4 | [`TASK-T4.2-layout-crop-solver.md`](./tasks/TASK-T4.2-layout-crop-solver.md) |
| `T5.1` | Local AI Config Scanner & Provider Registry | Phase 5: AI Highlight Detection & Local Credential Discovery | TASK-T1.3 | [`TASK-T5.1-ai-config-discovery.md`](./tasks/TASK-T5.1-ai-config-discovery.md) |
| `T5.2` | AI Highlight Scoring & Local Energy/Silence Fallback | Phase 5: AI Highlight Detection & Local Credential Discovery | TASK-T3.2, TASK-T5.1 | [`TASK-T5.2-ai-highlight-detection.md`](./tasks/TASK-T5.2-ai-highlight-detection.md) |
| `T6.1` | FFmpeg Filtergraph Builder & Hardware Encoder Auto-Detect | Phase 6: Batch Hardware-Accelerated Export & Packaging | TASK-T3.3, TASK-T4.2 | [`TASK-T6.1-ffmpeg-hw-exporter.md`](./tasks/TASK-T6.1-ffmpeg-hw-exporter.md) |
| `T6.2` | Batch Export Queue & Progress UI | Phase 6: Batch Hardware-Accelerated Export & Packaging | TASK-T6.1 | [`TASK-T6.2-batch-export-queue.md`](./tasks/TASK-T6.2-batch-export-queue.md) |
