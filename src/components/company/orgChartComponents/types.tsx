export interface Person {
    id: string;
    positionId: number;
    fullName: string;
    title: string;
    email?: string;
    phoneNumber?: string;
    linkedInUrl?: string;
    managerId?: string;
    nodeType: string;
    isAlumni?: boolean;
    addedDate?: string;
    alumniDate?: string;
    // Flags from API indicating current membership in special views
    isInMyOrgChart?: boolean;
    isInBuyingCommittee?: boolean;
    // HubSpot CRM sync status
    crm_synced?: boolean;
  }
  
  // export interface HierarchyNode extends Person {
  //   children: HierarchyNode[];
  //   level: number;
  // }

  export interface OrgChartPosition {
    id: string;
    externalId: string;
    positionId: number;
    fullName: string;
    title: string;
    email?: string;
    phoneNumber?: string;
    linkedInUrl?: string;
    managerId?: string;
    reportsTo?: string[]; // Optional: IDs this person reports to (e.g., CEO -> Board/Investors)
    nodeType: string;
    children: OrgChartPosition[];
    isApproved: boolean;
    level: number;
    isInserted: boolean;
    isAlumni?: boolean;
    isAlumniPending?: boolean;
    addedDate?: string;
    alumniDate?: string;
    placeList?: Place[] | null;
    // Flags from API indicating current membership in special views
    isInMyOrgChart?: boolean;
    isInBuyingCommittee?: boolean;
    // AI-added entry flags
    addedWithAI?: boolean;
    needsConfirmation?: boolean;
    // HubSpot CRM sync status
    crm_synced?: boolean;
  }

  export interface Place {
    id?: string;
    city?: string;
    state?: string;
    country?: string;
  }
  
  export type BuyerRole = 
    | 'Decision Maker'
    | 'Influencer'
    | 'Champion'
    | 'Detractor'
    | 'Gatekeeper'
    | 'User'
    | 'Economic Buyer'
    | 'Technical Buyer'
    | 'Coach'
    | 'Blocker'
    | 'Sponsor'
    | 'Procurement'
    | 'Evaluator'
    | 'End User'
    | 'Initiator'
    | 'Approver'
    | 'Recommender'
    | 'None';
  
  export type PersonaType = 'Target Buyer' | 'User Persona' | 'None';
  
  export type ViewMode = 'grid' | 'hierarchy' | 'visual';
  
  export interface PersonAssignment {
    role?: BuyerRole;
    persona?: PersonaType;
  }
  
  export interface NewPersonData {
    fullName: string;
    title: string;
    email?: string;
    phoneNumber?: string;
    linkedInUrl?: string;
    managerId?: string;
    notes?: string;
    manages?: string[]; // Array of person IDs that this person manages
  }