export interface Project {
  id: string;
  name: string;
  sourcePath: string;
  proxyPath: string | null;
  audioPath: string | null;
  durationMs: number;
  width: number;
  height: number;
  fps: number;
  createdAt: string;
  updatedAt: string;
}
