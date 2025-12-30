// Prompt Types
export interface Prompt {
  id: string;
  name: string;
  version?: string;
  llmId: string;
  variables: PromptVariable[];
  template: string;
  isActive: boolean;
  isFavourite?: boolean;
  isAccessibleOrgWide?: boolean;
  canDelete?: boolean;
  createdDate: string;
  modifiedDate: string;
  actionId?: string; // Associated action ID
}

export interface PromptVariable {
  id: string;
  name: string;
  description: string;
  defaultValue?: string;
  required: boolean;
}

export interface LLMModel {
  id: string;
  name: string;
  provider: string;
  version: string;
  description: string;
  isActive: boolean;
}

export interface PromptListResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: Prompt[];
}

export interface LLMModelResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: LLMModel[];
}
