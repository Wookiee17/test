export type ActionItemType = 
  | 'send_email'
  | 'schedule_meeting'
  | 'update_deal_stage'
  | 'update_crm_field'
  | 'create_proposal'
  | 'create_document'
  | 'link_battle_card'
  | 'advance_playbook'
  | 'recalculate_deal_health'
  | 'manual';

export type ActionItemStatus = 'Pending' | 'Ready to Execute' | 'Awaiting Info' | 'Completed' | 'Failed';

export type ActionItemPriority = 'High' | 'Medium' | 'Low';

export interface ActionItemMetadata {
  deal_id?: string;
  contact_id?: string;
  company_id?: string;
  meeting_id?: string;
  
  // Specific prerequisites or state
  recipient_email?: string;
  template_id?: string;
  
  proposed_time?: string;
  duration?: number;
  meeting_type?: string;
  attendees?: string[];
  
  field_name?: string;
  current_value?: string;
  proposed_value?: string;
  
  competitor_name?: string;
  
  playbook_questions?: { question: string; proposed_answer: string; checked: boolean }[];
  
  missing_fields?: string[]; // e.g., ["recipient_email", "template_id"]
}

export interface ActionItem {
  id: string;
  description: string;
  type: ActionItemType;
  status: ActionItemStatus;
  priority: ActionItemPriority;
  
  owner: string;
  ownerType: 'Internal' | 'External';
  
  meetingTitle: string;
  meetingDate: string;
  meetingExactDate: string;
  meetingTime: string;
  contactName: string;
  companyName: string;
  dealStage: string;
  
  createdDate: string;
  dueDate: string;
  ageDays: number;
  isOverdue: boolean;
  dealAtRisk: boolean;
  
  sourceQuote?: string;
  speaker?: string;
  recordingTimestamp?: string;
  
  metadata: ActionItemMetadata;
  
  errorReason?: string;
}

export interface AuditLogEntry {
  id: string;
  actionItemId: string;
  actionDescription: string;
  type: ActionItemType;
  user: string;
  timestamp: string;
  result: 'Success' | 'Failed' | 'Manual';
  outputMessage: string;
}
