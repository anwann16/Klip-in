import { useProjectStore } from "@/stores/useProjectStore";

export function App() {
  const activeProjectId = useProjectStore((s) => s.activeProjectId);

  return (
    <main className="flex h-screen w-screen flex-col items-center justify-center bg-zinc-950 text-zinc-100">
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 px-8 py-6 text-center shadow-lg">
        <h1 className="text-2xl font-semibold tracking-tight">Klip-in</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Desktop AI Video Clipper &amp; Repurposing Studio
        </p>
        <p className="mt-4 text-xs text-zinc-500">
          {activeProjectId ? `Active Project: ${activeProjectId}` : "Ready"}
        </p>
      </div>
    </main>
  );
}

export default App;
