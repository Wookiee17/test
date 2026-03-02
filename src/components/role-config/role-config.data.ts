// ===== Role Type Classification =====
export type RoleType = "ic" | "manager";

export const ROLE_TYPE_MAP: Record<string, RoleType> = {
  SDR: "ic",
  "Account Executive": "ic",
  BDR: "ic",
  "Sales Rep": "ic",
  "SDR Manager": "manager",
  "AE Manager": "manager",
  "VP Sales": "manager",
  "Sales Manager": "manager",
};

export const ROLE_TYPE_LABELS: Record<RoleType, string> = {
  ic: "Individual Contributor",
  manager: "Manager",
};

export const ROLE_TYPE_COLORS: Record<RoleType, string> = {
  ic: "bg-emerald-500",
  manager: "bg-amber-500",
};

export const ROLE_TYPE_BADGE_STYLES: Record<RoleType, string> = {
  ic: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  manager: "bg-amber-500/15 text-amber-400 border-amber-500/30",
};

export function classifyRole(roleName?: string): RoleType {
  if (!roleName) return "ic";
  return ROLE_TYPE_MAP[roleName] ?? "ic";
}

// ===== Lead Stages =====
export type LeadStage = {
  id: string;
  name: string;
  color: string;
  order: number;
};

// TODO: Replace with API data when lead stage endpoint is available
export const LEAD_STAGES: LeadStage[] = [
  { id: "new", name: "New", color: "bg-blue-400", order: 1 },
  { id: "contacted", name: "Contacted", color: "bg-sky-400", order: 2 },
  { id: "engaged", name: "Engaged", color: "bg-emerald-400", order: 3 },
  { id: "qualified", name: "Qualified", color: "bg-green-400", order: 4 },
  { id: "opportunity-created", name: "Opportunity Created", color: "bg-amber-400", order: 5 },
  { id: "disqualified", name: "Disqualified", color: "bg-red-400", order: 6 },
];

// ===== Contact Lifecycle =====
export type LifecycleStage = {
  id: string;
  name: string;
  color: string;
  order: number;
};

// TODO: Replace with API data when lifecycle stage endpoint is available
export const LIFECYCLE_STAGES: LifecycleStage[] = [
  { id: "subscriber", name: "Subscriber", color: "bg-gray-400", order: 1 },
  { id: "lead", name: "Lead", color: "bg-blue-400", order: 2 },
  { id: "mql", name: "MQL", color: "bg-indigo-400", order: 3 },
  { id: "sql", name: "SQL", color: "bg-violet-400", order: 4 },
  { id: "opportunity", name: "Opportunity", color: "bg-emerald-400", order: 5 },
  { id: "customer", name: "Customer", color: "bg-green-400", order: 6 },
  { id: "evangelist", name: "Evangelist", color: "bg-amber-400", order: 7 },
];

// ===== Entity Relationships =====
export type EntityRelationship = {
  from: string;
  to: string;
  cardinality: string;
};

export const ENTITY_RELATIONSHIPS: EntityRelationship[] = [
  { from: "Account", to: "Contact", cardinality: "1:N" },
  { from: "Account", to: "Deal", cardinality: "1:N" },
  { from: "Contact", to: "Deal", cardinality: "N:N" },
];

// ===== Default Handoff Conditions (used by Summary tab) =====
export type HandoffCondition = {
  type: "lead-stage" | "lifecycle";
  label: string;
  stageIds: string[];
};

export const DEFAULT_HANDOFF_CONDITIONS: Record<string, HandoffCondition[]> = {
  SDR: [
    { type: "lead-stage", label: "Lead Stage", stageIds: ["opportunity-created"] },
    { type: "lifecycle", label: "Contact Lifecycle", stageIds: ["opportunity", "customer"] },
  ],
  "Account Executive": [
    { type: "lead-stage", label: "Lead Stage", stageIds: ["qualified", "opportunity-created"] },
    { type: "lifecycle", label: "Contact Lifecycle", stageIds: ["customer"] },
  ],
  "SDR Manager": [
    { type: "lead-stage", label: "Lead Stage", stageIds: ["opportunity-created"] },
    { type: "lifecycle", label: "Contact Lifecycle", stageIds: ["opportunity", "customer"] },
  ],
  "AE Manager": [
    { type: "lead-stage", label: "Lead Stage", stageIds: ["qualified", "opportunity-created"] },
    { type: "lifecycle", label: "Contact Lifecycle", stageIds: ["customer"] },
  ],
};

// ===== Data Scope =====
export type DataScopeView = {
  id: string;
  name: string;
  enabled: boolean;
};

export type DataScopeConfig = {
  queryFilter: string;
  defaultViews: DataScopeView[];
  visibleProperties: string[];
};

export const DEFAULT_DATA_SCOPE: Record<string, DataScopeConfig> = {
  SDR: {
    queryFilter: "WHERE owner_id = {current_user_id}",
    defaultViews: [
      { id: "my-leads", name: "My Leads", enabled: true },
      { id: "meeting-scheduled", name: "Meeting Scheduled", enabled: true },
      { id: "unqualified", name: "Unqualified", enabled: true },
    ],
    visibleProperties: ["CONTACT LIFECYCLE", "LEAD STAGE"],
  },
  "Account Executive": {
    queryFilter: "WHERE owner_id = {current_user_id} AND deal_stage != 'closed'",
    defaultViews: [
      { id: "my-deals", name: "My Deals", enabled: true },
      { id: "pipeline-view", name: "Pipeline View", enabled: true },
      { id: "closing-soon", name: "Closing Soon", enabled: true },
    ],
    visibleProperties: ["DEAL STAGE", "DEAL AMOUNT", "CLOSE DATE"],
  },
  "SDR Manager": {
    queryFilter: "WHERE team_id = {current_team_id}",
    defaultViews: [
      { id: "team-leads", name: "Team Leads", enabled: true },
      { id: "handoff-queue", name: "Handoff Queue", enabled: true },
    ],
    visibleProperties: ["CONTACT LIFECYCLE", "LEAD STAGE", "OWNER"],
  },
  "AE Manager": {
    queryFilter: "WHERE team_id = {current_team_id} AND deal_stage != 'closed'",
    defaultViews: [
      { id: "team-deals", name: "Team Deals", enabled: true },
      { id: "forecast", name: "Forecast", enabled: true },
    ],
    visibleProperties: ["DEAL STAGE", "DEAL AMOUNT", "CLOSE DATE", "OWNER"],
  },
};

// ===== AD460 API Types =====
export type ApiStageItem = {
  id: string;
  crmLeadStageId?: string;
  label: string;
  displayOrder: number;
};

export type ApiDealStageGroup = {
  pipelineId: string;
  pipelineLabel: string;
  stages: ApiStageItem[];
};

export type ApiHandoffConfig = {
  id: string;
  orgId: string;
  roleId: string;
  name: string;
  leadStageIds: string[];
  lifecycleStageIds: string[];
  dealStageIds: string[];
  leadStages: ApiStageItem[];
  lifecycleStages: ApiStageItem[];
  dealStages: ApiDealStageGroup[];
  createdDate: string;
  modifiedDate: string;
};

export type OwnershipScope = "All" | "MyLeads" | "MyTeamLeads" | "MyTeamBookings" | "MyQualifiedLeads" | "MyTeamQualifiedLeads";

export type ApiRoleFilter = {
  id: string;
  orgId: string;
  roleId: string;
  name: string;
  isDefault: boolean;
  ownershipScope: OwnershipScope | null;
  leadStageIds: string[];
  lifecycleStageIds: string[];
  dealStageIds: string[];
  pipelineIds: string[];
  includeNoStage: boolean;
  leadStages: ApiStageItem[];
  lifecycleStages: ApiStageItem[];
  dealStages: ApiDealStageGroup[];
  createdDate: string;
  modifiedDate: string;
};

// ===== Form State =====
export type RoleConfigFormState = {
  roleId: string;
  roleName: string;
  roleType: RoleType;
  selectedPresetId: string;
  selectedLeadStageIds: string[];
  selectedLifecycleStageIds: string[];
  handoffConditions: HandoffCondition[];
  dataScope: DataScopeConfig;
  isDirty: boolean;
};

export function getDefaultFormState(roleName: string): RoleConfigFormState {
  const roleType = classifyRole(roleName);
  return {
    roleId: "",
    roleName,
    roleType,
    selectedPresetId: "default",
    selectedLeadStageIds: [],
    selectedLifecycleStageIds: [],
    handoffConditions: DEFAULT_HANDOFF_CONDITIONS[roleName] ?? DEFAULT_HANDOFF_CONDITIONS["SDR"],
    dataScope: DEFAULT_DATA_SCOPE[roleName] ?? DEFAULT_DATA_SCOPE["SDR"],
    isDirty: false,
  };
}
