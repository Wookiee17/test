import { v4 as uuid } from "uuid";

export type RoleStatus = "active" | "inactive";

export type RoleRecord = {
  id: string;
  name: string;
  department: string;
  status: RoleStatus;
  description: string;
  members: number;
  updatedAt: string;
};

export type PipelineRecord = {
  id: string;
  name: string;
  stageCount: number;
  roleIds: string[];
  description: string;
};

export type DealRecord = {
  id: string;
  name: string;
  pipelineId: string;
  status: "open" | "won" | "lost";
  value: string;
};

// NEW API TYPES
export type StageRecord = {
  id: string;
  name: string;
  pipelineId: string;
}

export type RoleStageConfig = {
  RoleId: string;
  PipelineId: string;
  StartStageId: string;
  IncludeNoStage: boolean;
  AccessibleStageIds: string; // comma separated
  HandoffStageIds: string; // comma separated
};

const date = (daysAgo: number) =>
  new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

export const initialRoles: RoleRecord[] = [
  {
    id: "role-rev-ops",
    name: "Revenue Operations",
    department: "Operations",
    status: "active",
    description: "Manages end-to-end revenue funnel insights and tooling.",
    members: 6,
    updatedAt: date(2),
  },
  {
    id: "role-ae",
    name: "Account Executive",
    department: "Sales",
    status: "active",
    description: "Owns late-stage opportunities and closing strategy.",
    members: 14,
    updatedAt: date(4),
  },
  {
    id: "role-sdr",
    name: "Sales Development",
    department: "Sales",
    status: "active",
    description: "Builds top-of-funnel pipe and hands off SQLs.",
    members: 18,
    updatedAt: date(1),
  },
  {
    id: "role-csm",
    name: "Customer Success Manager",
    department: "Success",
    status: "active",
    description: "Drives onboarding, retention, and expansion motions.",
    members: 9,
    updatedAt: date(3),
  },
  {
    id: "role-solution",
    name: "Solutions Consultant",
    department: "Solutions",
    status: "inactive",
    description: "Supports technical validation and custom demos.",
    members: 4,
    updatedAt: date(25),
  },
];

export const initialPipelines: PipelineRecord[] = [
  {
    id: "pipe-ent",
    name: "Enterprise New Business",
    stageCount: 7,
    roleIds: ["role-ae", "role-sdr"],
    description: "Full cycle enterprise process from discovery to close.",
  },
  {
    id: "pipe-mid",
    name: "Mid-Market Expansion",
    stageCount: 5,
    roleIds: ["role-csm", "role-ae"],
    description: "Expansion and upsell motion orchestrated by CSMs.",
  },
  {
    id: "pipe-ops",
    name: "Tooling Intake",
    stageCount: 4,
    roleIds: ["role-rev-ops"],
    description: "RevOps request pipeline for automation or tooling.",
  },
];

export const initialDeals: DealRecord[] = [
  {
    id: "deal-1",
    name: "Globex Renewal",
    pipelineId: "pipe-mid",
    status: "open",
    value: "$420k",
  },
  {
    id: "deal-2",
    name: "Initech Rollout",
    pipelineId: "pipe-ent",
    status: "won",
    value: "$960k",
  },
  {
    id: "deal-3",
    name: "Soylent Platforms",
    pipelineId: "pipe-ent",
    status: "open",
    value: "$1.2M",
  },
  {
    id: "deal-4",
    name: "Northwind Care",
    pipelineId: "pipe-mid",
    status: "lost",
    value: "$210k",
  },
];

export const createRole = (partial: Omit<RoleRecord, "id" | "updatedAt">): RoleRecord => ({
  id: uuid(),
  updatedAt: new Date().toISOString(),
  ...partial,
});

export const createPipeline = (
  partial: Omit<PipelineRecord, "id">
): PipelineRecord => ({
  id: uuid(),
  ...partial,
});

export const getDepartments = (roles: RoleRecord[]): string[] => {
  const unique = new Set(roles.map((r) => r.department));
  return Array.from(unique).sort();
};

export const getPipelinesForRole = (
  pipelines: PipelineRecord[],
  roleId?: string
) => {
  if (!roleId) return [];
  return pipelines.filter((p) => p.roleIds.includes(roleId));
};

export const getDealsForPipeline = (
  deals: DealRecord[],
  pipelineId?: string
) => {
  if (!pipelineId) return [];
  return deals.filter((deal) => deal.pipelineId === pipelineId);
};
