import { create } from "zustand";
import { persist } from "zustand/middleware";
import { sampleState, SAMPLE_PORTALS, SAMPLE_TEMPLATES } from "@/lib/job-search/sample";
import type {
  Application,
  Fit,
  InterviewSession,
  Job,
  Portal,
  Profile,
  Template,
  UpskillPlan,
} from "@/lib/job-search/types";
import { EMPTY_PROFILE } from "@/lib/job-search/types";

type DeskState = {
  hydrated: boolean;
  usingSample: boolean;
  profile: Profile;
  jobs: Job[];
  applications: Application[];
  interviews: InterviewSession[];
  portals: Portal[];
  templates: Template[];
  activeTemplateId: string;
  upskill: UpskillPlan | null;
  setHydrated: (value: boolean) => void;
  loadSample: () => void;
  resetAll: () => void;
  resetProfile: () => void;
  setProfile: (profile: Profile) => void;
  addDocument: (label: string, text: string) => void;
  addJob: (job: Job) => void;
  setFit: (jobId: string, fit: Fit) => void;
  saveApplication: (application: Application) => void;
  patchApplication: (id: string, patch: Partial<Application>) => void;
  saveInterview: (session: InterviewSession) => void;
  appendInterview: (id: string, messages: InterviewSession["messages"]) => void;
  setUpskill: (plan: UpskillPlan) => void;
  addPortal: (portal: Portal) => void;
  togglePortal: (id: string) => void;
  addTemplate: (template: Template) => void;
  setActiveTemplate: (id: string) => void;
};

const emptyDesk = {
  usingSample: false,
  profile: EMPTY_PROFILE,
  jobs: [] as Job[],
  applications: [] as Application[],
  interviews: [] as InterviewSession[],
  portals: SAMPLE_PORTALS,
  templates: SAMPLE_TEMPLATES,
  activeTemplateId: "ats",
  upskill: null as UpskillPlan | null,
};

export const useDesk = create<DeskState>()(
  persist(
    (set) => ({
      hydrated: false,
      ...emptyDesk,
      setHydrated: (hydrated) => set({ hydrated }),
      loadSample: () => set({ ...sampleState }),
      resetAll: () => set({ ...emptyDesk }),
      resetProfile: () => set({ profile: EMPTY_PROFILE, usingSample: false }),
      setProfile: (profile) => set({ profile }),
      addDocument: (label, text) =>
        set((state) => ({
          profile: {
            ...state.profile,
            documents: [
              { id: crypto.randomUUID(), label, text },
              ...state.profile.documents,
            ].slice(0, 12),
          },
        })),
      addJob: (job) =>
        set((state) => ({
          jobs: [job, ...state.jobs.filter((item) => item.id !== job.id)],
        })),
      setFit: (jobId, fit) =>
        set((state) => ({
          jobs: state.jobs.map((job) => (job.id === jobId ? { ...job, fit } : job)),
        })),
      saveApplication: (application) =>
        set((state) => ({
          applications: [
            application,
            ...state.applications.filter((item) => item.jobId !== application.jobId),
          ],
        })),
      patchApplication: (id, patch) =>
        set((state) => ({
          applications: state.applications.map((item) =>
            item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item,
          ),
        })),
      saveInterview: (session) =>
        set((state) => ({
          interviews: [session, ...state.interviews.filter((item) => item.id !== session.id)],
        })),
      appendInterview: (id, messages) =>
        set((state) => ({
          interviews: state.interviews.map((item) =>
            item.id === id ? { ...item, messages: [...item.messages, ...messages] } : item,
          ),
        })),
      setUpskill: (upskill) => set({ upskill }),
      addPortal: (portal) => set((state) => ({ portals: [...state.portals, portal] })),
      togglePortal: (id) =>
        set((state) => ({
          portals: state.portals.map((portal) =>
            portal.id === id ? { ...portal, enabled: !portal.enabled } : portal,
          ),
        })),
      addTemplate: (template) =>
        set((state) => ({ templates: [...state.templates, template], activeTemplateId: template.id })),
      setActiveTemplate: (activeTemplateId) => set({ activeTemplateId }),
    }),
    {
      name: "ai-job-search",
      skipHydration: true,
      partialize: (state) => ({
        usingSample: state.usingSample,
        profile: state.profile,
        jobs: state.jobs,
        applications: state.applications,
        interviews: state.interviews,
        portals: state.portals,
        templates: state.templates,
        activeTemplateId: state.activeTemplateId,
        upskill: state.upskill,
      }),
    },
  ),
);
