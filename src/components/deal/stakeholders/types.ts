export type StakeholderRole = 
  | 'Economic Buyer'
  | 'Champion'
  | 'Technical Evaluator'
  | 'End User'
  | 'Gatekeeper'
  | 'Executive Sponsor'
  | 'Legal/Procurement'
  | 'Other';

export type EngagementStatus = 'Active' | 'Neutral' | 'At Risk' | 'Not Contacted';

export type SentimentStatus = 'Positive' | 'Neutral' | 'Cooling Off' | 'At Risk' | 'Unknown';

export interface Stakeholder {
  id: string;
  name: string;
  title: string;
  company: string;
  avatarUrl?: string;
  role: StakeholderRole;
  engagementStatus: EngagementStatus;
  sentiment: SentimentStatus;
  lastInteractionDate: string;
  lastInteractionType: 'Email' | 'Meeting' | 'Call' | 'Note';
  
  // AI Derived Sentiment Signals
  signals: string[];
  
  // Best Next Action recommended if At Risk / Cooling Off
  recommendedAction?: string;
  
  // If the rep overrides the AI sentiment
  manualOverrideNote?: string;
}
