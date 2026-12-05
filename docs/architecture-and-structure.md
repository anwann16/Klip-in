# Technical Architecture & Folder Structure — Video Clipper

> **Dokumen Terkait:**  
> - [architecture-blueprint.md](file:///Users/macbook/.gemini/antigravity-cli/brain/cb356e06-7545-4c34-8ba5-0fe627e0b1d6/architecture-blueprint.md)  
> - [prd-and-features.md](file:///Users/macbook/.gemini/antigravity-cli/brain/cb356e06-7545-4c34-8ba5-0fe627e0b1d6/prd-and-features.md)  
> - [agent-tasks.md](file:///Users/macbook/.gemini/antigravity-cli/brain/cb356e06-7545-4c34-8ba5-0fe627e0b1d6/agent-tasks.md)

---

## 1. Layered Architecture Overview

Aplikasi menggunakan arsitektur **3-layer local-first** di dalam Tauri v2:

```mermaid
flowchart TB
    subgraph L1["Layer 1: Presentation (React + TypeScript + Zustand)"]
        Views["Views / Components (Library, Timeline, Caption, Layout, Export)"]
        Stores["Zustand Stores (projectStore, timelineStore, jobStore)"]
        Bridge["Typed Tauri IPC Bridge (src/lib/tauri.ts)"]
        Views <--> Stores <--> Bridge
    end

    subgraph L2["Layer 2: Application & Orchestration (Rust / Tauri Core)"]
        Cmds["Tauri Commands (src-tauri/src/commands/)"]
        Jobs["Async Job Queue & Concurrency Limiter (tokio::sync::Semaphore)"]
        Http["Local HTTP Range Server (127.0.0.1:random_port)"]
        Repo["SQLite Repository (src-tauri/src/db/)"]
        Bridge <--> Cmds
        Cmds --> Jobs
        Cmds --> Repo
        Views <-- "HTTP 206 Partial Content" --> Http
    end

    subgraph L3["Layer 3: Domain & Native Engines (Rust + Sidecars)"]
        Media["media/ (FFmpeg proxy, waveform, ASS captions, HW export)"]
        Vision["vision/ (ort + YuNet face detector, EMA tracker, 4-layout solver)"]
        Transcribe["transcribe/ (whisper-rs Metal/AVX2/Vulkan)"]
        AI["ai/ (OpenAI/Gemini/Claude/Grok/Custom + local config scanner)"]
        Jobs --> Media
        Jobs --> Vision
        Jobs --> Transcribe
        Cmds --> AI
    end
```

### Prinsip Desain Utama
1. **Strict Separation of Concerns**:
   - Frontend (`src/`) **tidak pernah** mengakses filesystem langsung atau menjalankan proses eksternal; semua melalui typed `invoke()` di `src/lib/tauri.ts`.
   - `commands/` di Rust hanya melakukan validasi input, memanggil service di `media/`, `vision/`, `transcribe/`, `ai/`, atau `db/`, dan mengembalikan `Result<T, AppError>`.
2. **Non-Blocking Heavy Work**:
   - Semua proses berat (yt-dlp download, proxy transcoding, Whisper, ONNX face tracking, batch FFmpeg export) dijalankan di `tokio::spawn` / `tokio::task::spawn_blocking` dengan **cancellation token** (`CancellationToken`) dan memancarkan progress event (`tauri::Emitter`) ke UI.
3. **Proxy for Preview, Source for Export**:
   - Timeline scrubbing selalu membaca `proxy.mp4` melalui **Local HTTP Range Server** agar kompatibel di macOS WKWebView dan Windows WebView2.
   - Final export **selalu** membaca `source_path` resolusi penuh.

---

## 2. Concurrency & Data Flow

```mermaid
sequenceDiagram
    participant UI as React UI
    participant Cmd as Tauri Command
    participant Queue as Job Queue
    participant FF as FFmpeg / yt-dlp
    participant DB as SQLite

    UI->>Cmd: invoke("import_url_video", { url })
    Cmd->>DB: Insert project (status: "ingesting")
    Cmd->>Queue: Spawn Ingest Job (returning job_id)
    Cmd-->>UI: { project_id, job_id }
    loop Progress Stream
        FF-->>Queue: stdout/stderr progress
        Queue-->>UI: emit("job:progress", { job_id, pct, stage })
    end
    Queue->>FF: Generate 720p proxy + 16kHz WAV + waveform.json
    Queue->>DB: Update project metadata & paths (status: "ready")
    Queue-->>UI: emit("job:completed", { job_id, project_id })
```

---

## 3. Complete Repository Folder Structure

```text
video-clipper/
├── AGENTS.md                           # Rules untuk AI coding agents (lihat project-rules.md)
├── package.json                        # Frontend dependencies & scripts (tauri dev/build)
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
├── index.html
│
├── src/                                # Frontend (React + TypeScript)
│   ├── main.tsx
│   ├── App.tsx                         # Router / workspace shell
│   ├── types/                          # Shared TypeScript interfaces (mirror Rust DTOs)
│   │   ├── project.ts
│   │   ├── clip.ts
│   │   ├── caption.ts
│   │   ├── ai.ts
│   │   └── job.ts
│   ├── lib/
│   │   ├── tauri.ts                    # Typed wrapper untuk semua invoke() & listen()
│   │   └── time.ts                     # Formatter ms <-> HH:MM:SS.mmm
│   ├── stores/
│   │   ├── useProjectStore.ts          # Active project, project list, transcript
│   │   ├── useTimelineStore.ts         # Playhead, zoom, mark in/out, selected clip
│   │   ├── useJobStore.ts              # Active background jobs & progress bars
│   │   └── useSettingsStore.ts         # AI providers, downloaded models, HW encoder
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   └── TopBar.tsx
│   │   ├── library/
│   │   │   ├── ProjectLibrary.tsx      # Grid/list project tersimpan
│   │   │   └── ImportModal.tsx         # Drag-drop file lokal + input URL yt-dlp
│   │   ├── editor/
│   │   │   ├── VideoPreview.tsx        # <video> + crop overlay + live caption preview
│   │   │   ├── FacecamBoxOverlay.tsx   # Draggable/resizable box khusus mode Gaming
│   │   │   ├── TimelineEditor.tsx      # Canvas waveform, playhead, In/Out markers
│   │   │   ├── ClipListPanel.tsx       # Daftar klip, hook score, checkbox export
│   │   │   ├── LayoutSelector.tsx      # Pilihan 4 mode: Podcast/Gaming/Short/Landscape
│   │   │   └── CaptionEditor.tsx       # Word-level text editor & style presets
│   │   ├── ai/
│   │   │   ├── AISettingsModal.tsx     # Local auto-detected providers + Custom OpenAI
│   │   │   └── HighlightPanel.tsx      # Trigger AI / local fallback + hasil skor
│   │   └── export/
│   │       └── ExportQueueModal.tsx    # Batch progress, cancel, open output folder
│   └── styles/
│       └── globals.css
│
└── src-tauri/                          # Backend (Rust + Tauri v2)
    ├── Cargo.toml
    ├── build.rs
    ├── tauri.conf.json                 # externalBin, bundle, permissions
    ├── capabilities/
    │   └── default.json                # Tauri v2 ACL capabilities
    ├── binaries/                       # Sidecars per target triple (gitignored/LFS/script)
    │   ├── ffmpeg-aarch64-apple-darwin
    │   ├── ffmpeg-x86_64-apple-darwin
    │   ├── ffmpeg-x86_64-pc-windows-msvc.exe
    │   ├── ffprobe-aarch64-apple-darwin
    │   ├── ffprobe-x86_64-apple-darwin
    │   ├── ffprobe-x86_64-pc-windows-msvc.exe
    │   ├── yt-dlp-aarch64-apple-darwin
    │   ├── yt-dlp-x86_64-apple-darwin
    │   └── yt-dlp-x86_64-pc-windows-msvc.exe
    ├── scripts/
    │   └── fetch-sidecars.sh           # Helper download binaries untuk dev/CI
    └── src/
        ├── main.rs
        ├── lib.rs                      # AppState, startup init, HTTP server, plugin setup
        ├── error.rs                    # AppError enum (serde Serialize -> frontend friendly)
        ├── state.rs                    # AppState (DB pool, JobManager, StreamPort, Token)
        ├── commands/                   # Tauri IPC endpoints (thin layer)
        │   ├── mod.rs
        │   ├── projects.rs             # create/list/get/delete project
        │   ├── ingest.rs               # import_local_video, import_url_video
        │   ├── clips.rs                # CRUD clips
        │   ├── transcribe.rs           # run_transcription, get/update_transcript_words
        │   ├── vision.rs               # analyze_clip_faces, preview_crop_keyframes
        │   ├── ai.rs                   # scan_local_ai_configs, detect_highlights
        │   ├── export.rs               # start_batch_export, cancel_job
        │   └── models.rs               # check_models, download_model, check_binaries
        ├── db/
        │   ├── mod.rs                  # SQLite connection & pool
        │   ├── migrations.rs           # Schema v1 migrations
        │   └── queries.rs              # Typed SQL queries
        ├── media/
        │   ├── mod.rs
        │   ├── sidecar.rs              # Async runner + kill support untuk ffmpeg/yt-dlp
        │   ├── ingest.rs               # ffprobe parser & yt-dlp progress parser
        │   ├── proxy.rs                # 720p fast-seek proxy, 16kHz WAV, waveform peaks
        │   ├── captions.rs             # Word grouping + .ass (libass) & .srt generator
        │   └── exporter.rs             # HW encoder detect + filter_complex builder
        ├── vision/
        │   ├── mod.rs
        │   ├── detector.rs             # ort + YuNet ONNX inference pada sampled frames
        │   ├── tracker.rs              # Scene-cut detector + EMA smoothing
        │   └── layouts.rs              # Crop solver: Podcast, Gaming, Short, Landscape
        ├── transcribe/
        │   ├── mod.rs
        │   └── whisper.rs              # whisper-rs wrapper + word-level timestamps
        ├── ai/
        │   ├── mod.rs
        │   ├── discovery.rs            # Read-only scanner env & local CLI configs
        │   ├── providers.rs            # HTTP client: OpenAI, Gemini, Claude, Grok, Custom
        │   └── highlight.rs            # Chunked transcript prompt + local RMS/silence fallback
        ├── models/
        │   ├── mod.rs
        │   └── manager.rs              # Download & verify SHA256 model Whisper & YuNet
        └── server/
            ├── mod.rs
            └── range.rs                # Local HTTP 206 Range server untuk video preview
```

---

## 4. App Data Directory Layout (Runtime di Device User)

```text
<app_data_dir>/                         # macOS: ~/Library/Application Support/<bundle_id>
│                                       # Windows: %APPDATA%\<bundle_id>
├── clipper.db                          # SQLite database
├── models/
│   ├── face_detection_yunet_2023mar.onnx
│   ├── ggml-base.bin
│   └── ggml-small.bin
└── projects/
    └── <project_uuid>/
        ├── source.mp4                  # File asli atau hasil download yt-dlp
        ├── proxy.mp4                   # 720p fast-seek proxy untuk UI
        ├── audio_16k.wav               # Audio mono 16kHz untuk Whisper & fallback AI
        ├── waveform.json               # Precomputed peaks untuk Canvas timeline
        └── exports/
            ├── clip_01.ass             # Generated ASS subtitle
            └── clip_01_podcast.mp4     # Output final resolusi penuh
```
