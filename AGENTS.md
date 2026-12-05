# Project Rules & Coding Standards (`AGENTS.md`)

## 0. Context Loading & Just-In-Time Reading (Wajib untuk Agent)

**Dilarang membaca seluruh folder `docs/` sebelum mulai menulis kode.** Gunakan pendekatan _just-in-time reading_ agar context window tetap bersih dan fokus:

1. **Baca 1 File Task Saja**: Mulai dengan membaca **hanya** file task yang ditugaskan (`docs/tasks/TASK-<ID>-*.md`). Jangan membaca file `TASK-*.md` lain yang tidak sedang dikerjakan.
2. **Cek Index Hanya Jika Perlu**: Buka `docs/agent-tasks.md` hanya untuk memverifikasi status/urutan dependency.
3. **Baca Referensi Secara Selektif (Gunakan `StartLine`/`EndLine`)**: Jika file task membutuhkan detail tambahan, baca **hanya section yang relevan** sesuai tabel berikut:

| Task Range      | Referensi Tambahan yang Boleh Dibaca (Hanya Section Terkait)                                                                                  |
| :-------------- | :-------------------------------------------------------------------------------------------------------------------------------------------- |
| `T1.1` – `T1.3` | `docs/architecture-and-structure.md` (Section 3: Folder Structure) · `docs/architecture-blueprint.md` (Section 5: SQLite Schema untuk `T1.3`) |
| `T2.1` – `T2.4` | `docs/architecture-blueprint.md` (Section 4.1: Media Ingestion & Proxy) · `docs/prd-and-features.md` (`FR-1`, `FR-2`)                         |
| `T3.1` – `T3.3` | `docs/architecture-blueprint.md` (Section 4.3: Auto-Captions Engine) · `docs/prd-and-features.md` (`FR-3`)                                    |
| `T4.1` – `T4.2` | `docs/architecture-blueprint.md` (Section 4.2: Face Detection & 4 Output Layouts) · `docs/prd-and-features.md` (`FR-5`)                       |
| `T5.1` – `T5.2` | `docs/architecture-blueprint.md` (Section 4.4: AI Highlight & Credential Discovery) · `docs/prd-and-features.md` (`FR-4`)                     |
| `T6.1` – `T6.2` | `docs/architecture-blueprint.md` (Section 4.5: Batch Export & HW Accel) · `docs/prd-and-features.md` (`FR-6`)                                 |

4. **Langsung Eksekusi**: Setelah membaca `TASK-<ID>.md` dan target file kode yang sudah ada (jika ada), langsung tulis kode dan verifikasi sesuai _Acceptance Criteria_.

---

## 1. Architecture & Layer Boundaries

1. **Frontend-Backend Boundary**:
   - Semua akses filesystem, database, sidecar process, AI API, dan model ML **wajib** berada di backend Rust (`src-tauri/src/`).
   - Frontend (`src/`) berkomunikasi dengan backend **hanya** melalui typed wrapper di `src/lib/tauri.ts`. Dilarang memanggil `invoke()` langsung secara tersebar di komponen UI.
2. **Thin Tauri Commands**:
   - File di `src-tauri/src/commands/` hanya bertugas memvalidasi payload, memanggil domain service (`media/`, `vision/`, `transcribe/`, `ai/`, `db/`), dan mengembalikan `Result<T, AppError>`. Jangan menulis business logic atau SQL query langsung di dalam command handler.
3. **Single Source of Truth untuk DTO**:
   - Setiap struct Rust yang dikirim via IPC harus memiliki `#[derive(Serialize, Deserialize)]` (gunakan `#[serde(rename_all = "camelCase")]` bila konsisten dengan TypeScript) dan memiliki padanan tipe yang identik di `src/types/`.

---

## 2. Async, Concurrency & Process Management

1. **Jangan Pernah Memblokir Main Thread / Tokio Worker**:
   - Operasi CPU-bound berat (`whisper-rs`, inferensi `ort` ONNX, parsing waveform) wajib dijalankan di `tokio::task::spawn_blocking`.
   - Proses sidecar (`ffmpeg`, `ffprobe`, `yt-dlp`) wajib dijalankan secara async dengan streaming stdout/stderr untuk progress reporting.
2. **Wajib Mendukung Cancellation**:
   - Setiap background job harus terdaftar di `JobManager` dengan `CancellationToken` dan `job_id`. Saat dibatalkan oleh user, child process (`ffmpeg` / `yt-dlp`) harus langsung di-kill agar tidak meninggalkan zombie process.
3. **Proxy vs Source Rule**:
   - Preview di UI (`VideoPreview.tsx`) **wajib** menggunakan `proxy.mp4` via Local HTTP Range Server.
   - Render/export (`exporter.rs`) **wajib** menggunakan `source_path` resolusi penuh.

---

## 3. Cross-Platform Rules (Windows & macOS)

1. **Path Handling**:
   - Selalu gunakan `std::path::PathBuf` / `Path` di Rust. Dilarang melakukan string concatenation dengan `/` atau `\` untuk membangun path.
   - Saat memasukkan path file ke dalam argumen filter FFmpeg (seperti `ass='...'`), lakukan escaping karakter khusus (`\`, `:`, `'`) secara aman untuk Windows maupun POSIX.
2. **Zero Python Dependency**:
   - Dilarang menambahkan dependency runtime Python, Node.js global, atau brew/apt system binary di luar sidecar resmi (`ffmpeg`, `ffprobe`, `yt-dlp`).
3. **Hardware Encoder Fallback**:
   - Selalu lakukan probe/deteksi encoder saat runtime (`h264_videotoolbox` di macOS; `h264_nvenc`, `h264_qsv`, `h264_amf` di Windows) dan **selalu** sediakan fallback ke `libx264` jika hardware encoder gagal atau tidak tersedia.

---

## 4. Security & Privacy Rules

1. **Local AI Config Auto-Discovery**:
   - Scanner (`src-tauri/src/ai/discovery.rs`) bersifat **strictly read-only**. Dilarang memodifikasi atau menghapus file konfigurasi milik CLI lain (`~/.claude/`, `~/.gemini/`, `~/.codex/`, dll.).
   - Kredensial yang terdeteksi **tidak boleh** di-log ke stdout/file log, dan **tidak boleh** dikirim ke mana pun kecuali ke endpoint provider yang dipilih secara eksplisit oleh user.
2. **Local HTTP Range Server**:
   - Server preview hanya boleh bind ke `127.0.0.1` (loopback), bukan `0.0.0.0`, dan wajib memvalidasi session token pada setiap request.

---

## 5. Error Handling & Code Quality

1. **No Silent Failures / No Unwrap in Production Paths**:
   - Dilarang menggunakan `.unwrap()` atau `.expect()` di dalam command handler, job worker, atau parser media. Gunakan `Result<T, AppError>` dengan pesan error yang jelas dan actionable untuk user.
2. **Cleanup Temporary Artifacts**:
   - File sementara (mis. `.ass` per-clip atau temp chunks) harus dibersihkan atau ditempatkan rapi di folder `projects/<id>/` agar ikut terhapus saat project dihapus.
3. **Verification Before Completing a Task**:
   - Setelah mengubah kode Rust: jalankan `cargo check` (dan `cargo test` untuk unit logic seperti `.ass` generator, crop solver, dan SQLite queries).
   - Setelah mengubah kode TypeScript/React: jalankan `bun run typecheck` / `bun run build` untuk memastikan zero type errors.

---

## 6. Package Manager & Git Branching Workflow

1. **Package Manager**:
   - Gunakan **Bun** (`bun install`, `bun run dev`, `bun run build`, `bun run typecheck`, `bun run tauri dev`). Jangan gunakan `npm` atau membuat `package-lock.json`.
2. **Branching & PR Flow**:
   - Branch pengembangan utama adalah `dev`.
   - Setiap pengerjaan task atau fitur baru wajib membuat branch dari `dev` dengan pola `feat/<nama-task-atau-fitur>` (contoh: `feat/T1.2-sidecar-setup`).
   - Setelah selesai dan terverifikasi, push branch fitur ke remote dan buat Pull Request (PR) ke `dev`.
