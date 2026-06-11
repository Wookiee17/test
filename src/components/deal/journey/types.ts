import { ActionItemStatus, ActionItemPriority, ActionItemType, ActionItemMetadata } from "../action-items/types";

export interface JourneyActivity {
  id: string;
  description: string;
  type: ActionItemType;
  status: ActionItemStatus;
  priority: ActionItemPriority;
  dueDate: string;
  owner?: string;
  contactName?: string;
  metadata?: ActionItemMetadata;
  isOverdue?: boolean;
}

export interface DealJourneyStage {
  id: string;
  name: string;
  description: string;
  status: 'completed' | 'current' | 'upcoming';
  activities: JourneyActivity[];
}
