# T5.1 — Local AI Config Scanner & Provider Registry

- **Phase:** Phase 5: AI Highlight Detection & Local Credential Discovery
- **Dependencies:** TASK-T1.3
- **Target Files:**
- `src-tauri/src/ai/mod.rs`
- `src-tauri/src/ai/discovery.rs`
- `src-tauri/src/ai/providers.rs`
- `src/components/ai/AISettingsModal.tsx`

## Implementation Instructions
1. Buat scanner read-only untuk mendeteksi kredensial lokal yang sudah ada (env vars `OPENAI_API_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`, `XAI_API_KEY` serta file config CLI lokal seperti `~/.claude/`, `~/.gemini/`, `~/.codex/`).
2. Dukung 5 tipe provider: `openai`, `gemini`, `claude`, `grok`, dan `custom` (Custom OpenAI-compatible dengan input `base_url` + `api_key` + `model_name`).
3. Pastikan kredensial tidak pernah di-log dan hanya dikirim ke endpoint yang dipilih user.

## Acceptance Criteria
- [ ] Jika user memiliki config lokal atau memasukkan custom OpenAI endpoint, UI menampilkannya dan user bisa memilih provider aktif.
