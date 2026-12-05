# T4.2 — 4-Layout Crop Solver (`Podcast`, `Gaming`, `Short`, `Landscape`)

- **Phase:** Phase 4: Face Detection (`ort`) & 4 Output Layouts
- **Dependencies:** TASK-T4.1, TASK-T2.4
- **Target Files:**
- `src-tauri/src/vision/layouts.rs`
- `src-tauri/src/commands/vision.rs`
- `src/components/editor/LayoutSelector.tsx`
- `src/components/editor/FacecamBoxOverlay.tsx`

## Implementation Instructions
1. Implementasikan solver untuk 4 mode output: (1) `podcast` 9:16 cluster 2 wajah split atas-bawah (`1080x960` + `1080x960`), (2) `gaming` 9:16 facecam sudut atas (`1080x640`) + gameplay tengah bawah (`1080x1280`) dengan dukungan `crop_override_json`, (3) `short` 9:16 single-subject face-tracked, (4) `landscape` 16:9 original.
2. Tampilkan overlay kotak crop di `VideoPreview.tsx` dan komponen `FacecamBoxOverlay.tsx` agar user bisa drag/resize manual kotak facecam Gaming.

## Acceptance Criteria
- [ ] User dapat memilih salah satu dari 4 mode layout per klip, melihat preview kotak crop di atas video, dan melakukan drag/resize manual khusus kotak facecam Gaming.
