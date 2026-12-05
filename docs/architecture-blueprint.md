# Video Clipper Desktop App — Design & Architecture Blueprint

> **Target Platforms:** Windows (x64) & macOS (Apple Silicon & Intel)  
> **Core Stack:** Tauri v2 (Rust + React/TypeScript) · FFmpeg · `whisper.cpp` · `yt-dlp` · ONNX Runtime (`ort` + YuNet/BlazeFace) · SQLite

---

## 1. Product Summary & End-to-End Workflow

Aplikasi desktop **local-first** untuk mengimpor video panjang (file lokal atau URL), mendeteksi momen menarik secara manual maupun AI, membuat subtitle animasi per-kata, dan mengekspor banyak klip pendek sekaligus dalam 4 format output berbasis **face detection**.

```mermaid
flowchart LR
    A["Input: File Lokal / URL (yt-dlp)"] --> B["Ingest & Proxy 720p + Audio WAV 16kHz"]
    B --> C["Transkripsi Lokal (whisper.cpp word-level)"]
    C --> D["AI Highlight Detection / Manual Timeline"]
    D --> E["Pilih Layout Output (Face Detection) & Edit Caption"]
    E --> F["Batch Hardware-Accelerated Export (FFmpeg + libass)"]
```

---

## 2. Agreed Technical Decisions

| Area | Keputusan |
| :--- | :--- |
| **Desktop Framework** | **Tauri v2** (Rust backend + React/TypeScript frontend) |
| **Input Sources** | File video lokal (`MP4`, `MKV`, `MOV`, `WebM`) + download URL via **`yt-dlp`** |
| **Timeline Preview** | Auto-remux / **720p fast-seek proxy** untuk scrubbing mulus di WKWebView & WebView2; export tetap dari **file asli resolusi penuh** |
| **Transcription & Captions** | **`whisper.cpp`** lokal dengan **word-level timestamps** -> **ASS (`libass`)** animated captions (highlight kata aktif ala CapCut/TikTok) + editor teks + export `.srt` |
| **AI Highlight Detection** | **Hybrid**: Multi-provider Cloud API (**OpenAI/GPT, Gemini, Claude, Grok, Custom OpenAI-compatible** `base_url` + `api_key`) dengan **auto-detect konfigurasi lokal** (mis. Claude Code, ChatGPT/Codex, Gemini CLI, env vars) + **fallback lokal** (audio energy & silence detection) |
| **Face Detection** | **Native Rust ONNX Runtime (`ort`)** + model **YuNet / BlazeFace (~5MB)** pada sampled frames + smoothing, zero Python dependency |
| **Output Formats** | 1. **Podcast (9:16)** split 2 wajah atas-bawah<br>2. **Gaming (9:16)** facecam pemain di atas + gameplay di bawah<br>3. **Short Biasa (9:16)** single-subject face-tracked<br>4. **Original Landscape (16:9)** |
| **Persistence** | **SQLite lokal** (simpan project, transkrip, daftar klip, editan caption, dan pengaturan crop/face) |

---

## 3. System Architecture

```mermaid
graph TB
    subgraph Frontend["Frontend (React + TypeScript)"]
        UI_Lib["Project Library & URL Importer"]
        UI_Time["Timeline Editor (Playhead, Mark In/Out, Waveform, Clips)"]
        UI_Cap["Word-Level Caption Editor & Style Presets"]
        UI_Out["Layout Selector (Podcast / Gaming / Short / Landscape)"]
        UI_AI["AI Provider Selector & Local Config Picker"]
    end

    subgraph Tauri["Tauri v2 Core (Rust)"]
        IPC["Tauri Commands & Event Streams (Progress)"]
        Stream["Local HTTP Range Server (Proxy Video Preview)"]
        Queue["Async Job Queue (Ingest, Transcribe, FaceTrack, Export)"]
        Creds["Local AI Config Discovery + Secure Key Store"]
        DB["SQLite (rusqlite / sqlx)"]
    end

    subgraph Engines["Native & Sidecar Engines"]
        FF["FFmpeg / FFprobe Sidecar (HW Accel + libass)"]
        YT["yt-dlp Sidecar"]
        WH["whisper.cpp (whisper-rs: Metal / AVX2 / Vulkan)"]
        ORT["ONNX Runtime (ort) + YuNet Face Detector"]
    end

    Frontend <--> IPC
    UI_Time <--> Stream
    IPC --> Queue
    IPC --> Creds
    IPC --> DB
    Queue --> FF
    Queue --> YT
    Queue --> WH
    Queue --> ORT
```

---

## 4. Detailed Subsystem Design

### 4.1 Media Ingestion, Proxy & Streaming Preview
- **Local File & URL (`yt-dlp`)**:
  - URL diunduh ke folder project (`projects/<id>/source.<ext>`) dengan progress event ke UI (kecepatan, ETA, resolusi terbaik MP4/MKV).
- **Proxy & Audio Extraction**:
  - `ffprobe` membaca metadata (durasi, FPS, resolusi, codec, audio streams).
  - **Proxy**: Jika codec/container tidak kompatibel langsung dengan WKWebView/WebView2 (mis. MKV/HEVC/ProRes) atau bitrate tinggi, FFmpeg membuat proxy `720p` H.264 `faststart` dengan keyframe rapat (`-g 30`) agar scrubbing di timeline instan.
  - **Audio**: Ekstrak `audio_16k.wav` (mono, 16kHz PCM) sekali saja untuk input `whisper.cpp` dan analisis energi audio.
- **Playback**:
  - Tauri menyajikan file proxy lewat **local HTTP range-request server** (`127.0.0.1:<port>`) dengan token acak per-sesi agar `<video>` HTML5 dapat melakukan `seek` dengan akurat di Windows & macOS.

### 4.2 Face Detection & 4 Output Layout Pipelines
Semua layout reframing menggunakan **Rust `ort` + YuNet** pada frame yang di-sample dari video asli (mis. `2–5 fps` via pipe FFmpeg `rawvideo` RGB) ditambah **scene-cut detection** dan **Exponential Moving Average (EMA)** agar pergerakan kamera halus dan tidak jitter.

1. **Podcast (9:16 — 2 Wajah Split Atas-Bawah)**
   - Deteksi semua wajah per frame -> clustering menjadi 2 subjek utama (Kiri/Pembicara A dan Kanan/Pembicara B) berdasarkan posisi horizontal & ukuran bounding box.
   - Frame akhir `1080x1920`:
     - **Top half (`1080x960`)**: Crop `9:8` mengikuti centroid wajah A.
     - **Bottom half (`1080x960`)**: Crop `9:8` mengikuti centroid wajah B.
   - Jika hanya 1 wajah terdeteksi sementara, UI menyediakan opsi fallback (zoom 1 wajah atau tahan posisi terakhir).

2. **Gaming (9:16 — Facecam Atas + Gameplay Bawah)**
   - **Facecam Detection**: Pada frame awal klip, YuNet mencari wajah di area sudut layar (top-left, top-right, bottom-left, bottom-right) dan memperkirakan bounding box facecam (dengan slider/drag box di UI jika user ingin menyesuaikan ukuran kotak facecam secara presisi).
   - Frame akhir `1080x1920`:
     - **Top (`1080x640` atau rasio 1:3)**: Crop area facecam (mengikuti wajah jika kamera bergeser).
     - **Bottom (`1080x1280` atau rasio 2:3)**: Crop/scale area gameplay utama di tengah layar.

3. **Standard Short (9:16 — Single-Subject Face-Tracked)**
   - Tracking wajah utama (atau pembicara aktif jika lebih dari satu) dengan bounding box `9:16` (`608x1080` pada sumber `1080p`, lalu scale ke `1080x1920`).
   - Pergerakan horizontal `x(t)` dihaluskan dengan EMA; saat terdeteksi hard-cut scene, smoothing di-reset agar kamera langsung berpindah ke wajah baru tanpa panning lambat.

4. **Original Landscape (16:9)**
   - Mempertahankan resolusi & framing asli (`1920x1080` atau source resolution), dengan dukungan render burned-in caption jika diaktifkan.

> **Catatan:** Semua koordinat crop (`x, y, w, h` per timestamp) disimpan di SQLite sehingga user bisa melihat preview overlay kotak crop di UI dan melakukan override manual sebelum batch export.

### 4.3 Auto-Captions Engine (Word-Level Animated)
- **Transkripsi**: `whisper.cpp` (via `whisper-rs`, akselerasi Metal di macOS / AVX2-Vulkan di Windows) menghasilkan teks + **word-level timestamps** (`start_ms`, `end_ms`, `word`, `confidence`).
- **Caption Editor**: User dapat memperbaiki typo kata, menggabungkan/memecah baris (maks 2–4 kata per grup agar mudah dibaca di Shorts/Reels), serta memilih preset style (font, warna utama, warna highlight kata aktif, outline/shadow, posisi Y).
- **Rendering**: Backend Rust meng-generate file **`.ass` (Advanced SubStation Alpha)** menggunakan tag `\k` / `\kf` atau per-word style override untuk efek highlight kata aktif, lalu di-burn ke video saat export menggunakan filter FFmpeg `ass=...`. User juga bisa meng-export file `.srt` terpisah.

### 4.4 AI Highlight Detection & Local Credential Discovery
- **Provider yang Didukung**:
  - **OpenAI (GPT)**, **Google Gemini**, **Anthropic Claude**, **xAI Grok**, dan **Custom OpenAI-Compatible** (user mengisi `Base URL`, `API Key`, dan `Model Name`).
- **Auto-Detect Konfigurasi Lokal (Opt-In)**:
  - Aplikasi memindai lokasi konfigurasi standar (read-only) untuk mendeteksi kredensial yang sudah ada, misalnya:
    - Environment variables (`OPENAI_API_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `XAI_API_KEY`).
    - Konfigurasi CLI lokal yang umum (mis. `~/.claude/`, `~/.gemini/`, `~/.codex/` / config OpenAI lokal).
  - Di UI Settings, aplikasi menampilkan daftar provider yang **terdeteksi otomatis** vs **input manual**, dan user cukup memilih provider mana yang ingin dipakai untuk project tersebut.
- **Prompting & Output**:
  - Transkrip ber-timestamp dikirim dalam chunk yang overlap agar konteks utuh. AI mengembalikan JSON terstruktur: `start_ms`, `end_ms`, `title`, `hook_score (1-100)`, dan `reason`.
- **Fallback Lokal (Offline)**:
  - Jika user tidak memakai Cloud AI, mesin lokal menggabungkan **audio RMS energy peaks**, **deteksi jeda/hening**, dan **durasi target (30–60 detik)** untuk menyarankan kandidat klip.

### 4.5 Batch Export & Hardware Acceleration
- **Auto-Detect Encoder**:
  - **macOS**: `h264_videotoolbox` (prioritas) -> fallback `libx264`.
  - **Windows**: `h264_nvenc` (NVIDIA) -> `h264_qsv` (Intel) -> `h264_amf` (AMD) -> fallback `libx264`.
- **Batch Queue**: User dapat mencentang beberapa klip sekaligus -> render paralel/antrean terkelola (agar VRAM/CPU tidak overload) dengan progress bar per klip dan tombol *Open Output Folder*.

---

## 5. SQLite Data Model (Core Tables)

```sql
CREATE TABLE projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    source_type TEXT NOT NULL,       -- 'local' | 'url'
    source_url TEXT,
    source_path TEXT NOT NULL,
    proxy_path TEXT,
    audio_path TEXT,
    duration_ms INTEGER NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    fps REAL NOT NULL,
    created_at INTEGER NOT NULL
);

CREATE TABLE transcript_words (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    word TEXT NOT NULL,
    start_ms INTEGER NOT NULL,
    end_ms INTEGER NOT NULL,
    confidence REAL
);

CREATE TABLE clips (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    start_ms INTEGER NOT NULL,
    end_ms INTEGER NOT NULL,
    layout_mode TEXT NOT NULL,       -- 'podcast' | 'gaming' | 'short' | 'landscape'
    hook_score INTEGER,
    caption_style_json TEXT,
    crop_override_json TEXT,         -- manual override (mis. kotak facecam gaming)
    selected_for_export INTEGER DEFAULT 1
);

CREATE TABLE ai_providers (
    id TEXT PRIMARY KEY,
    provider_type TEXT NOT NULL,     -- 'openai' | 'gemini' | 'claude' | 'grok' | 'custom'
    label TEXT NOT NULL,
    base_url TEXT,
    model_name TEXT NOT NULL,
    source TEXT NOT NULL,            -- 'manual' | 'auto_detected'
    api_key_ref TEXT                 -- referensi secure storage / env
);
```

---

## 6. Proposed Repository Structure

```text
video-clipper/
├── src/                          # React + TypeScript Frontend
│   ├── components/
│   │   ├── ProjectImporter.tsx   # Drag-drop file & URL yt-dlp input
│   │   ├── TimelineEditor.tsx    # Waveform, playhead, mark in/out, clip list
│   │   ├── VideoPreview.tsx      # Player + face-crop box overlay
│   │   ├── CaptionEditor.tsx     # Word-level editor & style presets
│   │   └── AISettingsModal.tsx   # Provider picker, local auto-detect, custom URL
│   ├── stores/                   # Zustand state management
│   └── lib/tauri.ts              # Typed invoke() & event listeners
├── src-tauri/                    # Rust Backend (Tauri v2)
│   ├── binaries/                 # Sidecars per target triple (ffmpeg, ffprobe, yt-dlp)
│   ├── models/                   # Bundled/downloaded ONNX (YuNet) & Whisper models
│   └── src/
│       ├── commands/             # Tauri IPC handlers
│       ├── media/                # FFmpeg proxy, waveform, ASS generator, HW export
│       ├── vision/               # ort + YuNet face detection & 4-layout crop solver
│       ├── transcribe/           # whisper-rs integration
│       ├── ai/                   # OpenAI/Gemini/Claude/Grok/Custom + local config scanner
│       ├── server/               # Local HTTP Range server untuk preview proxy
│       └── db/                   # SQLite migrations & queries
└── package.json
```

---

## 7. Phased Implementation Roadmap

1. **Phase 1 — Foundation & Media Pipeline**
   - Setup Tauri v2 + React/TS + SQLite + bundling `ffmpeg`/`ffprobe`/`yt-dlp`.
   - Implementasi import file lokal & URL, proxy generator, local HTTP range server, dan timeline manual (mark in/out + batch export `Original Landscape`).
2. **Phase 2 — Transcription & Animated Captions**
   - Integrasi `whisper-rs` (word-level timestamps), Caption Editor di UI, dan generator `.ass` (`libass`) untuk highlight kata aktif.
3. **Phase 3 — Face Detection & 4 Output Layouts**
   - Integrasi `ort` + YuNet, EMA smoothing, scene-cut reset, dan filtergraph FFmpeg untuk `Podcast`, `Gaming`, dan `Short 9:16` + preview overlay di UI.
4. **Phase 4 — AI Highlight Detection & Credential Discovery**
   - Implementasi scanner konfigurasi lokal (Claude/Gemini/OpenAI/env), UI pemilihan provider + Custom OpenAI-compatible, serta fallback lokal.
5. **Phase 5 — Cross-Platform Packaging & Optimization**
   - Tuning hardware encoder (`videotoolbox`, `nvenc`, `qsv`, `amf`), download manager model Whisper on-first-run, dan build installer `.dmg` (macOS) & `.msi`/`.exe` (Windows).
