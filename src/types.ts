export type ChecklistStep = {
  id: string;
  label: string;
  done: boolean;
  updatedAt: string;
  updatedBy: string;
  imageId?: string | null;
};

export type Checklist = {
  id: string;
  title: string;
  createdAt: string;
  steps: ChecklistStep[];
};

export type IncidentUpdate = {
  id: string;
  note: string;
  by: string;
  at: string;
  imageId?: string | null;
};

export type Incident = {
  id: string;
  title: string;
  severity: 1 | 2 | 3 | 4 | number;
  status: "open" | "mitigating" | "mitigated" | "closed" | string;
  createdAt: string;
  updates: IncidentUpdate[];
  imageId?: string | null;
};
