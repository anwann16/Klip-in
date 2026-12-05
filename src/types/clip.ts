export type OutputLayout = "podcast" | "gaming" | "short" | "landscape";

export interface Clip {
  id: string;
  projectId: string;
  title: string;
  startMs: number;
  endMs: number;
  layoutMode: OutputLayout;
  hookScore: number | null;
  selectedForExport: boolean;
}
