import { create } from "zustand";
import type { BackgroundJob } from "@/types/job";

interface JobState {
  jobs: Record<string, BackgroundJob>;
  upsertJob: (job: BackgroundJob) => void;
  removeJob: (jobId: string) => void;
}

export const useJobStore = create<JobState>((set) => ({
  jobs: {},
  upsertJob: (job) =>
    set((state) => ({
      jobs: { ...state.jobs, [job.jobId]: job },
    })),
  removeJob: (jobId) =>
    set((state) => {
      const next = { ...state.jobs };
      delete next[jobId];
      return { jobs: next };
    }),
}));
