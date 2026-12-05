export type JobStatus = "pending" | "running" | "completed" | "failed" | "cancelled";

export interface BackgroundJob {
  jobId: string;
  kind: string;
  progress: number;
  message: string;
  status: JobStatus;
}
