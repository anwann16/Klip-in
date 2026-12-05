# T2.4 — Frontend: Project Library & Timeline Editor UI

- **Phase:** Phase 2: Media Ingestion, Proxy & Timeline Playback
- **Dependencies:** TASK-T2.3
- **Target Files:**
- `src/components/library/ProjectLibrary.tsx`
- `src/components/library/ImportModal.tsx`
- `src/components/editor/VideoPreview.tsx`
- `src/components/editor/TimelineEditor.tsx`
- `src/components/editor/ClipListPanel.tsx`
- `src/stores/useProjectStore.ts`
- `src/stores/useTimelineStore.ts`

## Implementation Instructions
1. Buat halaman Project Library + ImportModal (drag-drop file atau paste URL).
2. Buat VideoPreview (`<video>` terhubung ke stream URL) + TimelineEditor dengan canvas audio waveform, zoom, playhead scrubbing, shortcut `Space` (play/pause), `I` (Mark In), `O` (Mark Out), dan tombol **Add Clip**.
3. Sinkronkan CRUD klip ke SQLite via Tauri commands (`save_clip`, `update_clip`, `delete_clip`) melalui `src/lib/tauri.ts`.

## Acceptance Criteria
- [ ] User bisa membuka project, scrubbing di waveform, menandai In/Out, membuat daftar klip, dan melihatnya tersimpan persisten setelah app di-restart.
