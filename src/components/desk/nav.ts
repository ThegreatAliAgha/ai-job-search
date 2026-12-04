import type { ViewId } from "@/lib/job-search/types";

export type DeskNav = {
  view: ViewId;
  job: string;
  q: string;
  go: (view: ViewId, job?: string, q?: string) => void;
};
