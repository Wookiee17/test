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

export const createRole = (partial: Omit<RoleRecord, "id" | "updatedAt">): RoleRecord => ({
  id: uuid(),
  updatedAt: new Date().toISOString(),
  ...partial,
});
