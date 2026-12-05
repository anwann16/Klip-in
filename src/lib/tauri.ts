import { invoke } from "@tauri-apps/api/core";

/**
 * Typed wrapper for all Tauri IPC invoke() and listen() calls.
 * Frontend components must communicate with the Rust backend exclusively through this module.
 */
export async function pingBackend(): Promise<string> {
  return invoke<string>("ping");
}
