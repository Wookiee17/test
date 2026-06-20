// Import prompt types
import { Prompt, PromptVariable, LLMModel } from './prompt';
import { LinkedInPostsResponse } from './linkedin';

// Re-export prompt types
export type { Prompt, PromptVariable, LLMModel, LinkedInPostsResponse };

// Action Types
export interface Action {
  id: string;
  name: string;
  displayText: string;
  filters: ActionFilter;
  whatId?: number;
  whereId?: number;
  whenId?: number;
  pTypeId?: number;
  whoId?: number;
  typeId?: number;
  canClone: boolean;
  isActive: boolean;
  userId: string;
  whoCanSee?: string;
  isCloned?: boolean;
  original?: string;
  showSequence?: number;
  createdDate: string;
  modifiedDate: string;
  version?: string;
  createdBy?: string;
  orgId?: string;
  actionPrompts?: Record<string, unknown>;
}

// Deal Types
export interface DealCompanyModel {
  CompanyName: string;
  CompanyDomain: string;
  CompanyId: string; // Guid
}

export interface DealContactModel {
  ContactName: string;
  ContactEmail: string;
  ContactId: string; // Guid
  LinkedinUrl: string;
}

export interface Deal {
  id: string; // Guid
  name: string;
  description: string;
  amount: string;
  stage: string;
  iswon: string;
  createdate: string;
  pipeline: string;
  closeddate: string;
  ownerid: string;
  crmdealid: string;
  // Support both naming conventions for companies
  Companies?: DealCompanyModel[];
  companies?: {
    companyName: string;
    companyDomain: string;
    companyId: string;
  }[];
  // Support both naming conventions for contacts.
  // Newer list/detail API returns SalesLife contacts as { id, firstName, lastName }
  // plus a separate crmContacts array; older payloads used contactId/contactName.
  Contacts?: DealContactModel[];
  contacts?: {
    id?: string;
    firstName?: string;
    lastName?: string;
    contactName?: string;
    contactEmail?: string;
    contactId?: string;
    linkedinUrl?: string;
  }[];
  crmContacts?: {
    id?: string;
    crmId?: string;
    name?: string;
  }[];

  // Keep these fields for backward compatibility with existing code
  // They might be used in other components
  providerid?: string;
  userid?: string;
  orgid?: string;
  customerid?: string;
  accountid?: string | null;
  closed_lost_reason?: string | null;
  closed_won_reason?: string | null;
  company_type?: string | null;
  country?: string | null;
  deal_currency_code?: string | null;
  dealtype?: string | null;
  hs_closed_amount?: string | null;
  industry?: string | null;
  lead_source?: string | null;
  days_to_close?: string | null;
  technology_used?: string | null;
  crmcontactid?: string;
  crmcompanyid?: string;
  companyId?: string | null;
  companyDomain?: string | null;
  isactive?: boolean;
  createddate?: string;
  modifieddate?: string;
  crmRedirectUrl?: string;
  ownerUserId?: string | null; // UUID of the team member who owns this deal (manager view only)
  ownerName?: string | null; // Display name of the owning team member (manager view only)
}

export interface CreateDealRequest {
  name: string;
  stage?: string;
  amount?: number | null;
  closedDate?: string | null;
  companyId?: string | null;
  description?: string | null;
  contactIds?: string[];
}

export interface UpdateDealRequest {
  name?: string;
  stage?: string;
  amount?: number | null;
  closedDate?: string | null;
  companyId?: string | null;
  description?: string | null;
  contactIds?: string[];
}

export interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
}

export interface FilterOption {
  id: number;
  name: string;
}

// API Response Types

export interface PersonalityInsightsApiResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: PersonalityInsightsResponse;
}

export interface PersonalityInsightsResponse {
  id: string;
  adjectives: string[];
  communication_advice: string;
  what_to_say: string[];
  what_to_avoid: string[];
  personality_types: string[];
  interests?: string;
  follow_up_actions?: Record<string, string>;
  // Extended fields from API
  work_related_talks?: WorkRelatedTalk[];
  non_work_related_talks?: WorkRelatedTalk[];
  questions?: string[];
}

export interface WorkRelatedTalk {
  topic: string;
  what_to_talk_about?: string;
  linkedin_url?: string;
}

export interface ContactApiResponse {
  status_code: number;
  success: boolean;
  message: string;
  data: ContactData;
}

export interface ContactData {
  bio: string;
  bio_key_points?: string[];
  birth_date: string;
  birth_year: string;
  display_name: string;
  email: string;
  phone: string;
  first_name: string;
  gender: string;
  id: string;
  last_name: string;
  linkedin_about: string;
  linkedin_url: string;
  profile_pic: string;
  current_work?: CurrentWork;
  education_list?: Education[];
  email_ids?: EmailIds[];
  languages?: string[];
  place_list?: Place[];
  work_list?: Work[];
  // Optional fields from enrichment API
  weather?: Record<string, {
    conditions?: string;
    description?: string;
    temp_celsius?: number;
    feels_like_celsius?: number;
    temp_fahrenheit?: number;
    feels_like_fahrenheit?: number;
    icon?: string;
  }>;
  fun_fact_city?: Record<string, string>;
  fun_fact_college?: Record<string, string>;
}

export interface Work {
  id?: string;
  company_name: string;
  domain: string;
  facebook: string;
  linkedin: string;
  position: string;
  role: string;
  from: string;
  to: string;
  twitter: string;
  is_current: boolean;
}

export interface Place {
  id: string;
  city: string;
  country: string;
  state: string;
  is_current?: boolean;
}

export interface EmailIds {
  id: string;
  email_address: string;
  is_personal: boolean;
  is_active: boolean;
}

export interface Education {
  id?: string;
  school_name: string;
  domain?: string;
  facebook?: string;
  linkedin?: string;
  from?: string;
  to?: string;
  twitter?: string;
  study: string;
  is_current?: boolean;
}

export interface CurrentWork {
  company_name?: string;
  domain?: string;
  facebook?: string;
  from?: string;
  id?: string;
  is_current?: boolean;
  linkedin?: string;
  position?: string;
  role?: string;
  to?: string;
  twitter?: string;
}

export interface CompanyApiResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: CompanyData;
}

export interface CompanyApiResponseSetB {
  success: boolean;
  status_code: number;
  message: string;
  data: CompanyDataSetB;
}

export interface CompanyApiResponseSetC {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    id: string;
    business_ecosystem: BusinessEcosystem;
    corporate_reports: CorporateReports;
    market_analysis: MarketAnalysis;
    company_news: News[];
    industry_news: News[];
    x_news: News[];
    linkedin_news: News[];
    competitors: Competitor[];
    reputation_analysis: ReputationAnalysis;
    is_public: boolean;
  };
}

// Knowledge Management Types
export interface KnowledgeQuestion {
  questionId: string;
  question: string;
  hint?: string;
  answer: string | null;
}

export interface KnowledgeGroup {
  groupId: string;
  name: string;
  description: string;
  showSequence: number;
  questions: KnowledgeQuestion[];
  fileUrl?: string;
  documentationUrl?: string;
}

export type UserModel = {
  id: string;
  firstName: string;
  lastName: string;
  canAccessTheApp: boolean;
  isActive: boolean;
  isDemoUser: boolean;
};

// Core Types
export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  linkedin?: string;
  roles: UserRole[];
  isActive: boolean;
  canAccess: boolean;
};

export type UserRole = {
  id: string;
  name: string;
};

export type TeamMember = {
  id: string;
  firstName: string;
  lastName: string;
};

export type Team = {
  id: string;
  name: string;
  manager: TeamMember;
  members: TeamMember[];
  memberCount: number;
  createdDate?: string;
};

export type MenuItem = {
  id: string;
  name: string;
  moduleId: string;
  isActive: boolean;
};

export type Role = {
  id?: string;
  name: string;
  description: string;
  showSequence: number;
  featurePermissions: FeaturePermission[];
};

export type FeaturePermission = {
  id?: string;
  featureId: string;
  canRead: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
};

export type Feature = {
  id: string;
  name: string;
  description: string;
  hasSecondaryView: boolean;
  module: string;
  showSequence: number;
};

export type FeatureWithPermission = {
  featureId: string;
  featureName: string;
  roleFeaturePermissionModels: PermissionModel[];
};

export type PermissionModel = {
  featureId: string;
  featureName: string;
  permissionId: string;
  permissionName: string;
};

export type Permission = {
  id: string;
  name: string;
  description: string;
  showSequence: number;
};

export type Provider = {
  id: string;
  providerTypeId: string;
  name: string;
  description: string;
  isActive: boolean;
  showSequence: number;
  authType: number;
  isVisible: boolean;
  status: number;
  providerTypeName: string;
  logoUrl: string;
  features?: string[];
};

export type LoggedinDetailModel = {
  userProviderId: string;
  emailAddress: string;
};

export type Integration = {
  providerTypeId: string;
  providerTypeName: string;
  providers: Provider[];
};

export type FeaturePayload = {
  name: string;
  description: string;
  hasSecondaryView: boolean;
  module: string;
  showSequence: number;
};

export type CustomerPayload = {
  name: string;
  email: string;
  phone: string;
};

export type GetCustomerModel = {
  id: string;
  name: string;
  email: string;
  domain: string;
  phone: string;
  isPaid: boolean;
  isActive: boolean;
  customerUserList: CustomerUserModel[];
};

export type CustomerUserModel = {
  userId: string;
  name: string;
  email: string;
  canAccess: boolean;
  lastAccessTime: string;
  role: string;
  isWelcomeEmailSent?: boolean;
  isOnboardingEmailSent?: boolean;
};

export type RoleResponseModel = {
  id?: string;
  name: string;
  description: string;
  isActive: boolean;
  canEdit: boolean;
  showSequence: number;
  roleFeatureModels: RoleFeatureModel[];
};

export type RoleFeatureModel = {
  featureId: string;
  featureName: string;
  roleFeaturePermissionModels: RoleFeaturePermissionModel[];
};

export type RoleFeaturePermissionModel = {
  featureId: string;
  featureName: string;
  permissionId: string;
  permissionName: string;
};

export type KBProduct = {
  id: string;
  name: string;
};

export type KBDepartment = {
  id: string;
  name: string;
};

export type KnowledgeQuestionModel = {
  questionId: string;
  question: string;
  hint: string;
  answer: string | null;
  showSequence: number;
};

export type KnowledgeGroupQuestionModel = {
  groupId: string;
  name: string;
  description: string;
  showSequence: number;
  questions: KnowledgeQuestionModel[];
  products?: KBProduct[];
  departmentId?: string;
  departmentName?: string;
};

export type BattleCardTemplateModel = {
  id: string;
  templateName: string; // Matches API response field name
  isActive: boolean;
  createdDate: string;
  modifiedDate: string;
  showSequence: number;
};

// Meeting Summary interfaces
export interface MeetingPurpose {
  objective: string;
  type: string;
}

export interface PainPointsAndOutcomes {
  pain_points: string[];
  desired_outcomes: string[];
}

export interface TimelineAndUrgency {
  timeline: string;
  urgency: string;
}

export interface AttendeeInitialReaction {
  liked_most: string[];
  concerns: string[];
}

export interface NextStepAction {
  description: string;
  due_date: string | null;
}

export interface NextSteps {
  my_actions: NextStepAction[];
  customer_actions: NextStepAction[];
  unknown_actions: NextStepAction[];
}

export interface Stakeholder {
  name: string;
  role: string;
}

export interface ActionItem {
  task: string;
  sentence: string;
}

export interface SmallTalk {
  topic: string;
  question: string;
  answer: string;
  sentiment: string;
}

export interface SentimentAnalysis {
  sentiment: string;
  emotion_level: string;
  details: string;
}

export interface CompetitorTalk {
  competitor_id: string;
  competitor_name: string;
  summary: string;
  talk: string;
}

export interface KeyTakeawayDiscussion {
  takeaway: string;
  discussion: string;
}

export interface MeetingSummaryData {
  meeting_purpose: MeetingPurpose;
  key_takeaways: string[];
  key_takeaway_discussion?: KeyTakeawayDiscussion[];
  topics_discussed: string[];
  pain_points_and_outcomes: PainPointsAndOutcomes;
  timeline_and_urgency: TimelineAndUrgency;
  meeting_demo_highlights: string[];
  attendee_initial_reaction: AttendeeInitialReaction;
  feedback: string[];
  next_steps: NextSteps;
  stakeholders: Stakeholder[];
  action_item: ActionItem[];
  small_talk: SmallTalk[];
  sentiment_analysis: SentimentAnalysis;
  overview: string;
  overview_points?: string[];
  unanswered_questions: string[];
  competitor_talks?: CompetitorTalk[];
  stakeholder_analysis?: string;
}

export type MeetingModel = {
  id: string;
  subject: string;
  starttime: string;
  endtime: string;
  description: string;
  attendees: MeetingAttendeeModel[];
  eventid?: string; // Adding optional eventId field for API calls
  location?: string;
  onlineMeetingLink?: string;
  /** Top-level join link returned by the B32B822F detail endpoint (preferred over onlineMeetingLink). */
  meetingLink?: string;
  notes?: string;
  companies?: {
    id: string;
    name: string;
    domain?: string;
    linkedin?: string;
    hasDeal?: boolean;
    isDealSyncedToCrm?: boolean;
  }[];
  surfacedUnknownParticipants?: SurfacedUnknownParticipant[];
  /** From B32B822F: true while the recorder is actively capturing this meeting. */
  isRecordingInProgress?: boolean;
  /** From B32B822F: true once a recording has been completed for this meeting. */
  isRecordingCompleted?: boolean;
  // meetingSummary property removed - now handled directly in MeetingDetail component
};

// SAL-435 — per-attendee-link classification on the event-attendee table.
// Absent value is treated as "invitee" for rendering (backwards compatible).
export type AttendeeType = "invitee" | "host" | "organizer" | "other";

// --- Post-Meeting Summary Page (SAL-131) ---

export type PostMeetingTabId = "summary" | "highlights" | "next-steps" | "methodology";

// --- Meeting Summary Delivery (018-meeting-summary-delivery) ---

export type SummaryType =
  | "meeting_summary"
  | "cumulative_summary"
  | "unhandled_events"
  // SAL-708: highlights/transcript GETs now return 202 while generating and push a
  // matching WS event on completion; audio_upload is a recorder-side notification.
  | "highlights"
  | "transcript"
  | "audio_upload"

export type SummaryDeliveryStatus =
  | "idle"
  | "processing"
  | "completed"
  | "completed_payload_pending"
  | "error"

export interface SummaryDeliveryState {
  status: SummaryDeliveryStatus
  payload?: unknown
  error?: string
}

export interface SummaryPushMessage {
  type: SummaryType
  call_id: string
  status: "completed" | "error"
  error: string | null
}

// --- End Meeting Summary Delivery ---

// --- Unhandled Events (SAL-130) ---

/** Event type: competitor mention or objection detected during a meeting */
export type UnhandledEventType = "competitor" | "objection"

/** A single detected competitor mention or objection from a completed meeting */
export interface UnhandledEvent {
  id: string
  call_id: string
  org_id: string
  user_id: string
  event_type: UnhandledEventType
  event_id: string
  category_name: string
  dialogue: string
  handled: boolean
  created_at: string
  updated_at: string
}

/** Paginated API response envelope for GET /api/v1/C9A14F2B */
export interface UnhandledEventsPage {
  items: UnhandledEvent[]
  total_count: number
  page: number
  page_size: number
}

/** Query parameters for the unhandled events list endpoint */
export interface UnhandledEventsFilter {
  call_id?: string
  event_type?: UnhandledEventType
  category_name?: string
  handled?: boolean
  start_date?: string
  end_date?: string
  page?: number
  page_size?: number
}

// --- End Unhandled Events ---

// --- Post-Meeting Summary Tabs (SAL-131 + SAL-130) ---

/** Tab IDs for the post-meeting summary page (SAL-131 defines tabs; SAL-130 adds "signals") */
export type PostMeetingTabId =
  | "summary"
  | "highlights"
  | "next-steps"
  | "methodology"
  | "signals"

// --- End Post-Meeting Summary Tabs ---

export type MeetingAttendeeModel = {
  attendeeId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeeRole: string;
  contactId?: string;
  linkedinUrl?: string;
  phone?: string;
  designation?: string;
  industry?: string;
  attendeeType?: AttendeeType;
  otherAttendee?: boolean;
};

// SAL-435 — names from the transcript with no contact record on the event.
// Delivered upstream by the summary pipeline; consumed inline in AttendeesCard.
export type SurfacedUnknownParticipant = {
  name: string;
  sourceJobId?: string;
  firstSeenAt?: string;
};

export type SampleTemplateModel = {
  templateName: string;
  sampleHeadingModels: SampleHeadingModel[];
};

export type SampleHeadingModel = {
  headingName: string;
  showSequence: number;
  sampleQuestionModels: SampleQuestionModel[];
};

export type SampleQuestionModel = {
  question: string;
  showSequence: number;
};

export interface PlaybookResponseModel {
  success: boolean;
  message: string;
  status_code: number;
  data: PlaybookModel[];
};

export interface PlaybookModel {
  id: string;
  name: string;
  isActive: boolean;
  description: string;
  headings: PlaybookHeadingModel[];
  createdAt: string;
  updatedAt: string;
}

export type PlaybookHeadingModel = {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
  showSequence: number;
  questions: HeadingQuestionModel[];
  stageId?: string | null;
  stageName?: string | null;
  description?: string | null;
};

export type HeadingQuestionModel = {
  id: string;
  question: string;
  showSequence: number;
  answer: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  isActive: boolean;
  isQuestionAsked: boolean;
  isAnswerFound: boolean;
};

export type PlaybookStage = {
  id: string;
  stage: string;
  isActive: boolean;
  showSequence: number;
};

// --- Playbook Scorecard (SAL-128) ---

export interface ScorecardQuestion {
  question_id: string;
  answer_id: string;
  question: string;
  answer: string;
  answer_found: boolean;
  question_asked: boolean;
  answer_state: number; // 0=Not Answered, 1=Partially Answered, 2=Good to Go
  sentiment: string;
  suggested_question?: string;
}

export interface ScorecardHeading {
  id: string;
  name: string;
  questions: ScorecardQuestion[];
}

export interface ScorecardStage {
  id: string;
  name: string;
  showSequence: number;
  status: string;
  totalQuestions: number;
  answeredQuestions: number;
  headings: ScorecardHeading[];
}

export interface PlaybookScorecardResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    completion_percentage: number;
    stages: ScorecardStage[];
  } | null;
}

export type BattleCardResponseModel = {
  success: boolean;
  message: string;
  status_code: number;
  data: BattleCardModel[];
};

export type BattleCardModel = {
  id: string;
  compititorName: string;
  compititorDomain: string;
  aka?: string;
  showSequence: number;
  templateContentReturnModels: TemplateContentReturnModel[];
};

export type TemplateContentReturnModel = {
  templateId: string;
  templateName: string;
  content: string;
  isActive: boolean;
};

// DM Template Types
export interface DMTemplate {
  id: string;
  title: string;
  content: string;
  industry: string;
  industryId: string;
  userId: string;
  orgId: string;
  isActive: boolean;
  showSequence: number;
  createdDate: string;
  modifiedDate: string;
  isConnectTemplate?: boolean;
}

export interface DMPayload {
  title: string;
  content: string;
  industry: string;
  industryId: string;
  showSequence: number;
  isConnectTemplate: boolean;
}

export interface DMTemplateResponseModel {
  success: boolean;
  message: string;
  status_code: number;
  data: DMTemplate[];
}

// Email Template Types
export interface EmailTemplateType {
  id: string;
  name: string;
  createdDate: string;
  modifiedDate: string;
  isActive: boolean;
  showSequence: number;
}

export interface EmailTemplateTypeResponseModel {
  emailTemplateTypes?: EmailTemplateType[];
  count?: number;
  // Backward-compatible keys (older docs / casing)
  EmailTemplateTypes?: EmailTemplateType[];
  Count?: number;
}

export interface EmailTemplate {
  id: string;
  name: string;
  emailTypeId: string;
  LiveVersionNumber?: number;
  subject: string;
  template: string;
  citations: string;
  isActive: boolean;
  createdDate: string;
  modifiedDate: string;
  userId: string;
  orgId: string;
  canEdit: boolean;
  canDelete: boolean;
}

export interface EmailTemplatePayload {
  id?: string;
  name: string;
  emailTypeId: string;
  subject: string;
  template: string;
  citations: string;
}

export interface EmailTemplateVersion {
  id: string;
  emailTemplateId: string;
  versionNumber: number;
  subject: string;
  template: string;
  citations: string;
  isLive: boolean;
  isActive: boolean;
  createdDate: string;
  modifiedDate: string;
  userId: string;
  orgId: string;
}

export interface EmailTemplateVersionsResponseModel {
  emailTemplateVersions?: EmailTemplateVersion[];
  count?: number;
  // Backward-compatible keys (older docs / casing)
  EmailTemplateVersions?: EmailTemplateVersion[];
  Count?: number;
}

export interface SetEmailTemplateVersionLivePayload {
  EmailTemplateId: string;
  VersionNumber: number;
}

export type EmailTemplatesListResponse = EmailTemplate[];

export type GroupQuestionModel = {
  id: string;
  name: string;
  description: string;
  showSequence: number;
  questions: Question[];
};

export type Question = {
  id: string;
  groupId: string;
  question: string;
  hint: string;
  isActive: boolean;
  createdDate: string;
  modifiedDate: string;
  showSequence: number;
};

export type Group = {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdDate: string;
  modifiedDate: string;
  showSequence: number;
};

// SAL-597: contact stage. Active pipeline stages (green/yellow/red) + grey (inactive/parked).
export type ContactStage = 'green' | 'yellow' | 'red' | 'grey';

export type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  phone?: string;
  designation: string;
  linkedin: string;
  industry?: string;
  companyName?: string; // Company name from D19EDEBA API
  companyId?: string; // Company ID from D19EDEBA API
  companyDomain?: string; // Company domain from D19EDEBA API
  outreachCooldown?: string; // ISO date string for outreach due date
  lastActivityTime?: {
    email: string | null;
    dm: string | null;
    meeting: string | null;
    call: string | null;
    videoNote: string | null;
    voiceNote: string | null;
    note: string | null;
    task: string | null;
    lastType: string | null;
    lastTime: string | null;
  };
  isActive: boolean;
  userId: string; // Guid as string
  orgId: string;
  createdDate: string;
  modifiedDate: string;
  crmRedirectUrl?: string;
  providerId?: string;
  ownerUserId?: string; // UUID of the team member who owns this contact (manager view only)
  ownerName?: string; // Display name of the owning team member (manager view only)
  stageColor?: ContactStage | null; // returned by the paginated list endpoint
  stage?: ContactStage; // SAL-597: returned by the individual contact endpoint; fallback when stageColor absent
  manualOverride?: boolean; // SAL-597: true when stage was set manually (protected from auto-recalc)
};

export type WebSocketConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

// WebhookUpdate event types (SignalR real-time events)
export type WebhookUpdateType = 'calendar' | 'crm';
export type WebhookChangeType = 'created' | 'updated' | 'deleted';
export type WebhookObjectType = 'event' | 'contact' | 'company' | 'deal' | 'activity';
export type WebhookProvider = 'google' | 'microsoft' | 'hubspot';

export interface WebhookUpdatePayload {
  type: WebhookUpdateType;
  changeType: WebhookChangeType;
  objectType: WebhookObjectType;
  orgId: string;
  provider: WebhookProvider;
  crmRedirectUrl?: string;
  providerId?: string;
}

export interface RecordingStatusUpdatePayload {
  type: string;
  changeType: string;
  callId: string;
}

export type Company = {
  id: string; // Guid as string
  name: string; // Mandatory
  domain?: string; // Mandatory
  website?: string; // Optional
  linkedin?: string; // Optional
  facebook?: string; // Optional
  x?: string; // Optional
  hq?: string; // Optional
  addresses?: string; // Optional
  locations?: string; // Optional
  isActive: boolean;
  userId: string; // Guid as string
  otherDomains?: string; // Comma-separated domains, optional
  industry?: string; // Industry field from API response
  createdDate: string; // DateTime as ISO string
  modifiedDate: string; // DateTime as ISO string
  crmRedirectUrl?: string;
  providerId?: string;
  ownerUserId?: string; // UUID of the team member who owns this company (manager view only)
  ownerName?: string; // Display name of the owning team member (manager view only)

  success: boolean;
  status_code: number;
  message: string;
  data: {
    id: string;
    company_overview: {
      name: string | null;
      industry_type: string | null;
      founding_year: string | null;
      mission: string | null;
      vision: string | null;
      tagline: string | null;
      summary: string | null;
    };
    history_future_outlook: {
      history: string | null;
      timelines: unknown[]; // Adjust based on actual structure if needed
      future_milestones: string | null;
      strategic_planning: string | null;
    };
    branding_operations: {
      logo: string | null;
      contact_details: string | null;
      tags: string[] | null;
      domain: string | null;
      headquarters: string | null;
      other_locations: string[] | null;
      corporate_hierarchy: string | null;
    };
    funding_events: {
      id: string;
      date: string;
      news_url: string | null;
      type: string;
      investors: string;
      amount: string;
      currency: string;
    }[];
    workforce_overview: {
      total_headcount: number | null;
      dept_headcount: {
        [key: string]: number;
      } | null;
    };
    achievements_recognition: {
      awards_name: string;
      award_url: string | null;
      award_description: string;
    }[];
    financial_overview: {
      stock_ticker_symbol: string | null;
      listed_market_exchange: string | null;
      annual_revenue_displayed: string | null;
      annual_revenue_numeric: number | null;
      total_funding_received: string | null;
      last_funding_round_date: string | null;
      latest_funding_stage: string | null;
    };
  };
};

// Company Overview Section
export interface CompanyOverview {
  name: string | null;
  industry_type: string | null;
  founding_year: string | null;
  mission: string | null;
  vision: string | null;
  tagline: string | null;
  summary: string | null;
  description: string | null;
  type: string | null;
  naics_code: string | null;
}

// History and Future Outlook Section
export interface Timeline {
  text?: string;
  link?: string;
  year?: string;
}

export interface HistoryFutureOutlook {
  history: string | null;
  timelines: Timeline[];
  future_milestones: string | null;
  strategic_planning: string | null;
}

// Branding and Operations Section
export interface LocationItem {
  geographicArea: string;
  country: string;
  city: string;
  postalCode: string;
  headquarter: boolean;
  line1: string;
}

export interface BrandingOperations {
  logo: string | null;
  contact_details: string | null;
  tags: string[] | null;
  domain: string | null;
  headquarters: string | null;
  other_locations: string[] | null;
  corporate_hierarchy: string | null;
  all_locations: LocationItem[] | null;
  all_industries: string[] | null;
  specialities: string[] | null;
}

// Funding Event Section (Single Event)
export interface FundingEvent {
  id: string | null;
  date: string | null;
  news_url: string | null;
  type: string | null;
  investors: string | null;
  amount: string | null;
  currency: string | null;
}

// Workforce Overview Section
export interface WorkforceOverview {
  total_headcount: number | null;
  dept_headcount: { [key: string]: number } | null;
}

// Achievement Section (Single Achievement)
export interface Achievement {
  awards_name: string | null;
  award_url: string | null;
  award_description: string | null;
}

// Financial Overview Section
export interface FinancialOverview {
  stock_ticker_symbol: string | null;
  listed_market_exchange: string | null;
  annual_revenue_displayed: string | null;
  annual_revenue_numeric: number | null;
  total_funding_received: string | null;
  last_funding_round_date: string | null;
  latest_funding_stage: string | null;
}

// Company Data (Combines All Sections)
export interface CompanyData {
  id: string;
  company_overview: CompanyOverview;
  history_future_outlook: HistoryFutureOutlook;
  branding_operations: BrandingOperations;
  funding_events: FundingEvent[];
  workforce_overview: WorkforceOverview;
  achievements_recognition: Achievement[];
  financial_overview: FinancialOverview;
  stock_symbol: string | null;
  is_public: boolean;
  revenue_sources?: Array<{
    source: string;
    description: string;
    contribution: string;
  }>;
}

// Full API Response
export interface CompanyApiResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: CompanyData;
}

export interface DigitalPresence {
  website: string;
  linkedin: string;
  blog: string;
  podcast: string;
  youtube: string;
  facebook: string;
  twitter: string;
  instagram: string;
  reddit: string;
  wikipedia: string;
  crunchbaseUrl: string;
}

export interface ProductTypes {
  name: string;
  description: string;
}

export interface Products {
  product_types: ProductTypes[];
  product_features: string[];
  usp_uvp: string;
  product_roadmap: string[];
  target_audience: string[];
  competitive_edge: string[];
  roi_metrics: string[];
  integration_options: string[];
  case_studies: unknown[];
}

export interface Services {
  pricing: string[];
  subscription: string[];
  support_tiers: string[];
  implementation: string;
  success_metrics: string[];
  customization: string[];
  case_studies: unknown[];
}

export interface IntellectualProperty {
  patents_intellectual: string[];
  patent_details: string[];
  innovation_summary: string;
  licensing_options: string[];
  protected_markets: string[];
}

export interface ProductsAndIntellectualProperty {
  pricing: string[];
  subscription: string[];
  product_types: ProductTypes[];
  case_studies: unknown[]; // Adjust if structure is known
  product_features: string[];
  usp_uvp: string;
  patents_intellectual: unknown[]; // Adjust if structure is known
  product_roadmap: string;
}

export interface Testimonial {
  statement: string;
  source: string;
}

export interface CustomerInsights {
  list_of_customers: unknown[]; // Adjust if structure is known
  testimonials: Testimonial[];
  customer_segments: string[];
  customer_satisfaction_rating: string;
  nps_score: string;
}

export interface Blog {
  title: string;
  link: string;
  date: string;
}

export interface MediaUpdate {
  press_releases: Blog[]; // Adjust if structure is known
  blogs: Blog[];
  news_letters: Blog[];
}

export interface Technographics {
  crm: string[];
  tech_stack: string[];
  ai_and_automation: string[];
  customer_support_systems: string[];
}

export interface CompanyDataSetB {
  id: string;
  digital_presence: DigitalPresence;
  products: Products;
  services: Services;
  intellectual_property: IntellectualProperty;
  customer_insights: CustomerInsights;
  media_update: MediaUpdate;
  technographics: Technographics;
  is_public: boolean;
}

export interface CompanyApiResponseSetB {
  success: boolean;
  status_code: number;
  message: string;
  data: CompanyDataSetB;
}

export interface BusinessEcosystem {
  partnerships: string[];
  revenue_breakdown: string;
  resellers: string[];
}

export interface Report {
  text: string;
  link: string;
  year: string;
}

export interface CorporateReports {
  annual_reports: Report[];
  compliance: Report[];
}

export interface MarketAnalysis {
  target_market: string;
  industry_reports_research: string;
  market_share_analysis: string;
  market_challenges: string;
  market_opportunities: string;
  citations: string[] | null;
}

export interface News {
  news_title: string;
  news_description: string;
  news_date: string;
  citations: string[];
}

export interface Competitor {
  competitor_name: string;
  products: string[];
  competitive_positioning: string;
  usp: string;
  features: string[];
  customer_wins: string[];
  strengths: string;
  weaknesses: string;
  pricing_comparison: string;
}

export interface Review {
  review: string;
  url: string;
}

export interface ReputationAnalysis {
  linkedin_reviews: Review[];
  google_reviews: Review[];
  glassdoor_reviews: Review[];
  g2_reviews: Review[];
  analyst_ratings: string;
  forecasts: string;
}

export interface CompanyApiResponseSetC {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    id: string;
    business_ecosystem: BusinessEcosystem;
    corporate_reports: CorporateReports;
    market_analysis: MarketAnalysis;
    company_news: News[];
    industry_news: News[];
    x_news: News[];
    linkedin_news: News[];
    competitors: Competitor[];
    reputation_analysis: ReputationAnalysis;
    is_public: boolean;
  };
}

import { YahooFinanceStockData, YahooFinanceNewsData } from '@/utils/indexedDB';
import { StringValidation } from 'zod';

export interface StockInfo {
  ticker_info: {
    stock_ticker_symbols: {
      [key: string]: string;
    };
    listed_exchanges: string[];
  };
  financial_reports: {
    reports_source: string;
    reports_link: string;
    quarterly_reports: QuarterlyReport[];
  };
  market_performance: {
    market_cap: string;
    current_price: string;
    week_high_52: string;
    week_low_52: string;
  };
  investor_details: {
    major_shareholders: {
      promoters: string;
      fii: string;
      dii: string;
    };
    institutional_investors: string;
  };
  dividend_info: {
    dividend_yield: string;
    dividend_payout_ratio: string;
    stock_buyback_programs: string;
  };
  financial_health: {
    debt: string;
    total_liabilities: string;
    credit_ratings: Record<string, string>;
  };
  strategic_moves: {
    recent_activities: string;
  };
  investment_info: {
    'r&d_expenditures': string;
    capital_investments: string;
  };
}

export interface CorporateInfo {
  sustainability: {
    focus_areas: string[];
    renewable_energy: {
      goal: string;
      current_capacity: string;
    };
    water_conservation: {
      methods: string;
      recycling: string;
    };
    carbon_neutrality: {
      status: string;
      methods: string;
    };
  };
  dei_initiatives: {
    diversity_goal: string;
    employee_resource_groups: string[];
  };
  governance: {
    policy_overview: string;
    csr_committee: string;
    esg_governance: {
      council: string;
      events: string;
    };
  };
  community_engagement: {
    csr_focus_areas: string[];
    implementing_agencies: string;
    social_impact: string;
  };
  compliance_and_ethics: {
    certifications: string[];
    ethical_recognition: string;
  };
}
export interface QuarterlyReport {
  title: string;
  date: string;
  revenue: string;
  operating_margin: string;
  free_cash_flow: string;
  revenue_from_operations: string;
  profit_before_tax: string;
  profit_for_period: string;
  net_profit: string;
  report_link: string;
}

export interface Personnel {
  id: string;
  name: string;
  email: string;
  linked_in: string;
  title: string;
  designation?: string;
  profile_pic: string;
  is_contact: boolean;
  role?: string;
  persona?: string;
}

export interface KeyPersonnelResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    personnel: Personnel[];
  };
}

export interface PeopleYouKnowResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    contacts: Personnel[];
  };
}

export interface CompanyApiResponseSetD {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    id: string;
    stock_info: StockInfo;
    corporate_info: CorporateInfo;
    is_public: boolean;
  };
}

export type CompanyResponse = Company | undefined;

// API Endpoints
// M&A Types
export interface MAndAData {
  acquiring_company: string;
  target_company: string;
  transaction_type: string;
  announcement_date: string;
  deal_value: number;
  completion_date: string;
  deal_currency: string;
  payment_type: string;
  ownership_percent: number;
  strategic_rationale: string;
  key_conditions: string[];
  impact_summary: string;
}

// Community Event Types
export interface CommunityEvent {
  event_title: string;
  event_date: string;
  event_url: string;
  event_description: string;
}

// Work Policy Types
export interface WorkPolicy {
  current_policy: string;
  date_updated: string;
  employee_sentiment: string;
  sales_relevance: string;
  details: string;
}

// Recent Organization Change Types
export interface RecentOrgChange {
  change_type: string;
  date: string;
  details: string;
  sales_impact: string;
  source: string;
}

export interface AnnualReportSummary {
  summary: string;
  date: string;
  sources: string[];
}

// Set E Response Data
export interface CompanyApiResponseSetE {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    id: string;
    m_and_a: MAndAData[];
    community_events: CommunityEvent[];
    work_policy: WorkPolicy;
    recent_org_changes: RecentOrgChange[];
    annual_report_summary: AnnualReportSummary;
    is_public: boolean;
  };
}

// Set F Response Data
export interface CompanyApiResponseSetF {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    id: string;
    priority: {
      strategic_priority: Array<{
        name: string;
        description: string;
        citations: string[];
      }>;
      growth_areas: string[];
      financial_goals: string[];
    };
    revenue_sources: Array<{
      source: string;
      description: string;
      contribution: string;
    }>;
    influencers: Array<{
      name: string;
      role: string;
      influence: string;
      citations: string[];
    }>;
    is_public: boolean;
  };
}

// Action Types
export interface ActionFilter {
  what: string[];
  where: string[];
  when: string[];
  type: string[];
  who: string[];
}

export interface ActionResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: Action[];
}

export interface DynamicEmailResponse {
  status: number;
  message: string;
  data: {
    subject: string;
    body: string;
  };
}

// Release Notes
export interface ReleaseNote {
  id: string;
  title: string;
  body: string;
  appVersionId: string;
  version: string;
  createdDate: string;
  modifiedDate: string;
}

export interface CreateReleaseNoteRequest {
  title: string;
  body: string;
  appVersionId: string;
}

export interface UpdateReleaseNoteRequest {
  title: string;
  body: string;
}

export interface ReleaseNotesListResponse {
  releaseNotes: ReleaseNote[];
}

export interface AppVersion {
  id: string;
  version: string;
  isLive: boolean;
  createdDate: string;
  modifiedDate: string;
}

// Meeting Media Card types
export type MeetingMediaStatus = "ready" | "processing" | "unavailable";

export interface MeetingMediaItem {
  status: MeetingMediaStatus;
  url: string | null;
}

export interface MeetingMediaData {
  transcript: MeetingMediaItem | null;
  audio: MeetingMediaItem | null;
  recording: MeetingMediaItem | null;
}

// ===== Similar Won Deals (SAL-126) =====

export interface SimilarWonDeal {
  name?: string | null;
  amount?: number | null;
  stage?: string | null;
  industry?: string | null;
  close_date?: string | null;
  won_date?: string | null;
  closed_won_reason?: string | null;
  competitor?: string | null;
  owner?: string | null;
  sellers?: string[] | null;
  contacts?: Array<{ name?: string; title?: string }> | null;
  crm_url?: string | null;
  crmRedirectUrl?: string | null;
}

export interface SimilarWonDealsMatchedBy {
  industry?: string | null;
  employeeCount?: number | null;
  industryCompaniesMatched?: number | null;
  sizeCompaniesMatched?: number | null;
}

export interface SimilarWonDealsResponse {
  byIndustry: SimilarWonDeal[];
  bySize: SimilarWonDeal[];
  matchedBy?: SimilarWonDealsMatchedBy | null;
}

// ===== Activity Drawer (SAL-232) =====

export type ActivityType = "email-sent" | "email-received" | "dm" | "meetings" | "calls" | "tasks" | "notes";

export interface ActivityDrawerSelection {
  contactId: string;
  contactName: string;
  contactEmail?: string;
  activityType: ActivityType;
}

export interface ContactTimelineItem {
  id: string;
  type: ActivityType;
  timestamp: number;
  subject?: string;
  preview?: string;
  link?: string;
  fromName?: string;
  source?: number;   // Source enum: 0=Provider, 1=CRM, 2=DM, 3=Event
  typeEnum?: number; // Type enum: 0=Email, 1=Dm, 2=Call, 3=Meeting, 4=Task, 5=Note, 6=VoiceNote, 7=VideoNote
  providerId?: string;
}

/** Filter state for the Past Activities section */
export interface PastActivitiesFilter {
  contactIds: string[];        // empty = all contacts
  activityTypes: ActivityType[]; // empty = all types
}

/** A known contact for display in the Past Activities filter dropdown */
export interface PastActivitiesContact {
  id: string;
  name: string;
  email: string;
  profile_pic?: string;
}

// ── Meeting Preparation / Deal Meeting Intelligence ──────────────────────────

export type PrepActionItem = {
  text: string;
  owner: "rep" | "customer";
  due_date: string | null;
};

export type PrepSummary = {
  overview?: string[];
  open_action_items?: PrepActionItem[];
  unanswered_questions?: string[];
  talking_points?: string[];
  watch_outs?: string[];
};

export interface DealMeetingSynthesisResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: {
    id: string;
    processing: boolean;
    version: number;
    source: unknown;
    meeting_count?: number;
    summary: PrepSummary;
    created_at: string;
  };
}

export type RecordingDisplayState =
  | "in_progress"
  | "processing"
  | "not_recorded_single"
  | "not_recorded_aggregate"
  | "ready";

// ─── Meeting Search (SAL-451) ────────────────────────────────────────────────

/** A single meeting returned by the search API (endpoint C9D3A7F1). */
export type MeetingSearchResult = {
  id: string;
  title: string;
  startAt: string;           // ISO 8601 datetime
  endAt: string;             // ISO 8601 datetime
  status: "past" | "upcoming";
  contacts: string[];        // display names of linked contacts/attendees
  accountNames: string[];    // linked company/account names
  descriptionSnippet: string; // pre-truncated by backend; frontend highlights matches
};

/** Pagination metadata from the search API response envelope. */
export type MeetingSearchPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

/** Complete state of an active search request — used as the TanStack Query key. */
export type MeetingSearchQuery = {
  text: string;
  page: number;
  limit: number;
};

/** Full API response envelope for meeting search. */
export type MeetingSearchResponse = {
  data: MeetingSearchResult[];
  pagination: MeetingSearchPagination;
};

// SAL-624: Contact Associated Deals

export interface ContactAssociatedDeal {
  dealId: string;
  dealName: string;
  companyName: string;
  stage: string;
  role: string | null;
  associatedAt: string | null; // ISO 8601
}

export interface ContactDealsResponse {
  data: ContactAssociatedDeal[];
  totalCount: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}

// SAL-626: Contact Associated Companies

export interface ContactAssociatedCompany {
  companyId: string;
  companyName: string;
  domain: string | null;
  role: string | null;
  associatedAt: string | null; // ISO 8601
}

export interface ContactCompaniesResponse {
  data: ContactAssociatedCompany[];
  totalCount: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}

// SAL-628: Company Page — Associated Contacts Tile (mirror of SAL-626 on the company side)
// A cross-domain contact (email domain != company domain) associated with a company.
export interface CompanyAssociatedContact {
  contactId: string;        // real CRM contact id — used to open the contact tab
  name: string;             // display name (normalized; may fall back to email local-part)
  email: string;            // contact email (cross-domain relative to the company)
  jobTitle: string | null;  // job title / designation; null when missing → display "—"
  linkedin?: string;        // optional, passed to onContactClick for tab context
}

export interface CompanyAssociatedContactsResponse {
  data: any[];              // raw contact rows — normalized by useCompanyAssociatedContacts
  totalCount: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}

export interface DealAssociatedContact {
  contactId: string;        // real CRM contact id — used to open the contact tab
  name: string;             // display name (normalized; may fall back to email local-part)
  email: string;            // contact email
  jobTitle: string | null;  // job title / designation; null when missing → display "—"
  linkedin?: string;        // optional, passed to onContactClick for tab context
}

export interface DealAssociatedContactsResponse {
  data: any[];              // raw contact rows — normalized by useDealAssociatedContacts
  totalCount: number;
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}

// SAL-320: HubSpot Sync Log

export type SyncStatus = "success" | "partial" | "failed" | "pending"

export type SyncObjectType = "all" | "contacts" | "companies" | "deals" | "activities"

export interface SyncDetailItem {
  crmId: string
  action: string
  reason?: string
  status: SyncStatus
  objectType: string
}

export interface SyncBatchEvent {
  syncEventId: string
  objectType: Exclude<SyncObjectType, "all">
  actionType: string
  status: SyncStatus
  itemCount: number
  startedAt: string
  completedAt: string
  userFacingSummary: string
  userFacingDetail: SyncDetailItem[]
}

export interface SyncLogListResponse {
  totalCount: number
  page: number
  pageSize: number
  items: SyncBatchEvent[]
}

export interface SyncLogFilters {
  objectType: SyncObjectType
  status: "all" | SyncStatus
  dateFrom?: string
  dateTo?: string
  page: number
  pageSize: number
}

