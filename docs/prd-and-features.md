# Product Requirements Document (PRD) — Video Clipper Desktop App

> **Referensi Arsitektur:** [architecture-blueprint.md](file:///Users/macbook/.gemini/antigravity-cli/brain/cb356e06-7545-4c34-8ba5-0fe627e0b1d6/architecture-blueprint.md)  
> **Target Platform:** Windows (x64) & macOS (Apple Silicon & Intel)  
> **Stack:** Tauri v2 (Rust + React/TypeScript), FFmpeg/FFprobe, `yt-dlp`, `whisper.cpp` (`whisper-rs`), ONNX Runtime (`ort` + YuNet/BlazeFace), SQLite

---

## 1. Latar Belakang & Tujuan Produk
Kreator konten, podcaster, dan gamer sering memiliki video berdurasi panjang (30 menit – 3 jam) dan perlu memotongnya menjadi puluhan klip pendek siap-upload (TikTok, Reels, Shorts) dengan cepat. Tool berbasis cloud sering membatasi durasi/kualitas atau berbiaya mahal per menit, sementara editor desktop tradisional terlalu lambat untuk workflow batch clipping.

**Tujuan Produk:**  
Menyediakan aplikasi desktop **local-first** yang cepat dan ringan untuk mengimpor video lokal atau URL, mendeteksi momen terbaik (AI atau manual), melakukan reframing otomatis berbasis **face detection** (4 mode layout), menambahkan **animated word-level captions**, dan mengekspor banyak klip sekaligus menggunakan hardware acceleration.

---

## 2. Target Pengguna (Personas)
1. **Podcaster / Video Interviewer**: Perlu mengubah rekaman podcast 16:9 menjadi klip vertikal **9:16 split atas-bawah** untuk 2 pembicara dengan subtitle animasi.
2. **Gaming Streamer / YouTuber**: Perlu memotong VOD menjadi klip **9:16 facecam di atas + gameplay di bawah**.
3. **Short-Form Creator / Editor**: Perlu memotong video edukasi/talking-head menjadi klip **9:16 single-subject face-tracked** atau tetap **16:9 landscape** secara batch.

---

## 3. Functional Requirements (FR)

### FR-1: Project Management & Media Ingestion
- **FR-1.1**: User dapat membuat, membuka, me-rename, dan menghapus project yang tersimpan di **SQLite lokal**.
- **FR-1.2**: User dapat mengimpor file video lokal (`MP4`, `MKV`, `MOV`, `WebM`) via file picker atau drag-and-drop.
- **FR-1.3**: User dapat menempelkan URL video (YouTube, Twitch, dll.) untuk diunduh melalui **`yt-dlp`** dengan tampilan progress (persentase, speed, ETA).
- **FR-1.4**: Sistem otomatis mengekstrak metadata (`ffprobe`), audio `16kHz mono WAV`, waveform peaks, dan membuat **720p fast-seek proxy MP4** agar scrubbing mulus di WKWebView (macOS) & WebView2 (Windows).

### FR-2: Timeline Editor & Manual Clipping
- **FR-2.1**: Video preview player menggunakan proxy via local HTTP Range Server dengan frame-accurate seek & play/pause (Spacebar, J/K/L, arrow keys).
- **FR-2.2**: Timeline menampilkan audio waveform, playhead, zoom in/out, serta tombol/shortcut **Mark In (`I`)**, **Mark Out (`O`)**, dan **Split/Add Clip**.
- **FR-2.3**: User dapat mengelola daftar klip (ubah judul, geser start/end timestamp, centang/uncheck untuk batch export, hapus klip).

### FR-3: Local Transcription & Animated Word-Level Captions
- **FR-3.1**: Sistem menjalankan **`whisper.cpp`** (`whisper-rs`) secara lokal untuk menghasilkan transkrip beserta **word-level timestamps**.
- **FR-3.2**: User dapat mengedit teks transkrip per kata, mengatur jumlah kata per baris (mis. 2–4 kata), dan melihat preview subtitle langsung di atas video player.
- **FR-3.3**: User dapat memilih preset gaya caption (font, warna teks, warna highlight kata aktif, outline/shadow, posisi vertikal).
- **FR-3.4**: Sistem men-generate file **`.ass` (`libass`)** untuk burned-in animated captions saat export, serta mendukung export file **`.srt`** terpisah.

### FR-4: AI Highlight Detection & Multi-Provider Credentials
- **FR-4.1**: User dapat memilih provider AI: **OpenAI (GPT)**, **Google Gemini**, **Anthropic Claude**, **xAI Grok**, atau **Custom OpenAI-Compatible** (input `Base URL`, `API Key`, `Model Name`).
- **FR-4.2**: Aplikasi dapat melakukan **auto-detect konfigurasi/kredensial lokal** (env vars, config CLI seperti Claude Code, Codex/ChatGPT, Gemini CLI) secara read-only dan menampilkannya sebagai opsi siap pakai di UI.
- **FR-4.3**: AI menganalisis transkrip ber-timestamp dan menghasilkan kandidat klip (`start_ms`, `end_ms`, `title`, `hook_score`, `reason`) yang langsung muncul di daftar klip.
- **FR-4.4**: Tersedia **fallback lokal (offline)** berbasis audio RMS energy peaks & silence detection jika tidak ada provider AI yang aktif.

### FR-5: Face Detection & 4 Output Layouts
Semua mode reframing menggunakan **Rust `ort` (ONNX Runtime) + YuNet/BlazeFace** pada sampled frames dengan **EMA smoothing** dan **scene-cut reset**:
- **FR-5.1 (`Podcast 9:16`)**: Deteksi 2 wajah -> split vertikal `1080x1920` (wajah A di `1080x960` atas, wajah B di `1080x960` bawah).
- **FR-5.2 (`Gaming 9:16`)**: Deteksi area facecam pemain di sudut layar (dengan opsi drag/override kotak facecam secara manual di UI) untuk panel atas (`1080x640`) + area gameplay di panel bawah (`1080x1280`).
- **FR-5.3 (`Short 9:16`)**: Face tracking single-subject yang menjaga wajah tetap di tengah frame `9:16` (`1080x1920`).
- **FR-5.4 (`Original Landscape 16:9`)**: Mempertahankan rasio & resolusi asli video dengan opsi burned-in caption.
- **FR-5.5**: Preview player menampilkan **overlay kotak crop** sesuai mode layout yang dipilih sebelum proses render.

### FR-6: Batch Export & Hardware Acceleration
- **FR-6.1**: User dapat mengekspor satu atau banyak klip sekaligus (batch queue) dari **file sumber resolusi penuh** (bukan proxy).
- **FR-6.2**: Sistem otomatis memilih encoder terbaik: `h264_videotoolbox` (macOS), `h264_nvenc` / `h264_qsv` / `h264_amf` (Windows), dengan fallback `libx264`.
- **FR-6.3**: UI menampilkan progress bar per klip, status antrean, tombol cancel, dan tombol buka folder output.

---

## 4. Non-Functional Requirements (NFR)
- **Performa**: Scrubbing timeline pada video 1080p/4K harus responsif (< 100ms seek latency via 720p proxy).
- **Zero Python Dependency**: Seluruh face detection (`ort`), transkripsi (`whisper-rs`), dan media processing (`ffmpeg` sidecar) berjalan native/sidecar tanpa mengharuskan user menginstal Python.
- **Keamanan Kredensial**: API key manual disimpan aman di OS Keychain / secure store; hasil scan config lokal tidak pernah dikirim ke server pihak ketiga selain endpoint AI yang dipilih user.
- **Cross-Platform Parity**: Seluruh fitur inti berjalan identik di Windows 10/11 (x64) dan macOS 13+ (Apple Silicon & Intel).

---

## 5. Feature List (MVP vs Post-MVP)

### MVP (Must-Have — v1.0)
| Kategori | Fitur | Prioritas |
| :--- | :--- | :--- |
| **Workspace** | Project Library berbasis SQLite (create, resume, delete) | P0 |
| **Ingest** | Import file lokal (MP4, MKV, MOV, WebM) + drag-drop | P0 |
| **Ingest** | Download video dari URL via `yt-dlp` + progress | P0 |
| **Playback** | Auto-generate 720p fast-seek proxy + HTTP Range Server | P0 |
| **Timeline** | Audio waveform, playhead, zoom, Mark In/Out, Split, Clip List | P0 |
| **Captions** | Transkripsi lokal `whisper.cpp` (word-level timestamps) | P0 |
| **Captions** | Word-level caption editor + 3 preset style + export `.ass` burned-in & `.srt` | P0 |
| **Vision** | Face detection lokal (`ort` + YuNet) + EMA smoothing + scene-cut reset | P0 |
| **Layouts** | 4 Output Layouts: `Podcast 9:16`, `Gaming 9:16` (+ manual facecam box), `Short 9:16`, `Original 16:9` | P0 |
| **AI** | Highlight detection via OpenAI, Gemini, Claude, Grok, Custom OpenAI-compatible | P0 |
| **AI** | Auto-detect kredensial/config CLI lokal (opt-in) + fallback lokal (energy/silence) | P1 |
| **Export** | Batch export queue + HW encoder auto-detect (`videotoolbox`/`nvenc`/`qsv`/`amf`/`libx264`) | P0 |
| **Models** | Model manager (download model Whisper `base`/`small`/`medium` & YuNet on-first-run) | P1 |

### Post-MVP (v1.1+)
- **Active Speaker Detection (Audio-Visual Sync)** untuk Podcast ketika ada >2 orang atau jeda panjang.
- **B-Roll / Overlay Image & Logo Watermark** per preset export.
- **Custom Aspect Ratio** tambahan (`1:1`, `4:5`) & **Auto-silence removal** (jump-cut jeda napas).
- **Auto-updater** Tauri & code signing/notarization installer (`.dmg` & `.msi`).
