import { useState, useEffect, useRef, useCallback } from "react";
import { Zap, LayoutDashboard, Users, Briefcase, TrendingUp, BarChart2, ShieldCheck, Activity } from "lucide-react";
import { handleAuthFailure } from "@/utils/authUtils";
import { differenceInDays } from "date-fns";
import { useParams, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { trackEvent, trackDashboardPage } from "@/utils/analytics";
import AppHeader from "@/components/AppHeader";
import { useTimezoneCheck } from "@/hooks/useTimezoneCheck";
import { TimezoneUpdateModal } from "@/components/common/TimezoneUpdateModal";
import OrgChartPopup from "@/components/OrgChartPopup";
import { COLORS } from "@/lib/colors";
import * as webSocketService from "@/services/webSocketService";
import {
  initDB,
  getContact,
  saveContact,
  getCompany,
  saveCompany,
  clearDB,
  getContactPersonnel,
  saveContactPersonnel,
  saveContactApiCache,
  getContactApiCache,
  clearExpiredContactApiCache,
  saveContactListCache,
  getContactListCache,
  getAllContactListCache,
  updateContactInCache,
  removeContactFromCache,
  addContactToCache,
  clearContactListCache,
  clearExpiredContactListCache,
  saveCompanyListCache,
  getCompanyListCache,
  getAllCompanyListCache,
  updateCompanyInCache,
  removeCompanyFromCache,
  addCompanyToCache,
  clearCompanyListCache,
  clearExpiredCompanyListCache,
  saveContactObject,
  getContactObject,
  updateContactObject,
  deleteContactObject,
  getAllContactObjects,
  YahooFinanceStockData,
  YahooFinanceNewsData,
  deleteContactCardCache,
  enforceLRU,
  saveSidebarCache,
  getSidebarCache,
  saveDealListCache,
  getDealListCache,
} from "@/utils/indexedDB";
import DashboardView from "@/components/dashboard/DashboardView";
import DealIntelLeadership from "@/components/dashboard/DealIntelLeadership";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CROCommandCenter from "@/components/dashboard/CROCommandCenter";
import RepCommandCenter from "@/components/dashboard/RepCommandCenter";
import Sidebar from "@/components/Sidebar";
import ChatList from "@/components/ChatList";
import ChatView from "@/components/ChatView";
import ChatDetailsPanel from "@/components/ChatDetailsPanel";
import Notification from "@/components/Notification";
import ActionList from "@/components/action/ActionList";
import ActionView from "@/components/action/ActionView";
import {
  cn,
  API_BASE_URL,
  API_ENDPOINTS,
  CreateContact,
  GetFeatureAndPermissions,
  GetFeatures,
  GetInstalledIntegrations,
  GetIntegrations,
  GetMenuItems,
  GoLang_API_BASE_URL,
  GoLang_API_BASE_URL3,
  GoLang_Company_Url,
  GoLang_Stock_Url,
  Person_enrichment_GoLang_API_BASE_URL,
  SearchContacts,
  GetContactsPaginated,
  SearchCompaniesPaginated,
  GetCompaniesPaginated,
  GetRoles,
  getAppVersionParam,
} from "@/lib/utils";
import { useCurrentUserRole } from "@/hooks/useCurrentUserRole";
import { useRoleFiltersForList } from "@/hooks/useRoleFiltersForList";

// Helper function to get auth token from localStorage
const getTokenFromLocalStorage = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
};

import {
  CompanyApiResponseSetD,
  GetCustomerModel,
  MeetingModel,
  Team,
  KeyPersonnelResponse,
  CompanyApiResponseSetE,
  CompanyApiResponseSetF,
  Contact,
  ContactApiResponse,
  PersonalityInsightsApiResponse,
  PlaybookResponseModel,
  BattleCardResponseModel,
  Personnel,
  PersonalityInsightsResponse,
  PeopleYouKnowResponse,
  Action,
} from "@/types";
// import { useRouter } from "next/navigation";
import {
  BattleCardModel,
  BattleCardTemplateModel,
  Company,
  CompanyApiResponse,
  CompanyApiResponseSetB,
  CompanyApiResponseSetC,
  Feature,
  FeatureWithPermission,
  Group,
  GroupQuestionModel,
  Integration,
  KnowledgeGroupQuestionModel,
  MenuItem,
  Permission,
  PlaybookHeadingModel,
  PlaybookModel,
  Question,
  RoleResponseModel,
  SampleTemplateModel,
  TemplateContentReturnModel,
  User,
  RoleFeatureModel, // Import RoleFeatureModel
  WebhookUpdatePayload,
} from "@/types";
import CompanyListSimple from "@/components/company/CompanyListSimple";
import CompanyDetailsPanel from "@/components/company/CompanyDetailsPanel";
import ContactDetailPanel from "@/components/contact/ContactDetailPanel";
import ContactTabWrapper from "@/components/contact/ContactTabWrapper";
import GroupList from "@/components/groups/GroupList";
import GroupView from "@/components/groups/GroupView";
import { GroupDetailView } from "@/components/groups/GroupDetailView";
import KnowledgeList from "@/components/knowledge/KnowledgeList";
import { KnowledgeDetailView } from "@/components/knowledge/KnowledgeDetailView";
import BattleCardTemplateView from "@/components/battleCardTemplate/BattleCardTemplateView";
import BattleCardTemplateEdit from "@/components/battleCardTemplate/BattleCardTemplateEdit";
import BattleCardTemplateList from "@/components/battleCardTemplate/BattleCardTemplateList";
import { ManageBattleCardList } from "@/components/manageBattleCards/ManageBattleCardList";
import { AddManageBattleCardView } from "@/components/manageBattleCards/AddManageBattleCardView";
import { ManageBattleCardView } from "@/components/manageBattleCards/ManageBattleCardView";
import BattleCardList from "@/components/battleCards/battleCardList";
import { BattleCardView } from "@/components/battleCards/battleCardView";
import KnowledgeChatView from "@/components/knowledge/KnowledgeChatView";
import { PlaybookList } from "@/components/playbooks/PlaybookList";
import { PlaybookDetailView } from "@/components/playbooks/PlaybookDetailView";
import { AddPlaybookForm } from "@/components/playbooks/AddPlaybookForm";
import { DMManager } from "@/components/dms/DMManager";
import { EmailTemplateManager } from "@/components/emailTemplates/EmailTemplateManager";
import { Toast, ToastType } from "@/components/common/Toast";
import { AskVivi } from "@/components/askVivi/AskVivi";
import { PromptsPageView } from "@/components/prompts/PromptsPageView";
import { MeetingList } from "@/components/meetings/MeetingList";
import { MeetingDetail } from "@/components/meetings/MeetingDetail";
import MeetingTabWrapper from "@/components/meetings/MeetingTabWrapper";
import MeetingPlaybookView from "@/components/meetings/MeetingPlaybookView";
import RolesPageView from "@/components/roles/RolesPageView";
import ReleaseNotesPage from "@/components/releaseNotes/ReleaseNotesPage";
import RoleConfigPageView from "@/components/role-config/RoleConfigPageView";
import RoleList from "@/components/roleManagement/RoleList";
import RoleDetailView from "@/components/roleManagement/RoleDetailView";
import EditRoleForm from "@/components/roleManagement/EditRoleForm";
import UserList from "@/components/userManagement/UserList";
import UserDetailView from "@/components/userManagement/UserDetailView";
import EditUserForm from "@/components/userManagement/EditUserForm";
import TeamList from "@/components/teamManagement/TeamList";
import TeamDetailView from "@/components/teamManagement/TeamDetailView";
import AddTeamForm from "@/components/teamManagement/AddTeamForm";
import EditTeamForm from "@/components/teamManagement/EditTeamForm";
import AddUserForm from "@/components/userManagement/AddUserForm";
import CustomerList from "@/components/customer/CustomerList";
import CustomerDetailView from "@/components/customer/CustomerDetailView";
import CustomerView from "@/components/customer/CustomerView";
import AddCustomerForm from "@/components/customer/AddCustomerForm";
import CustomerEmptyState from "@/components/customer/CustomerEmptyState";
import ContactTabularView from "@/components/contact/ContactTabularView";
import ContactEmptyState from "@/components/contact/ContactEmptyState";
import IntegrationHeader from "@/components/integrations/IntegrationHeader";
import IntegrationList from "@/components/integrations/IntegrationList";
import IntegrationTypeList from "@/components/integrations/IntegrationTypeList";
import ApiToken from "@/components/integrations/ApiToken";
import ClientCredentialsForm from "@/components/integrations/ClientCredentialsForm";
// My Integrations components
import MyIntegrationList from "@/components/myintegrations/MyIntegrationList";
import MyIntegrationTypeList from "@/components/myintegrations/MyIntegrationTypeList";
import MyIntegrationDetail from "@/components/myintegrations/MyIntegrationDetail";
import { Provider, LinkedInPostsResponse } from "@/types";
// DealTabWrapper imported below
import UploadForm from "@/components/integrations/UploadForm";
import { LinkedInPost } from "@/types/linkedin";
import CompanyTabularView from "@/components/company/CompanyTabularView";
import { useToast } from "@/hooks/use-toast";
import { SuccessList } from "@/components/success/SuccessList";
import { SuccessDetailView } from "@/components/success/SuccessDetailView";
import IcpSection from "@/components/icp/IcpSection";

// Import SuccessModel types from the SuccessList component
import {
  SuccessModel,
  SuccessHeadingModel,
  SuccessQuestionModel,
} from "@/components/success/SuccessList";

// Import SoundBites components
import SoundBiteList, {
  SoundBite,
} from "@/components/soundbites/SoundBiteList";
import { Deal, TeamMember } from "@/types";
import SoundBiteDetailView from "@/components/soundbites/SoundBiteDetailView";
import DealList from "@/components/deal/DealList";
import DealView from "@/components/deal/DealView";
import DealWorkspaceView from "@/components/deal/DealWorkspaceView";
import DealCoachingTab from "@/components/deal/DealCoachingTab";
import PerformanceDebriefTab from "@/components/deal/coaching-v2/PerformanceDebriefTab";
import AllDealsDashboard from "@/components/deal/AllDealsDashboard";
// DealTabWrapper imported below
import DealTabWrapper from "@/components/deal/DealTabWrapper";
import ContactListSimple from "@/components/contact/ContactListSimple";
import CompanyTabWrapper from "@/components/company/CompanyTabWrapper";
import ReportsPage from "@/components/reports/ReportsPage";
import FilesPageView from "@/components/files/FilesPageView";
import AccessDenied from "@/components/common/AccessDenied";
import ForecastCommitTab from "@/components/dashboard/ForecastCommitTab";
import TeamPerformanceTab from "@/components/dashboard/TeamPerformanceTab";
import PipelineForecastTab from "@/components/dashboard/PipelineForecastTab";


// Define the HubSpot success entry interface
interface TagType {
  name: string;
  id?: string;
  fColor?: string;
  bColor?: string;
}

interface SuccessTag {
  id: string;
  tag: string;
  tagTypeId?: string;
  tagType?: TagType;
}

interface SuccessEntry {
  id: string;
  orgId: string;
  companyId: string;
  companyName: string | null;
  dealId: string;
  dealName: string;
  dealDescription: string;
  wonOn: string;
  contactNames: string;
  dealStatus: string;
  whatWasBuilt: string;
  whatWasAchived: string;
  isActive: boolean;
  createdDate: string;
  modifiedDate: string;
  industry?: string;
  industryId?: string | null;
  successTags?: SuccessTag[];
  amount?: number; // Added amount field as a number
}

interface DashboardProps {
  initialMenu?: string;
}

// Returns the activity stage for a contact based on lastActivityTime.lastTime
// Green: < 3 days, Yellow: 3–7 days, Red: > 7 days. Null if no lastTime data.
function getContactActivityStage(contact: Contact): 'green' | 'yellow' | 'red' | null {
  const lastTime = contact.lastActivityTime?.lastTime;
  if (!lastTime) return null;
  const days = differenceInDays(new Date(), new Date(lastTime));
  if (days < 3) return 'green';
  if (days <= 7) return 'yellow';
  return 'red';
}

const Dashboard = ({ initialMenu }: DashboardProps = {}) => {
  // Get route parameters
  const { companyId, contactId, meetingId, dealId, dmId, emailTemplateId, playbookId, battleCardId, subTab } = useParams<{
    companyId?: string;
    contactId?: string;
    meetingId?: string;
    dealId?: string;
    dmId?: string;
    emailTemplateId?: string;
    playbookId?: string;
    battleCardId?: string;
    promptId?: string;
    subTab?: string;
  }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();

  // Timezone check hook
  const {
    showTimezoneModal,
    timezoneData,
    isUpdating: isUpdatingTimezone,
    handleTimezoneUpdate,
    handleDismiss: handleTimezoneDismiss,
  } = useTimezoneCheck();

  // Current user role & role-based filters
  const { roleId: currentUserRoleId } = useCurrentUserRole();
  const { filters: roleFilters } = useRoleFiltersForList(currentUserRoleId);

  // Parse query parameters
  const queryParams = new URLSearchParams(location.search);
  const searchParam = queryParams.get("search");

  const [showDetailsPanel, setShowDetailsPanel] = useState(false);
  const [showCompanyDetailsPanel, setShowCompanyDetailsPanel] = useState(false);
  const [showContactDetailsPanel, setShowContactDetailsPanel] = useState(false);
  const [contactViewMode, setContactViewMode] = useState<"card" | "tabular">(
    "card"
  );
  const [isMeetingListCollapsed, setIsMeetingListCollapsed] = useState(false);
  const [menuGroups, setMenuGroups] = useState<
    { moduleId: string; items: MenuItem[] }[]
  >([]);
  const [accessDenied, setAccessDenied] = useState(false);
  const [hasMenuLoaded, setHasMenuLoaded] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState<string>(
    initialMenu || "vivi"
  );
  const [dashboardsSubTab, setDashboardsSubTab] = useState<string>(subTab || "all-deals");
  const [selectedDashboard, setSelectedDashboard] = useState<string | null>(null);

  useEffect(() => {
    if (subTab) {
      setDashboardsSubTab(subTab);
    }
  }, [subTab]);

  const selectedMenuRef = useRef(selectedMenu);
  useEffect(() => {
    selectedMenuRef.current = selectedMenu;
    if (selectedMenu !== "deals") {
      setSelectedDashboard(null);
    }
  }, [selectedMenu]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [selectedCompanyObject, setSelectedCompanyObject] = useState<Company | null>(null);
  const [selectedCompanyDomain, setSelectedCompanyDomain] = useState<
    string | null
  >(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(
    null
  );
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const [selectedContactEmail, setSelectedContactEmail] = useState<string | null>(null);
  const [selectedContactPhone, setSelectedContactPhone] = useState<string | null>(null);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [dealsMemberUserIds, setDealsMemberUserIds] = useState<string[]>([]);
  const dealsMemberUserIdsRef = useRef<string[]>([]);
  const [dealsSearchValue, setDealsSearchValue] = useState("");
  const [dealsIsLoading, setDealsIsLoading] = useState(false);
  const dealsIsLoadingRef = useRef(false);
  const [dealsHasMore, setDealsHasMore] = useState(true);
  const [dealsIsSearching, setDealsIsSearching] = useState(false);
  const [isDealListCollapsed, setIsDealListCollapsed] = useState(false);
  // Prevent repeated calls when the deals API fails once in this session
  const [dealsFetchFailed, setDealsFetchFailed] = useState(false);
  const currentDealIdRef = useRef<string | null>(null);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    null
  );
  // Track loading state for new company creation
  const [isNewCompanyLoading, setIsNewCompanyLoading] = useState(false);

  // Track errors for individual API responses
  const [companyApiErrors, setCompanyApiErrors] = useState({
    setA: false,
    setB: false,
    setC: false,
    setD: false,
    setE: false,
    setF: false,
    keyPersonnel: false,
    peopleYouKnow: false,
  });

  // Ref to track pending company fetch so we can abort it when selecting a new company
  const pendingCompanyFetchRef = useRef<AbortController | null>(null);

  // State for company overlay panel when clicking company from Contact page Work Experience
  const [overlayCompanyData, setOverlayCompanyData] = useState<{
    id: string;
    name: string;
    domain?: string;
  } | null>(null);

  // State for tab selection in Contact page (contact view vs company view)
  const [contactPageActiveTab, setContactPageActiveTab] = useState<'contact' | 'company'>('contact');

  // Reset company tab state when selected contact changes
  useEffect(() => {
    // When a new contact is selected, reset to contact tab and clear company data
    setContactPageActiveTab('contact');
    setOverlayCompanyData(null);
  }, [selectedContact]);


  // Callback to reset new company loading state when all APIs are loaded
  const handleNewCompanyLoadingComplete = useCallback(() => {
    console.log('Dashboard - New company loading complete, resetting state');
    setIsNewCompanyLoading(false);
  }, []);

  // Fetch data for new routes
  useEffect(() => {
    if (selectedMenu === "users") {
      fetchUsers();
      fetchRoles();
      fetchFeaturesAndPermissions();
    } else if (selectedMenu === "roles" || selectedMenu === "handover") {
      fetchRoles();
      fetchFeaturesAndPermissions();
    } else if (selectedMenu === "teams") {
      setSelectedTeam(null);
      setShowAddTeamForm(false);
      setSelectedSecondaryItem("details");
      fetchTeams();
      fetchUsers();
    } else if (selectedMenu === "deals" || selectedMenu === "companies" || selectedMenu === "contacts") {
      fetchTeamMembers();
    } else if (selectedMenu === "customers") {
      // Ensure fetchCustomers exists, otherwise use what CustomerList uses which might be passed as prop or fetched internally
      // Based on CustomerList outline, it takes 'customers' prop. So we need to fetch them.
      // I saw 'customers' state. Using fetchCustomers if available.
      // If fetchCustomers is not defined in Dashboard, I'll assume it is or check later.
      // I verified fetchCustomers exists in step 116.
      fetchCustomers();
    }
  }, [selectedMenu]);

  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [actions, setActions] = useState<Action[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<GroupQuestionModel | null>(
    null
  );
  const [selectedCustomer, setSelectedCustomer] =
    useState<GetCustomerModel | null>(null);
  const [selectedRole, setSelectedRole] = useState<RoleResponseModel | null>(
    null
  );
  const [selectedBattleCardTemplate, setSelectedBattleCardTemplate] =
    useState<BattleCardTemplateModel | null>(null);
  const [selectedManageBattleCard, setSelectedManageBattleCard] =
    useState<BattleCardModel | null>(null);
  const [selectedManagePlaybook, setSelectedManagePlaybook] =
    useState<PlaybookModel | null>(null);
  const [selectedManageMeeting, setSelectedManageMeeting] =
    useState<MeetingModel | null>(null);
  const [selectedKnowledgeGroup, setSelectedKnowledgeGroup] =
    useState<KnowledgeGroupQuestionModel | null>(null);
  const [selectedPlaybook, setSelectedPlaybook] =
    useState<PlaybookModel | null>(null);
  const [successes, setSuccesses] = useState<SuccessModel[]>([]);
  const [selectedSuccess, setSelectedSuccess] = useState<SuccessModel | null>(
    null
  );
  const [selectedSoundBite, setSelectedSoundBite] = useState<SoundBite | null>(
    null
  );
  const [soundBitesRefreshCounter, setSoundBitesRefreshCounter] = useState(0);
  const [isSuccessesLoading, setIsSuccessesLoading] = useState(false);
  const [successesPage, setSuccessesPage] = useState(1);
  const [successesPageSize] = useState(20);
  const [successesHasMore, setSuccessesHasMore] = useState(true);
  const [successesTotalCount, setSuccessesTotalCount] = useState(0);
  const [successesSearchValue, setSuccessesSearchValue] = useState("");
  const [successesIsSearching, setSuccessesIsSearching] = useState(false);
  const successesSearchTimeoutRef = useRef<number | null>(null);
  const [roles, setRoles] = useState<RoleResponseModel[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [featurePermissions, setFeaturePermissions] = useState<
    FeatureWithPermission[]
  >([]);
  const [linkedInPosts, setLinkedInPosts] =
    useState<LinkedInPostsResponse | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [loadingTeams, setLoadingTeams] = useState(false);
  const [showAddTeamForm, setShowAddTeamForm] = useState(false);
  const [customers, setCustomers] = useState<GetCustomerModel[]>([]);
  const [isCustomersLoading, setIsCustomersLoading] = useState(false);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companiesPage, setCompaniesPage] = useState(1);
  const [companiesPageSize] = useState(100);
  const [companiesHasMore, setCompaniesHasMore] = useState(true);
  const [companiesFilter, setCompaniesFilter] = useState<
    "alphabetical" | "latest"
  >("alphabetical");
  const [companiesSearchValue, setCompaniesSearchValue] = useState("");
  const [companiesIsSearching, setCompaniesIsSearching] = useState(false);
  const [companiesIsLoading, setCompaniesIsLoading] = useState(false);
  const [companiesSortBy, setCompaniesSortBy] = useState<'name' | 'date'>('name');
  const [companiesSortOrder, setCompaniesSortOrder] = useState<'asc' | 'desc'>('asc');
  const [companiesIndustryFilter, setCompaniesIndustryFilter] = useState<string | null>(null); // industry NAME
  const [companiesRoleFilterId, setCompaniesRoleFilterId] = useState<string | null>(null);
  const [companiesMemberUserIds, setCompaniesMemberUserIds] = useState<string[]>([]);
  const companiesMemberUserIdsRef = useRef<string[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const currentUserId = localStorage.getItem("userId") ?? "";
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  // isTeamManager is true when the API returns team members for this user
  const isTeamManager = teamMembers.length > 0;
  const [contactsPage, setContactsPage] = useState(1);
  const [contactsPageSize] = useState(100);
  const [contactsHasMore, setContactsHasMore] = useState(true);
  const [contactsIsLoading, setContactsIsLoading] = useState(false);
  const [contactsFilter, setContactsFilter] = useState<
    "alphabetical" | "latest" | "mydeals"
  >("alphabetical");
  const [contactsSearchValue, setContactsSearchValue] = useState("");
  const [contactsIsSearching, setContactsIsSearching] = useState(false);
  const [contactsIndustryFilter, setContactsIndustryFilter] = useState<string | null>(null);
  const [contactsStageFilter, setContactsStageFilter] = useState<'green' | 'yellow' | 'red' | null>(null);
  const [contactsRoleFilterId, setContactsRoleFilterId] = useState<string | null>(null);
  const [contactsMemberUserIds, setContactsMemberUserIds] = useState<string[]>([]);
  const contactsMemberUserIdsRef = useRef<string[]>([]);
  const [contactsSortBy, setContactsSortBy] = useState<'name' | 'date'>('name');
  const [contactsSortOrder, setContactsSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isContactListCollapsed, setIsContactListCollapsed] = useState(false);
  const [knowledgeGroups, setKnowledgeGroups] = useState<
    KnowledgeGroupQuestionModel[]
  >([]);
  const [isLoadingKnowledgeGroups, setIsLoadingKnowledgeGroups] = useState(false);
  const [battleCardTemplates, setBattleCardTemplates] = useState<
    BattleCardTemplateModel[]
  >([]);

  const [battleCards, setBattleCards] = useState<BattleCardModel[]>([]);
  const [selectedBattleCard, setSelectedBattleCard] = useState<BattleCardModel | null>(null);
  const [isBattleCardsLoading, setIsBattleCardsLoading] = useState(false);
  const [companyApiResponseKeyPersonnel, setCompanyApiResponseKeyPersonnel] =
    useState<KeyPersonnelResponse | null>();
  const [companyApiResponsePeopleYouKnow, setCompanyApiResponsePeopleYouKnow] =
    useState<PeopleYouKnowResponse | null>();
  const [stockGraphApiResponse, setStockGraphApiResponse] =
    useState<YahooFinanceStockData | null>();
  const [currentInterval, setCurrentInterval] = useState<
    "5m" | "15m" | "30m" | "1h" | "1d" | "1wk" | "1mo" | "3mo"
  >("5m");

  const fetchStockData = async (symbol: string, interval: string) => {
    const response = await fetch(
      `${GoLang_Company_Url}/api/v1/A8452548?symbol=${symbol}&interval=${interval}&diffandsplits=false&x-client=saleslife`,
      {
        method: "GET",
        headers: {
          accept: "application/json",
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
      }
    );
    if (!response.ok)
      throw new Error(
        `Stock graph data HTTP error! status: ${response.status}`
      );
    return await response.json();
  };

  const handleClientCredentialsSubmit = async ({
    clientId,
    clientSecret,
    tenantId,
    providerId,
  }: {
    clientId: string;
    clientSecret: string;
    tenantId: string;
    providerId: string;
  }) => {
    try {
      const token = localStorage.getItem("authToken");
      const orgId = localStorage.getItem("orgId");
      const response = await fetch(`${API_BASE_URL}/7A1B23C4`, {
        method: "POST",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          providerId,
          orgId,
          clientId,
          clientSecret,
          tenantId,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `HTTP error! status: ${response.status}, message: ${errorText}`
        );
      }

      await fetchIntegrations();
      setSelectedSecondaryItem("details");
      setSelectedProvider(null);
    } catch (error) {
      console.error("Error saving client credentials:", error);
      throw error;
    }
  };

  const saveData = async (graphData: YahooFinanceStockData) => {
    await saveCompany(selectedCompany!, {
      companyData: companyApiResponse,
      companyDataB: companyApiResponseB,
      companyDataC: companyApiResponseC,
      companyDataD: companyApiResponseD,
      companyDataE: companyApiResponseE,
      companyDataF: companyApiResponseF,
      stockGraphData: graphData,
      tickerNewsData: tickerNewsResponse,
      keyPersonnel: companyApiResponseKeyPersonnel,
      peopleYouKnow: companyApiResponsePeopleYouKnow,
    });
  };
  const [tickerNewsResponse, setTickerNewsResponse] =
    useState<YahooFinanceNewsData | null>();
  const [orgChartEmbedUrl, setOrgChartEmbedUrl] = useState<string>("");
  const [showOrgChart, setShowOrgChart] = useState(false);
  const [contactApiResponseKeyPersonnel, setContactApiResponseKeyPersonnel] =
    useState<KeyPersonnelResponse | null>();
  const [manageBattleCards, setManageBattleCards] = useState<BattleCardModel[]>(
    []
  );

  const [managePlaybooks, setManagePlaybooks] = useState<PlaybookModel[]>([]);

  const [manageMeetings, setManageMeetings] = useState<MeetingModel[]>([]);
  const [groups, setGroups] = useState<GroupQuestionModel[]>([]);
  const [allIntegrations, setAllIntegrations] = useState<Integration[]>([]);
  const [installedIntegrations, setInstalledIntegrations] = useState<
    Integration[]
  >([]);
  const [selectedProviderType, setSelectedProviderType] = useState<string>("");
  const [editMode, setEditMode] = useState<boolean>(false);
  const [showAddCompanyForm, setShowAddCompanyForm] = useState(false);

  const [companyApiResponse, setCompanyApiResponse] =
    useState<CompanyApiResponse | null>(null);
  const [contactApiResponse, setContactApiResponse] =
    useState<ContactApiResponse | null>(null);
  const [personalityInsightsApiResponse, setPersonalityInsightsApiResponse] =
    useState<PersonalityInsightsApiResponse | null>(null);
  const [linkedInPostsApiResponse, setLinkedInPostsApiResponse] = useState<
    LinkedInPost[] | null
  >(null);
  // Track G010 error from 74683A13 API to show only Personal Intelligence tab
  const [showOnlyPersonalIntelligence, setShowOnlyPersonalIntelligence] = useState(false);
  // Track whether contact is currently being enriched (from enrichment status API)
  const [isContactEnriched, setIsContactEnriched] = useState(false);
  const [companyApiResponseB, setCompanyApiResponseB] =
    useState<CompanyApiResponseSetB | null>(null);
  const [companyApiResponseC, setCompanyApiResponseC] =
    useState<CompanyApiResponseSetC | null>(null);
  const [companyApiResponseD, setCompanyApiResponseD] =
    useState<CompanyApiResponseSetD | null>(null);
  const [companyApiResponseE, setCompanyApiResponseE] =
    useState<CompanyApiResponseSetE | null>(null);
  const [companyApiResponseF, setCompanyApiResponseF] =
    useState<CompanyApiResponseSetF | null>(null);
  const [earningsCallData, setEarningsCallData] = useState<{
    id: string;
    earnings_call_summary: string[];
    financial_data_analysis: string[];
    stock_performance_overview: string[];
  } | null>(null);
  const [showLogout, setShowLogout] = useState(false);
  const [notification, setNotification] = useState<{
    message: string;
    type: ToastType;
  } | null>(null);
  const [roleFeaturePermissions, setRoleFeaturePermissions] = useState<
    RoleFeatureModel[]
  >([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedSecondaryItem, setSelectedSecondaryItem] =
    useState<string>("details");
  const [selectedItemName, setSelectedItemName] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingRoleAction, setLoadingRoleAction] = useState<string | null>(
    null
  );
  const [isRolesLoading, setIsRolesLoading] = useState(false);
  const [loadingTemplateAction, setLoadingTemplateAction] = useState<
    string | null
  >(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [fetchFeaturesAndPermissionsData, setFetchFeaturesAndPermissionsData] =
    useState<RoleFeatureModel[]>([]);
  const [isPlaybooksLoading, setIsPlaybooksLoading] = useState(false);

  // CRM Auto Sync setting — controls the `new` param in 74683A13 API
  const crmAutoSyncRef = useRef<boolean>(false);

  // When contactApiResponse loads, backfill the enriched name into selectedContact (drives
  // ContactHeader title) and the contacts list (drives the left sidebar item + the synthetic
  // Contact object passed to TabManager, which sets the tab chip title). A contact opened by
  // id only (direct URL / Ask Vivi card) otherwise shows "Contact <uuid>" forever because
  // displayName/firstName/lastName never get populated client-side after enrichment.
  useEffect(() => {
    const data = contactApiResponse?.data;
    if (!data) return;
    const enrichedName =
      `${data.first_name || ""} ${data.last_name || ""}`.trim() || data.display_name || "";
    if (!enrichedName) return;

    // Treat empty, whitespace-only, "no name" (any case/repetition), or legacy "Contact <uuid>" as placeholders
    const isPlaceholderName = (s: string) => {
      const t = (s || "").trim();
      return !t || /^(no\s+name\s*)+$/i.test(t) || /^Contact\s+[0-9a-f-]{8,}$/i.test(t);
    };

    if (isPlaceholderName(selectedContact || "") || selectedContact !== enrichedName) {
      setSelectedContact(enrichedName);
    }

    if (!selectedContactId && !data.id) return;
    setContacts((prev) => {
      let idx = selectedContactId ? prev.findIndex((c) => c.id === selectedContactId) : -1;
      if (idx === -1 && data.id) idx = prev.findIndex((c) => c.id === data.id);
      if (idx === -1) return prev;
      const existing = prev[idx];
      const existingFullName =
        `${existing.firstName || ""} ${existing.lastName || ""}`.trim() || existing.displayName || "";
      const replaceName = isPlaceholderName(existingFullName);
      const nextFirstName = replaceName
        ? data.first_name || existing.firstName || ""
        : existing.firstName || data.first_name || "";
      const nextLastName = replaceName
        ? data.last_name || existing.lastName || ""
        : existing.lastName || data.last_name || "";
      const nextDisplayName = replaceName
        ? data.display_name || enrichedName
        : existing.displayName || data.display_name || enrichedName;
      const nextDesignation =
        existing.designation || data.current_work?.position || data.current_work?.role || "";
      const nextCompanyName =
        existing.companyName || data.current_work?.company_name || "";
      if (
        existing.firstName === nextFirstName &&
        existing.lastName === nextLastName &&
        existing.displayName === nextDisplayName &&
        existing.designation === nextDesignation &&
        existing.companyName === nextCompanyName
      ) {
        return prev;
      }
      const next = [...prev];
      next[idx] = {
        ...existing,
        firstName: nextFirstName,
        lastName: nextLastName,
        displayName: nextDisplayName,
        designation: nextDesignation,
        companyName: nextCompanyName,
      };
      return next;
    });
  }, [contactApiResponse, selectedContactId]);

  useEffect(() => {
    const fetchCrmAutoSync = async () => {
      try {
        const authToken = localStorage.getItem('authToken');
        const response = await fetch(
          `${API_BASE_URL}/2E552B02?settingId=03e93a40-cf15-404b-8786-a4720b27c7b5`,
          {
            method: 'GET',
            headers: {
              'authToken': authToken || '',
              'Content-Type': 'application/json',
            },
          }
        );
        if (response.ok) {
          const data = await response.json();
          const value = data === true || data === 'true' || data === 1 || data === '1' || data?.value === true || data?.value === 'true' || data?.settingValue === true || data?.settingValue === 'true';
          crmAutoSyncRef.current = value;
        }
      } catch (err) {
        console.error('Error fetching CRM Auto Sync setting:', err);
      }
    };
    fetchCrmAutoSync();
  }, []);

  // Fetch team members on mount to determine if current user is a team manager
  useEffect(() => {
    fetchTeamMembers();
  }, []);

  // Refs to track the current contact/company ID being fetched to prevent race conditions
  const currentContactIdRef = useRef<string | null>(null);
  const currentCompanyIdRef = useRef<string | null>(null);

  // Auto-select role from URL params after roles load
  useEffect(() => {
    const urlRoleId = searchParams.get("roleId");
    if (urlRoleId && roles.length > 0 && !selectedRole) {
      const matchedRole = roles.find((r) => r.id === urlRoleId);
      if (matchedRole) {
        setSelectedRole(matchedRole);
        setSelectedSecondaryItem("details");
      }
    }
  }, [roles, searchParams]);

  // Auto-select user from URL params after users load
  useEffect(() => {
    const urlUserId = searchParams.get("userId");
    if (urlUserId && users.length > 0 && !selectedUser) {
      const matchedUser = users.find((u) => u.id === urlUserId);
      if (matchedUser) {
        setSelectedUser(matchedUser);
        setSelectedSecondaryItem("details");
      }
    }
  }, [users, searchParams]);

  // Auto-select team from URL params after teams load
  useEffect(() => {
    const urlTeamId = searchParams.get("id");
    if (urlTeamId && teams.length > 0 && !selectedTeam && selectedMenu === "teams") {
      const matchedTeam = teams.find((t) => t.id === urlTeamId);
      if (matchedTeam) {
        setSelectedTeam(matchedTeam);
        setSelectedSecondaryItem("details");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teams, searchParams, selectedMenu]);

  // Auto-select group from URL params after groups load
  useEffect(() => {
    const urlGroupId = searchParams.get("groupId");
    if (urlGroupId && groups.length > 0 && !selectedGroup && selectedMenu === "knowledge-base-groups") {
      const matchedGroup = groups.find((g) => g.id === urlGroupId);
      if (matchedGroup) {
        setSelectedGroup(matchedGroup);
        setSelectedSecondaryItem("details");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groups, searchParams, selectedMenu]);

  useEffect(() => {
    if (!playbookId) return;
    const pathLower = location.pathname.toLowerCase();
    if (!pathLower.startsWith("/playbooks")) return;
    if (managePlaybooks.length === 0) return;
    if (selectedManagePlaybook?.id === playbookId) return;

    const match = managePlaybooks.find((p) => p.id === playbookId) || null;
    if (!match) return;

    setSelectedManagePlaybook(match);
    setSelectedSecondaryItem("details");
  }, [location.pathname, managePlaybooks, playbookId, selectedManagePlaybook?.id]);

  useEffect(() => {
    if (!battleCardId) return;
    const pathLower = location.pathname.toLowerCase();
    if (!pathLower.startsWith("/battlecards")) return;
    if (manageBattleCards.length === 0) return;
    if (selectedManageBattleCard?.id === battleCardId) return;

    const match = manageBattleCards.find((b) => b.id === battleCardId) || null;
    if (!match) return;

    setSelectedManageBattleCard(match);
    setSelectedSecondaryItem("details");
  }, [battleCardId, location.pathname, manageBattleCards, selectedManageBattleCard?.id]);

  useEffect(() => {
    const init = async () => {
      try {
        // Initialize IndexedDB
        await initDB();
        const token = localStorage.getItem("authToken");
        console.log("token: " + token);
        const isOnboardingDone = localStorage.getItem("isOnboardingDone");
        const isEnrichmentDone = localStorage.getItem("isEnrichmentDone");

        if (!token) {
          navigate("/auth/login");
          return;
        }

        // Check onboarding and enrichment status
        // if (isOnboardingDone === "false") {
        //   navigate("/auth/onboarding");
        //   return;
        // }

        // if (isEnrichmentDone === "false") {
        //   navigate("/auth/welcome");
        //   return;
        // }

        fetchMenuItems();
      } catch (error) {
        console.error("Error initializing:", error);
      }
    };
    init();
  }, [navigate]);

  // WebSocket connection for real-time contact updates
  useEffect(() => {
    const userId = localStorage.getItem("userId");
    
    if (!userId) {
      console.warn("[Dashboard] No userId found, skipping WebSocket connection");
      return;
    }

    console.log("[Dashboard] Starting WebSocket connection for userId:", userId);
    
    // Start WebSocket connection
    webSocketService.startConnection(userId);

    // Handle contact updates from WebSocket
    const handleContactUpdated = (updatedContact: Contact) => {
      console.log("[Dashboard] ContactUpdated event received:", updatedContact);
      
      // Update the contact in the contacts list
      setContacts((prevContacts) => {
        const existingIndex = prevContacts.findIndex((c) => c.id === updatedContact.id);
        
        if (existingIndex !== -1) {
          // Update existing contact
          const newContacts = [...prevContacts];
          newContacts[existingIndex] = { ...newContacts[existingIndex], ...updatedContact };
          console.log("[Dashboard] Updated existing contact in list:", updatedContact.id);
          return newContacts;
        } else {
          // Add new contact to the beginning of the list
          console.log("[Dashboard] Added new contact to list:", updatedContact.id);
          return [updatedContact, ...prevContacts];
        }
      });

      // If this is the currently selected contact, refresh the detail view
      if (selectedContactId === updatedContact.id) {
        console.log("[Dashboard] Refreshing selected contact detail view");
        // Trigger a refresh of the contact detail view
        // The ContactTabularView will automatically refetch when it detects the update
      }
    };

    // Subscribe to contact updates
    webSocketService.onContactUpdated(handleContactUpdated);

    // Only deregister this callback — do NOT call stopConnection() here.
    // The WebSocket is a singleton shared across all consumers; stopping it on
    // every selectedContactId change would kill the connection on every click.
    return () => {
      webSocketService.offContactUpdated(handleContactUpdated);
    };
  }, [selectedContactId]);

  // Sync selectedContactPhone when contacts[] refreshes with fresh API data
  useEffect(() => {
    if (!selectedContactId) return;
    const freshContact = contacts.find((c) => c.id === selectedContactId);
    if (freshContact && freshContact.phone !== undefined) {
      setSelectedContactPhone(freshContact.phone ?? null);
    }
  }, [contacts, selectedContactId]);

  useEffect(() => {
    // Track dashboard page view
    trackEvent("dashboard_page_viewed", {
      initial_menu: initialMenu || "default",
      timestamp: new Date().toISOString(),
    });

    const handleRouteParams = async () => {
      // Check URL path to determine if we're using the new routing structure
      const path = location.pathname;
      const pathLower = path.toLowerCase();
      const isNewCompanyRoute = pathLower.startsWith("/a/") || pathLower.startsWith("/companies/");
      const isMainCompanyRoute = pathLower === "/a" || pathLower === "/companies";
      const isMainContactRoute = pathLower === "/c" || pathLower === "/contacts";
      const isNewContactRoute = pathLower.startsWith("/c/") || pathLower.startsWith("/contacts/");
      const isNewMeetingRoute = pathLower.startsWith("/m/") || pathLower.startsWith("/meetings/");
      const isSuccessRoute = pathLower.startsWith("/s/") || pathLower === "/s" || pathLower.startsWith("/success/") || pathLower === "/success";
      const isSoundBiteRoute = pathLower.startsWith("/sb/") || pathLower === "/sb" || pathLower.startsWith("/soundbites/") || pathLower === "/soundbites";
      const isDealRoute = pathLower.startsWith("/d/") || pathLower === "/d" || pathLower.startsWith("/deals/") || pathLower === "/deals";
      const isEmailTemplatesRoute = pathLower.startsWith("/emailtemplates") || pathLower.startsWith("/email-templates");
      const isPlaybooksRoute = pathLower.startsWith("/playbooks");
      const isBattleCardsRoute = pathLower.startsWith("/battlecards");
      const isManageBattleCardsRoute = pathLower.startsWith("/managebattlecards");
      const isIcpRoute = pathLower === "/icp" || pathLower.startsWith("/icp/");
      const isDashboardsRoute = pathLower === "/dashboards" || pathLower.startsWith("/dashboards/");

      // Check for search parameter in URL
      const queryParams = new URLSearchParams(location.search);
      const searchParam = queryParams.get("search");
      const orgDomainParam = queryParams.get("domain");

      if (searchParam) {
        console.log(
          `Dashboard - Found search parameter in URL: ${searchParam}`
        );

        // Only set search value for the appropriate page
        if (companyId || isNewCompanyRoute) {
          // Set search value for companies page
          setCompaniesSearchValue(searchParam);
          setCompaniesIsSearching(true);
        } else if (contactId || isNewContactRoute) {
          // For contacts, we'll handle the search in the contact-specific section below
          // to avoid duplicate search triggers
        }
      }

      if (isMainCompanyRoute) {
        console.log("isMainCompanyRoute", isMainCompanyRoute);
        // Set the menu to companies but clear any selected company
        setSelectedMenu("companies");
        // Clear selected company data to show "No tabs open"
        setSelectedCompany(null);
        setSelectedCompanyObject(null);
        setSelectedCompanyDomain(null);
        setSelectedCompanyId(null);
        setSelectedSecondaryItem(null);
        setCompanyApiResponse(null);
        setCompanyApiResponseB(null);
        setCompanyApiResponseC(null);
        setCompanyApiResponseD(null);
        setCompanyApiResponseE(null);
        setCompanyApiResponseF(null);
        setCompanyApiResponseKeyPersonnel(null);
        setCompanyApiResponsePeopleYouKnow(null);
        setStockGraphApiResponse(null);
        setTickerNewsResponse(null);
        // Fetch companies to populate the list
        fetchCompanies();
        console.log("Cleared company data for main companies route");
      } else if (companyId || isNewCompanyRoute) {
        // Set the menu to companies
        setSelectedMenu("companies");
        const normalizedSegments = pathLower.split("/");
        const id = isNewCompanyRoute ? normalizedSegments[2] : companyId;

        // If the company ID in the URL is the same as the currently selected company,
        // this is likely just a tab change (e.g., /a/{id}/financialintelligence).
        // In that case, avoid re-fetching company detail APIs.
        if (selectedCompanyId === id && companyApiResponse) {
          // Ensure menu state is correct and exit early without fetching
          setSelectedMenu("companies");
          return;
        }

        // First try to find the company in the existing companies state
        // This prevents race conditions during rapid clicking
        let company = companies.find((c) => c.id === id);


        // If not found in current state, fetch fresh data and try again
        if (!company) {
          console.log(`Company ${id} not found in current state, fetching fresh data...`);
          const fetchedCompanies = await fetchCompanies(1, true);
          const companiesList = Array.isArray(fetchedCompanies)
            ? fetchedCompanies
            : companies;
          company = companiesList.find((c) => c.id === id);
        }
        if (company) {
          setSelectedCompany(company.name);
          setSelectedCompanyObject(company);
          // Safely parse domain from website or domain field
          const website = company.website || company.domain || "";
          let parsedDomain = website;
          if (website) {
            try {
              if (website.includes("www.")) {
                const afterWww = website.split("www.")[1] || website;
                parsedDomain = afterWww.split("/")[0];
              } else if (website.includes("://")) {
                parsedDomain = website.split("://")[1].split("/")[0];
              } else {
                parsedDomain = website.split("/")[0];
              }
            } catch (err) {
              console.error("Error parsing company domain:", err);
              parsedDomain = website;
            }
          }
          setSelectedCompanyDomain(parsedDomain);
          console.log("company domain", parsedDomain);
          setSelectedCompanyId(company.id);
          setSelectedSecondaryItem(company.website);
          fetchCompanyData(company.website, company.id, isNewCompanyRoute, true);
          console.log("company website", company.website);
        } else if (orgDomainParam) {
          // Fallback: use domain passed in query (e.g. from Deals org chart card)
          const fallbackWebsite = orgDomainParam;
          let parsedDomain = fallbackWebsite;
          if (fallbackWebsite) {
            try {
              if (fallbackWebsite.includes("www.")) {
                const afterWww = fallbackWebsite.split("www.")[1] || fallbackWebsite;
                parsedDomain = afterWww.split("/")[0];
              } else if (fallbackWebsite.includes("://")) {
                parsedDomain = fallbackWebsite.split("://")[1].split("/")[0];
              } else {
                parsedDomain = fallbackWebsite.split("/")[0];
              }
            } catch (err) {
              console.error("Error parsing fallback company domain:", err);
              parsedDomain = fallbackWebsite;
            }
          }

          const fallbackCompany = {
            id,
            name: parsedDomain || "Company",
            website: fallbackWebsite,
            domain: parsedDomain,
          } as Company;

          setSelectedCompany(fallbackCompany.name);
          setSelectedCompanyObject(fallbackCompany);
          setSelectedCompanyDomain(parsedDomain);
          console.log("fallback company domain from query", parsedDomain);
          setSelectedCompanyId(id || null);
          setSelectedSecondaryItem(fallbackWebsite);
          if (id) {
            fetchCompanyData(fallbackWebsite, id, isNewCompanyRoute, true);
          }
        } else {
          // Company not found even after fresh fetch - this should rarely happen when clicking from list
          // This might occur if:
          // 1. Company was deleted by another user
          // 2. User doesn't have permission to view this company
          // 3. There's a pagination issue (company is on a different page)
          console.warn(`Company ${id} not found even after fresh fetch. This is unexpected when clicking from list view.`);


          // Reset state but don't show error toast during rapid navigation
          console.log(`All attempts to find company ${id} failed, resetting state`);
          setSelectedCompany(null);
          setSelectedCompanyId(null);
          setSelectedCompanyObject(null);
          setSelectedSecondaryItem(null);
        }
      } else if (isMainContactRoute) {
        // Clear contact state when navigating to base /c route (mirrors isMainCompanyRoute pattern)
        setSelectedMenu("contacts");
        setSelectedContact(null);
        setSelectedContactId(null);
        setSelectedContactEmail(null);
        setSelectedContactPhone(null);
        setSelectedSecondaryItem(null);
      } else if (contactId || isNewContactRoute) {
        // Prevent contact reset effects from clearing state while we hydrate data
        skipContactsResetRef.current = true;
        // Set the menu to contacts
        setSelectedMenu("contacts");

        // Get the ID from either the old or new route structure
        const id = isNewContactRoute ? pathLower.split("/")[2] : contactId;

        // Clear stale data immediately when switching to a different contact so the
        // previous contact's content isn't shown while waiting for fetchContacts/fetchContactData.
        // NOTE: Do NOT update currentContactIdRef here — fetchContactData manages the ref
        // internally. Updating it early causes the fetch guard below to evaluate false and
        // suppresses the fetchContactData call entirely.
        if (currentContactIdRef.current !== id) {
          setContactApiResponse(null);
          setPersonalityInsightsApiResponse(null);
          setContactApiResponseKeyPersonnel(null);
          setLinkedInPostsApiResponse(null);
          setLoading(true);
          // Open the contact tab immediately so the skeleton shows while we fetch data.
          // Without this, selectedContactId stays null until after the async fetchContacts
          // call completes (1–3 s), causing a blank screen instead of a skeleton.
          setSelectedContactId(id);
          setSelectedSecondaryItem(id);
          // Use navigate state for immediate name display (e.g. from Ask Vivi People card)
          const navContactState = location.state as { name?: string | null; email?: string | null } | null;
          if (navContactState?.name) {
            setSelectedContact(navContactState.name);
          } else {
            // If the contact is already in the loaded list (e.g. tab switch or back-navigation),
            // set the name immediately so the tab chip is never blank.
            const existingContact = contacts.find((c) => c.id === id);
            if (existingContact) {
              setSelectedContact(
                existingContact.displayName ||
                [existingContact.firstName, existingContact.lastName].filter(Boolean).join(" ")
              );
            }
          }
        }

        // First try to find the contact in the existing contacts state
        // This prevents race conditions during rapid clicking
        let contact = contacts.find((c) => c.id === id);

        // If not found in current state, fetch fresh data and try again
        if (!contact) {
          console.log(`Contact ${id} not found in current state, fetching fresh data...`);
          const fetchedContacts = await fetchContacts(1, true);
          const contactsList = Array.isArray(fetchedContacts)
            ? fetchedContacts
            : contacts;
          contact = contactsList.find((c) => c.id === id);
        }

        // If still not found after page 1, search across more pages using F4012DB6 API
        // This handles direct URL navigation when contact is on a different page
        if (!contact) {
          console.log(`Contact ${id} not found on page 1, searching across pages using F4012DB6 API...`);
          const token = localStorage.getItem("authToken");

          // Try fetching up to 10 pages to find the contact
          for (let page = 2; page <= 10 && !contact; page++) {
            try {
              const memberParam1134 = contactsMemberUserIdsRef.current.length > 0 ? `&memberUserIds=${contactsMemberUserIdsRef.current.join(",")}` : "";
              const url = `${API_BASE_URL}/${GetContactsPaginated}?page=${page}&pageSize=${contactsPageSize}&filter=${contactsFilter}${contactsRoleFilterId && currentUserRoleId ? `&filterId=${encodeURIComponent(contactsRoleFilterId)}&roleId=${encodeURIComponent(currentUserRoleId)}` : ""}${memberParam1134}`;
              console.log(`Dashboard - Searching page ${page} for contact ${id}`);

              const response = await fetch(url, {
                method: "GET",
                headers: {
                  authToken: token || "",
                  "Content-Type": "application/json",
                },
              });

              if (response.ok) {
                const data = await response.json();
                let contactsArray: Contact[] = [];

                if (Array.isArray(data)) {
                  contactsArray = data;
                } else if (data?.Contacts && Array.isArray(data.Contacts)) {
                  contactsArray = data.Contacts;
                } else if (data?.contacts && Array.isArray(data.contacts)) {
                  contactsArray = data.contacts;
                }

                contact = contactsArray.find((c: Contact) => c.id === id);

                if (contact) {
                  console.log(`Dashboard - Found contact ${id} on page ${page}`);
                  // Add to contacts list for future reference
                  setContacts((prev) => {
                    if (!prev.some((c) => c.id === contact!.id)) {
                      return [...prev, contact!];
                    }
                    return prev;
                  });
                }

                // Check if there are more pages
                const hasMore = data?.HasMore === true || data?.hasMore === true || contactsArray.length === contactsPageSize;
                if (!hasMore) {
                  console.log(`Dashboard - No more pages to search, stopping at page ${page}`);
                  break;
                }
              } else {
                console.log(`Dashboard - Failed to fetch page ${page}, stopping search`);
                break;
              }
            } catch (error) {
              console.error(`Dashboard - Error fetching page ${page}:`, error);
              break;
            }
          }
        }

        // Set the selected contact ID regardless of whether we found the contact
        // This ensures the ContactView knows which contact to display
        setSelectedContactId(id);
        setSelectedContactEmail(contact?.email);
        setSelectedContactPhone(contact?.phone);
        setSelectedSecondaryItem(id);

        // If we have a search parameter, set it in the search bar and trigger search
        // But only if we don't already have a contact from the URL
        if (searchParam && !contact) {
          console.log(
            `Dashboard - Setting search parameter for contacts: ${searchParam}`
          );
          // Set the search value and let the search happen through the normal flow
          setContactsSearchValue(searchParam);
          setContactsIsSearching(true);
          // Don't call handleContactSearchChange directly as it will be handled by the effect
        }

        if (contact) {
          // Contact found in our list, use it directly
          setSelectedContact(
            contact.displayName ||
            [contact.firstName, contact.lastName].filter(Boolean).join(" ")
          );
          setSelectedContactEmail(contact.email);
          setSelectedContactPhone(contact.phone);
          // Only fetch if this is a different contact than what's already loaded.
          // Tab switches update location.pathname but keep the same contact ID,
          // so we skip the API call to avoid re-triggering 74683A13 unnecessarily.
          if (currentContactIdRef.current !== contact.id) {
            fetchContactData(contact, false);
          }

          // If we have a search parameter and need to show search results,
          // fetch contacts only after setting up the contact view
          if (searchParam) {
            // Now fetch the contacts with the search query (only once)
            fetchContacts(1, true);
          }
        } else {
          // Contact not found even after searching multiple pages
          // This might occur if:
          // 1. Contact was deleted by another user
          // 2. User doesn't have permission to view this contact
          // 3. Contact ID is invalid
          // 4. Contact came from Ask Vivi agenda API (not in CRM paginated list)
          console.warn(`Contact ${id} not found after searching multiple pages.`);

          // Check if navigate state carries email/linkedIn (e.g. from Ask Vivi People card)
          const locationContactState = location.state as { email?: string | null; linkedIn?: string | null } | null;
          const fallbackEmail = locationContactState?.email ?? null;
          const fallbackLinkedIn = locationContactState?.linkedIn ?? null;

          if (fallbackEmail || fallbackLinkedIn) {
            // We have enough contact data to attempt loading — build minimal object
            console.log(`Using location.state fallback for contact ${id}: email=${fallbackEmail}, linkedIn=${fallbackLinkedIn}`);
            const minimalContact = {
              id: id!,
              firstName: '',
              lastName: '',
              displayName: '',
              email: fallbackEmail || '',
              linkedin: fallbackLinkedIn || '',
              designation: '',
              isActive: true,
              userId: '',
              orgId: '',
              createdDate: '',
              modifiedDate: '',
            } as Contact;
            setSelectedContactId(id!);
            setSelectedSecondaryItem(id!);
            fetchContactData(minimalContact, false);
          } else {
            // Contact not in paginated list but ID is valid — don't reset state.
            // First try IndexedDB cache (populated on previous visits) to recover email/linkedin
            // so fetchContactData can make the enrichment API call.
            console.log(`Contact ${id} not in paginated list, checking IndexedDB cache`);
            const cachedContact = await getContactObject(id!);
            if (cachedContact && (cachedContact.email || cachedContact.linkedin)) {
              console.log(`Found contact ${id} in IndexedDB cache, fetching contact data`);
              setSelectedContact(
                cachedContact.displayName ||
                [cachedContact.firstName, cachedContact.lastName].filter(Boolean).join(" ")
              );
              setSelectedContactEmail(cachedContact.email);
              setSelectedContactPhone(cachedContact.phone);
              fetchContactData(cachedContact, false);
            } else {
              // No cached data — attempt direct ID-based fetch (B49DF23F, or minimalContact fallback)
              console.log(`Contact ${id} not in cache, attempting fetchContactById`);
              await fetchContactById(id!, undefined, undefined, undefined);
            }
          }
        }
      } else if (meetingId || isNewMeetingRoute) {
        console.log("Dashboard - Handling meeting route");

        // Set the menu to meetings
        setSelectedMenu("meetings");
        setIsMeetingListCollapsed(false);

        // Get the ID from either the old or new route structure
        let id = isNewMeetingRoute ? pathLower.split("/")[2] : meetingId;

        // If we're on the /m route without an ID, check localStorage for the last viewed meeting ID
        if (!id && path === "/m") {
          const lastViewedMeetingId = localStorage.getItem(
            "lastViewedMeetingId"
          );
          if (lastViewedMeetingId) {
            console.log(
              `Dashboard - Retrieved meeting ID from localStorage: ${lastViewedMeetingId}`
            );
            // Redirect to the proper meeting page
            navigate(`/m/${lastViewedMeetingId}`);
            return; // Exit early since we're redirecting
          }
        }

        console.log(`Dashboard - Meeting ID from route: ${id}`);

        // Ensure the meetingId is a valid GUID
        if (id && (/^\d+$/.test(id) || !id.includes("-"))) {
          // Convert to a valid GUID format if it's numeric
          const originalId = id;
          id = crypto.randomUUID();
          console.log(
            `Dashboard - Converting numeric ID ${originalId} to GUID: ${id}`
          );
        }

        // Set the menu to meetings
        setSelectedMenu("meetings");

        // Check if we already have this meeting in state
        const existingMeeting = manageMeetings.find((m) => m.id === id);
        if (existingMeeting) {
          console.log(
            `Dashboard - Found existing meeting: ${existingMeeting.subject}`
          );
          setSelectedManageMeeting(existingMeeting);
          setSelectedSecondaryItem("details");
          // Make sure the details panel is visible
          // setShowDetailsPanel(true) // Commented out to fix back navigation issue;
        } else if (manageMeetings.length === 0) {
          // Only fetch meetings if we don't have any yet
          console.log(`Dashboard - No meetings in state, fetching meetings`);
          await fetchMeetings();
          const meeting = manageMeetings.find((m) => m.id === id);
          if (meeting) {
            console.log(
              `Dashboard - Found meeting after fetch: ${meeting.subject}`
            );
            setSelectedManageMeeting(meeting);
            setSelectedSecondaryItem("details");
            // Make sure the details panel is visible
            // setShowDetailsPanel(true) // Commented out to fix back navigation issue;
          } else {
            console.log(
              `Dashboard - Meeting not found after fetch, will let MeetingDetail handle it`
            );
            // Even if we don't find the meeting, set selectedSecondaryItem to "details"
            // so that MeetingDetail knows it should display the meeting
            setSelectedSecondaryItem("details");
            // Make sure the details panel is visible
            // setShowDetailsPanel(true) // Commented out to fix back navigation issue;
          }
        } else {
          console.log(
            `Dashboard - Have meetings but not this one, will let MeetingDetail handle it`
          );
          // Even if we don't find the meeting, set selectedSecondaryItem to "details"
          // so that MeetingDetail knows it should display the meeting
          setSelectedSecondaryItem("details");
          // Make sure the details panel is visible
          // setShowDetailsPanel(true) // Commented out to fix back navigation issue;
        }
        // If we have meetings but not this specific one, the MeetingDetail component
        // will handle fetching the specific meeting data

        // Handle nested meeting routes such as /m/:meetingId/c/:contactId
        if (pathLower.startsWith("/m/")) {
          const pathSegments = path.split("/").filter(Boolean);
          const nestedType = pathSegments[2];
          const nestedId = pathSegments[3];

          if (nestedType?.toLowerCase() === "c" && nestedId) {
            console.log(
              `Dashboard - Handling nested meeting contact route for contact ${nestedId}`
            );

            // Prevent contact reset effects from clearing state while we hydrate data
            skipContactsResetRef.current = true;

            const existingContact = contacts.find((c) => c.id === nestedId);

            if (existingContact) {
              setSelectedContact(
                `${existingContact.firstName} ${existingContact.lastName}`.trim()
              );
              setSelectedContactId(existingContact.id);
              setSelectedContactEmail(existingContact.email);
              setSelectedContactPhone(existingContact.phone);

              // Force refresh to ensure APIs run even if we already have cached data
              fetchContactData(existingContact, true);
            } else {
              // Contact not in in-memory list — try all available sources for name/email/linkedin
              setSelectedContactId(nestedId);
              try {
                // 1. Try localStorage metadata (saved by TabManager when tab was first opened)
                let metaName = '';
                let metaEmail = '';
                let metaLinkedin = '';
                try {
                  const stored = localStorage.getItem(`contactMeta:${nestedId}`);
                  if (stored) {
                    const meta = JSON.parse(stored);
                    metaName = meta.name || '';
                    metaEmail = meta.email || '';
                    metaLinkedin = meta.linkedin || '';
                  }
                } catch { /* ignore */ }

                // 2. Try the contact API cache (has full enriched data)
                const cached = await getContactApiCache(nestedId);
                const cachedData = cached?.data?.contactApiData?.data;

                // Build best contact from available sources
                const resolvedContact: Contact = {
                  id: nestedId,
                  firstName: cachedData?.first_name || (metaName.split(' ')[0] ?? ''),
                  lastName: cachedData?.last_name || (metaName.split(' ').slice(1).join(' ') ?? ''),
                  displayName: cachedData?.display_name || metaName || '',
                  email: cachedData?.email || metaEmail || '',
                  designation: cachedData?.current_work?.title || '',
                  linkedin: cachedData?.linkedin_url || metaLinkedin || '',
                  isActive: true,
                  userId: localStorage.getItem("userId") || "",
                  orgId: localStorage.getItem("orgId") || "",
                  createdDate: new Date().toISOString(),
                  modifiedDate: new Date().toISOString(),
                };

                const resolvedName = `${resolvedContact.firstName} ${resolvedContact.lastName}`.trim() || resolvedContact.displayName || metaName;
                if (resolvedName) setSelectedContact(resolvedName);
                if (resolvedContact.email) setSelectedContactEmail(resolvedContact.email);

                // If we have email or linkedin, fetch enrichment data
                if (resolvedContact.email || resolvedContact.linkedin) {
                  fetchContactData(resolvedContact, true);
                } else {
                  await fetchContactById(nestedId, undefined, undefined, undefined, {
                    skipNavigation: true,
                    refreshData: true,
                  });
                }
              } catch {
                await fetchContactById(nestedId, undefined, undefined, undefined, {
                  skipNavigation: true,
                  refreshData: true,
                });
              }
            }
          }
        }
      } else if (isSoundBiteRoute) {
        // Handle SoundBite route
        setSelectedMenu("soundbites");

        // If we have a specific SoundBite ID in the URL
        const soundBiteId = path.startsWith("/sb/")
          ? path.split("/sb/")[1]
          : null;
        if (soundBiteId) {
          // Fetch the specific sound bite and set it as selected
          // This would be implemented when we have a specific sound bite API
          console.log(`Dashboard - Loading sound bite with ID: ${soundBiteId}`);
        }
      } else if (isSuccessRoute) {
        console.log("Dashboard - Handling success stories route");

        // Set the menu to success
        setSelectedMenu("success");

        // Get the success ID from the route if available
        const successId = path.startsWith("/s/") ? path.split("/")[2] : null;
        console.log(
          `Dashboard - Success ID from route: ${successId || "none"}`
        );

        // Only fetch success stories if they haven't been loaded yet or if we're on the main success page
        if (successes.length === 0 || path === "/s") {
          fetchSuccesses(successId);
        } else if (successId) {
          // If we already have successes loaded and we're navigating to a specific success,
          // just find and select it from the existing data instead of making another API call
          const success = successes.find((s) => s.id === successId);
          if (success) {
            setSelectedSuccess(success);
            setSelectedSecondaryItem("details");
          } else {
            // Only fetch if we can't find the requested success in our current data
            fetchSuccesses(successId);
          }
        }
      } else if (isDealRoute) {
        console.log("Dashboard - Handling deal route");

        // Set the menu to deals
        setSelectedMenu("deals");
        setSelectedDashboard(null);

        // Get the deal ID from the route if available (case-insensitive check)
        const dealIdFromPath = pathLower.startsWith("/d/") ? path.split("/")[2] : null;
        console.log(`Dashboard - Deal ID from route: ${dealIdFromPath || "none"}`);

        // If we have a deal ID, fetch and set it
        if (dealIdFromPath) {
          // Check if we already have this deal in state
          const existingDeal = deals.find((d) => d.id === dealIdFromPath);

          if (existingDeal) {
            console.log(`Dashboard - Found existing deal: ${existingDeal.name}`);
            setSelectedDeal(existingDeal);
            setSelectedDealId(dealIdFromPath);
            setSelectedSecondaryItem(dealIdFromPath);
          } else {
            // Fetch the deal if not in the current list
            console.log(`Dashboard - Fetching deal with ID: ${dealIdFromPath}`);
            await fetchDealById(dealIdFromPath);
          }
        } else if (pathLower === "/d" || pathLower === "/deals") {
          // On the main deals page without a specific deal, clear selection
          console.log("Dashboard - On main deals page, clearing selection");
          console.log("Dashboard - Current selectedDeal before clear:", selectedDeal);
          setSelectedDeal(null);
          setSelectedDealId(null);
          setSelectedSecondaryItem(null);
          console.log("Dashboard - Cleared deal selection");

          // Fetch deals list if not already loaded
          if (deals.length === 0) {
            await fetchDeals();
          }
        }
      } else if (isEmailTemplatesRoute) {
        setSelectedMenu("email-templates");

        if (emailTemplateId) {
          // Email templates are managed inside EmailTemplateManager; force details mode via URL.
          setSelectedSecondaryItem("details");
        } else {
          // Main email templates page without a specific template.
          setSelectedSecondaryItem(null);
        }
      } else if (isPlaybooksRoute) {
        setSelectedMenu("playbooks");

        if (playbookId) {
          const existingPlaybook = managePlaybooks.find((p) => p.id === playbookId) || null;
          if (existingPlaybook) {
            setSelectedManagePlaybook(existingPlaybook);
            setSelectedSecondaryItem("details");
          } else {
            // Ensure detail view is shown; list will be fetched by the existing menu effect.
            setSelectedManagePlaybook(null);
            setSelectedSecondaryItem("details");
          }
        } else {
          // Main playbooks page without selection.
          setSelectedManagePlaybook(null);
          setSelectedSecondaryItem(null);
        }
      } else if (isBattleCardsRoute) {
        setSelectedMenu("battle-cards");

        if (battleCardId) {
          const existingBattleCard = manageBattleCards.find((b) => b.id === battleCardId) || null;
          if (existingBattleCard) {
            setSelectedManageBattleCard(existingBattleCard);
            setSelectedSecondaryItem("details");
          } else {
            setSelectedManageBattleCard(null);
            setSelectedSecondaryItem("details");
          }
        } else {
          setSelectedManageBattleCard(null);
          setSelectedSecondaryItem(null);
        }
      } else if (isManageBattleCardsRoute) {
        setSelectedMenu("manage-battle-cards");

        if (battleCardId) {
          const existingBattleCard = manageBattleCards.find((b) => b.id === battleCardId) || null;
          if (existingBattleCard) {
            setSelectedManageBattleCard(existingBattleCard);
            setSelectedSecondaryItem("details");
          } else {
            setSelectedManageBattleCard(null);
            setSelectedSecondaryItem("details");
          }
        } else {
          setSelectedManageBattleCard(null);
          setSelectedSecondaryItem(null);
        }
      } else if (isIcpRoute) {
        setSelectedMenu("icps");
      } else if (isDashboardsRoute) {
        setSelectedMenu("dashboards");
      }
    };

    // Only run this effect once when the component mounts
    handleRouteParams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    companyId,
    contactId,
    emailTemplateId,
    playbookId,
    battleCardId,
    meetingId,
    location.pathname,
    location.search,
    navigate,
  ]);

  useEffect(() => {
    // Set the selected menu based on the URL path
    const path = location.pathname;
    const pathLower = path.toLowerCase();

    if (pathLower.startsWith("/myintegrations")) {
      setSelectedMenu("my-integrations");
    } else if (pathLower.startsWith("/integrations")) {
      setSelectedMenu("integrations");
    } else if (
      pathLower.startsWith("/contacts") ||
      pathLower === "/c" ||
      pathLower.startsWith("/c/")
    ) {
      setSelectedMenu("contacts");
    } else if (
      pathLower.startsWith("/companies") ||
      pathLower === "/a" ||
      pathLower.startsWith("/a/")
    ) {
      setSelectedMenu("companies");
    } else if (pathLower.startsWith("/dms") || pathLower.startsWith("/dms")) {
      // Ensure DM templates route selects the correct menu
      setSelectedMenu("dms");
    } else if (pathLower.startsWith("/emailtemplates") || pathLower.startsWith("/email-templates")) {
      setSelectedMenu("email-templates");
    } else if (pathLower.startsWith("/playbooks")) {
      // Ensure playbooks route selects the correct menu
      setSelectedMenu("playbooks");
    } else if (pathLower === "/deals" || pathLower === "/d" || pathLower.startsWith("/d/") || pathLower.startsWith("/deals/")) {
      setSelectedMenu("deals");
    } else if (pathLower.startsWith("/meetings") || pathLower === "/m" || pathLower.startsWith("/m/")) {
      setSelectedMenu("meetings");
    } else if (pathLower.startsWith("/success") || pathLower === "/s" || pathLower.startsWith("/s/")) {
      setSelectedMenu("success");
    } else if (pathLower.startsWith("/soundbites") || pathLower === "/sb" || pathLower.startsWith("/sb/")) {
      setSelectedMenu("soundbites");
    } else if (pathLower.startsWith("/my-files")) {
      setSelectedMenu("my-files");
    } else if (pathLower.startsWith("/content-manager")) {
      setSelectedMenu("content-manager");
    } else if (pathLower.startsWith("/roles")) {
      setSelectedMenu("roles");
    } else if (pathLower.startsWith("/handover")) {
      setSelectedMenu("handover");
    } else if (pathLower.startsWith("/users")) {
      setSelectedMenu("users");
    } else if (pathLower.startsWith("/customers")) {
      setSelectedMenu("customers");
    } else if (pathLower.startsWith("/knowledgebase")) {
      setSelectedMenu("knowledge-base");
    } else if (pathLower.startsWith("/groups")) {
      setSelectedMenu("knowledge-base-groups");
    } else if (pathLower.startsWith("/battlecards")) {
      setSelectedMenu("battle-cards");
    } else if (pathLower.startsWith("/managebattlecards")) {
      setSelectedMenu("manage-battle-cards");
    } else if (pathLower.startsWith("/battlecardtemplates")) {
      setSelectedMenu("battle-card-template");
    } else if (pathLower.startsWith("/dms")) {
      setSelectedMenu("dms");
    } else if (pathLower.startsWith("/reports")) {
      setSelectedMenu("reports");
    } else if (pathLower.startsWith("/dashboard")) {
      setSelectedMenu("dashboard");
    } else if (pathLower.startsWith("/vivi")) {
      setSelectedMenu("vivi");
    } else if (pathLower.startsWith("/prompts")) {
      setSelectedMenu("prompts");
    } else if (pathLower === "/icp" || pathLower.startsWith("/icp/")) {
      setSelectedMenu("icps");
    }
  }, [location.pathname]);

  useEffect(() => {
    const pathLower = location.pathname.toLowerCase();
    const isCompaniesRoute =
      pathLower.startsWith("/companies") ||
      pathLower === "/a" ||
      pathLower.startsWith("/a/");
    const isContactsRoute =
      pathLower.startsWith("/contacts") ||
      pathLower === "/c" ||
      pathLower.startsWith("/c/");

    if (isCompaniesRoute) {
      setSelectedMenu("companies");
      return;
    }

    if (isContactsRoute) {
      setSelectedMenu("contacts");
    }
  }, [location.pathname]);

  // We'll add the selectContact event listener after fetchContactById is defined

  useEffect(() => {
    if (selectedMenu === "companies") {
      fetchCompanies();
    } else if (selectedMenu === "knowledge-base-groups") {
      fetchGroups();
    } else if (selectedMenu === "knowledge-base") {
      fetchKnowledgeGroups();
    } else if (selectedMenu === "battle-card-template") {
      fetchBattleCardTemplates();
    } else if (selectedMenu === "manage-battle-cards") {
      fetchBattleCardTemplates();
      fetchManageBattleCards();
    } else if (selectedMenu === "battle-cards") {
      fetchManageBattleCards();
    } else if (selectedMenu === "playbooks") {
      fetchPlaybooks();
    } else if (selectedMenu === "meetings") {
      fetchPlaybooks();
      // Only fetch meetings if we don't already have them
      // This prevents the API call when clicking on a meeting list item
      if (manageMeetings.length === 0) {
        fetchMeetings();
      }
      // Ensure MeetingList is expanded by default when meetings menu is selected
      setIsMeetingListCollapsed(false);
    } else if (selectedMenu === "roles" || selectedMenu === "handover") {
      fetchRoles();
      fetchFeaturesAndPermissions();
    } else if (selectedMenu === "users") {
      fetchRoles();
      fetchUsers();
    } else if (selectedMenu === "customers") {
      fetchCustomers();
    } else if (selectedMenu === "integrations") {
      fetchIntegrations();
    } else if (selectedMenu === "my-integrations") {
      fetchIntegrations();
    } else if (selectedMenu === "contacts") {
      fetchContacts();
    } else if (selectedMenu === "actions") {
      fetchActions();
    } else if (selectedMenu === "prompts") {
      // For prompts, we don't need to fetch anything yet as we're using mock data
      // In a real implementation, you would fetch prompts from an API
      setSelectedSecondaryItem(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMenu, manageMeetings.length]);

  useEffect(() => {
    const fetchData = async () => {
      const permissions = await fetchFeaturesAndPermissions();
      setFetchFeaturesAndPermissionsData(permissions);
    };
    fetchData();
  }, []);

  // Listen for URL changes (browser back/forward buttons)
  useEffect(() => {
    console.log(`Dashboard - Location changed: ${location.pathname}`);
    console.log("Dashboard - Location state:", location.state);

    // Handle meeting routes when URL changes
    if (location.pathname === "/m" || location.pathname.startsWith("/m/")) {
      // Define a proper type for location state
      type LocationState = { previousMeetingId?: string } | null;
      const locationState = location.state as LocationState;

      let meetingIdFromPath = location.pathname.startsWith("/m/")
        ? location.pathname.split("/")[2]
        : locationState?.previousMeetingId;

      console.log(
        `Dashboard - Detected meeting route with ID: ${meetingIdFromPath}`
      );

      // If we're at /m without an ID but have a previousMeetingId in state, redirect to full path
      if (location.pathname === "/m" && meetingIdFromPath) {
        console.log(
          `Dashboard - Redirecting from /m to /m/${meetingIdFromPath}`
        );
        navigate(`/m/${meetingIdFromPath}`, { replace: true });
        return;
      }

      // If we still don't have a valid meeting ID, we can't proceed
      if (!meetingIdFromPath) {
        console.error("Dashboard - No meeting ID found in path or state");
        return;
      }

      // Ensure the meetingId is a valid GUID
      if (/^\d+$/.test(meetingIdFromPath) || !meetingIdFromPath.includes("-")) {
        // Convert to a valid GUID format if it's numeric
        const originalId = meetingIdFromPath;
        meetingIdFromPath = crypto.randomUUID();
        console.log(
          `Dashboard - Converting numeric ID ${originalId} to GUID: ${meetingIdFromPath}`
        );
      }

      // Set the menu to meetings
      setSelectedMenu("meetings");

      // Check if we already have this meeting in state
      const existingMeeting = manageMeetings.find(
        (m) => m.id === meetingIdFromPath
      );
      if (existingMeeting) {
        console.log(
          `Dashboard - Found existing meeting for ID: ${meetingIdFromPath}`
        );
        setSelectedManageMeeting(existingMeeting);
      } else if (selectedManageMeeting?.id !== meetingIdFromPath) {
        console.log(
          `Dashboard - No existing meeting found for ID: ${meetingIdFromPath}, clearing selection`
        );
        // Clear the selected meeting so MeetingDetail will fetch the new one
        setSelectedManageMeeting(null);

        // If we have meetings loaded, refresh them to find the meeting
        if (manageMeetings.length > 0) {
          fetchMeetings();
        }
      }

      // Always set selectedSecondaryItem to "details" for meeting routes
      setSelectedSecondaryItem("details");

      // Don't automatically open the details panel when navigating back
      // Let the user control when to open it
      // // setShowDetailsPanel(true) // Commented out to fix back navigation issue; // Commented out to fix back navigation issue
    }
  }, [location, manageMeetings, selectedManageMeeting?.id, navigate]);

  const fetchSuccesses = async (
    successIdParam?: string,
    page: number = 1,
    resetList: boolean = true
  ) => {
    setIsSuccessesLoading(true);
    try {
      // Call the HubSpotExporter API to get success entries with pagination
      const response = await fetch(
        `${API_BASE_URL}/api/${API_ENDPOINTS.GET_SUCCESS_ENTRIES}?page=${page}&pageSize=${successesPageSize}`,
        {
          method: "GET",
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to fetch success entries: ${response.status} ${response.statusText}`
        );
      }

      const responseData = await response.json();

      if (!responseData.success) {
        throw new Error(
          responseData.message || "Failed to fetch success entries"
        );
      }

      // The API now returns success entries in data.successEntries and pagination info in a pagination object
      const successEntriesData = responseData.data?.successEntries || [];
      const pagination = responseData.pagination || {
        totalCount: 0,
        hasNextPage: false,
      };

      // Transform the API response into SuccessModel format
      const successEntries: SuccessModel[] = successEntriesData.map(
        (entry: SuccessEntry) => {
          // Process tags if they exist
          const tags =
            entry.successTags?.map((tag) => {
              // Generate random colors if not provided
              const defaultFColor = tag.tagType?.fColor || "#ffffff";
              const defaultBColor = tag.tagType?.bColor || COLORS.STATUS.INFO;

              return {
                id: tag.tag || tag.id,
                name: tag.tag || tag.id,
                type: tag.tagType?.name || "Tag",
                tagTypeId: tag.tagTypeId, // Preserve the tagTypeId for edit API
                fColor: defaultFColor,
                bColor: defaultBColor,
              };
            }) || [];

          // Create the success model with headings
          return {
            id: entry.id,
            name: entry.dealName,
            description: entry.dealDescription || "",
            isActive: true, // Default to active
            headings: [], // Empty array for headings since we're removing sections
            createdAt: entry.createdDate || new Date().toISOString(),
            updatedAt: entry.modifiedDate || new Date().toISOString(),
            companyName: entry.companyName || "Unknown Company",
            IndustryId: entry.industryId || "Not specified",
            whatWasBuilt: entry.whatWasBuilt || "",
            whatWasAchieved: entry.whatWasAchived || "", // Note the typo in the API field name
            wonOn: entry.wonOn || "",
            dealStatus: entry.dealStatus || "",
            contactNames: entry.contactNames || "",
            tags: tags,
            amount:
              entry.amount !== undefined ? String(entry.amount) : undefined,
          };
        }
      );

      // Update total count from pagination
      setSuccessesTotalCount(pagination.totalCount || 0);

      // Update has more flag from pagination
      setSuccessesHasMore(pagination.hasNextPage || false);

      // Update the successes state based on whether we're resetting or appending
      if (resetList) {
        setSuccesses(successEntries);
      } else {
        setSuccesses((prev) => [...prev, ...successEntries]);
      }

      // Update the current page
      setSuccessesPage(page);

      // Check for successId in URL params
      if (successIdParam && successEntries.length > 0) {
        const success = successEntries.find((s) => s.id === successIdParam);
        if (success) {
          setSelectedSuccess(success);
          setSelectedSecondaryItem("details");
        }
      }
    } catch (error) {
      console.error("Error fetching success stories:", error);
      toast({
        description: "Failed to load success stories",
        variant: "destructive",
      });
    } finally {
      setIsSuccessesLoading(false);
    }
  };

  const loadMoreSuccesses = () => {
    if (!isSuccessesLoading && successesHasMore) {
      if (successesIsSearching) {
        // If searching, use the search API with the next page
        const token = localStorage.getItem("authToken");
        const url = `${API_BASE_URL}/9A8C431B?searchTerm=${encodeURIComponent(successesSearchValue)}`;


        console.log(`[loadMoreSuccesses] Loading more search results: ${url}`);
        setIsSuccessesLoading(true);


        fetch(url, {
          method: "GET",
          headers: {
            authToken: token || "",
            "Content-Type": "application/json",
          },
        })
          .then((response) => {
            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
          })
          .then((data) => {
            console.log("[loadMoreSuccesses] Search API response:", data);
            console.log("[loadMoreSuccesses] Response type:", typeof data);
            console.log("[loadMoreSuccesses] Is array?", Array.isArray(data));




            let successesArray: SuccessModel[] = [];

            successesArray = data;


            // Process the search response


            // Append new successes to existing ones
            setSuccesses((prev) => [...prev, ...successesArray]);
            setSuccessesPage(successesPage + 1);
          })
          .catch((error) => {
            console.error("Dashboard - Error loading more search results:", error);
            setSuccessesHasMore(false);
          })
          .finally(() => {
            setIsSuccessesLoading(false);
          });
      } else {
        // If not searching, use the regular fetch function
        fetchSuccesses(undefined, successesPage + 1, false);
      }
    }
  };


  const handleSuccessSearchChange = (value: string) => {
    console.log(`[handleSuccessSearchChange] Called with value: "${value}"`);

    // Clear any existing timeout
    if (successesSearchTimeoutRef.current) {
      console.log("[handleSuccessSearchChange] Clearing existing timeout");
      window.clearTimeout(successesSearchTimeoutRef.current);
    }

    // Update the search value
    setSuccessesSearchValue(value);

    // If search is cleared, reset to normal fetch mode
    if (!value.trim()) {
      // Reset all search-related state
      setSuccessesIsSearching(false);
      setSuccessesPage(1);
      setSuccessesHasMore(true);


      // Fetch regular successes
      fetchSuccesses(undefined, 1, true);
      return;
    }

    // Set searching flag
    setSuccessesIsSearching(true);
    setSuccessesPage(1); // Reset to first page when searching
    setIsSuccessesLoading(true);

    // Debounce the search API call
    successesSearchTimeoutRef.current = window.setTimeout(() => {
      // Use the search API endpoint
      const token = localStorage.getItem("authToken");
      const url = `${API_BASE_URL}/9A8C431B?searchTerm=${encodeURIComponent(value)}`;


      console.log(`[handleSuccessSearchChange] Calling search API: ${url}`);


      fetch(url, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return response.json();
        })
        .then((data) => {
          console.log("[handleSuccessSearchChange] Search API response:", data);
          console.log("[handleSuccessSearchChange] Response type:", typeof data);
          console.log("[handleSuccessSearchChange] Is array?", Array.isArray(data));


          let successesArray: SuccessModel[] = [];


          // Map the API response to the SuccessModel format
          successesArray = data.map((item: SuccessModel & { successTags?: Array<{ id: string; tag: string }> }) => ({
            ...item,
            name: item.dealName || item.name, // Ensure name is set from dealName if available
            // Map successTags to tags if needed
            tags: item.successTags?.map((tag: SuccessTag) => ({
              id: tag.id,
              name: tag.tag,
              type: tag.tagType?.name || 'Unknown',
              tagTypeId: tag.tagTypeId,
              fColor: tag.tagType?.fColor,
              bColor: tag.tagType?.bColor
            })) || []
          }));

          // Replace successes completely, don't append
          setSuccesses(successesArray);
        })
        .catch((error) => {
          console.error("Dashboard - Error searching successes:", error);
          setSuccesses([]);
        })
        .finally(() => {
          setIsSuccessesLoading(false);
        });
    }, 500); // 500ms debounce
  };

  const handleRefreshSuccesses = async () => {
    try {
      console.log("handleRefreshSuccesses called");
      setIsSuccessesLoading(true);

      // First call the refresh endpoint to trigger data refresh on the server
      const refreshUrl = `${API_BASE_URL}/E5327CCD?pageSize=10&pageNumber=1`;
      console.log("Making refresh API call to:", refreshUrl);
      const refreshResponse = await fetch(refreshUrl, {
        method: "GET",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
      });

      if (!refreshResponse.ok) {
        const errorMsg = `Failed to refresh success stories: ${refreshResponse.status} ${refreshResponse.statusText}`;
        console.error(errorMsg);
        throw new Error(errorMsg);
      }

      // const refreshResponseData = await refreshResponse.json();

      // if (!refreshResponseData.success) {
      //   throw new Error(refreshResponseData.message || 'Failed to refresh success stories');
      // }

      // console.log('Refresh API call successful, now fetching updated success entries');

      // After successful refresh, fetch the updated success entries using the standard endpoint
      await fetchSuccesses(undefined, 1, true);

      // If there was a selected success, try to find it in the updated data
      if (selectedSuccess) {
        const refreshedSelected = successes.find(
          (s) => s.id === selectedSuccess.id
        );
        if (!refreshedSelected) {
          // If the selected success is no longer in the data, clear the selection
          setSelectedSuccess(null);
          setSelectedSecondaryItem(null);
          navigate("/s");
        }
      }

    } catch (error) {
      console.error("Error refreshing success stories:", error);
      toast({
        description: "Failed to refresh success stories",
        variant: "destructive",
      });
    } finally {
      setIsSuccessesLoading(false);
    }
  };

  const toggleDetailsPanel = (playbook?: PlaybookModel) => {
    const newDetailsState = !showDetailsPanel;
    setShowDetailsPanel(newDetailsState);

    // If we're in the meetings menu, handle the MeetingList collapse/expand
    if (selectedMenu === "meetings") {
      // Keep the meeting list expanded regardless of details panel state
      // Only expand the list if it's currently collapsed and we're closing the panel
      if (!newDetailsState && isMeetingListCollapsed) {
        // Closing panel and list is collapsed - expand it
        setIsMeetingListCollapsed(false);
      }
      // Remove the auto-collapse behavior when opening the panel
    }

    if (playbook) {
      setSelectedPlaybook(playbook);
    }
  };

  const toggleCompanyDetailsPanel = () => {
    setShowCompanyDetailsPanel(!showCompanyDetailsPanel);
  };

  const toggleContactDetailsPanel = () => {
    const newDetailsState = !showContactDetailsPanel;
    setShowContactDetailsPanel(newDetailsState);

    // If opening the detail panel, automatically collapse the contact list
    if (newDetailsState) {
      setIsContactListCollapsed(true);
    }

    // Log for debugging
    console.log("Toggle contact details panel:", {
      newDetailsState,
      selectedContact,
      selectedContactId,
      contactApiResponse: contactApiResponse?.data
        ? "Available"
        : "Not available",
      isContactListCollapsed: newDetailsState ? true : isContactListCollapsed,
    });

    // If we're opening the details panel and have a selected contact but no ID, try to find it
    if (newDetailsState && selectedContact && !selectedContactId) {
      const contact = contacts.find(
        (c) => c.firstName + " " + c.lastName === selectedContact
      );
      if (contact && contact.id) {
        console.log(
          `Setting selectedContactId to ${contact.id} for ${selectedContact}`
        );
        setSelectedContactId(contact.id);
        setSelectedContactEmail(contact.email);
        setSelectedContactPhone(contact.phone);
      }
    }

    // If we're opening the details panel, make sure the contact list is visible when we close it later
    if (newDetailsState && isContactListCollapsed) {
      // Remember that the list was collapsed before opening details panel
      localStorage.setItem("contactListWasCollapsed", "true");
    } else if (!newDetailsState) {
      // When closing the details panel, restore the previous collapsed state
      const wasCollapsed =
        localStorage.getItem("contactListWasCollapsed") === "true";
      setIsContactListCollapsed(wasCollapsed);
      // Clean up storage
      localStorage.removeItem("contactListWasCollapsed");
    }
  };

  // Handle clicks on deals from various places in the UI
  const handleDealClick = useCallback(
    (dealIdOrObject: string | Deal) => {
      // Clear any active dashboard when clicking a specific deal
      setSelectedDashboard(null);
      
      // Handle either a deal ID string or a Deal object
      const dealId =
        typeof dealIdOrObject === "string" ? dealIdOrObject : dealIdOrObject.id;

      // Navigate to the deal URL - this will trigger the route handler
      navigate(`/d/${dealId}`);
    },
    [navigate]
  );

  const handleDashboardClick = useCallback((dashboardId: string) => {
    setSelectedDashboard(dashboardId);
    setSelectedDeal(null);
    setSelectedDealId(null);
    setSelectedSecondaryItem(null);
    // If it's deal-workspace, we might want to stay on the current deal if one is selected,
    // but the user's request suggests it's a separate tab.
  }, []);

  const toggleContactList = () => {
    setIsContactListCollapsed(!isContactListCollapsed);
  };

  const handleGroupClick = (group: GroupQuestionModel) => {
    setSelectedGroup(group);
    setSelectedSecondaryItem("details");
    // Persist group ID in URL for refresh resilience
    const params = new URLSearchParams(searchParams);
    params.set("groupId", group.id);
    setSearchParams(params, { replace: true });
  };

  const handleCustomerClick = async (customer: GetCustomerModel) => {
    setSelectedSecondaryItem("details");
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/B7E24A91/${customer.id}`, {
        headers: { authToken: token || "" },
      });
      if (response.ok) {
        const data = await response.json();
        setSelectedCustomer(data);
      } else {
        setSelectedCustomer(customer);
      }
    } catch (error) {
      console.error("Error fetching customer details:", error);
      setSelectedCustomer(customer);
    }
  };

  const handleUserClick = (user: User) => {
    setSelectedUser(user);
    setSelectedSecondaryItem("details");

    // Sync userId to URL
    if (user.id) {
      const params = new URLSearchParams(searchParams);
      params.set("userId", user.id);
      setSearchParams(params, { replace: true });
    }
  };

  // Function to fetch deals with pagination support
  const fetchDeals = useCallback(
    async (pageNum: number = 1, isInitialLoad: boolean = true) => {

      // Prevent multiple simultaneous calls (use ref to avoid stale closure)
      if (dealsIsLoadingRef.current) {
        console.log('Deals already loading, skipping duplicate call');
        return;
      }

      // If a previous attempt failed, avoid retrying repeatedly
      if (dealsFetchFailed) {
        console.warn('Previous deals fetch failed; skipping further calls to /368E0B86');
        return;
      }

      // CRITICAL: Lock ref and state BEFORE the first await so the IntersectionObserver
      // cannot fire and queue additional pages while the cache/API call is in flight.
      dealsIsLoadingRef.current = true;
      setDealsIsLoading(true);
      if (dealsSearchValue) setDealsIsSearching(true);

      const searchQuery = dealsSearchValue || undefined;

      // STEP 1: Check cache first
      let cachedData: any = null;

      try {
        cachedData = await getDealListCache(pageNum, searchQuery);
        if (cachedData && cachedData.deals.length > 0) {
          console.log(`[fetchDeals] Found cached data for page ${pageNum}, ${cachedData.deals.length} deals`);

          if (isInitialLoad) {
            setDeals(cachedData.deals);
          } else {
            setDeals((prevDeals) => [...prevDeals, ...cachedData.deals]);
          }
          setDealsHasMore(cachedData.hasMore);
        }
      } catch (cacheError) {
        console.log('[fetchDeals] Cache check failed, proceeding with API call:', cacheError);
      }

      try {
        // Get the auth token from localStorage
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
          console.error("No auth token found");
          return;
        }

        const dealsMemberParam = dealsMemberUserIdsRef.current.length > 0 ? `&memberUserIds=${dealsMemberUserIdsRef.current.join(",")}` : "";
        const apiUrl = `${API_BASE_URL}/368E0B86?page=${pageNum}&pageSize=250&filter=alphabetical${dealsMemberParam}`;
        const searchUrl = dealsSearchValue
          ? `${apiUrl}&search=${encodeURIComponent(dealsSearchValue)}`
          : apiUrl;

        const response = await fetch(searchUrl, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            authToken: authToken,
          },
        });

        if (!response.ok) {
          if (!cachedData) {
            throw new Error(`Error fetching deals: ${response.status}`);
          }
          console.log('[fetchDeals] API failed but using cached data');
          return;
        }

        const data = await response.json();
        console.log("Fetched deals response:", data);

        const crmProviderId = data.crmProviderId || '';
        const dealsArray = (data.deals || []).map((d: any) => ({
          ...d,
          providerid: d.providerid || crmProviderId,
        }));
        // When a search is active, never paginate beyond page 1 — the first 20
        // matching results are sufficient and avoids flooding the API with one
        // request per page until the entire deal list is exhausted.
        const hasMoreDeals = dealsSearchValue ? false : (data.hasMore || false);

        // STEP 2: Update state with fresh data
        if (isInitialLoad) {
          setDeals(dealsArray);
        } else {
          setDeals((prevDeals) => [...prevDeals, ...dealsArray]);
        }
        setDealsHasMore(hasMoreDeals);

        // STEP 3: Update cache
        try {
          await saveDealListCache(pageNum, dealsArray, hasMoreDeals, searchQuery);
          await enforceLRU('deal_cache', 200);
          console.log(`[fetchDeals] Updated cache for page ${pageNum}`);
        } catch (cacheError) {
          console.error('[fetchDeals] Failed to update cache:', cacheError);
        }

        await trackEvent("deals_fetched", {
          page: "Dashboard",
          element: "DealsFetched",
          pageAction: "Loaded",
          count: data.deals?.length || 0,
          totalCount: data.totalCount || 0,
        });
      } catch (error) {
        console.error("Error fetching deals:", error);
        if (!cachedData) {
          setDealsFetchFailed(true);
          setDealsHasMore(false);
        }
      } finally {
        dealsIsLoadingRef.current = false;
        setDealsIsLoading(false);
        setDealsIsSearching(false);
      }
    },
    [dealsSearchValue, toast, dealsFetchFailed, dealsMemberUserIds]
  );

  // Function to load more deals (pagination)
  const loadMoreDeals = useCallback(() => {
    if (dealsIsLoadingRef.current) return; // ref check is synchronous — catches in-flight loads before state updates
    if (dealsIsLoading || !dealsHasMore) return;
    if (dealsFetchFailed) return; // avoid loading more if the API previously failed

    // Calculate the next page number based on current deals count
    const nextPage = Math.floor(deals.length / 20) + 1;
    fetchDeals(nextPage, false);
  }, [deals.length, dealsIsLoading, dealsHasMore, dealsFetchFailed, fetchDeals]);

  // Handle deals member filter change
  const handleDealsMemberFilterChange = (ids: string[]) => {
    dealsMemberUserIdsRef.current = ids;
    setDealsMemberUserIds(ids);
    setDeals([]);
    fetchDeals(1, true);
  };

  // Function to handle adding a new deal
  const handleAddDeal = useCallback(
    async (dealData: Omit<Deal, "id">) => {
      try {
        setDealsIsLoading(true);

        // Get the auth token from localStorage
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
          console.error("No auth token found");
          return;
        }

        // Using the correct API endpoint format for creating deals
        const response = await fetch(`${API_BASE_URL}/29E47320?${getAppVersionParam()}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authToken: authToken,
          },
          body: JSON.stringify(dealData),
        });

        if (!response.ok) {
          throw new Error(`Error creating deal: ${response.status}`);
        }

        const newDeal = await response.json();

        // Add the new deal to the state
        setDeals((prevDeals) => [newDeal, ...prevDeals]);

        // Show success message
        toast({
          description: "Deal created successfully",
          variant: "default",
        });

        // Track the event
        await trackEvent("deal_created", {
          page: "Dashboard",
          element: "DealCreated",
          pageAction: "Created",
          dealName: dealData.name,
        });

        return newDeal;
      } catch (error) {
        console.error("Error creating deal:", error);
        toast({
          description: "Failed to create deal. Please try again.",
          variant: "destructive",
        });
      } finally {
        setDealsIsLoading(false);
      }
    },
    [toast]
  );

  // Function to fetch deal data by ID
  const fetchDealById = useCallback(
    async (dealId: string) => {
      try {
        // Get the auth token from localStorage
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
          console.error("No auth token found");
          return;
        }

        const response = await fetch(`${API_BASE_URL}/59FB2AB1?id=${dealId}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            authToken: authToken,
          },
        });

        if (!response.ok) {
          throw new Error(`Error fetching deal: ${response.status}`);
        }

        const deal = await response.json();

        // Set the current deal ID
        currentDealIdRef.current = deal.id;

        // Update state with the fetched deal
        setSelectedDeal(deal);
        setSelectedDealId(deal.id);

        // Fetch additional deal data if needed
        // Use the local fetchDealData function to avoid circular dependency
        const fetchAdditionalData = async (deal: Deal) => {
          try {
            // Get the auth token from localStorage
            const authToken = localStorage.getItem("authToken");
            if (!authToken) {
              console.error("No auth token found");
              return;
            }

            // Example: Fetch related contacts, companies, etc.
            console.log(`Fetching additional data for deal: ${deal.id}`);

            // Track the event
            await trackEvent("deal_data_fetched", {
              page: "Dashboard",
              element: "DealDataFetched",
              pageAction: "Loaded",
              dealId: deal.id,
              dealName: deal.name,
            });
          } catch (error) {
            console.error("Error fetching deal data:", error);
          }
        };

        fetchAdditionalData(deal);

        return deal;
      } catch (error) {
        console.error("Error fetching deal by ID:", error);
        toast({
          description: "Failed to load deal details. Please try again.",
          variant: "destructive",
        });
      }
    },
    [toast]
  );

  // Load deals when the component mounts or when the selected menu changes to "deals"
  // Using a ref to prevent repeated API calls
  const dealsLoadedRef = useRef(false);

  useEffect(() => {
    const isDealsTab = selectedMenu === "deals" || selectedMenu === "dashboards" || selectedMenu === "dashboard";
    if (isDealsTab && !dealsLoadedRef.current) {
      fetchDeals();
      dealsLoadedRef.current = true;
    } else if (!isDealsTab) {
      // Reset the ref when menu changes away from deals
      dealsLoadedRef.current = false;
    }
  }, [selectedMenu, fetchDeals]);

  // Debounce search: reset to page 1 when search value changes
  useEffect(() => {
    if (selectedMenu !== "deals") return;
    // Skip on initial mount (empty string)
    const timer = setTimeout(() => {
      setDeals([]);
      // Don't set hasMore=true when searching — fetchDeals will set it to false
      // for search results, preventing the IntersectionObserver from firing extra pages
      setDealsHasMore(!dealsSearchValue);
      setDealsFetchFailed(false);
      dealsIsLoadingRef.current = false;
      fetchDeals(1, true);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dealsSearchValue]);

  const handleAddContactFromPersonnel = async (person: Personnel) => {
    // Track contact creation from personnel
    trackEvent("contact_creation_from_personnel", {
      person_name: person.name,
      timestamp: new Date().toISOString(),
    });
    try {
      setLoading(true);
      // Create contact object from personnel data
      const newContact: Contact = {
        id: crypto.randomUUID(),
        firstName: person.name.split(" ")[0],
        lastName: person.name.split(" ").slice(1).join(" "),
        displayName: person.name,
        email: person.email, // Will need to be filled in by user
        designation: person.title,
        linkedin: person.linked_in,
        isActive: true,
        userId: "", // Will be set by backend
        orgId: "", // Will be set by backend
        createdDate: new Date().toISOString(),
        modifiedDate: new Date().toISOString(),
      };

      const response = await fetch(`${API_BASE_URL}/${CreateContact}?${getAppVersionParam()}`, {
        method: "POST",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: newContact.id,
          firstName: newContact.firstName,
          lastName: newContact.lastName,
          email: newContact.email,
          designation: newContact.designation,
          linkedin: newContact.linkedin,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create contact");
      }

      // const responseData = await response.json();
      // Refresh contacts list
      await fetchContacts(1, true);

      // Show success toast notification
      toast({
        title: "Success",
        description: `Added ${person.name} as a contact`,
        variant: "default",
      });
    } catch (error) {
      console.error("Error adding contact:", error);
      toast({
        title: "Error",
        description: `Failed to add contact: ${error instanceof Error ? error.message : "Unknown error"
          }`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProviderTypeClick = (providerType: string) => {
    setSelectedProviderType(providerType);
    setSelectedSecondaryItem("details");
  };

  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(
    null
  );

  const handleInstallIntegration = async (provider: Provider) => {
    if (provider.authType === 1) {
      try {
        const token = localStorage.getItem("authToken");
        const response = await fetch(
          `${API_BASE_URL}/F47F7540?providerId=${provider.id}`,
          {
            method: "GET",
            headers: {
              authToken: token || "",
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `HTTP error! status: ${response.status}, message: ${errorText}`
          );
        }

        let data = await response.text();


        // Determine environment based on current domain
        const hostname = window.location.hostname;
        let environment = "production"; // default
        if (hostname.includes("staging.saleslife.ai")) {
          environment = "staging";
        } else if (hostname.includes("develop.saleslife.ai")) {
          environment = "development";
        } else if (hostname.includes("web.saleslife.ai")) {
          environment = "prod";
        } else if (hostname.includes("localhost")) {
        } else if (hostname.includes("localhost")) {
          environment = "development";
        }


        data += "&state=" + localStorage.getItem("orgId") || "";
        data += "_" + localStorage.getItem("userId") || "";
        data += "_" + environment;
        console.log("data url: " + data);
        if (data) {
          // Open the OAuth URL in a new window
          const width = 600;
          const height = 700;
          const left = window.screen.width / 2 - width / 2;
          const top = window.screen.height / 2 - height / 2;
          const oauthWindow = window.open(
            data,
            "oauth-window",
            `width=${width},height=${height},left=${left},top=${top}`
          );

          // Set up an interval to check if the window was closed
          if (oauthWindow) {
            const checkWindowClosed = setInterval(() => {
              if (oauthWindow.closed) {
                clearInterval(checkWindowClosed);
                // Refresh integrations when the OAuth window is closed
                fetchIntegrations();
              }
            }, 1000);
          }
        }
      } catch (error) {
        console.error("Error initiating OAuth flow:", error);
      }
    } else if (provider.authType === 3) {
      setSelectedProvider(provider);
      setSelectedSecondaryItem("clientCredentials");
      setEditMode(false);
    } else {
      setSelectedProvider(provider);
      setSelectedSecondaryItem("details");
      setEditMode(false);
    }
  };

  const handleApiKeyInstall = (provider: Provider) => {
    setSelectedProvider(provider);
    setSelectedSecondaryItem("apiToken");
    setEditMode(false);
  };

  // Open the installed integration's detail view from settings icon
  const handleEditIntegration = (provider: Provider) => {
    setSelectedProvider(provider);
    setSelectedSecondaryItem("myIntegrationDetail");
    setEditMode(true);
  };

  // Relogin from detail view
  const handleReloginIntegration = (provider: Provider) => {
    if (provider.authType === 4) {
      // API Key flow
      handleApiKeyInstall(provider);
    } else if (provider.authType === 3) {
      // Client credentials flow
      setSelectedProvider(provider);
      setSelectedSecondaryItem("clientCredentials");
      setEditMode(true);
    } else if (provider.authType === 2) {
      // File upload flow
      setSelectedProvider(provider);
      setSelectedSecondaryItem("details");
      setEditMode(true);
    } else {
      // OAuth or default install flow
      handleInstallIntegration(provider);
    }
  };

  // Remove/disconnect from detail view
  const handleRemoveIntegration = async (userProviderId: string) => {
    try {
      // Show success message and refresh the integrations list
      toast({
        title: "Integration removed",
        description: "The integration has been successfully removed.",
        variant: "default",
      });


      // Refresh the integrations list to reflect the changes
      await fetchIntegrations();


      // Navigate back to the integrations list
      setSelectedProvider(null);
      setSelectedSecondaryItem("details");
      setEditMode(false);
    } catch (error) {
      console.error('Error in handleRemoveIntegration:', error);
      toast({
        title: "Error",
        description: "Failed to remove integration. Please try again.",
        variant: "destructive",
      });
    }
  };


  // const handleBackToIntegrations = () => {
  //   setSelectedSecondaryItem("details");
  //   setSelectedProvider(null);
  // };

  const handleApiKeySubmit = async (apiKey: string, providerId: string) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/3D1F9913`, {
        method: "POST",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          providerId,
          apiKey,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `HTTP error! status: ${response.status}, message: ${errorText}`
        );
      }

      const data = await response.json();
      if (data.url) {
        // Open the OAuth URL in a new window
        const width = 600;
        const height = 700;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;
        const oauthWindow = window.open(
          data.url,
          "oauth-window",
          `width=${width},height=${height},left=${left},top=${top}`
        );

        // Set up an interval to check if the window was closed
        if (oauthWindow) {
          const checkWindowClosed = setInterval(() => {
            if (oauthWindow.closed) {
              clearInterval(checkWindowClosed);
              // Refresh integrations when the OAuth window is closed
              fetchIntegrations();
            }
          }, 1000);
        }
      } else {
        // If no URL is returned, it means the API key was accepted directly
        // Refresh the integrations list first
        await fetchIntegrations();


        // Show success toast
        toast({
          title: 'Success',
          description: 'API key saved successfully',
          variant: 'default',
        });


        // Navigate back to integrations list
        setSelectedSecondaryItem('details');
        setSelectedProvider(null);
      }
    } catch (error) {
      console.error("Error initiating OAuth flow:", error);
    }
  };

  const handleFileUpload = async (file: File) => {
    // TODO: Implement file upload
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("providerId", selectedProvider?.id || "");

      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/CFDAF79E`, {
        method: "POST",
        headers: { authToken: token || "" },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `HTTP error! status: ${response.status}, message: ${errorText}`
        );
      }
      setSelectedProvider(null);

      // Refresh integrations after successful file upload
      fetchIntegrations();
    } catch (error) {
      console.error("Error uploading file:", error);
    }
  };

  const handleBackToIntegrations = async () => {
    // Reset UI state first for immediate feedback
    setSelectedProvider(null);
    setSelectedSecondaryItem("details");
    setEditMode(false);


    // Refresh integrations in the background
    try {
      await fetchIntegrations();
    } catch (error) {
      console.error("Error refreshing integrations:", error);
      // Still continue with navigation even if refresh fails
    }
  };

  const handleBattleCardTemplateClick = (
    battleCardTemplate: BattleCardTemplateModel
  ) => {
    setSelectedBattleCardTemplate(battleCardTemplate);

    // Navigate to BattleCardTemplateView for viewing template details
    setSelectedSecondaryItem("details");
  };

  const handleManageBattleCardClick = (battleCard: BattleCardModel) => {
    // Track battle card selection
    trackEvent("battle_card_selected", {
      battle_card_id: battleCard.id,
      battle_card_title: battleCard.compititorName || "Untitled",
      timestamp: new Date().toISOString(),
    });

    setSelectedManageBattleCard(battleCard);
    setSelectedSecondaryItem("details");

    const currentPath = location.pathname.toLowerCase();
    const isManageView =
      selectedMenu === "manage-battle-cards" || currentPath.startsWith("/managebattlecards");

    if (isManageView) {
      const targetPath = `/managebattlecards/${battleCard.id}`;
      if (currentPath !== targetPath.toLowerCase()) {
        navigate(targetPath, { replace: currentPath.startsWith("/managebattlecards/") });
      }
      return;
    }

    // Keep the URL in sync with the selected battle card for read-only view
    navigate(`/battlecards/${battleCard.id}`);
  };

  const handleManagePlaybookClick = (playbook: PlaybookModel) => {
    // Track playbook selection
    trackEvent("playbook_selected", {
      playbook_id: playbook.id,
      playbook_name: playbook.name,
      timestamp: new Date().toISOString(),
    });

    setSelectedManagePlaybook(playbook);
    setSelectedSecondaryItem("details");

    // Keep the URL in sync with the selected playbook
    navigate(`/playbooks/${playbook.id}`);
  };

  const handleManageMeetingClick = (meeting: MeetingModel) => {
    // Track meeting selection
    trackEvent("meeting_selected", {
      meeting_id: meeting.id,
      meeting_name: meeting.subject,
      timestamp: new Date().toISOString(),
    });

    setSelectedManageMeeting(meeting);
    setSelectedSecondaryItem("details");

    // Track meeting selection
    trackEvent("meeting_selected", {
      meeting_id: meeting.id,
      meeting_name: meeting.subject,
      attendee_count: meeting.attendees?.length || 0,
    });
  };

  const handleKnowledgeGroupClick = (group: KnowledgeGroupQuestionModel) => {
    // Track knowledge group selection
    trackEvent("knowledge_group_selected", {
      group_id: group.groupId,
      group_name: group.name,
      question_count: group.questions?.length || 0,
      timestamp: new Date().toISOString(),
    });

    setSelectedKnowledgeGroup(group);

    // Navigate to KnowledgeDetailView for viewing group details
    setSelectedSecondaryItem("details");
  };

  const handleEditGroup = (group: GroupQuestionModel) => {
    setSelectedGroup(group);
    // Navigate to GroupView for editing
    setSelectedSecondaryItem("edit");
  };

  const handleEditCustomer = (customer: GetCustomerModel) => {
    setSelectedCustomer(customer);
    // Navigate to CustomerView for editing
    setSelectedSecondaryItem("edit");
  };

  const handleDeleteCustomer = async (customerId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/8A984CCC/${customerId}`, {
        method: "DELETE",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to delete customer: ${response.status}`);
      }

      // Remove the deleted customer from state
      setCustomers((prevCustomers) =>
        prevCustomers.filter((customer) => customer.id !== customerId)
      );

      // If the deleted customer was selected, clear the selection
      if (selectedCustomer?.id === customerId) {
        setSelectedCustomer(null);
        setSelectedSecondaryItem(null);
      }

      // Show success notification
      toast({
        title: "Success",
        description: "Customer deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting customer:", error);
      toast({
        title: "Error",
        description: "Failed to delete customer",
        variant: "destructive",
      });
    }
  };



  const handleEditUser = async (userData: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    linkedin?: string;
    canAccess: boolean;
    roles: { roleId: string }[];
  }) => {
    // If not in edit mode yet, switch to edit mode for the selected user
    if (selectedSecondaryItem !== "edit") {
      const userToEdit = users.find((u) => u.id === userData.id);
      if (userToEdit) {
        setSelectedUser(userToEdit);
        setSelectedSecondaryItem("edit");
        // Sync userId to URL
        const params = new URLSearchParams(searchParams);
        params.set("userId", userData.id);
        setSearchParams(params, { replace: true });
      }
      return;
    }

    // Perform update when already in edit mode
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/E3E78B55/${userData.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          authToken: token || "",
        },
        body: JSON.stringify({
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          linkedin: userData.linkedin,
          canAccess: userData.canAccess,
          roleList: userData.roles,
        }),
      });
      if (!response.ok) {
        throw new Error(`Failed to update user: ${response.status}`);
      }
      // Close the edit form and refresh users
      setSelectedSecondaryItem(null);
      // Optional: immediate UI optimism can be applied here if needed
      fetchUsers();
      toast({ title: "Success", description: "User updated successfully" });
    } catch (error) {
      console.error("Error updating user:", error);
      toast({
        title: "Error",
        description: "Failed to update user",
        variant: "destructive",
      });
    }
  };

  const handleEditBattleCardTemplate = (
    battleCardTemplate: BattleCardTemplateModel
  ) => {
    setSelectedBattleCardTemplate(battleCardTemplate);
    // Navigate to BattleCardTemplateView for editing
    setSelectedSecondaryItem("edit");
  };

  const handleEditManageBattleCard = (battleCard: BattleCardModel) => {
    setSelectedManageBattleCard(battleCard);
    setSelectedSecondaryItem("edit");
  };

  const handleEditManagePlaybook = (playbook: PlaybookModel) => {
    setSelectedManagePlaybook(playbook);
    setSelectedSecondaryItem("edit");
  };

  const handleEditKnowledgeGroup = (group: KnowledgeGroupQuestionModel) => {
    setSelectedKnowledgeGroup(group);
    // Navigate to KnowledgeView for editing
    setSelectedSecondaryItem("edit");
  };

  // Refs to track last selected contact and company to prevent duplicate processing
  const lastSelectedContactRef = useRef<string | null>(null);
  const lastSelectedCompanyRef = useRef<string | null>(null);
  const contactSelectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const companySelectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMenuItemClick = async (itemName: string) => {
    setSelectedSecondaryItem(itemName);
    if (selectedMenu === "Integrations" && itemName === "All Integrations") {
      await fetchIntegrations();
    } else if (selectedMenu === "Users") {
      switch (itemName) {
        case "All Users":
          //  await fetchUsersAndGroups();
          await fetchRoles();
          await fetchFeaturesAndPermissions();
          break;
        case "Roles":
          await fetchRoles();
          await fetchFeatures();
          await fetchFeaturesAndPermissions();
          break;
        case "Features":
          await fetchFeatures();
          break;
        case "Permissions":
          break;
        default:
          break;
      }
    } else if (selectedMenu === "companies") {
      // Track the most recent company click
      const mostRecentCompanyId = itemName;


      // Clear any pending company selection timeout to prioritize the most recent click
      if (companySelectionTimeoutRef.current) {
        clearTimeout(companySelectionTimeoutRef.current);
      }


      // Always process the click, even if it's the same company
      // This ensures data is loaded when clicking on the last clicked item


      // Process the company selection after a short delay
      companySelectionTimeoutRef.current = setTimeout(() => {
        // Only process if this is still the most recent click
        if (mostRecentCompanyId === itemName) {
          console.log(`Processing company selection for: ${itemName}`);


          const company = companies.find((c) => c.id === itemName);
          console.log("company", company);


          // Check if company exists and has valid properties
          if (company) {
            // Ensure company has an id before proceeding
            const companyId = company.id;
            console.log("company id", companyId);

            if (companyId) {
              // Update URL to reflect the selected company using the canonical route structure
              navigate(`/a/${companyId}`);

              // Reset previous company data
              setCompanyApiResponse(null);
              setCompanyApiResponseB(null);
              setCompanyApiResponseC(null);
              setCompanyApiResponseD(null);
              setCompanyApiResponseE(null);
              setCompanyApiResponseF(null);

              // Set company information
              setSelectedCompany(company.name || "Unknown Company");
              setSelectedCompanyObject(company);
              console.log("company name", company.name);

              // Handle website domain extraction safely
              const website = company.website || company.domain || "";
              let domain = website;

              if (website) {
                try {
                  // Try to extract domain safely
                  if (website.includes("www.")) {
                    const afterWww = website.split("www.")[1] || website;
                    domain = afterWww.split("/")[0];
                  } else if (website.includes("://")) {
                    domain = website.split("://")[1].split("/")[0];
                  } else {
                    domain = website.split("/")[0];
                  }
                } catch (error) {
                  console.error("Error parsing domain:", error);
                  domain = website;
                }
              }

              setSelectedCompanyDomain(domain);
              console.log("company domain", domain);
              setSelectedCompanyId(companyId);

              // Fetch company data if website is available - force refresh for selected companies
              if (website) {
                fetchCompanyData(website, companyId, false, true);
                console.log("company website", website);
              }
            }
          }
        }
      }, 100);
    } else if (selectedMenu === "contacts") {
      // Track the most recent contact click
      const mostRecentContactId = itemName;


      // Clear any pending contact selection timeout to prioritize the most recent click
      if (contactSelectionTimeoutRef.current) {
        clearTimeout(contactSelectionTimeoutRef.current);
      }


      // Always process the click, even if it's the same contact
      // This ensures data is loaded when clicking on the last clicked item


      // Process the contact selection after a short delay
      contactSelectionTimeoutRef.current = setTimeout(() => {
        // Only process if this is still the most recent click
        if (mostRecentContactId === itemName) {
          console.log(`Processing contact selection for: ${itemName}`);


          // Clear previous data to show loading state
          setContactApiResponse(null);
          setPersonalityInsightsApiResponse(null);
          setLinkedInPostsApiResponse(null);
          const contact = contacts.find((c) => c.id === itemName);


          if (contact) {
            // Update URL to reflect the selected contact using the new route structure
            navigate(`/c/${contact.id}`);

            // Set the current contact ID to track which contact we're fetching data for
            currentContactIdRef.current = contact.id;
            console.log(
              `Setting current contact ID to: ${contact.id} (handleMenuItemClick)`
            );

            // Set loading immediately when contact is selected
            setLoading(true);

            setTimeout(() => {
              // Only proceed if this is still the current contact
              if (currentContactIdRef.current === contact.id) {
                setSelectedContact(contact.firstName + " " + contact.lastName);
                setSelectedContactEmail(contact.email);
                setSelectedContactPhone(contact.phone);
                setSelectedContactId(contact.id);
                fetchContactData(contact);
              }
            }, 0);
          } else if (itemName) {
            // Contact not found in current list, fetch it by ID
            fetchContactById(itemName, undefined, undefined, undefined);
          }
        }
      }, 100);
    } else if (selectedMenu === "deals") {
      const deal = deals.find((d) => d.id === itemName);
      if (deal) {
        // Update URL to reflect the selected deal using the new route structure
        navigate(`/d/${deal.id}`);

        // Set the current deal ID to track which deal we're fetching data for
        currentDealIdRef.current = deal.id;
        console.log(
          `Setting current deal ID to: ${deal.id} (handleMenuItemClick)`
        );

        setTimeout(() => {
          // Only proceed if this is still the current deal
          if (currentDealIdRef.current === deal.id) {
            setSelectedDeal(deal);
            setSelectedDealId(deal.id);

            // Fetch additional deal data if needed
            const fetchAdditionalData = async (deal: Deal) => {
              try {
                // Get the auth token from localStorage
                const authToken = localStorage.getItem("authToken");
                if (!authToken) {
                  console.error("No auth token found");
                  return;
                }

                // Example: Fetch related contacts, companies, etc.
                console.log(`Fetching additional data for deal: ${deal.id}`);

                // Track the event
                await trackEvent("deal_data_fetched", {
                  page: "Dashboard",
                  element: "DealDataFetched",
                  pageAction: "Loaded",
                  dealId: deal.id,
                  dealName: deal.name,
                });
              } catch (error) {
                console.error("Error fetching deal data:", error);
              }
            };

            fetchAdditionalData(deal);
          }
        }, 0);
      } else if (itemName) {
        // Deal not found in current list, fetch it by ID
        fetchDealById(itemName);
      }
    } else if (itemName === "success") {
      // Navigate to the success stories route
      navigate(`/s`);
      // Fetch success stories
      fetchSuccesses();
    }
  };

  const handleEditRole = async (roleData: RoleResponseModel) => {
    setLoadingRoleAction("update");
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/F751ABF0/${roleData.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          authToken: token || "",
        },
        body: JSON.stringify({
          id: roleData.id,
          name: roleData.name,
          description: roleData.description,
          showSequence: roleData.showSequence,
          isActive: roleData.isActive,
          roleFeatureModels: roleData.roleFeatureModels,
        }),
      });

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);

      // Fetch updated roles
      const updatedRoles = await fetchRoles();

      // Update the selected role with the latest data
      const updatedRole = updatedRoles.find((role) => role.id === roleData.id);
      if (updatedRole) {
        setSelectedRole(updatedRole);
      }
      toast({
        description: "Role edited successfully",
        variant: "default",
      });
      setSelectedSecondaryItem("details");
    } catch (error) {
      toast({
        description: "Failed to edit role. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingRoleAction(null);
    }
  };

  const handleAddRole = async (roleData: {
    name: string;
    description: string;
    showSequence: number;
    isActive: boolean;
    roleFeatureModels: {
      featureId: string;
      featureName: string;
      roleFeaturePermissionModels: {
        featureId: string;
        featureName: string;
        permissionId: string;
        permissionName: string;
      }[];
    }[];
  }) => {
    setLoadingRoleAction("create");
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/BA036C5F`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: token || "",
        },
        body: JSON.stringify(roleData),
      });

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      await fetchRoles();
      toast({
        description: "Role added successfully",
        variant: "default",
      });
    } catch (error) {
      toast({
        description: "Failed to add role. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingRoleAction(null);
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    setLoadingRoleAction("delete");
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/39F6510D/${roleId}`, {
        method: "DELETE",
        headers: {
          authToken: token || "",
        },
      });

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      toast({
        description: "Role deleted successfully",
        variant: "default",
      });
      await fetchRoles();
    } catch (error) {
      console.error("Error deleting role:", error);
      toast({
        description: "Failed to delete role. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingRoleAction(null);
    }
  };

  const handleRoleClick = (role: RoleResponseModel) => {
    // Track role selection
    trackEvent("role_selected", {
      role_id: role.id,
      role_name: role.name,
      timestamp: new Date().toISOString(),
    });

    setSelectedRole(role);
    setSelectedSecondaryItem("details");

    // Sync roleId to URL
    if (role.id) {
      const params = new URLSearchParams(searchParams);
      params.set("roleId", role.id);
      setSearchParams(params, { replace: true });
    }
  };

  const handleEditRoleClick = (role: RoleResponseModel) => {
    // Track role edit initiation
    trackEvent("role_edit_initiated", {
      role_id: role.id,
      role_name: role.name,
      timestamp: new Date().toISOString(),
    });

    setSelectedRole(role);
    setSelectedSecondaryItem("edit");

    // Sync roleId to URL
    if (role.id) {
      const params = new URLSearchParams(searchParams);
      params.set("roleId", role.id);
      setSearchParams(params, { replace: true });
    }
  };

  useEffect(() => {
    const initializeDB = async () => {
      try {
        await initDB();
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to initialize database"
        );
      }
    };
    initializeDB();
  }, []);

  // Function to update a contact in the contacts list
  const updateContactInList = useCallback((updatedContact: Contact) => {
    console.log("updatedContact: ", updatedContact);
    setSelectedContactPhone(updatedContact.phone ?? null);
    setLoading(true);
    fetchContactData(updatedContact, true);
    // setContacts(prevContacts => {
    //   return prevContacts.map(contact => {
    //     if (contact.id === updatedContact.id) {
    //       console.log("contact: ", contact);
    //       return { ...contact, ...updatedContact };
    //     }
    //     console.log("updatedContact: ", updatedContact);
    //     console.log("contact: ", contact);
    //     return contact;
    //   });
    // });
  }, []);

  const fetchContactData = useCallback(
    async (contactData: Contact, refreshData: boolean = false, isExplicitRefresh: boolean = false) => {
      try {
        const email = contactData.email?.trim() || null;
        const linkedin = contactData.linkedin?.trim() || null;
        const contactId = contactData.id; // Always use contact ID as the cache key

        // Set the current contact ID to track which contact we're fetching data for
        currentContactIdRef.current = contactId;
        console.log(`Setting current contact ID to: ${contactId}`);

        // Clear previous contact data immediately to prevent showing stale data
        // This is especially important when opening contacts without LinkedIn URLs
        setContactApiResponse(null);
        setPersonalityInsightsApiResponse(null);
        setContactApiResponseKeyPersonnel(null);
        setLinkedInPostsApiResponse(null);
        setShowOnlyPersonalIntelligence(false); // Reset G010 error state
        setIsContactEnriched(false); // Reset enrichment status
        setError("");
        setNotification(null);

        // Check enrichment status (fire-and-forget, fail-silent)
        {
          const linkedinUrlForEnrichment = (contactData.linkedin || contactData.linkedin_url || contactData.linkedinUrl || "").trim();
          const enrichmentStatusUrl = `${Person_enrichment_GoLang_API_BASE_URL}/B3F1C924?x-client=saleslife&email=${encodeURIComponent(email || "")}&linkedin_url=${encodeURIComponent(linkedinUrlForEnrichment)}`;
          console.log("Enrichment status API call:", enrichmentStatusUrl);
          fetch(enrichmentStatusUrl, {
            method: "GET",
            headers: {
              accept: "application/json",
              authToken: localStorage.getItem("authToken") || "",
            },
          })
            .then((res) => res.json())
            .then((data) => {
              console.log("Enrichment status API response:", data);
              console.log("[EnrichmentBanner] is_enriched raw:", data?.data?.is_enriched, "type:", typeof data?.data?.is_enriched, "will set isContactEnriched to:", data?.data?.is_enriched === false);
              console.log("[EnrichmentBanner] currentContactIdRef:", currentContactIdRef.current, "contactId:", contactId, "match:", currentContactIdRef.current === contactId);
              if (currentContactIdRef.current === contactId) {
                setIsContactEnriched(data?.data?.is_enriched === false);
                console.log("[EnrichmentBanner] setIsContactEnriched called with:", data?.data?.is_enriched === false);
              } else {
                console.log("[EnrichmentBanner] SKIPPED - contact ID mismatch");
              }
            })
            .catch((err) => {
              console.error("Enrichment status API error:", err);
              // Fail silently — do not show banner on error
            });
        }

        // Show skeleton immediately before async cache/API work begins
        setLoading(true);

        // Ensure IndexedDB is initialized
        await initDB();

        // Step 1: Check cache first and show immediately if available
        let cachedApiData = null;
        try {
          cachedApiData = await getContactApiCache(contactId);


          if (cachedApiData && !refreshData) {
            console.log('Using cached contact API data from IndexedDB');


            // Show cached data immediately
            if (currentContactIdRef.current === contactId) {
              if (cachedApiData.data.contactApiData) {
                setContactApiResponse(cachedApiData.data.contactApiData);
              }
              if (cachedApiData.data.personalityApiData) {
                setPersonalityInsightsApiResponse(cachedApiData.data.personalityApiData);
              }
              if (cachedApiData.data.keyPersonnelData) {
                setContactApiResponseKeyPersonnel(cachedApiData.data.keyPersonnelData);
              }
              if (cachedApiData.data.linkedInPostsData) {
                setLinkedInPostsApiResponse(cachedApiData.data.linkedInPostsData);
              }


              // Don't show loading indicator since we have cached data
              setLoading(false);


              // Clear any previous errors
              setError("");
              setNotification(null);
            }
          } else if (!cachedApiData) {
            // No cached data available - show loading indicator
            console.log('No cached data found, showing loading indicator');
            setLoading(true);
          }
        } catch (error) {
          console.error("Error checking cache:", error);
          // Show loading indicator if cache check fails
          setLoading(true);
        }

        // Step 2: Check if we have sufficient data to make API calls
        // If contact has no email and no LinkedIn URL, we can't fetch meaningful data
        if (!email && !linkedin) {
          console.log('Contact has no email or LinkedIn URL, showing default empty state');
          setLoading(false);
          // Keep the cleared state from above - don't try to fetch data
          return;
        }

        // Step 3: Always fetch fresh data in background (unless we have cache and not forcing refresh)
        if (!cachedApiData || refreshData || !cachedApiData.data?.contactApiData) {
          // If no cache, forcing refresh, or contact API data missing from cache — show loading
          setLoading(true);
        }

        // Construct API URL for 74683A13
        console.log("fetchContactData - constructing 74683A13 URL with:", {
          email: contactData.email,
          linkedin: contactData.linkedin,
          contactId: contactData.id,
          refreshData,
        });
        let contactApiUrl = `${Person_enrichment_GoLang_API_BASE_URL}/74683A13?`;
        if (contactData.email) {
          contactApiUrl += `email=${encodeURIComponent(contactData.email)}&`;
        }
        const linkedinOverrideKey = contactData.id
          ? `contactLinkedinOverride:${contactData.id}`
          : null;
        const linkedinOverride = linkedinOverrideKey
          ? localStorage.getItem(linkedinOverrideKey)
          : null;
        const linkedinUrl = (contactData.linkedin || contactData.linkedin_url || contactData.linkedinUrl || linkedinOverride || "").trim();
        console.log("fetchContactData - resolved linkedinUrl:", linkedinUrl);

        // Always include linkedin_url parameter (even if empty) to match ContactTabularView behavior
        contactApiUrl += `linkedin_url=${encodeURIComponent(linkedinUrl)}&`;
        // Determine client environment dynamically
        const clientEnv = typeof window !== 'undefined'
          ? (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.')
            ? 'saleslife-dev'
            : window.location.hostname.includes('staging.')
              ? 'saleslife-staging'
              : 'saleslife')
          : 'saleslife';
        
        // new=true only when user explicitly clicks refresh; default loads always use new=false
        const newParam = isExplicitRefresh ? "true" : "false";
        contactApiUrl += `new=${newParam}&contact_id=${contactData.id
          }&x-client=${clientEnv}&ln=en`;

        // Start background API calls
        const fetchFreshData = async () => {
          try {
            const fetchingForContactId = contactId;
            let newContactApiData = null;
            let newPersonalityApiData = null;
            const newKeyPersonnelData = null;
            let newLinkedInPostsData = null;

            // Fetch /74683A13 API
            try {
              console.log("Dashboard.fetchContactData: calling 74683A13", {
                url: contactApiUrl,
                contactId: contactData.id,
                email: contactData.email,
                linkedin: contactData.linkedin,
              });
              const response = await fetch(contactApiUrl, {
                method: "GET",
                headers: {
                  accept: "application/json",
                  authToken: localStorage.getItem("authToken") || "",
                  "Content-Type": "application/json",
                },
              });

              if (currentContactIdRef.current !== fetchingForContactId) {
                console.log('Contact changed during API call, aborting without error');
                return;
              }

              if (response.ok) {
                newContactApiData = await response.json();
                console.log('Successfully fetched contact data from API');


                // Update UI immediately with fresh contact data
                if (currentContactIdRef.current === fetchingForContactId) {
                  setContactApiResponse(newContactApiData);
                  // Banner stays visible — waiting for 391ECA2F to complete
                  setLoading(false); // Hide loading since we have basic contact data
                  setError("");
                  setNotification(null);
                }
              } else {
                // Check for G009 error (wrong LinkedIn/email)
                if (response.status === 400) {
                  try {
                    const errorData = await response.json();
                    if (errorData.error_code === 'G009' || errorData.errorCode === 'G009') {
                      // Show specific error for wrong LinkedIn/email
                      toast({
                        variant: "destructive",
                        title: "Invalid LinkedIn URL or Email",
                        description: "The LinkedIn URL or email for this contact appears to be incorrect. Please update the contact's profile information.",
                      });
                      // CRITICAL: Always set loading to false to hide skeletons
                      if (currentContactIdRef.current === fetchingForContactId) {
                        setShowOnlyPersonalIntelligence(true);
                        setLoading(false);
                      }
                      throw new Error("LinkedIn URL or email is invalid. Please update the contact's profile.");
                    }
                  } catch (parseError) {
                    // If we can't parse the error response, continue with generic error
                    if (parseError instanceof Error && parseError.message.includes('LinkedIn URL or email')) {
                      throw parseError;
                    }
                    // For any other 400 error, also hide skeletons
                    console.log('400 error detected without G009 code, hiding skeletons');
                    if (currentContactIdRef.current === fetchingForContactId) {
                      setShowOnlyPersonalIntelligence(true);
                      setLoading(false);
                    }
                  }
                }
                // Check for G010 error (404 - show only Personal Intelligence tab)
                if (response.status === 404) {
                  try {
                    const errorData = await response.json();
                    if (errorData.error_code === 'G010' || errorData.errorCode === 'G010') {
                      console.log('G010 error detected');
                      if (currentContactIdRef.current === fetchingForContactId) {
                        if (!linkedinUrl) {
                          // No LinkedIn URL — show specific toast; keep all tabs visible so
                          // timeline/meetings data (ADF2E767) remains accessible
                          console.log('G010 due to missing LinkedIn URL — showing no-linkedin toast');
                          toast({
                            variant: "destructive",
                            title: "No LinkedIn URL found",
                            description: "Unable to enrich this contact",
                          });
                        } else {
                          // G010 with a LinkedIn URL present — generic data error
                          toast({
                            variant: "destructive",
                            title: "No Data Found",
                            description: "No data found for this account.",
                          });
                          setShowOnlyPersonalIntelligence(true);
                        }
                        setLoading(false);
                        setError("");
                        setNotification(null);
                      }
                      // Don't throw error - allow UI to render with limited tabs
                      return;
                    }
                  } catch (parseError) {
                    // If we can't parse the error response, continue with generic error
                    console.error('Error parsing G010 response:', parseError);
                  }
                }
                throw new Error(`Contact API failed with status: ${response.status}`);
              }
            } catch (error) {
              console.error('Error fetching contact API:', error);
              // If API fails and we have cached data, keep using it
              if (!cachedApiData) {
                // Only show error if we don't have cached data
                if (currentContactIdRef.current === fetchingForContactId) {
                  const errorMessage = `Could not load contact data: ${error instanceof Error ? error.message : 'Unknown error'}`;
                  setError(errorMessage);
                  setNotification({
                    message: errorMessage,
                    type: "error",
                  });
                  setLoading(false);
                }
              }
              return; // Exit early on contact API failure
            }

            // Fetch /391ECA2F API (personality insights)
            if (newContactApiData?.data?.id) {
              try {
                console.log('Fetching personality insights from /391ECA2F API...');
                const personalityUrl = `${Person_enrichment_GoLang_API_BASE_URL}/${newContactApiData.data.id}/391ECA2F?new=${refreshData ? "true" : "false"
                  }&x-client=saleslife&ln=en`;

                const response = await fetch(personalityUrl, {
                  method: "GET",
                  headers: {
                    accept: "application/json",
                    authToken: localStorage.getItem("authToken") || "",
                    "Content-Type": "application/json",
                  },
                });

                if (currentContactIdRef.current !== fetchingForContactId) {
                  console.log('Contact changed during personality API call, aborting without error');
                  return;
                }

                if (response.ok) {
                  newPersonalityApiData = await response.json();
                  console.log('Successfully fetched personality insights from API');


                  // Update UI with personality data
                  if (currentContactIdRef.current === fetchingForContactId) {
                    setPersonalityInsightsApiResponse(newPersonalityApiData);
                  }
                } else {
                  console.warn(`Personality insights API failed with status: ${response.status}`);
                }
              } catch (error) {
                console.warn('Error fetching personality insights:', error);
                // Don't fail the entire process if personality API fails
              }
              // Hide banner once 391ECA2F completes (success or fail)
              if (currentContactIdRef.current === fetchingForContactId) {
                setIsContactEnriched(false);
              }
            } else if (newContactApiData) {
              // Main API returned data but no internal ID — still hide banner
              if (currentContactIdRef.current === fetchingForContactId) {
                setIsContactEnriched(false);
              }
            }

            // Fetch LinkedIn posts
            if (newContactApiData?.data?.linkedin_url) {
              try {
                const linkedInUrl = `${Person_enrichment_GoLang_API_BASE_URL}/CACDC50C?x-client=saleslife&linkedin_url=${newContactApiData.data.linkedin_url}`;

                const response = await fetch(linkedInUrl, {
                  method: "GET",
                  headers: {
                    accept: "application/json",
                    authToken: localStorage.getItem("authToken") || "",
                    "Content-Type": "application/json",
                  },
                });

                if (currentContactIdRef.current !== fetchingForContactId) {
                  console.log('Contact changed during LinkedIn API call, aborting without error');
                  return;
                }

                if (response.ok) {
                  const linkedInResponse = await response.json();
                  newLinkedInPostsData = Array.isArray(linkedInResponse.data?.posts) ? linkedInResponse.data.posts : [];
                  console.log('Successfully fetched LinkedIn posts from API');

                  // Update UI with LinkedIn posts
                  if (currentContactIdRef.current === fetchingForContactId) {
                    setLinkedInPostsApiResponse(newLinkedInPostsData);
                  }
                } else {
                  console.warn(`LinkedIn posts API failed with status: ${response.status}`);
                  newLinkedInPostsData = [];
                }
              } catch (error) {
                console.warn('Error fetching LinkedIn posts:', error);
                newLinkedInPostsData = [];
              }
            }

            // Save fresh data to cache (only if APIs succeeded)
            if (newContactApiData && currentContactIdRef.current === fetchingForContactId) {
              try {
                await saveContactApiCache(
                  contactId,
                  newContactApiData,
                  newPersonalityApiData,
                  newKeyPersonnelData,
                  newLinkedInPostsData
                );
                console.log('Successfully saved fresh API data to cache');
              } catch (error) {
                console.error('Error saving to cache:', error);
                // Don't fail the process if cache saving fails
              }
            }

          } catch (error) {
            console.error('Error in background API fetch:', error);


            // Only show error if we don't have cached data and this is still the current contact
            if (!cachedApiData && currentContactIdRef.current === contactId) {
              const errorMessage = error instanceof Error ? error.message : "An error occurred";
              setError(errorMessage);
              setNotification({
                message: `Failed to fetch contact data: ${errorMessage}`,
                type: "error",
              });
              setLoading(false);
            }
          }
        };

        // Start background fetch
        fetchFreshData();

      } catch (error) {
        console.error("Error in fetchContactData:", error);


        // Only update state if this is still the current contact
        if (currentContactIdRef.current === contactId) {
          const errorMessage = error instanceof Error ? error.message : "An error occurred";
          setError(errorMessage);
          setNotification({
            message: `Failed to fetch contact data: ${errorMessage}`,
            type: "error",
          });
          setLoading(false);
        }
      }
    },
    []
  );


  // Handle contact industry filter change
  const handleContactIndustryFilterChange = (industry: string | null) => {
    setContactsIndustryFilter(industry);
    console.log(`Dashboard - Contact industry filter changed to: ${industry || 'all'}`);


    // Reset page and fetch contacts based on filter
    setContactsPage(1);


    if (industry) {
      // If industry filter is applied, use industry filter API
      fetchContactsByIndustry(industry, 1, true);
    } else {
      // If industry filter is cleared, explicitly call the regular contacts API
      const token = localStorage.getItem("authToken");
      const memberParam3963 = contactsMemberUserIdsRef.current.length > 0 ? `&memberUserIds=${contactsMemberUserIdsRef.current.join(",")}` : "";
      const url = `${API_BASE_URL}/F4012DB6?page=1&pageSize=${contactsPageSize}&filter=${contactsFilter}${contactsRoleFilterId && currentUserRoleId ? `&filterId=${encodeURIComponent(contactsRoleFilterId)}&roleId=${encodeURIComponent(currentUserRoleId)}` : ""}${memberParam3963}`;


      console.log(`Dashboard - Industry filter cleared, explicitly calling regular contacts API: ${url}`);


      setContactsIsLoading(true);


      fetch(url, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Error fetching contacts: ${response.status}`);
          }
          return response.json();
        })
        .then((data) => {
          console.log(`Dashboard - Industry filter cleared, contacts data received:`, data);


          // Handle new API response format: { Contacts: [...], HasMore: boolean }
          let contactsArray: Contact[] = [];
          let hasMoreResults = false;

          if (Array.isArray(data)) {
            // Legacy format - direct array (fallback for older APIs)
            contactsArray = data;
            hasMoreResults = data.length === contactsPageSize;
            console.log(`[handleContactIndustryFilterChange] Using legacy array format, ${contactsArray.length} contacts`);
          } else if (data && typeof data === 'object') {
            // New format - object with Contacts and HasMore properties
            if (data.Contacts && Array.isArray(data.Contacts)) {
              contactsArray = data.Contacts;
              hasMoreResults = data.HasMore === true;
              console.log(`[handleContactIndustryFilterChange] Using new object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
            } else if (data.contacts && Array.isArray(data.contacts)) {
              // Alternative casing (lowercase)
              contactsArray = data.contacts;
              hasMoreResults = data.hasMore === true || data.HasMore === true;
              console.log(`[handleContactIndustryFilterChange] Using lowercase object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
            } else {
              console.error("Unexpected contacts response format in handleContactIndustryFilterChange:", data);
              contactsArray = [];
              hasMoreResults = false;
            }
          } else {
            console.error("Invalid contacts response in handleContactIndustryFilterChange:", data);
            contactsArray = [];
            hasMoreResults = false;
          }

          // Filter to only active contacts
          const activeContacts = contactsArray.filter((c) => c?.isActive === true);
          console.log(`Dashboard - Processed ${activeContacts.length} active contacts after clearing industry filter`);


          setContacts(activeContacts);
          setContactsHasMore(hasMoreResults);
        })
        .catch((error) => {
          console.error("Error fetching contacts after clearing industry filter:", error);
          setContacts([]);
          setContactsHasMore(false);
        })
        .finally(() => {
          setContactsIsLoading(false);
        });
    }
  };

  // Handle contact stage filter change — filtering is client-side via stageFilteredContacts
  const handleContactStageFilterChange = (stage: string | null) => {
    setContactsStageFilter(stage as 'green' | 'yellow' | 'red' | null);

    // Clear industry filter when stage is set (mutual exclusivity)
    if (stage && contactsIndustryFilter) {
      setContactsIndustryFilter(null);
    }
  };

  // Handle contact view filter change (All Contacts / My Deals)
  const handleContactViewFilterChange = (viewFilter: "alphabetical" | "mydeals") => {
    console.log(`Dashboard - Contact view filter changed to: ${viewFilter}`);
    setContactsFilter(viewFilter === "mydeals" ? "mydeals" : "alphabetical");

    // Clear other filters when switching view
    if (contactsIndustryFilter) {
      setContactsIndustryFilter(null);
    }
    if (contactsStageFilter) {
      setContactsStageFilter(null);
    }
    if (contactsMemberUserIdsRef.current.length > 0) {
      contactsMemberUserIdsRef.current = [];
      setContactsMemberUserIds([]);
    }

    // Reset page and fetch contacts with the new filter
    setContactsPage(1);
    setContactsIsLoading(true);

    const token = localStorage.getItem("authToken");
    const memberParam4069 = contactsMemberUserIdsRef.current.length > 0 ? `&memberUserIds=${contactsMemberUserIdsRef.current.join(",")}` : "";
    const url = `${API_BASE_URL}/${GetContactsPaginated}?page=1&pageSize=${contactsPageSize}&filter=${viewFilter}${contactsRoleFilterId && currentUserRoleId ? `&filterId=${encodeURIComponent(contactsRoleFilterId)}&roleId=${encodeURIComponent(currentUserRoleId)}` : ""}${memberParam4069}`;

    fetch(url, {
      method: "GET",
      headers: {
        authToken: token || "",
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Error fetching contacts: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        let contactsArray: Contact[] = [];
        let hasMoreResults = false;

        if (Array.isArray(data)) {
          contactsArray = data;
          hasMoreResults = data.length === contactsPageSize;
        } else if (data && typeof data === 'object') {
          if (data.Contacts && Array.isArray(data.Contacts)) {
            contactsArray = data.Contacts;
            hasMoreResults = data.HasMore === true;
          } else if (data.contacts && Array.isArray(data.contacts)) {
            contactsArray = data.contacts;
            hasMoreResults = data.hasMore === true || data.HasMore === true;
          } else {
            contactsArray = [];
            hasMoreResults = false;
          }
        }

        const activeContacts = contactsArray.filter((c) => c?.isActive === true);
        setContacts(activeContacts);
        setContactsHasMore(hasMoreResults);
      })
      .catch((error) => {
        console.error("Error fetching contacts with view filter:", error);
        setContacts([]);
        setContactsHasMore(false);
      })
      .finally(() => {
        setContactsIsLoading(false);
      });
  };

  // Handle contact role filter change
  const handleContactRoleFilterChange = (filterId: string | null) => {
    console.log(`Dashboard - Contact role filter changed to: ${filterId}`);
    setContactsRoleFilterId(filterId);
    setContactsPage(1);
    setContactsIsLoading(true);

    const token = localStorage.getItem("authToken");
    const roleFilterParams = filterId && currentUserRoleId
      ? `&filterId=${encodeURIComponent(filterId)}&roleId=${encodeURIComponent(currentUserRoleId)}`
      : "";
    const memberParam4132 = contactsMemberUserIdsRef.current.length > 0 ? `&memberUserIds=${contactsMemberUserIdsRef.current.join(",")}` : "";
    const url = `${API_BASE_URL}/${GetContactsPaginated}?page=1&pageSize=${contactsPageSize}&filter=${contactsFilter}${roleFilterParams}${memberParam4132}`;

    fetch(url, {
      method: "GET",
      headers: {
        authToken: token || "",
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Error fetching contacts: ${response.status}`);
        return response.json();
      })
      .then((data) => {
        const contactsArray = Array.isArray(data) ? data : data?.contacts || data?.data || [];
        const activeContacts = contactsArray.filter((c: any) => c?.isActive === true);
        setContacts(activeContacts);
        setContactsHasMore(activeContacts.length >= contactsPageSize);
      })
      .catch((error) => {
        console.error("Error fetching contacts with role filter:", error);
        setContactsHasMore(false);
      })
      .finally(() => {
        setContactsIsLoading(false);
      });
  };

  // Handle team member filter change (manager view)
  const handleContactMemberFilterChange = (ids: string[]) => {
    contactsMemberUserIdsRef.current = ids;
    setContactsMemberUserIds(ids);
    setContacts([]);
    setContactsPage(1);
    fetchContacts(1, true);
  };

  // Handle company role filter change
  const handleCompanyRoleFilterChange = (filterId: string | null) => {
    console.log(`Dashboard - Company role filter changed to: ${filterId}`);
    setCompaniesRoleFilterId(filterId);
    setCompaniesPage(1);
    setCompaniesIsLoading(true);

    const token = localStorage.getItem("authToken");
    const roleFilterParams = filterId && currentUserRoleId
      ? `&filterId=${encodeURIComponent(filterId)}&roleId=${encodeURIComponent(currentUserRoleId)}`
      : "";
    const memberParam = companiesMemberUserIdsRef.current.length > 0 ? `&memberUserIds=${companiesMemberUserIdsRef.current.join(",")}` : "";
    const url = `${API_BASE_URL}/${GetCompaniesPaginated}?page=1&pageSize=${companiesPageSize}&filter=${companiesFilter}${roleFilterParams}${memberParam}`;

    fetch(url, {
      method: "GET",
      headers: {
        authToken: token || "",
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Error fetching companies: ${response.status}`);
        return response.json();
      })
      .then((data) => {
        const companiesArray = Array.isArray(data) ? data : data?.companies || data?.data || [];
        setCompanies(companiesArray);
        setCompaniesHasMore(companiesArray.length >= companiesPageSize);
      })
      .catch((error) => {
        console.error("Error fetching companies with role filter:", error);
        setCompaniesHasMore(false);
      })
      .finally(() => {
        setCompaniesIsLoading(false);
      });
  };

  // Handle company member filter change
  const handleCompanyMemberFilterChange = (ids: string[]) => {
    companiesMemberUserIdsRef.current = ids;
    setCompaniesMemberUserIds(ids);
    setCompanies([]);
    fetchCompanies(1, true);
  };

  // Handle contact sorting change
  const handleContactSortChange = (sortBy: 'name' | 'date', order: 'asc' | 'desc') => {
    setContactsSortBy(sortBy);
    setContactsSortOrder(order);
    console.log(`Dashboard - Contact sort changed to: ${sortBy} ${order}`);


    // Reset page and fetch sorted contacts
    setContactsPage(1);


    // If industry filter is active, we need to combine filtering and sorting
    // For now, we'll use the sorting API and note that we may need a combined API endpoint
    if (contactsIndustryFilter) {
      // If industry filter is active, we should ideally have a combined API
      // For now, we'll use the sort API and lose the industry filter
      console.warn('Industry filter will be cleared when sorting is applied - combined API needed');
      setContactsIndustryFilter(null);
    }


    fetchSortedContacts(sortBy, order, 1, true);
  };

  // Handle company sorting change
  const handleCompanySortChange = (sortBy: 'name' | 'date', order: 'asc' | 'desc') => {
    setCompaniesSortBy(sortBy);
    setCompaniesSortOrder(order);
    console.log(`Dashboard - Company sort changed to: ${sortBy} ${order}`);


    // If industry filter is active, we need to combine filtering and sorting
    // For now, we'll use the sorting API and note that we may need a combined API endpoint
    if (companiesIndustryFilter) {
      // If industry filter is active, we should ideally have a combined API
      // For now, we'll use the sort API and lose the industry filter
      console.warn('Industry filter will be cleared when sorting is applied - combined API needed');
      setCompaniesIndustryFilter(null);
    }


    // Reset page and fetch sorted companies
    setCompaniesPage(1);
    fetchSortedCompanies(sortBy, order, 1, true);
  };

  // Handle company industry filter change (NAME-based, like contacts)
  const handleCompanyIndustryFilterChange = (industry: string | null) => {
    setCompaniesIndustryFilter(industry);
    console.log(`Dashboard - Company industry filter changed to: ${industry || 'all'}`);


    // Reset page and fetch filtered companies
    setCompaniesPage(1);


    if (industry) {
      // If industry filter is applied, use industry filter API
      fetchCompaniesByIndustry(industry, 1, true);
    } else {
      // If industry filter is cleared, use regular companies API
      fetchCompanies(1, true);
    }
  };

  const fetchCompanyData = async (website: string, company_id: string, isNewCompany = false, forceRefresh = false) => {
    // Abort any pending company fetch for the previous company
    if (pendingCompanyFetchRef.current) {
      console.log(`Aborting previous company fetch before loading new company: ${company_id}`);
      pendingCompanyFetchRef.current.abort();
    }

    // Set the current company ID to track which company we're fetching data for
    currentCompanyIdRef.current = company_id;
    console.log(`Setting current company ID to: ${company_id}`);
    console.log('fetchCompanyData called with isNewCompany:', isNewCompany, 'forceRefresh:', forceRefresh);
    
    const controller = new AbortController();
    pendingCompanyFetchRef.current = controller;
    const signal = controller.signal;

    // Clear per-card cache when force-refreshing or switching to a new company
    if (forceRefresh || isNewCompany) {
      deleteContactCardCache(website).catch(() => {});
    }

    // Clear previous company data to prevent stale data flash
    setCompanyApiResponse(null);
    setCompanyApiResponseB(null);
    setCompanyApiResponseC(null);
    setCompanyApiResponseD(null);
    setCompanyApiResponseE(null);
    setCompanyApiResponseF(null);
    setCompanyApiResponseKeyPersonnel(null);
    setCompanyApiResponsePeopleYouKnow(null);

    // Set loading states
    setLoading(true);
    if (isNewCompany) {
      console.log('Setting isNewCompanyLoading to true');
      setIsNewCompanyLoading(true);
    }

    // Reset errors for new fetch
    setCompanyApiErrors({
      setA: false,
      setB: false,
      setC: false,
      setD: false,
      setE: false,
      setF: false,
      keyPersonnel: false,
      peopleYouKnow: false,
    });

    // Cleanup function to handle component unmount
    const cleanup = () => {
      if (pendingCompanyFetchRef.current === controller) {
        pendingCompanyFetchRef.current = null;
      }
      controller.abort();
      setLoading(false);
      // Don't reset isNewCompanyLoading here - let CompanyTabularView handle it
    };

    // Handle component unmount
    window.addEventListener('beforeunload', cleanup);

    try {
      // Fetch fresh data
      // Extract domain from website URL
      const domainMatch = website.match(/(?:https?:\/\/)?(?:www\.)?([^/]+)/i);
      const domain = domainMatch ? domainMatch[1] : website;

      const clientEnv = typeof window !== 'undefined' ?
        (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.') ? 'saleslife-dev' :
          window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife') : 'saleslife';

      const cleanedDomain = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');

      // Only use cache if not forcing refresh and not a new company
      if (!forceRefresh && !isNewCompany) {
        // Check IndexedDB first
        const cachedCompany = await getCompany(website);
        if (cachedCompany && currentCompanyIdRef.current === company_id) {
          const now = Date.now();
          const cacheAge = now - cachedCompany.timestamp;
          const oneHour = 60 * 60 * 1000;
          // If cache is less than 1 hour old and has all required data, use it
          if (cacheAge < oneHour && cachedCompany.data.companyData && cachedCompany.data.companyDataB) {
            setCompanyApiResponse(cachedCompany.data.companyData);
            setCompanyApiResponseB(cachedCompany.data.companyDataB);
            setCompanyApiResponseC(cachedCompany.data.companyDataC);
            setCompanyApiResponseD(cachedCompany.data.companyDataD);
            setCompanyApiResponseE(cachedCompany.data.companyDataE);
            setCompanyApiResponseF(cachedCompany.data.companyDataF);
            setCompanyApiResponseKeyPersonnel(cachedCompany.data.keyPersonnel);
            setCompanyApiResponsePeopleYouKnow(cachedCompany.data.peopleYouKnow);

            setStockGraphApiResponse(cachedCompany.data.stockGraphData);
            setTickerNewsResponse(cachedCompany.data.tickerNewsData);
            console.log("Using cached company data");
            setLoading(false);
            setCompanyApiErrors({
              setA: false,
              setB: false,
              setC: false,
              setD: false,
              setE: false,
              setF: false,
              keyPersonnel: false,
              peopleYouKnow: false,
            });
            // Don't reset isNewCompanyLoading here - let CompanyTabularView handle it
            // when it verifies all data is loaded
            return;
          }
        }
      }

      // Only proceed if this company is still the current one
      if (currentCompanyIdRef.current !== company_id) {
        console.log(`Company changed before fetch started, aborting fetch for ${company_id}`);
        return;
      }

      console.log("Fetching fresh company data from APIs");

      // Fetch Set A
      const setAPromise = fetch(
        `${GoLang_API_BASE_URL}/AF39FD55?x-client=saleslife&company_id=${company_id}`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            domain: website,
            is_email_domain: true,
            real_time: true,
          }),
          signal,
        }
      ).then(async (response) => {
        // Check if company ID has changed during the fetch
        if (currentCompanyIdRef.current !== company_id) {
          console.log('Company changed during Set A API call, aborting without error');
          return null;
        }

        if (!response.ok) {
          console.error(`Set A HTTP error! status: ${response.status}`);
          setCompanyApiErrors(prev => ({ ...prev, setA: true }));
          throw new Error(`Set A HTTP error! status: ${response.status}`);
        }
        const data = await response.json();

        // Check again if company ID has changed
        if (currentCompanyIdRef.current === company_id) {
          setCompanyApiResponse(data);
          setCompanyApiErrors(prev => ({ ...prev, setA: false }));
        } else {
          console.log('Company changed after Set A API call, not updating state');
        }
        return data;
      }).catch(err => {
        if (err.name === 'AbortError') {
          console.log('Set A fetch aborted');
          return null;
        }
        console.error('Set A error:', err);
        setCompanyApiErrors(prev => ({ ...prev, setA: true }));
        return null;
      });

      // Fetch Set B
      const setBPromise = fetch(
        `${GoLang_API_BASE_URL}/BB5347FF?x-client=saleslife`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            domain: website,
            is_email_domain: true,
            real_time: true,
          }),
        }
      ).then(async (response) => {
        // Check if company ID has changed during the fetch
        if (currentCompanyIdRef.current !== company_id) {
          console.log('Company changed during Set B API call, aborting without error');
          return null;
        }


        if (!response.ok)
          throw new Error(`Set B HTTP error! status: ${response.status}`);
        const data = await response.json();


        // Check again if company ID has changed
        if (currentCompanyIdRef.current === company_id) {
          setCompanyApiResponseB(data);
        } else {
          console.log('Company changed after Set B API call, not updating state');
        }
        return data;
      });

      // Fetch Set C
      const setCPromise = fetch(
        `${GoLang_API_BASE_URL}/C0F6CFAF?x-client=saleslife`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            domain: website,
            is_email_domain: true,
            real_time: true,
          }),
        }
      ).then(async (response) => {
        if (!response.ok) {
          console.error(`Set C HTTP error! status: ${response.status}`);
          return null;
        }


        // Check if response has content before parsing
        const text = await response.text();
        if (!text || text.trim() === '') {
          console.log('Set C response was empty');
          return null;
        }


        try {
          const data = JSON.parse(text);
          setCompanyApiResponseC(data);
          return data;
        } catch (error) {
          console.error('Error parsing Set C JSON:', error);
          return null;
        }
      });

      // Fetch Set D
      const setDPromise = fetch(
        `${GoLang_API_BASE_URL}/D10DC3C7?x-client=saleslife`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            domain: website,
            is_email_domain: true,
            real_time: true,
          }),
        }
      ).then(async (response) => {
        if (!response.ok) {
          console.error(`Set D HTTP error! status: ${response.status}`);
          return null;
        }


        // Check if response has content before parsing
        const text = await response.text();
        if (!text || text.trim() === '') {
          console.log('Set D response was empty');
          return null;
        }


        try {
          const data = JSON.parse(text);
          setCompanyApiResponseD(data);
          return data;
        } catch (error) {
          console.error('Error parsing Set D JSON:', error);
          return null;
        }
      });

      // Fetch Key personnel from org
      const setKeyPersonnelPromise = fetch(
        `${GoLang_API_BASE_URL}/87D072DB?x-client=saleslife`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            domains: [website],
          }),
        }
      ).then(async (response) => {
        if (!response.ok) {
          console.error(`Key Personnel HTTP error! status: ${response.status}`);
          return null;
        }


        // Check if response has content before parsing
        const text = await response.text();
        if (!text || text.trim() === '') {
          console.log('Key Personnel response was empty');
          return null;
        }


        try {
          const data = JSON.parse(text);
          setCompanyApiResponseKeyPersonnel(data);
          return data;
        } catch (error) {
          console.error('Error parsing Key Personnel JSON:', error);
          return null;
        }
      });

      // Fetch People you know api
      const setPeopleYouKnowPromise = fetch(
        `${GoLang_API_BASE_URL}/43EDAF7F?domain=${domain}&x-client=saleslife`,
        {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
        }
      ).then(async (response) => {
        if (!response.ok) {
          console.error(`People You Know HTTP error! status: ${response.status}`);
          return null;
        }


        // Check if response has content before parsing
        const text = await response.text();
        if (!text || text.trim() === '') {
          console.log('People You Know response was empty');
          return null;
        }


        try {
          const data = JSON.parse(text);
          setCompanyApiResponsePeopleYouKnow(data);
          return data;
        } catch (error) {
          console.error('Error parsing People You Know JSON:', error);
          return null;
        }
      });

      // Fetch Set E
      const setEPromise = fetch(
        `${GoLang_API_BASE_URL}/E28F68DC?x-client=saleslife`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            domain: website,
            is_email_domain: true,
            real_time: true,
          }),
        }
      ).then(async (response) => {
        if (!response.ok) {
          console.error(`Set E HTTP error! status: ${response.status}`);
          return null; // Return null instead of trying to parse invalid JSON
        }


        // Check if response has content before parsing
        const text = await response.text();
        if (!text || text.trim() === '') {
          console.log('Set E response was empty');
          return null;
        }


        try {
          const data = JSON.parse(text);
          setCompanyApiResponseE(data);
          return data;
        } catch (error) {
          console.error('Error parsing Set E JSON:', error);
          return null;
        }
      });

      // Fetch Set F
      const setFPromise = fetch(
        `${GoLang_API_BASE_URL}/F2FCBFFE?x-client=saleslife`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            domain: website,
            is_email_domain: true,
            real_time: true,
          }),
        }
      ).then(async (response) => {
        if (!response.ok) {
          console.error(`Set F HTTP error! status: ${response.status}`);
          return null; // Return null instead of trying to parse invalid JSON
        }


        // Check if response has content before parsing
        const text = await response.text();
        if (!text || text.trim() === '') {
          console.log('Set F response was empty');
          return null;
        }


        try {
          const data = JSON.parse(text);
          setCompanyApiResponseF(data);
          return data;
        } catch (error) {
          console.error('Error parsing Set F JSON:', error);
          return null;
        }
      });

      const fetchStockData = async (symbol: string, interval: string) => {
        const response = await fetch(
          `${GoLang_Company_Url}/api/v1/A8452548?symbol=${symbol}&interval=${interval}&diffandsplits=false&x-client=saleslife`,
          {
            method: "GET",
            headers: {
              accept: "application/json",
              authToken: localStorage.getItem("authToken") || "",
              "Content-Type": "application/json",
            },
          }
        );
        if (!response.ok)
          console.error(
            `Stock graph data HTTP error! status: ${response.status}`
          );
        return await response.json();
      };

      // Wait for company data API calls to complete (even if some fail)
      const results = await Promise.allSettled([
        setAPromise,
        setBPromise,
        setCPromise,
        setDPromise,
        setKeyPersonnelPromise,
        setPeopleYouKnowPromise,
        setEPromise,
        setFPromise,
      ]);

      // Safely extract values; failed promises become null so downstream can continue
      const [
        companyData,
        companyDataB,
        companyDataC,
        companyDataD,
        keyPersonnel,
        peopleYouKnow,
        companyDataE,
        companyDataF,
      ] = results.map((r) => (r.status === 'fulfilled' ? r.value : null));

      // Now that all API calls are settled, derive the ticker symbol if available
      const tickerSymbol = companyData?.data?.stock_symbol;
      console.log("tickerSymbol", tickerSymbol);

      // Fetch earnings call data if we have a ticker symbol
      if (tickerSymbol) {
        fetch(
          `${GoLang_Company_Url}/58D6D3B7?ticker=${tickerSymbol}&x-client=saleslife`,
          {
            method: "GET",
            headers: {
              accept: "application/json",
              authToken: "bef101cd-4eeb-4418-ae6f-660a51f6407d",
            },
          }
        )
          .then(async (response) => {
            if (!response.ok) {
              console.error(
                `Earnings call data HTTP error! status: ${response.status}`
              );
              return null;
            }
            const data = await response.json();
            console.log("Earnings call data:", data);
            console.log("Earnings call data success:", data.success);
            console.log("Earnings call data content:", data.data);
            if (data.success && data.data) {
              setEarningsCallData(data.data);
              console.log("Earnings call data set in state:", data.data);
            }
            return data;
          })
          .catch((error) => {
            console.error("Error fetching earnings call data:", error);
          });
      }

      let stockGraphData = null;
      let tickerNewsData = null;

      // Only fetch stock and news data if we have a ticker symbol
      if (tickerSymbol) {
        // Fetch stock data
        stockGraphData = await fetchStockData(tickerSymbol, "1d");

        // Fetch ticker news data
        try {
          const newsResponse = await fetch(
            `${GoLang_Company_Url}/api/v1/49A2EEF1?symbol=${tickerSymbol}&x-client=saleslife`,
            {
              method: "GET",
              headers: {
                accept: "application/json",
                authToken: localStorage.getItem("authToken") || "",
                "Content-Type": "application/json",
              },
            }
          );

          if (!newsResponse.ok) {
            throw new Error(
              `Ticker news data HTTP error! status: ${newsResponse.status}`
            );
          }

          tickerNewsData = await newsResponse.json();
        } catch (error) {
          console.error("Error fetching ticker news:", error);
          // Don't throw here, allow the app to continue even if news fetch fails
        }
      } else {
        console.log(
          "No ticker symbol found, skipping stock and news data fetch."
        );
      }

      // Update state with stock data
      setStockGraphApiResponse(stockGraphData);
      setTickerNewsResponse(tickerNewsData);
      setCurrentInterval("1d");

      // Save to IndexedDB
      const saveData = async (graphData: YahooFinanceStockData) => {
        await saveCompany(website, {
          companyData,
          companyDataB,
          companyDataC,
          companyDataD,
          companyDataE,
          companyDataF,
          stockGraphData: graphData,
          tickerNewsData,
          keyPersonnel,
          peopleYouKnow,
        });
      };

      await saveData(stockGraphData);
    } catch (error) {
      console.error("Error fetching company data:", error);
      // Only log if it's not an abort error
      if (error.name !== 'AbortError') {
        console.error("Error details:", error);
      }
    } finally {
      // Clean up event listener
      window.removeEventListener('beforeunload', cleanup);


      // Reset loading states
      setLoading(false);
      // Note: isNewCompanyLoading will be reset by CompanyTabularView when all APIs are loaded
    }
  };

  const fetchMenuItems = async () => {
    // STEP 1: Check cache first
    try {
      const cachedMenuGroups = await getSidebarCache();
      if (cachedMenuGroups && Array.isArray(cachedMenuGroups) && cachedMenuGroups.length > 0) {
        console.log('[fetchMenuItems] Found cached sidebar data, showing immediately');
        // Strip stale hardcoded ICP entries injected by an older version of this code
        const cached = (cachedMenuGroups as { moduleId: string; items: MenuItem[] }[]).map(g => ({
          ...g,
          items: g.items.filter((i: any) => i.id !== "icp-static"),
        }));
        // Inject Dashboards into cached data
        const cachedWithDash = [
          {
            moduleId: "Dashboards",
            items: [{ id: "dash-1", name: "Dashboards", moduleId: "Dashboards", isActive: true }]
          },
          ...cached
        ];
        setMenuGroups(cachedWithDash as any);
        setHasMenuLoaded(true);
      }
    } catch (cacheError) {
      console.log('[fetchMenuItems] Cache read failed:', cacheError);
    }

    // STEP 2: Always fetch fresh data in background
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/${GetMenuItems}`, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const rawData = await response.json();
      console.log("Raw menu data:", rawData);

      type MenuResponseItem = {
        id: string;
        name: string;
        moduleId: string;
        description: string;
        showSequence: number;
        hasSecondaryView: boolean;
        first: boolean;
        second: boolean;
        third: boolean;
        fourth: boolean;
        orgId: string;
      };

      const items: MenuResponseItem[] = Array.isArray(rawData) ? rawData : [];

      const groups: Record<string, MenuItem[]> = {};

      items.forEach(item => {
        if (!groups[item.moduleId]) {
          groups[item.moduleId] = [];
        }
        groups[item.moduleId].push({
          id: item.id,
          name: item.name,
          description: item.description,
          hasSecondaryView: item.hasSecondaryView,
          sequence: item.showSequence,
        } as unknown as MenuItem);
      });

      const menuGroupsArray = Object.keys(groups).map(moduleId => ({
        moduleId,
        items: groups[moduleId].sort((a, b) => (a.sequence || 0) - (b.sequence || 0))
      }));

      // Inject "Dashboards" as a top-level group
      const finalMenuGroups = [
        {
          moduleId: "Dashboards",
          items: [{ id: "dash-1", name: "Dashboards", moduleId: "Dashboards", isActive: true }]
        },
        ...menuGroupsArray
      ];

      setMenuGroups(finalMenuGroups);
      setHasMenuLoaded(true);

      // STEP 3: Update cache (no toast for sidebar)
      try {
        await saveSidebarCache(finalMenuGroups);
        await enforceLRU('sidebar_cache', 5);
        console.log('[fetchMenuItems] Updated sidebar cache');
      } catch (cacheError) {
        console.error('[fetchMenuItems] Failed to update sidebar cache:', cacheError);
      }

    } catch (error) {
      console.error("Error fetching menu items:", error);
      // Only set default menu items if there's a token but API failed
      if (localStorage.getItem("authToken")) {
        setMenuGroups([
          {
            moduleId: "Dashboards",
            items: [{ id: "dash-1", name: "Dashboards", moduleId: "Dashboards", isActive: true }]
          },
          {
            moduleId: "CRM",
            items: [
              { id: "1", name: "Users", moduleId: "CRM", isActive: true },
              { id: "2", name: "Companies", moduleId: "CRM", isActive: true },
              { id: "3", name: "Actions", moduleId: "CRM", isActive: true },
              { id: "4", name: "Prompts", moduleId: "CRM", isActive: true },
              { id: "5", name: "Success", moduleId: "CRM", isActive: true },
            ],
          },
        ]);
      }
    }
  };

  // Check access permission whenever location or menu items change
  useEffect(() => {
    if (!hasMenuLoaded) return;

    const path = location.pathname.toLowerCase();

    // Define public or always-allowed routes inside the dashboard
    if (path === '/dashboard' || path === '/vivi' || path === '/') {
      setAccessDenied(false);
      return;
    }

    // Helper to map paths to menu names
    // This mapping should match what's in sidebar routing AND what the API returns as names
    // API Names: "Vivi", "Companies", "Contacts", "Deals", "Meetings", "Reports", etc.
    const getRequiredMenuName = (path: string): string | null => {
      if (path.startsWith('/c/') || path === '/c' || path.startsWith('/contacts')) return 'Contacts';
      if (path.startsWith('/a/') || path === '/a' || path.startsWith('/companies')) return 'Companies';
      if (path.startsWith('/d/') || path === '/d' || path.startsWith('/deals')) return 'Deals';
      if (path.startsWith('/m/') || path === '/m' || path.startsWith('/meetings')) return 'Meetings';
      if (path.startsWith('/s/') || path === '/s' || path.startsWith('/success')) return 'Success';
      if (path.startsWith('/sb/') || path === '/sb' || path.startsWith('/soundbites')) return 'Objections'; // API name changed from SoundBites to Objections
      if (path.startsWith('/integrations')) return 'Integrations';
      if (path.startsWith('/myintegrations')) return 'My Integrations';
      if (path.startsWith('/dms') || path.startsWith('/dm-templates')) return 'DM';
      if (path.startsWith('/email-templates')) return 'Email Templates';
      if (path.startsWith('/playbooks')) return 'Playbooks'; // Not in sample response?
      if (path.startsWith('/battlecards')) return 'Battle cards';
      if (path.startsWith('/reports')) return 'Reports';
      if (path.startsWith('/my-files')) return 'My files';
      if (path.startsWith('/content-manager')) return 'Content manager';
      if (path.startsWith('/prompts')) return 'Prompts';
      if (path.startsWith('/users')) return 'Users';
      if (path.startsWith('/roles')) return 'Roles';
      if (path.startsWith('/handover')) return 'Handovers';
      if (path.startsWith('/customers')) return 'Customers';
      if (path.startsWith('/battlecardtemplates')) return 'Battle card template';
      if (path.startsWith('/managebattlecards')) return 'Manage battle cards';
      if (path.startsWith('/groups')) return 'Knowledge base groups';
      if (path.startsWith('/knowledgebase')) return 'Knowledge base';
      if (path.startsWith('/icp')) return 'ICPs';

      return null;
    };

    const requiredMenu = getRequiredMenuName(path);

    if (requiredMenu) {
      // Check if this menu item exists in the fetched groups
      // We need to check loosely or normalize names
      const hasAccess = menuGroups.some(group =>
        group.items.some(item => {
          const normalize = (s: string) => s.trim().toLowerCase();
          return normalize(item.name) === normalize(requiredMenu);
        })
      );

      console.log(`Access check for ${path} (Required: ${requiredMenu}): ${hasAccess ? 'Allowed' : 'Denied'}`);
      setAccessDenied(!hasAccess);
    } else {
      // If we can't map the route to a menu item, assume it's allowed or handled elsewhere (like 404)
      // or strictly deny. Let's start with loose:
      setAccessDenied(false);
    }

  }, [location.pathname, menuGroups, hasMenuLoaded]);

  const fetchFeatures = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/${GetFeatures}`, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok)
        console.error(`Features HTTP error! status: ${response.status}`);
      const data = await response.json();
      setFeatures(data || []);
    } catch (error) {
      console.error("Error fetching features:", error);
    }
  };

  const fetchFeaturesAndPermissions = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${API_BASE_URL}/${GetFeatureAndPermissions}`,
        {
          method: "GET",
          headers: {
            authToken: token || "",
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok)
        console.error(
          `Features and Permissions HTTP error! status: ${response.status}`
        );
      const data = await response.json();
      setFeaturePermissions(data || []);
      return data;
    } catch (error) {
      console.error("Error fetching features:", error);
      return [];
    }
  };

  const fetchRoles = useCallback(async (): Promise<RoleResponseModel[]> => {
    setIsRolesLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/F20F055F`, {
        headers: { authToken: token || "" },
      });
      if (!response.ok) {
        console.error(`Roles HTTP error! status: ${response.status}`);
        return [];
      }
      const data = await response.json();
      setRoles(data);
      return data;
    } catch (error) {
      console.error("Error fetching roles:", error);
      return [];
    } finally {
      setIsRolesLoading(false);
    }
  }, []);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/345C8531`, {
        headers: { authToken: token || "" },
      });
      if (!response.ok) {
        console.error(`Users HTTP error! status: ${response.status}`);
        return [];
      }
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchTeamMembers = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/F8C2A7B6`, {
        headers: { authToken: token || "" },
      });
      if (!response.ok) return;
      const data = await response.json();
      setTeamMembers(Array.isArray(data?.members) ? data.members : []);
    } catch (error) {
      console.error("Error fetching team members:", error);
    }
  };

  const fetchTeams = async (): Promise<Team[]> => {
    setLoadingTeams(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/B4E8C3D2`, {
        headers: { authToken: token || "" },
      });
      if (!response.ok) {
        console.error(`Teams HTTP error! status: ${response.status}`);
        return [];
      }
      const data = await response.json();
      const freshTeams: Team[] = Array.isArray(data) ? data : data?.items || data?.teams || data?.data || [];
      setTeams(freshTeams);
      return freshTeams;
    } catch (error) {
      console.error("Error fetching teams:", error);
      return [];
    } finally {
      setLoadingTeams(false);
    }
  };

  const handleTeamClick = (team: Team) => {
    setSelectedTeam(team);
    setSelectedSecondaryItem("details");
    const params = new URLSearchParams(searchParams);
    params.set("id", team.id);
    setSearchParams(params, { replace: true });
  };

  const handleCreateTeam = async (teamData: {
    name: string;
    managerUserId: string;
    memberUserIds: string[];
  }) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/A3F7B2C1`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: token || "",
        },
        body: JSON.stringify(teamData),
      });
      if (!response.ok) throw new Error("Failed to create team");
      await fetchTeams();
      setShowAddTeamForm(false);
      toast({
        description: `Team "${teamData.name}" has been created successfully`,
        variant: "default",
      });
    } catch (error) {
      console.error("Error creating team:", error);
      toast({
        description: "Failed to create team",
        variant: "destructive",
      });
    }
  };

  const handleUpdateTeam = async (teamData: {
    id: string;
    name: string;
    managerUserId: string;
    memberUserIds: string[];
  }) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/D6A0E5F4/${teamData.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          authToken: token || "",
        },
        body: JSON.stringify({
          name: teamData.name,
          managerUserId: teamData.managerUserId,
          memberUserIds: teamData.memberUserIds,
        }),
      });
      if (!response.ok) throw new Error("Failed to update team");
      const freshTeams = await fetchTeams();
      const updatedTeam = freshTeams.find((t) => t.id === teamData.id);
      if (updatedTeam) setSelectedTeam(updatedTeam);
      setSelectedSecondaryItem("details");
      toast({
        description: `Team "${teamData.name}" has been updated successfully`,
        variant: "default",
      });
    } catch (error) {
      console.error("Error updating team:", error);
      toast({
        description: "Failed to update team",
        variant: "destructive",
      });
    }
  };

  const handleDeleteTeam = async (teamId: string, teamName: string) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/E7B1F6A5/${teamId}`, {
        method: "DELETE",
        headers: { authToken: token || "" },
      });
      if (!response.ok) throw new Error("Failed to delete team");
      await fetchTeams();
      setSelectedTeam(null);
      setSelectedSecondaryItem("details");
      toast({
        description: `Team "${teamName}" has been deleted successfully`,
        variant: "default",
      });
    } catch (error) {
      console.error("Error deleting team:", error);
      toast({
        description: "Failed to delete team",
        variant: "destructive",
      });
    }
  };

  const fetchCustomers = async () => {
    setIsCustomersLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/A3C1F8D2`, {
        headers: { authToken: token || "" },
      });
      if (!response.ok) {
        console.error(`Customers HTTP error! status: ${response.status}`);
        return [];
      }
      const data = await response.json();
      setCustomers(data);
    } catch (error) {
      console.error("Error fetching customers:", error);
    } finally {
      setIsCustomersLoading(false);
    }
  };

  // const fetchUsersAndGroups = async () => {
  //   try {
  //     const token = localStorage.getItem("authToken");
  //     const response = await fetch(`${API_BASE_URL}/${GetUsers}`, {
  //       method: "GET",
  //       headers: {
  //         authToken: token || "",
  //         "Content-Type": "application/json",
  //       },
  //     });
  //     if (!response.ok)
  //       throw new Error(`HTTP error! status: ${response.status}`);
  //     const data = await response.json();
  //     const enrichedUsers = (data.users || []).map((user: User) => ({
  //       ...user,
  //       lastActive: user.lastActive || new Date().toISOString().split("T")[0],
  //       dateAdded: user.dateAdded || new Date().toISOString().split("T")[0],
  //       permissions: user.permissions || ["Data Export", "Data Import"],
  //     }));
  //     setUsers(enrichedUsers);
  //   } catch (error) {
  //     console.error("Error fetching users:", error);
  //   }
  // };

  const fetchBattleCards = useCallback(async () => {
    setIsBattleCardsLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      // Use API_ENDPOINTS.GET_BATTLE_CARDS if available or strict ID
      const url = `${API_BASE_URL}/916636EC`;
      const response = await fetch(url, {
        headers: { authToken: token || "" },
      });
      if (!response.ok) {
        throw new Error(`BattleCards HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setBattleCards(data);
      return data;
    } catch (error) {
      console.error("Error fetching battle cards:", error);
      return [];
    } finally {
      setIsBattleCardsLoading(false);
    }
  }, []);

  const handleBattleCardClick = (battleCard: BattleCardModel) => {
    setSelectedBattleCard(battleCard);
    setSelectedSecondaryItem("details");
    navigate(`/battlecards/${battleCard.id}`);
  };

  useEffect(() => {
    if (selectedMenu === "battlecards") {
      fetchBattleCards();
    }
  }, [selectedMenu, fetchBattleCards]);

  // Effect to handle direct URL navigation for battlecards
  useEffect(() => {
    if (selectedMenu === "battlecards" && location.pathname.startsWith("/battlecards/")) {
      const battleCardId = location.pathname.split("/").pop();
      if (battleCardId && battleCards.length > 0) {
        const card = battleCards.find(c => c.id === battleCardId);
        if (card) {
          setSelectedBattleCard(card);
          setSelectedSecondaryItem("details");
        }
      }
    }
  }, [selectedMenu, location.pathname, battleCards]);

  const fetchCompanies = useCallback(async (
    pageNum: number = 1,
    isInitialLoad: boolean = false
  ) => {
    try {
      console.log(
        `[fetchCompanies] Starting cache-first fetch - page: ${pageNum}, isInitialLoad: ${isInitialLoad}`
      );
      console.log(
        `[fetchCompanies] Current search state - isSearching: ${companiesIsSearching}, searchValue: "${companiesSearchValue}"`
      );

      // Determine search parameters for cache key
      const searchQuery = companiesIsSearching ? companiesSearchValue : undefined;
      const sortBy = 'name'; // Default sort
      const sortOrder = 'asc'; // Default order

      // STEP 1: Check cache first
      let cachedData: any = null;
      let showLoadingIndicator = true;

      try {
        cachedData = await getCompanyListCache(pageNum, searchQuery, sortBy, sortOrder);
        if (cachedData && cachedData.data.companies.length > 0) {
          console.log(`[fetchCompanies] Found cached data for page ${pageNum}, ${cachedData.data.companies.length} companies`);


          // Show cached data immediately
          setCompanies((prev) => {
            if (isInitialLoad || pageNum === 1) {
              return cachedData.data.companies;
            }


            // For pagination, merge with existing
            const existingCompaniesMap = new Map(prev.map((company) => [company.id, company]));
            const newCompanies = cachedData.data.companies.filter(
              (company) => !existingCompaniesMap.has(company.id)
            );
            return newCompanies.length > 0 ? [...prev, ...newCompanies] : prev;
          });


          setCompaniesHasMore(cachedData.data.hasMore);
          setCompaniesPage(pageNum);
          showLoadingIndicator = false; // Don't show loading since we have cached data
        }
      } catch (cacheError) {
        console.log('[fetchCompanies] Cache check failed, proceeding with API call:', cacheError);
      }

      // Only show loading indicator if no cached data
      if (showLoadingIndicator) {
        setCompaniesIsLoading(true);
      }

      // STEP 2: Always fetch fresh data in background
      const token = localStorage.getItem("authToken");
      const companiesMemberParam = companiesMemberUserIdsRef.current.length > 0 ? `&memberUserIds=${companiesMemberUserIdsRef.current.join(",")}` : "";
      const url =
        companiesIsSearching && companiesSearchValue.trim()
          ? `${API_BASE_URL}/${SearchCompaniesPaginated}?query=${encodeURIComponent(
            companiesSearchValue
          )}&page=${pageNum}&pageSize=${companiesPageSize}`
          : `${API_BASE_URL}/${GetCompaniesPaginated}?page=${pageNum}&pageSize=${companiesPageSize}&filter=${companiesFilter}${companiesRoleFilterId && currentUserRoleId ? `&filterId=${encodeURIComponent(companiesRoleFilterId)}&roleId=${encodeURIComponent(currentUserRoleId)}` : ""}${companiesMemberParam}`;

      console.log(`[fetchCompanies] Making background API call to: ${url}`);

      // Fetching companies from API
      const response = await fetch(url, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        console.error(`Dashboard - Error fetching companies: ${response.status}`);


        // If we have cached data, keep using it; otherwise show error
        if (!cachedData) {
          setCompanies([]);
          setCompaniesHasMore(false);
          return [] as Company[];
        } else {
          console.log('[fetchCompanies] API failed but using cached data');
          return cachedData.data.companies;
        }
      }

      const data = await response.json();
      console.log(`Dashboard - Fresh companies data received:`, data);

      // Process API response
      let companiesArray: Company[] = [];
      let hasMoreResults = false;

      if (Array.isArray(data)) {
        // Legacy format - direct array (fallback for older APIs)
        companiesArray = data;
        hasMoreResults = data.length === companiesPageSize;
        console.log(`[fetchCompanies] Using legacy array format, ${companiesArray.length} companies`);
      } else if (data && typeof data === 'object') {
        // New format - object with Companies and HasMore properties
        if (data.Companies && Array.isArray(data.Companies)) {
          companiesArray = data.Companies;
          hasMoreResults = data.HasMore === true;
          console.log(`[fetchCompanies] Using new object format, ${companiesArray.length} companies, hasMore: ${hasMoreResults}`);
        } else if (data.companies && Array.isArray(data.companies)) {
          // Alternative casing (lowercase)
          companiesArray = data.companies;
          hasMoreResults = data.hasMore === true || data.HasMore === true;
          console.log(`[fetchCompanies] Using lowercase object format, ${companiesArray.length} companies, hasMore: ${hasMoreResults}`);
        } else {
          console.error("Unexpected companies response format:", data);
          companiesArray = [];
          hasMoreResults = false;
        }
      } else {
        console.error("Invalid companies response:", data);
        companiesArray = [];
        hasMoreResults = false;
      }

      console.log(`Dashboard - Processed ${companiesArray.length} fresh companies, hasMore: ${hasMoreResults}`);

      // STEP 3: Update cache with fresh data
      try {
        await saveCompanyListCache(
          pageNum,
          companiesArray,
          hasMoreResults,
          undefined, // totalCount not available
          searchQuery,
          sortBy,
          sortOrder
        );
        await enforceLRU('company_list_cache', 50);
        console.log(`[fetchCompanies] Updated cache for page ${pageNum}`);
      } catch (cacheError) {
        console.error('[fetchCompanies] Failed to update cache:', cacheError);
      }

      // STEP 4: Update UI with fresh data (silently if we had cached data)
      setCompanies((prev) =>
        isInitialLoad || pageNum === 1
          ? companiesArray
          : [...prev, ...companiesArray]
      );
      setCompaniesHasMore(hasMoreResults);
      setCompaniesPage(pageNum);

      return companiesArray;
    } catch (error) {
      console.error("Dashboard - Error in fetchCompanies:", error);


      // Try to use cached data as fallback
      try {
        const searchQuery = companiesIsSearching ? companiesSearchValue : undefined;
        const fallbackCache = await getCompanyListCache(pageNum, searchQuery);


        if (fallbackCache && fallbackCache.data.companies.length > 0) {
          console.log('[fetchCompanies] Using cached data as error fallback');
          setCompanies(fallbackCache.data.companies);
          setCompaniesHasMore(fallbackCache.data.hasMore);
          return fallbackCache.data.companies;
        }
      } catch (cacheError) {
        console.log('[fetchCompanies] Cache fallback also failed');
      }


      // Final fallback
      setCompanies([]);
      setCompaniesHasMore(false);
      return [] as Company[];
    } finally {
      setCompaniesIsLoading(false);
    }
  }, [companiesIsSearching, companiesSearchValue, companiesPageSize, companiesFilter, companiesRoleFilterId, currentUserRoleId]);

  // New function to fetch sorted companies using API 3557AB0B with cache-first strategy
  const fetchSortedCompanies = useCallback(
    async (sortBy: 'name' | 'date', order: 'asc' | 'desc', pageNum: number = 1, isInitialLoad: boolean = false) => {
      try {
        console.log(`[fetchSortedCompanies] Starting cache-first fetch - sortBy: ${sortBy}, order: ${order}, page: ${pageNum}`);

        // STEP 1: Check cache first
        let cachedData: any = null;
        let showLoadingIndicator = true;

        try {
          cachedData = await getCompanyListCache(pageNum, undefined, sortBy, order);
          if (cachedData && cachedData.data.companies.length > 0) {
            console.log(`[fetchSortedCompanies] Found cached data for page ${pageNum}, ${cachedData.data.companies.length} companies`);


            // Show cached data immediately
            setCompanies((prev) => {
              if (isInitialLoad || pageNum === 1) {
                return cachedData.data.companies;
              }


              const existingCompaniesMap = new Map(prev.map((company) => [company.id, company]));
              const newCompanies = cachedData.data.companies.filter((company) => !existingCompaniesMap.has(company.id));
              return newCompanies.length > 0 ? [...prev, ...newCompanies] : prev;
            });


            setCompaniesHasMore(cachedData.data.hasMore);
            setCompaniesPage(pageNum);
            showLoadingIndicator = false;
          }
        } catch (cacheError) {
          console.log('[fetchSortedCompanies] Cache check failed, proceeding with API call:', cacheError);
        }

        // Only show loading indicator if no cached data
        if (showLoadingIndicator) {
          setCompaniesIsLoading(true);
        }

        // STEP 2: Always fetch fresh data in background
        const token = localStorage.getItem("authToken");
        const url = `${API_BASE_URL}/3557AB0B?sortBy=${sortBy}&order=${order}&page=${pageNum}&pageSize=${companiesPageSize}`;

        console.log(`[fetchSortedCompanies] Making background API call to: ${url}`);

        const response = await fetch(url, {
          method: "GET",
          headers: {
            authToken: token || "",
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          console.error(`Error sorting companies: ${response.status}`);


          // If we have cached data, keep using it; otherwise show error
          if (!cachedData) {
            setCompanies([]);
            setCompaniesHasMore(false);
            return [] as Company[];
          } else {
            console.log('[fetchSortedCompanies] API failed but using cached data');
            return cachedData.data.companies;
          }
        }

        const data = await response.json();
        console.log(`Sorted companies data received:`, data);

        // Handle new API response format: { Companies: [...], HasMore: boolean }
        let companiesArray: Company[] = [];
        let hasMoreResults = false;

        if (Array.isArray(data)) {
          // Legacy format - direct array
          companiesArray = data;
          hasMoreResults = data.length === companiesPageSize;
          console.log(`[fetchSortedCompanies] Using legacy array format, ${companiesArray.length} companies`);
        } else if (data && typeof data === 'object') {
          // New format - object with Companies and HasMore properties
          if (data.Companies && Array.isArray(data.Companies)) {
            companiesArray = data.Companies;
            hasMoreResults = data.HasMore === true;
            console.log(`[fetchSortedCompanies] Using new object format, ${companiesArray.length} companies, hasMore: ${hasMoreResults}`);
          } else if (data.companies && Array.isArray(data.companies)) {
            // Alternative casing (lowercase)
            companiesArray = data.companies;
            hasMoreResults = data.hasMore === true || data.HasMore === true;
            console.log(`[fetchSortedCompanies] Using lowercase object format, ${companiesArray.length} companies, hasMore: ${hasMoreResults}`);
          } else {
            console.error("Unexpected sorted companies response format:", data);
            companiesArray = [];
            hasMoreResults = false;
          }
        } else {
          console.error("Invalid sorted companies response:", data);
          companiesArray = [];
          hasMoreResults = false;
        }

        // Filter to only active companies
        const activeCompanies = companiesArray.filter((c) => c?.isActive === true);

        // STEP 3: Update cache with fresh data
        try {
          await saveCompanyListCache(
            pageNum,
            activeCompanies,
            hasMoreResults,
            undefined,
            undefined, // no search query for sorted
            sortBy,
            order
          );
          console.log(`[fetchSortedCompanies] Updated cache for page ${pageNum}`);
        } catch (cacheError) {
          console.error('[fetchSortedCompanies] Failed to update cache:', cacheError);
        }

        // STEP 4: Update UI with fresh data (silently if we had cached data)
        setCompanies((prev) => {
          if (isInitialLoad || pageNum === 1) {
            return activeCompanies;
          }


          const existingCompaniesMap = new Map(prev.map((company) => [company.id, company]));
          const newCompanies = activeCompanies.filter((company) => !existingCompaniesMap.has(company.id));
          return [...prev, ...newCompanies];
        });

        setCompaniesHasMore(hasMoreResults);
        setCompaniesPage(pageNum);

        return activeCompanies;
      } catch (error) {
        console.error("Error in fetchSortedCompanies:", error);


        // Try to use cached data as fallback
        try {
          const fallbackCache = await getCompanyListCache(pageNum, undefined, sortBy, order);


          if (fallbackCache && fallbackCache.data.companies.length > 0) {
            console.log('[fetchSortedCompanies] Using cached data as error fallback');
            setCompanies(fallbackCache.data.companies);
            setCompaniesHasMore(fallbackCache.data.hasMore);
            return fallbackCache.data.companies;
          }
        } catch (cacheError) {
          console.log('[fetchSortedCompanies] Cache fallback also failed');
        }


        setCompanies([]);
        setCompaniesHasMore(false);
        return [] as Company[];
      } finally {
        setCompaniesIsLoading(false);
      }
    },
    [companiesPageSize, companiesIsSearching, companiesSearchValue, companiesFilter, companiesRoleFilterId, currentUserRoleId, companiesMemberUserIds]
  );

  // New function to fetch companies filtered by industry using API 96EC1C09
  const fetchCompaniesByIndustry = useCallback(
    async (industry: string, pageNum: number = 1, isInitialLoad: boolean = false) => {
      try {
        console.log(`[fetchCompaniesByIndustry] Starting fetch - industry: ${industry}, page: ${pageNum}`);
        setCompaniesIsLoading(true);

        const url = `${API_BASE_URL}/96EC1C09?industry=${encodeURIComponent(industry)}&page=${pageNum}&pageSize=${companiesPageSize}`;
        console.log(`[fetchCompaniesByIndustry] Making API call to: ${url}`);

        const response = await fetch(url, {
          method: "GET",
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`Error fetching companies by industry: ${response.status}`);
        }

        const data = await response.json();
        console.log(`[fetchCompaniesByIndustry] API response received:`, data);

        // Handle API response format
        let companiesArray: Company[] = [];
        let hasMoreResults = false;

        if (Array.isArray(data)) {
          // Legacy format - direct array
          companiesArray = data;
          hasMoreResults = data.length === companiesPageSize;
          console.log(`[fetchCompaniesByIndustry] Using legacy array format, ${companiesArray.length} companies`);
        } else if (data && typeof data === 'object') {
          // New format - object with companies and hasMore properties
          if (data.companies && Array.isArray(data.companies)) {
            companiesArray = data.companies;
            hasMoreResults = data.hasMore === true || data.HasMore === true;
            console.log(`[fetchCompaniesByIndustry] Using object format, ${companiesArray.length} companies, hasMore: ${hasMoreResults}`);
          } else {
            console.error("Unexpected companies by industry response format:", data);
            companiesArray = [];
            hasMoreResults = false;
          }
        } else {
          console.error("Invalid companies by industry response:", data);
          companiesArray = [];
          hasMoreResults = false;
        }

        // Filter to only active companies
        const activeCompanies = companiesArray.filter((c) => c?.isActive === true);
        console.log(`[fetchCompaniesByIndustry] Processed ${activeCompanies.length} active companies for industry: ${industry}`);

        if (isInitialLoad) {
          setCompanies(activeCompanies);
        } else {
          // For pagination, merge with existing
          setCompanies(prev => {
            const existingCompaniesMap = new Map(prev.map((company) => [company.id, company]));
            const newCompanies = activeCompanies.filter((company) => !existingCompaniesMap.has(company.id));
            return [...prev, ...newCompanies];
          });
        }

        setCompaniesHasMore(hasMoreResults);
        setCompaniesPage(pageNum);

        return activeCompanies;
      } catch (error) {
        console.error("Error in fetchCompaniesByIndustry:", error);
        setCompanies([]);
        setCompaniesHasMore(false);
        return [] as Company[];
      } finally {
        setCompaniesIsLoading(false);
      }
    },
    [companiesPageSize]
  );

  const fetchContacts = useCallback(
    async (pageNum: number = 1, isInitialLoad: boolean = false) => {
      try {
        console.log(
          `[fetchContacts] Starting cache-first fetch - page: ${pageNum}, isInitialLoad: ${isInitialLoad}`
        );
        console.log(
          `[fetchContacts] Current search state - isSearching: ${contactsIsSearching}, searchValue: "${contactsSearchValue}"`
        );

        // Determine search parameters for cache key
        const searchQuery = contactsIsSearching ? contactsSearchValue : undefined;
        const industryFilter = contactsIndustryFilter || undefined;
        const sortBy = 'name'; // Default sort
        const sortOrder = 'asc'; // Default order

        // STEP 1: Check cache first
        let cachedData: any = null;
        let showLoadingIndicator = true;

        try {
          cachedData = await getContactListCache(pageNum, searchQuery, industryFilter, sortBy, sortOrder);
          if (cachedData && cachedData.data.contacts.length > 0) {
            console.log(`[fetchContacts] Found cached data for page ${pageNum}, ${cachedData.data.contacts.length} contacts`);


            // Show cached data immediately
            setContacts((prev) => {
              if (isInitialLoad || pageNum === 1) {
                return cachedData.data.contacts;
              }


              // For pagination, merge with existing
              const existingContactsMap = new Map(prev.map((contact) => [contact.id, contact]));
              const newContacts = cachedData.data.contacts.filter(
                (contact) => !existingContactsMap.has(contact.id)
              );
              return newContacts.length > 0 ? [...prev, ...newContacts] : prev;
            });


            setContactsHasMore(cachedData.data.hasMore);
            setContactsPage(pageNum);
            showLoadingIndicator = false; // Don't show loading since we have cached data
          }
        } catch (cacheError) {
          console.log('[fetchContacts] Cache check failed, proceeding with API call:', cacheError);
        }

        // Only show loading indicator if no cached data
        if (showLoadingIndicator) {
          setContactsIsLoading(true);
        }

        // STEP 2: Always fetch fresh data in background
        const token = localStorage.getItem("authToken");
        const isSearchActive = contactsIsSearching;
        let url;


        if (isSearchActive) {
          // For search, include industry filter if it exists
          url = `${API_BASE_URL}/${SearchContacts}?query=${encodeURIComponent(
            contactsSearchValue
          )}&page=${pageNum}&pageSize=${contactsPageSize}`;
          if (contactsIndustryFilter) {
            url += `&industry=${encodeURIComponent(contactsIndustryFilter)}`;
          }
        } else if (contactsIndustryFilter) {
          // If no search but industry filter is active, use industry filter API
          url = `${API_BASE_URL}/236492DD?industry=${encodeURIComponent(contactsIndustryFilter)}&page=${pageNum}&pageSize=${contactsPageSize}`;
        } else {
          // Default to regular contacts API
          const memberParam = contactsMemberUserIdsRef.current.length > 0 ? `&memberUserIds=${contactsMemberUserIdsRef.current.join(",")}` : "";
          url = `${API_BASE_URL}/${GetContactsPaginated}?page=${pageNum}&pageSize=${contactsPageSize}&filter=${contactsFilter}${contactsRoleFilterId && currentUserRoleId ? `&filterId=${encodeURIComponent(contactsRoleFilterId)}&roleId=${encodeURIComponent(currentUserRoleId)}` : ""}${memberParam}`;
        }

        console.log(`[fetchContacts] Making background API call to: ${url}`);

        // Fetching contacts from API
        const response = await fetch(url, {
          method: "GET",
          headers: {
            authToken: token || "",
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          console.error(`Dashboard - Error fetching contacts: ${response.status}`);


          // If we have cached data, keep using it; otherwise show error
          if (!cachedData) {
            setContacts([]);
            setContactsHasMore(false);
            return [] as Contact[];
          } else {
            console.log('[fetchContacts] API failed but using cached data');
            return cachedData.data.contacts;
          }
        }

        const data = await response.json();
        console.log(`Dashboard - Fresh contacts data received:`, data);

        // Process API response
        let contactsArray: Contact[] = [];
        let hasMoreResults = false;

        if (Array.isArray(data)) {
          // Legacy format - direct array (fallback for older APIs)
          contactsArray = data;
          hasMoreResults = data.length === contactsPageSize;
          console.log(`[fetchContacts] Using legacy array format, ${contactsArray.length} contacts`);
        } else if (data && typeof data === 'object') {
          // New format - object with Contacts and HasMore properties
          if (data.Contacts && Array.isArray(data.Contacts)) {
            contactsArray = data.Contacts;
            hasMoreResults = data.HasMore === true;
            console.log(`[fetchContacts] Using new object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
          } else if (data.contacts && Array.isArray(data.contacts)) {
            // Alternative casing (lowercase)
            contactsArray = data.contacts;
            hasMoreResults = data.hasMore === true || data.HasMore === true;
            console.log(`[fetchContacts] Using lowercase object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
          } else {
            console.error("Dashboard - Unexpected contacts response format:", data);
            contactsArray = [];
            hasMoreResults = false;
          }
        } else {
          console.error("Dashboard - Invalid contacts response:", data);
          contactsArray = [];
          hasMoreResults = false;
        }


        // Filter to only active contacts
        contactsArray = contactsArray.filter((c) => c?.isActive === true);
        console.log(`Dashboard - Processed ${contactsArray.length} fresh contacts, hasMore: ${hasMoreResults}`);

        // STEP 3: Update cache with fresh data
        try {
          await saveContactListCache(
            pageNum,
            contactsArray,
            hasMoreResults,
            undefined, // totalCount not available
            searchQuery,
            industryFilter,
            sortBy,
            sortOrder
          );
          await enforceLRU('contact_list_cache', 50);
          console.log(`[fetchContacts] Updated cache for page ${pageNum}`);
        } catch (cacheError) {
          console.error('[fetchContacts] Failed to update cache:', cacheError);
        }

        // STEP 4: Update UI with fresh data (silently if we had cached data)
        setContacts((prev) => {
          if (isInitialLoad || pageNum === 1) {
            return contactsArray;
          }

          // Create a map of fresh contacts by ID for faster lookup
          const freshContactsMap = new Map(
            contactsArray.map((contact) => [contact.id, contact])
          );

          // Replace existing contacts with fresh data, append new ones
          const merged = prev.map((contact) =>
            freshContactsMap.has(contact.id) ? freshContactsMap.get(contact.id)! : contact
          );
          const existingIds = new Set(prev.map((c) => c.id));
          const brandNewContacts = contactsArray.filter((c) => !existingIds.has(c.id));
          return brandNewContacts.length > 0 ? [...merged, ...brandNewContacts] : merged;
        });

        setContactsHasMore(hasMoreResults);
        setContactsPage(pageNum);

        return contactsArray;
      } catch (error) {
        console.error("Dashboard - Error in fetchContacts:", error);


        // Try to use cached data as fallback
        try {
          const searchQuery = contactsIsSearching ? contactsSearchValue : undefined;
          const industryFilter = contactsIndustryFilter || undefined;
          const fallbackCache = await getContactListCache(pageNum, searchQuery, industryFilter);


          if (fallbackCache && fallbackCache.data.contacts.length > 0) {
            console.log('[fetchContacts] Using cached data as error fallback');
            setContacts(fallbackCache.data.contacts);
            setContactsHasMore(fallbackCache.data.hasMore);
            return fallbackCache.data.contacts;
          }
        } catch (cacheError) {
          console.log('[fetchContacts] Cache fallback also failed');
        }


        // Final fallback
        setContacts([]);
        setContactsHasMore(false);
        return [] as Contact[];
      } finally {
        setContactsIsLoading(false);
      }
    },
    [contactsIsSearching, contactsSearchValue, contactsPageSize, contactsFilter, contactsIndustryFilter, contactsRoleFilterId, currentUserRoleId, contactsMemberUserIds]
  );

  // New function to fetch contacts filtered by industry using API 236492DD
  const fetchContactsByIndustry = useCallback(
    async (industry: string, pageNum: number = 1, isInitialLoad: boolean = false) => {
      try {
        console.log(`[fetchContactsByIndustry] Starting fetch - industry: ${industry}, page: ${pageNum}`);
        setContactsIsLoading(true);

        const token = localStorage.getItem("authToken");
        const url = `${API_BASE_URL}/236492DD?industry=${encodeURIComponent(industry)}&page=${pageNum}&pageSize=${contactsPageSize}`;

        console.log(`[fetchContactsByIndustry] Making API call to: ${url}`);

        const response = await fetch(url, {
          method: "GET",
          headers: {
            authToken: token || "",
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          console.error(`Error filtering contacts by industry: ${response.status}`);
          setContacts([]);
          setContactsHasMore(false);
          return [] as Contact[];
        }

        const data = await response.json();
        console.log(`Contacts filtered by industry data received:`, data);

        // Handle new API response format: { Contacts: [...], HasMore: boolean }
        let contactsArray: Contact[] = [];
        let hasMoreResults = false;

        if (Array.isArray(data)) {
          // Legacy format - direct array
          contactsArray = data;
          hasMoreResults = data.length === contactsPageSize;
          console.log(`[fetchContactsByIndustry] Using legacy array format, ${contactsArray.length} contacts`);
        } else if (data && typeof data === 'object') {
          // New format - object with Contacts and HasMore properties
          if (data.Contacts && Array.isArray(data.Contacts)) {
            contactsArray = data.Contacts;
            hasMoreResults = data.HasMore === true;
            console.log(`[fetchContactsByIndustry] Using new object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
          } else if (data.contacts && Array.isArray(data.contacts)) {
            // Alternative casing (lowercase)
            contactsArray = data.contacts;
            hasMoreResults = data.hasMore === true || data.HasMore === true;
            console.log(`[fetchContactsByIndustry] Using lowercase object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
          } else {
            console.error("Unexpected contacts by industry response format:", data);
            contactsArray = [];
            hasMoreResults = false;
          }
        } else {
          console.error("Invalid contacts by industry response:", data);
          contactsArray = [];
          hasMoreResults = false;
        }

        // Filter to only active contacts
        const activeContacts = contactsArray.filter((c) => c?.isActive === true);

        // Update state
        setContacts((prev) => {
          if (isInitialLoad || pageNum === 1) {
            return activeContacts;
          }


          const existingContactsMap = new Map(prev.map((contact) => [contact.id, contact]));
          const newContacts = activeContacts.filter((contact) => !existingContactsMap.has(contact.id));
          return [...prev, ...newContacts];
        });

        setContactsHasMore(hasMoreResults);
        setContactsPage(pageNum);

        return activeContacts;
      } catch (error) {
        console.error("Error in fetchContactsByIndustry:", error);
        setContacts([]);
        setContactsHasMore(false);
        return [] as Contact[];
      } finally {
        setContactsIsLoading(false);
      }
    },
    [contactsPageSize]
  );

  // New function to fetch contacts filtered by stage using API DFE44EAD
  const fetchContactsByStage = useCallback(
    async (stage: string, pageNum: number = 1, isInitialLoad: boolean = false) => {
      try {
        console.log(`[fetchContactsByStage] Starting fetch - stage: ${stage}, page: ${pageNum}`);
        setContactsIsLoading(true);

        const token = localStorage.getItem("authToken");
        const url = `${API_BASE_URL}/DFE44EAD?stage=${encodeURIComponent(stage)}&page=${pageNum}&pageSize=${contactsPageSize}`;

        console.log(`[fetchContactsByStage] Making API call to: ${url}`);

        const response = await fetch(url, {
          method: "GET",
          headers: {
            authToken: token || "",
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          console.error(`Error filtering contacts by stage: ${response.status}`);
          setContacts([]);
          setContactsHasMore(false);
          return [] as Contact[];
        }

        const data = await response.json();
        console.log(`Contacts filtered by stage data received:`, data);

        // Handle API response format: { Contacts: [...], HasMore: boolean }
        let contactsArray: Contact[] = [];
        let hasMoreResults = false;

        if (Array.isArray(data)) {
          // Legacy format - direct array
          contactsArray = data;
          hasMoreResults = data.length === contactsPageSize;
          console.log(`[fetchContactsByStage] Using legacy array format, ${contactsArray.length} contacts`);
        } else if (data && typeof data === 'object') {
          // New format - object with Contacts and HasMore properties
          if (data.Contacts && Array.isArray(data.Contacts)) {
            contactsArray = data.Contacts;
            hasMoreResults = data.HasMore === true;
            console.log(`[fetchContactsByStage] Using new object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
          } else if (data.contacts && Array.isArray(data.contacts)) {
            // Alternative casing (lowercase)
            contactsArray = data.contacts;
            hasMoreResults = data.hasMore === true || data.HasMore === true;
            console.log(`[fetchContactsByStage] Using lowercase object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
          } else {
            console.error("Unexpected contacts by stage response format:", data);
            contactsArray = [];
            hasMoreResults = false;
          }
        } else {
          console.error("Invalid contacts by stage response:", data);
          contactsArray = [];
          hasMoreResults = false;
        }

        // Filter to only active contacts
        const activeContacts = contactsArray.filter((c) => c?.isActive === true);

        // Debug: Log first contact to see data structure
        if (activeContacts.length > 0) {
          console.log('[fetchContactsByStage] Sample contact data:', {
            firstName: activeContacts[0].firstName,
            lastName: activeContacts[0].lastName,
            outreachCooldown: activeContacts[0].outreachCooldown,
            OutreachCooldown: (activeContacts[0] as any).OutreachCooldown,
            allKeys: Object.keys(activeContacts[0])
          });
        }

        // Update state
        setContacts((prev) => {
          if (isInitialLoad || pageNum === 1) {
            return activeContacts;
          }

          const existingContactsMap = new Map(prev.map((contact) => [contact.id, contact]));
          const newContacts = activeContacts.filter((contact) => !existingContactsMap.has(contact.id));
          return [...prev, ...newContacts];
        });

        setContactsHasMore(hasMoreResults);
        setContactsPage(pageNum);

        return activeContacts;
      } catch (error) {
        console.error("Error in fetchContactsByStage:", error);
        setContacts([]);
        setContactsHasMore(false);
        return [] as Contact[];
      } finally {
        setContactsIsLoading(false);
      }
    },
    [contactsPageSize]
  );

  // New function to fetch sorted contacts using API C4BA3F62
  const fetchSortedContacts = useCallback(
    async (sortBy: 'name' | 'date', order: 'asc' | 'desc', pageNum: number = 1, isInitialLoad: boolean = false) => {
      try {
        console.log(`[fetchSortedContacts] Starting fetch - sortBy: ${sortBy}, order: ${order}, page: ${pageNum}`);
        setContactsIsLoading(true);

        const token = localStorage.getItem("authToken");
        const url = `${API_BASE_URL}/C4BA3F62?sortBy=${sortBy}&order=${order}&page=${pageNum}&pageSize=${contactsPageSize}`;

        console.log(`[fetchSortedContacts] Making API call to: ${url}`);

        const response = await fetch(url, {
          method: "GET",
          headers: {
            authToken: token || "",
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          console.error(`Error sorting contacts: ${response.status}`);
          setContacts([]);
          setContactsHasMore(false);
          return [] as Contact[];
        }

        const data = await response.json();
        console.log(`Sorted contacts data received:`, data);

        // Handle new API response format: { Contacts: [...], HasMore: boolean }
        let contactsArray: Contact[] = [];
        let hasMoreResults = false;

        if (Array.isArray(data)) {
          // Legacy format - direct array
          contactsArray = data;
          hasMoreResults = data.length === contactsPageSize;
          console.log(`[fetchSortedContacts] Using legacy array format, ${contactsArray.length} contacts`);
        } else if (data && typeof data === 'object') {
          // New format - object with Contacts and HasMore properties
          if (data.Contacts && Array.isArray(data.Contacts)) {
            contactsArray = data.Contacts;
            hasMoreResults = data.HasMore === true;
            console.log(`[fetchSortedContacts] Using new object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
          } else if (data.contacts && Array.isArray(data.contacts)) {
            // Alternative casing (lowercase)
            contactsArray = data.contacts;
            hasMoreResults = data.hasMore === true || data.HasMore === true;
            console.log(`[fetchSortedContacts] Using lowercase object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
          } else {
            console.error("Unexpected sorted contacts response format:", data);
            contactsArray = [];
            hasMoreResults = false;
          }
        } else {
          console.error("Invalid sorted contacts response:", data);
          contactsArray = [];
          hasMoreResults = false;
        }

        // Filter to only active contacts
        const activeContacts = contactsArray.filter((c) => c?.isActive === true);

        // Update state
        setContacts((prev) => {
          if (isInitialLoad || pageNum === 1) {
            return activeContacts;
          }


          const existingContactsMap = new Map(prev.map((contact) => [contact.id, contact]));
          const newContacts = activeContacts.filter((contact) => !existingContactsMap.has(contact.id));
          return [...prev, ...newContacts];
        });

        setContactsHasMore(hasMoreResults);
        setContactsPage(pageNum);

        return activeContacts;
      } catch (error) {
        console.error("Error in fetchSortedContacts:", error);
        setContacts([]);
        setContactsHasMore(false);
        return [] as Contact[];
      } finally {
        setContactsIsLoading(false);
      }
    },
    [contactsPageSize]
  );

  type FetchContactByIdOptions = {
    skipNavigation?: boolean;
    refreshData?: boolean;
  };

  const fetchContactById = useCallback(
    async (
      contactId: string,
      attendeeEmail?: string,
      attendeeName?: string,
      attendeeLinkedin?: string,
      options?: FetchContactByIdOptions
    ) => {
      try {
        // Set the current contact ID to track which contact we're fetching data for
        currentContactIdRef.current = contactId;
        console.log(
          `Setting current contact ID to: ${contactId} (fetchContactById)`
        );

        setLoading(true);
        const token = localStorage.getItem("authToken");
        const shouldSkipNavigation = options?.skipNavigation ?? false;

        console.log(`Dashboard - Fetching contact by ID: ${contactId}`);

        // Try to fetch the contact from the API - COMMENTED OUT
        console.log('B49DF23F API is commented out - skipping contact fetch');
        // const response = await fetch(`${API_BASE_URL}/B49DF23F/${contactId}`, {
        //   method: "GET",
        //   headers: {
        //     authToken: token || "",
        //     "Content-Type": "application/json",
        //   },
        // });

        // Simulate failed response to create temporary contact
        const response = { ok: false } as Response;

        // Check if the contact ID has changed during the fetch
        if (currentContactIdRef.current !== contactId) {
          console.log(
            `Skipping response processing - current contact changed from ${contactId} to ${currentContactIdRef.current}`
          );
          return; // Exit early if the contact has changed
        }

        if (!response.ok) {
          console.log(
            `Dashboard - Contact not found in API, creating temporary contact`
          );

          // If we have attendee information, create a temporary contact
          if (attendeeName && attendeeEmail) {
            const tempContact: Contact = {
              id: contactId,
              firstName: attendeeName.split(" ")[0] || "",
              lastName: attendeeName.split(" ").slice(1).join(" ") || "",
              displayName: attendeeName,
              email: attendeeEmail,
              designation: "",
              linkedin: attendeeLinkedin || "",
              isActive: true,
              userId: localStorage.getItem("userId") || "",
              orgId: localStorage.getItem("orgId") || "",
              createdDate: new Date().toISOString(),
              modifiedDate: new Date().toISOString(),
            };

            // Check again if the contact ID has changed
            if (currentContactIdRef.current !== contactId) {
              console.log(
                `Skipping temp contact processing - current contact changed from ${contactId} to ${currentContactIdRef.current}`
              );
              return;
            }

            // Set the selected contact and fetch its data
            setSelectedContact(attendeeName);
            // Temp contact has no CRM contact ID — do not attempt name-based lookup
            fetchContactData(tempContact, options?.refreshData ?? false);

            // Show notification that this is a temporary contact
            setNotification({
              message:
                "This contact is not in your contacts list. Add it to save for future reference.",
              type: "info",
            });
            setTimeout(() => setNotification(null), 5000);
            return;
          }

          // No attendee info — still proceed with fetchContactData using minimal contact
          // so the skeleton clears and the enrichment API runs
          if (currentContactIdRef.current === contactId) {
            const minimalContact: Contact = {
              id: contactId,
              firstName: "",
              lastName: "",
              displayName: "",
              email: attendeeEmail || "",
              designation: "",
              linkedin: attendeeLinkedin || "",
              isActive: true,
              userId: localStorage.getItem("userId") || "",
              orgId: localStorage.getItem("orgId") || "",
              createdDate: new Date().toISOString(),
              modifiedDate: new Date().toISOString(),
            };
            fetchContactData(minimalContact, options?.refreshData ?? false);
          }
          return;
        }

        const contact: Contact = await response.json();
        console.log(
          `Dashboard - Contact found in API: ${contact.firstName} ${contact.lastName}`
        );

        // Check again if the contact ID has changed
        if (currentContactIdRef.current !== contactId) {
          console.log(
            `Skipping contact data processing - current contact changed from ${contactId} to ${currentContactIdRef.current}`
          );
          return;
        }

        // Get the current search parameter from URL
        const queryParams = new URLSearchParams(window.location.search);
        const searchParam = queryParams.get("search");

        const pathnameLower = window.location.pathname.toLowerCase();
        const isCompanyRoute =
          pathnameLower.startsWith("/companies") || pathnameLower.startsWith("/a");

        if (!shouldSkipNavigation) {
          // Update URL to reflect the selected contact, preserving search parameter if it exists
          if (isCompanyRoute) {
            console.log(
              `Skipping contact URL navigation because current route is company route: ${window.location.pathname}`
            );
          } else if (searchParam) {
            navigate(
              `/c/${contact.id}?search=${encodeURIComponent(searchParam)}`
            );
            // Set the search value but don't trigger a search here
            // The search will be triggered by handleRouteParams if needed
            setContactsSearchValue(searchParam);
          } else {
            navigate(`/c/${contact.id}`);
          }
        } else if (searchParam) {
          // Preserve the search value so the contact list can stay in sync when needed
          setContactsSearchValue(searchParam);
        }

        // Update the contacts list to include this contact if it's not already there
        setContacts((prevContacts) => {
          if (!prevContacts.some((c) => c.id === contact.id)) {
            return [...prevContacts, contact];
          }
          return prevContacts;
        });

        // Important: We don't trigger a search here as it would cause duplicate API calls
        // The search is handled by handleRouteParams after this function completes

        // Set the selected contact and fetch its data
        setSelectedContact(contact.firstName + " " + contact.lastName);
        setSelectedContactId(contact.id);
        setSelectedContactEmail(contact.email);
        setSelectedContactPhone(contact.phone);
        fetchContactData(contact, options?.refreshData ?? false);
      } catch (error) {
        // Handle error fetching contact by ID - only if this is still the current contact
        if (currentContactIdRef.current === contactId) {
          setNotification({
            message: `Failed to fetch contact: ${error instanceof Error ? error.message : "Unknown error"
              }`,
            type: "error",
          });
          setTimeout(() => setNotification(null), 3000);
          // Clear loading on error — fetchContactData was either never reached
          // or hasn't started yet, so we must clean up the setLoading(true) from line 5828.
          setLoading(false);
        }
      }
      // NOTE: No finally { setLoading(false) } here — fetchContactData (line 5975) is NOT
      // awaited, so a finally block would immediately clobber the setLoading(true) inside
      // fetchContactData before the 74683A13 API has a chance to respond. fetchContactData
      // manages its own loading state internally (setLoading(false) on success/error).
    },
    [navigate, fetchContactData]
  );

  // Handle contact selection from meeting attendees
  const handleSelectContact = useCallback(
    (event: CustomEvent) => {
      const pathnameLower = window.location.pathname.toLowerCase();
      const isCompanyRoute =
        pathnameLower.startsWith("/companies") || pathnameLower.startsWith("/a");
      if (isCompanyRoute) {
        console.log(
          `Ignoring selectContact event because current route is company route: ${window.location.pathname}`
        );
        return;
      }

      console.log(
        "Dashboard - Contact selection event received:",
        event.detail
      );

      // Set the menu to contacts
      setSelectedMenu("contacts");

      // Ensure the contact details panel remains collapsed by default
      // The user can open it manually from the ContactHeader
      setShowContactDetailsPanel(false);

      // Set the selected contact
      if (event.detail && event.detail.id) {
        console.log(
          `Dashboard - Setting selected contact: ${event.detail.name} (${event.detail.id})`
        );

        // Set the current contact ID to track which contact we're fetching data for
        currentContactIdRef.current = event.detail.id;
        console.log(
          `Setting current contact ID to: ${event.detail.id} (handleSelectContact)`
        );

        // Check if the contact exists in our contacts list
        const existingContact = contacts.find((c) => c.id === event.detail.id);

        if (existingContact) {
          console.log(
            `Dashboard - Found existing contact in list: ${existingContact.firstName} ${existingContact.lastName}`
          );
          // Set the selected contact and secondary item
          setSelectedContact(
            existingContact.firstName + " " + existingContact.lastName
          );
          setSelectedContactId(existingContact.id);
          setSelectedSecondaryItem(existingContact.id);

          // Fetch contact data
          fetchContactData(existingContact);
        } else {
          console.log(
            `Dashboard - Contact not found in list, fetching by ID: ${event.detail.id}`
          );
          // Fetch contact by ID with attendee information
          fetchContactById(
            event.detail.id,
            event.detail.email,
            event.detail.name,
            event.detail.linkedin
          );
        }
      }
    },
    [
      contacts,
      fetchContactData,
      fetchContactById,
      setSelectedContact,
      setSelectedMenu,
      setSelectedSecondaryItem,
    ]
  );

  // NOTE: The selectContact event listener has been moved after the searchTimeoutRef declaration
  // to avoid using the variable before it's declared

  // Handle company selection from meeting companies
  const handleSelectCompany = useCallback(
    (event: CustomEvent) => {
      console.log(
        "Dashboard - Company selection event received:",
        event.detail
      );

      // Set the menu to companies
      setSelectedMenu("companies");

      // Set the selected company
      if (event.detail) {
        // Check if the detail is an object with id and name properties (new format)
        if (typeof event.detail === "object" && event.detail.id) {
          console.log(
            `Dashboard - Setting selected company ID: ${event.detail.id}, Name: ${event.detail.name}`
          );

          // Set the selected company name (for display in header)
          setSelectedCompany(event.detail.name);
          setSelectedSecondaryItem(event.detail.id);


          // Create a Company object from the event data
          const companyObj: Company = {
            id: event.detail.id,
            name: event.detail.name,
            website: event.detail.website || "",
            // Add other required fields with default values
            domain: event.detail.website || "",
            isActive: true,
            userId: "",
            createdDate: "",
            modifiedDate: "",
            linkedin: "",
            facebook: "",
            x: "",
            hq: "",
            addresses: "",
            locations: "",
            otherDomains: "",
            // Add API response properties required by the Company type
            success: true,
            status_code: 200,
            message: "",
            data: {
              id: event.detail.id,
              company_overview: {
                name: event.detail.name,
                industry_type: null,
                founding_year: null,
                mission: null,
                vision: null,
                tagline: null,
                summary: null
              },
              history_future_outlook: {
                history: null,
                timelines: [],
                future_milestones: null,
                strategic_planning: null
              },
              branding_operations: {
                logo: null,
                contact_details: null,
                tags: null,
                domain: event.detail.website || null,
                headquarters: null,
                other_locations: null,
                corporate_hierarchy: null
              },
              funding_events: [],
              workforce_overview: {
                total_headcount: null,
                dept_headcount: null
              },
              achievements_recognition: [],
              financial_overview: {
                stock_ticker_symbol: null,
                listed_market_exchange: null,
                annual_revenue_displayed: null,
                annual_revenue_numeric: null,
                total_funding_received: null,
                last_funding_round_date: null,
                latest_funding_stage: null
              }
            }
          };


          // Set the selected company object
          console.log(`Dashboard - Setting selectedCompanyObject:`, companyObj);
          setSelectedCompanyObject(companyObj);


          // If website is provided, fetch company data
          if (event.detail.website) {
            console.log(`Dashboard - Fetching company data for website: ${event.detail.website}`);
            fetchCompanyData(event.detail.website, event.detail.id);
          }

          // Update URL to reflect the selected company
          navigate(`/a/${event.detail.id}`);
        } else {
          // Handle legacy format (just ID)
          console.log(
            `Dashboard - Setting selected company ID (legacy format): ${event.detail}`
          );

          // Set the selected company ID
          setSelectedCompany(event.detail);
          setSelectedSecondaryItem(event.detail);

          // Update URL to reflect the selected company
          navigate(`/a/${event.detail}`);
        }
      }
    },
    [navigate, setSelectedCompany, setSelectedMenu, setSelectedSecondaryItem]
  );

  // Handle contact search from KeyPersonnelCard and MeetingDetail
  const handleSetContactSearch = useCallback(
    (event: CustomEvent) => {
      console.log("Dashboard - Contact search event received:", event.detail);

      // Extract search term - handle both formats
      let searchTerm = "";
      let contactId = "";
      let forceDataFetch = false;

      if (typeof event.detail === "string") {
        // Format from KeyPersonnelCard
        searchTerm = event.detail;
      } else if (
        event.detail &&
        typeof event.detail === "object" &&
        "searchTerm" in event.detail
      ) {
        // Format from MeetingDetail
        searchTerm = event.detail.searchTerm;
        // If there's a contactId in the event, store it for later use
        if ("contactId" in event.detail) {
          contactId = event.detail.contactId;
        }
        // Check if we should force data fetch (coming from MeetingDetail)
        if ("forceDataFetch" in event.detail) {
          forceDataFetch = !!event.detail.forceDataFetch;
        }
      }

      // Set the search value if we have a valid search term
      if (searchTerm) {
        console.log("Setting contact search value to:", searchTerm);

        // Prevent the contacts reset effect from clearing the search and fetching blank
        skipContactsResetRef.current = true;

        // Set the menu to contacts first
        setSelectedMenu("contacts");

        // Ensure the contact details panel remains collapsed by default
        // The user can open it manually from the ContactHeader
        setShowContactDetailsPanel(false);

        // IMPORTANT: We need to make sure the search is properly triggered
        // First, set the search value and trigger search state
        setContactsSearchValue(searchTerm);
        setContactsIsSearching(true);
        setContactsPage(1);

        // Force the search to be active by directly setting the state
        // This ensures the correct API endpoint is used
        const token = localStorage.getItem("authToken");
        let searchUrl = `${API_BASE_URL}/0DD9175F?query=${encodeURIComponent(
          searchTerm
        )}&page=1&pageSize=${contactsPageSize}`;
        if (contactsIndustryFilter) {
          searchUrl += `&industry=${encodeURIComponent(contactsIndustryFilter)}`;
        }

        console.log(
          `Dashboard - Directly fetching contacts with search: ${searchUrl}`
        );

        // Immediately perform the search API call
        fetch(searchUrl, {
          method: "GET",
          headers: {
            authToken: token || "",
            "Content-Type": "application/json",
          },
        })
          .then((response) => {
            if (!response.ok) {
              console.error(
                `Dashboard - Error fetching contacts with search: ${response.status}`
              );
              return null;
            }
            return response.json();
          })
          .then((data) => {
            if (!data) return;

            console.log(`Dashboard - Search results received:`, data);

            // Process search results
            let contactsArray: Contact[] = [];

            // Handle different response formats
            if (Array.isArray(data)) {
              contactsArray = data;
            } else if (data.contacts && Array.isArray(data.contacts)) {
              contactsArray = data.contacts;
            }

            // Keep only active contacts
            contactsArray = contactsArray.filter((c) => c?.isActive === true);
            console.log(
              `Dashboard - Processed ${contactsArray.length} contacts from search`
            );

            // Update contacts list with search results
            setContacts(contactsArray);
            setContactsHasMore(contactsArray.length === contactsPageSize);
            setContactsIsLoading(false);

            // If we have a contactId, directly fetch and show that contact
            if (contactId) {
              console.log(
                `We have a contactId (${contactId}), fetching directly`
              );
              fetchContactById(contactId, searchTerm, undefined, undefined);
            } else if (searchTerm.includes("@")) {
              // Try to find a matching contact by email
              const matchingContact = contactsArray.find(
                (c) =>
                  c.email && c.email.toLowerCase() === searchTerm.toLowerCase()
              );

              if (matchingContact) {
                console.log(
                  `Found matching contact by email: ${matchingContact.firstName} ${matchingContact.lastName}`
                );
                // Set the selected contact and fetch its data
                setSelectedContact(
                  matchingContact.firstName + " " + matchingContact.lastName
                );
                setSelectedContactId(matchingContact.id);
                setSelectedContactEmail(matchingContact.email);
                setSelectedContactPhone(matchingContact.phone);

                // Always fetch contact data if forceDataFetch is true
                // This ensures data is refreshed when coming from MeetingDetail
                if (forceDataFetch) {
                  console.log(
                    `Force fetching contact data for: ${matchingContact.id} with refresh=true`
                  );
                  // Pass true as the second parameter to force a refresh
                  fetchContactData(matchingContact, true);
                } else {
                  // Only fetch if we don't already have the data
                  console.log(
                    `Regular fetch for contact data: ${matchingContact.id}`
                  );
                  fetchContactData(matchingContact, false);
                }

                // Update URL to reflect the selected contact
                navigate(`/c/${matchingContact.id}`);
              }
            }
          })
          .catch((error) => {
            console.error("Dashboard - Error in direct contact search:", error);
            setContactsIsLoading(false);
          });
      }
    },
    [
      API_BASE_URL,
      contactsPageSize,
      fetchContactById,
      fetchContactData,
      navigate,
      setContacts,
      setContactsHasMore,
      setContactsIsLoading,
      setContactsIsSearching,
      setContactsPage,
      setContactsSearchValue,
      setSelectedContact,
      setSelectedContactId,
      setSelectedMenu,
      setShowContactDetailsPanel,
    ]
  );

  // This function is used by the event listener below

  // Handle company search from MeetingDetail
  const handleSetCompanySearch = useCallback(
    (event: CustomEvent) => {
      console.log("Dashboard - Company search event received:", event.detail);

      // Extract the search term from the event detail
      const { searchTerm } = event.detail;

      if (searchTerm) {
        // Set the company search value
        setCompaniesSearchValue(searchTerm);

        // Set the menu to companies
        setSelectedMenu("companies");

        // Trigger search with the new value
        setCompaniesIsSearching(true);
        setCompaniesPage(1);
        fetchCompanies(1, true);
      }
    },
    [fetchCompanies]
  );

  // WebhookUpdate handler for CRM data changes
  useEffect(() => {
    const handleWebhookUpdate = (payload: WebhookUpdatePayload) => {
      console.log("[Dashboard] WebhookUpdate event received:", payload);

      if (payload.type === "crm") {
        const currentMenu = selectedMenuRef.current;
        switch (payload.objectType) {
          case "contact":
            if (currentMenu === "customers" || currentMenu === "contacts") {
              console.log("[Dashboard] CRM contact update — refreshing contacts");
              fetchContacts(1, true);
            }
            break;
          case "company":
            if (currentMenu === "companies") {
              console.log("[Dashboard] CRM company update — refreshing companies");
              fetchCompanies(1);
            }
            break;
          case "deal":
            if (currentMenu === "deals") {
              console.log("[Dashboard] CRM deal update — refreshing deals");
              fetchDeals();
            }
            break;
          case "activity":
            // Activities can affect contacts and deals; refresh whichever is active
            if (currentMenu === "customers" || currentMenu === "contacts") {
              console.log("[Dashboard] CRM activity update — refreshing contacts");
              fetchContacts(1, true);
            } else if (currentMenu === "deals") {
              console.log("[Dashboard] CRM activity update — refreshing deals");
              fetchDeals();
            }
            break;
        }
      }
    };

    webSocketService.onWebhookUpdate(handleWebhookUpdate);
    return () => {
      webSocketService.offWebhookUpdate(handleWebhookUpdate);
    };
  }, [fetchContacts, fetchCompanies, fetchDeals]);

  // Clear selected items and search values when changing menu items
  useEffect(() => {
    // Clear meeting selection when navigating away from meetings routes
    if (!location.pathname.toLowerCase().startsWith("/m")) {
      setSelectedManageMeeting(null);
    }

    // Clear meeting details when navigating to meetings page
    if (selectedMenu === "meetings") {
      const pathLower = location.pathname.toLowerCase();
      const isMeetingListRoute = pathLower === "/meetings" || pathLower === "/m";
      if (isMeetingListRoute) {
        setSelectedManageMeeting(null);
      }
    }

    // Clear search values when navigating between different sections
    if (selectedMenu !== "contacts") {
      setContactsSearchValue("");
      setContactsIsSearching(false);
    }

    if (selectedMenu !== "companies") {
      setCompaniesSearchValue("");
      setCompaniesIsSearching(false);
    }
  }, [location.pathname, selectedMenu]);

  // Flag to skip resetting contacts state when programmatically selecting the menu
  const skipContactsResetRef = useRef<boolean>(false);

  // Reset contact view when contacts menu is selected
  useEffect(() => {
    if (selectedMenu === 'contacts') {
      // If we programmatically navigated to contacts (e.g., from MeetingDetail search),
      // skip the reset to avoid triggering a blank search API call.
      if (skipContactsResetRef.current) {
        skipContactsResetRef.current = false; // consume the skip once
      } else {
        // Reset contact-related states
        setSelectedContact(null);
        setSelectedContactEmail(null);
        setSelectedContactPhone(null);
        setSelectedContactId(null);
        setContactApiResponse(null);
        setPersonalityInsightsApiResponse(null);
        setLinkedInPostsApiResponse(null);
        // Clear any selected contact ID reference
        currentContactIdRef.current = null;
        // Clear any search parameters
        setContactsSearchValue('');
        // Reset to the first page of contacts
        setContactsPage(1);
        // Fetch fresh contacts list
        fetchContacts(1, true);
      }
    }
  }, [selectedMenu]);

  // Track dashboard view and set up event listeners
  useEffect(() => {
    // Track dashboard view with PostHog and Clarity
    trackDashboardPage({
      initialMenu,
      companyId,
      contactId,
      meetingId,
    });

    // Define event handlers for custom events
    interface NavigationEventDetail {
      type: string;
      actionId?: string;
      contactId?: string;
      companyId?: string;
      meetingId?: string;
      menuId?: string;
    }

    const handleNavigationEvent = (
      event: CustomEvent<NavigationEventDetail>
    ) => {
      const detail = event.detail;

      if (detail?.type === "action" && detail.actionId) {
        setSelectedSecondaryItem("details");
        setSelectedAction(detail.actionId);
      } else if (detail?.type === "menu" && detail.menuId) {
        setSelectedMenu(detail.menuId);
      }
    };

    // Add event listeners
    window.addEventListener("navigate", handleNavigationEvent as EventListener);
    // Add event listeners for custom events
    window.addEventListener(
      "selectContact",
      handleSelectContact as EventListener
    );
    window.addEventListener(
      "navigateToCompany",
      handleSelectCompany as EventListener
    );
    window.addEventListener(
      "setContactSearch",
      handleSetContactSearch as EventListener
    );
    window.addEventListener(
      "setCompanySearch",
      handleSetCompanySearch as EventListener
    );

    return () => {
      // Clean up event listeners
      window.removeEventListener(
        "navigate",
        handleNavigationEvent as EventListener
      );
      window.removeEventListener(
        "selectContact",
        handleSelectContact as EventListener
      );
      window.removeEventListener(
        "navigateToCompany",
        handleSelectCompany as EventListener
      );
      window.removeEventListener(
        "setContactSearch",
        handleSetContactSearch as EventListener
      );
      window.removeEventListener(
        "setCompanySearch",
        handleSetCompanySearch as EventListener
      );
    };
  }, [
    initialMenu,
    companyId,
    contactId,
    meetingId,
    handleSelectContact,
    handleSelectCompany,
    handleSetContactSearch,
    handleSetCompanySearch,
    setSelectedSecondaryItem,
    setSelectedAction,
    setSelectedMenu,
  ]);

  // Handle search input changes with debounce
  const searchTimeoutRef = useRef<number | null>(null);

  // Listen for selectContact and refreshContact custom events from MeetingDetail component
  useEffect(() => {
    // Handle refreshContact event - this is a new event specifically for forcing data refresh
    const handleRefreshContact = (event: CustomEvent) => {
      const pathnameLower = window.location.pathname.toLowerCase();
      const isCompanyRoute =
        pathnameLower.startsWith("/companies") || pathnameLower.startsWith("/a");
      if (isCompanyRoute) {
        console.log(
          `Ignoring refreshContact event because current route is company route: ${window.location.pathname}`
        );
        return;
      }

      const { contactId, contactName, contactEmail, forceRefresh } =
        event.detail;
      console.log(
        `Dashboard - Received refreshContact event: ${contactName} (${contactId}), Email: ${contactEmail}, ForceRefresh: ${forceRefresh}`
      );

      // Prevent the contacts reset effect from clearing the state and fetching blank
      skipContactsResetRef.current = true;

      // Set the selected menu to contacts first
      setSelectedMenu("contacts");

      // Keep the contact details panel collapsed by default
      setShowContactDetailsPanel(false);

      // First, find the contact in the existing contacts list
      const existingContact = contacts.find((c) => c.id === contactId);

      if (existingContact) {
        console.log(
          `Dashboard - Found existing contact for refresh: ${existingContact.firstName} ${existingContact.lastName}`
        );

        // Set the selected contact and contact ID
        setSelectedContact(
          existingContact.firstName + " " + existingContact.lastName
        );
        setSelectedContactId(existingContact.id);
        setSelectedContactEmail(existingContact.email);
        setSelectedContactPhone(existingContact.phone);

        // IMPORTANT: Force refresh the contact data by passing true as the second parameter
        console.log(
          `Dashboard - Force refreshing contact data for: ${existingContact.id}`
        );
        fetchContactData(existingContact, true, true);

        // Update URL to reflect the selected contact
        navigate(`/c/${existingContact.id}`);
      } else {
        // If the contact is not in the existing list, fetch it by ID with force refresh
        console.log(
          `Dashboard - Contact not found in list, fetching by ID with force refresh: ${contactId}`
        );

        // Set the selected contact and contact ID
        setSelectedContact(contactName);
        setSelectedContactEmail(contactEmail);
        setSelectedContactId(contactId);

        // Fetch the contact by ID and force refresh the data
        fetchContactById(contactId, contactEmail, contactName, undefined)
          .then(() => {
            // After fetchContactById completes, check if we have a contact in the contacts array
            const fetchedContact = contacts.find((c) => c.id === contactId);

            if (fetchedContact) {
              console.log(
                `Dashboard - Contact fetched successfully for refresh: ${fetchedContact.firstName} ${fetchedContact.lastName}`
              );

              // IMPORTANT: Force refresh the contact data
              fetchContactData(fetchedContact, true, true);

              // Update URL to reflect the selected contact
              navigate(`/c/${fetchedContact.id}`);
            }
          })
          .catch((error) => {
            console.error("Error fetching contact by ID for refresh:", error);
          });
      }
    };

    // Original handleSelectContact function
    const handleSelectContact = (event: CustomEvent) => {
      const pathnameLower = window.location.pathname.toLowerCase();
      const isCompanyRoute =
        pathnameLower.startsWith("/companies") || pathnameLower.startsWith("/a");
      if (isCompanyRoute) {
        console.log(
          `Ignoring selectContact event because current route is company route: ${window.location.pathname}`
        );
        return;
      }

      const { contactId, contactName, contactEmail } = event.detail;
      console.log(
        `Dashboard - Received selectContact event: ${contactName} (${contactId}), Email: ${contactEmail}`
      );

      // Set the selected menu to contacts first
      setSelectedMenu("contacts");

      // Keep the contact details panel collapsed by default
      // The user can open it manually from the ContactHeader
      setShowContactDetailsPanel(false);

      // First, find the contact in the existing contacts list
      const existingContact = contacts.find((c) => c.id === contactId);

      if (existingContact) {
        console.log(
          `Dashboard - Found existing contact: ${existingContact.firstName} ${existingContact.lastName}`
        );

        // Set the selected contact and contact ID
        setSelectedContact(
          existingContact.firstName + " " + existingContact.lastName
        );
        setSelectedContactId(existingContact.id);
        setSelectedContactEmail(existingContact.email);
        setSelectedContactPhone(existingContact.phone);

        // Directly fetch the contact data to ensure it shows in ContactTabularView
        fetchContactData(existingContact);

        // Set the search value to the contact's email to ensure it appears in the list
        if (contactEmail) {
          // Just set the search value without triggering a search
          // This prevents duplicate contacts in the list
          setContactsSearchValue(contactEmail);
        }
      } else {
        // If the contact is not in the existing list, fetch it by ID
        console.log(
          `Dashboard - Contact not found in list, fetching by ID: ${contactId}`
        );

        // Set the selected contact and contact ID
        setSelectedContact(contactName);
        setSelectedContactId(contactId);

        // Fetch the contact by ID
        fetchContactById(contactId, undefined, undefined, undefined)
          .then(() => {
            // After fetchContactById completes, check if we have a contact in the contacts array
            const fetchedContact = contacts.find((c) => c.id === contactId);

            if (fetchedContact) {
              console.log(
                `Dashboard - Contact fetched successfully: ${fetchedContact.firstName} ${fetchedContact.lastName}`
              );

              // Set the search value to the contact's email
              if (contactEmail) {
                setContactsSearchValue(contactEmail);
              }

              // Make sure the contact is in the list by performing a search
              // Clear any existing timeout
              if (searchTimeoutRef.current) {
                window.clearTimeout(searchTimeoutRef.current);
              }

              // Set searching state
              setContactsIsSearching(true);

              // Reset page to 1 for new search
              setContactsPage(1);

              // Start loading
              setContactsIsLoading(true);

              // Fetch contacts with the search query
              const token = localStorage.getItem("authToken");
              let url = `${API_BASE_URL}/0DD9175F?query=${encodeURIComponent(
                contactEmail || fetchedContact.email
              )}&page=1&pageSize=${contactsPageSize}`;
              if (contactsIndustryFilter) {
                url += `&industry=${encodeURIComponent(contactsIndustryFilter)}`;
              }

              fetch(url, {
                headers: {
                  authToken: token || "",
                },
              })
                .then((response) => response.json())
                .then((data) => {
                  console.log(`Dashboard - Search results:`, data);

                  // Process the search results
                  if (Array.isArray(data)) {
                    // Filter to active contacts only
                    const filtered: Contact[] = data.filter(
                      (c: Contact) => c?.isActive === true
                    );

                    // Check if the contact is already in the results
                    const contactExists = filtered.some(
                      (c) => c.id === contactId
                    );

                    if (
                      !contactExists &&
                      fetchedContact &&
                      fetchedContact.isActive &&
                      Array.isArray(filtered)
                    ) {
                      // Add the contact to the results if it's not already there and is active
                      filtered.unshift(fetchedContact);
                    }

                    setContacts(filtered);
                    setContactsHasMore(filtered.length === contactsPageSize);
                  } else {
                    // If no results, at least show the current contact
                    setContacts(fetchedContact ? [fetchedContact] : []);
                    setContactsHasMore(false);
                  }
                })
                .catch((error) => {
                  console.error("Error searching contacts:", error);
                  // Even if search fails, make sure the contact is in the list
                  if (fetchedContact) {
                    setContacts([fetchedContact]);
                  } else {
                    setContacts([]);
                  }
                  setContactsHasMore(false);
                })
                .finally(() => {
                  setContactsIsLoading(false);
                });
            }
          })
          .catch((error) => {
            console.error("Error fetching contact by ID:", error);
            setContactsIsLoading(false);
          });
      }
    };

    // Add event listeners for both custom events
    window.addEventListener(
      "selectContact",
      handleSelectContact as EventListener
    );
    window.addEventListener(
      "refreshContact",
      handleRefreshContact as EventListener
    );

    // Clean up the event listeners when the component unmounts
    return () => {
      window.removeEventListener(
        "selectContact",
        handleSelectContact as EventListener
      );
      window.removeEventListener(
        "refreshContact",
        handleRefreshContact as EventListener
      );
    };
  }, [
    fetchContactById,
    fetchContactData,
    contacts,
    setSelectedContact,
    setSelectedContactId,
    setSelectedMenu,
    navigate,
    setShowContactDetailsPanel,
    setContactsSearchValue,
    setContactsIsSearching,
    setContactsPage,
    setContactsIsLoading,
    contactsPageSize,
    setContacts,
    setContactsHasMore,
  ]);

  const handleContactSearchChange = (value: string) => {
    console.log(`[handleContactSearchChange] Called with value: "${value}"`);
    console.trace("Stack trace for handleContactSearchChange");

    setContactsSortBy('name');
    setContactsSortOrder('asc');

    // Clear any existing timeout
    if (searchTimeoutRef.current) {
      console.log("[handleContactSearchChange] Clearing existing timeout");
      window.clearTimeout(searchTimeoutRef.current);
    }

    // Update the search value
    setContactsSearchValue(value);

    // If search is cleared, reset to normal fetch mode
    if (!value.trim()) {
      // Reset all search-related state
      setContactsIsSearching(false);
      setContactsPage(1);
      setContactsHasMore(true);


      // Use the /F4012DB6 API endpoint for fetching all contacts instead of search API
      const token = localStorage.getItem("authToken");
      const memberParam7379 = contactsMemberUserIdsRef.current.length > 0 ? `&memberUserIds=${contactsMemberUserIdsRef.current.join(",")}` : "";
      const url = `${API_BASE_URL}/F4012DB6?page=1&pageSize=${contactsPageSize}&filter=${contactsFilter}${contactsRoleFilterId && currentUserRoleId ? `&filterId=${encodeURIComponent(contactsRoleFilterId)}&roleId=${encodeURIComponent(currentUserRoleId)}` : ""}${memberParam7379}`;


      console.log(`Dashboard - Fetching all contacts using /F4012DB6 endpoint`);


      setContactsIsLoading(true);


      fetch(url, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Error fetching contacts: ${response.status}`);
          }
          return response.json();
        })
        .then((data) => {
          console.log(`Dashboard - All contacts results received:`, data);


          // Handle new API response format: { Contacts: [...], HasMore: boolean }
          let contactsArray: Contact[] = [];
          let hasMoreResults = false;

          if (Array.isArray(data)) {
            // Legacy format - direct array (fallback for older APIs)
            contactsArray = data;
            hasMoreResults = data.length === contactsPageSize;
            console.log(`[handleContactSearchChange] Using legacy array format, ${contactsArray.length} contacts`);
          } else if (data && typeof data === 'object') {
            // New format - object with Contacts and HasMore properties
            if (data.Contacts && Array.isArray(data.Contacts)) {
              contactsArray = data.Contacts;
              hasMoreResults = data.HasMore === true;
              console.log(`[handleContactSearchChange] Using new object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
            } else if (data.contacts && Array.isArray(data.contacts)) {
              // Alternative casing (lowercase)
              contactsArray = data.contacts;
              hasMoreResults = data.hasMore === true || data.HasMore === true;
              console.log(`[handleContactSearchChange] Using lowercase object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
            } else {
              console.error("Unexpected contacts response format in handleContactSearchChange:", data);
              contactsArray = [];
              hasMoreResults = false;
            }
          } else {
            console.error("Invalid contacts response in handleContactSearchChange:", data);
            contactsArray = [];
            hasMoreResults = false;
          }

          // Filter to only active contacts
          const activeContacts = contactsArray.filter((c) => c?.isActive === true);
          console.log(`Dashboard - Processed ${activeContacts.length} active contacts when clearing search`);

          // Debug: Check if outreachCooldown is present
          if (activeContacts.length > 0) {
            console.log('[F4012DB6] Sample contact data:', {
              firstName: activeContacts[0].firstName,
              lastName: activeContacts[0].lastName,
              outreachCooldown: activeContacts[0].outreachCooldown,
              allKeys: Object.keys(activeContacts[0])
            });
          }

          // Update state with results
          setContacts(activeContacts);
          setContactsHasMore(hasMoreResults);
          setContactsIsSearching(false);
          setContactsIsLoading(false);
        })
        .catch((error) => {
          console.error("Dashboard - Error fetching all contacts:", error);
          setContactsIsSearching(false);
          setContactsIsLoading(false);
          setContacts([]);
          setContactsHasMore(false);
        });


      return;
    }

    // Set a debounce for search
    searchTimeoutRef.current = window.setTimeout(() => {
      console.log(`Dashboard - Searching contacts with query: ${value}`);

      // First update the searching state - do this BEFORE calling fetchContacts
      setContactsIsSearching(true);

      // Reset page to 1 for new search
      setContactsPage(1);

      // Use direct fetch instead of setTimeout to avoid race conditions
      // Only call the search API with the current search value
      const token = localStorage.getItem("authToken");
      let url = `${API_BASE_URL}/0DD9175F?query=${encodeURIComponent(
        value
      )}&page=1&pageSize=${contactsPageSize}`;
      if (contactsIndustryFilter) {
        url += `&industry=${encodeURIComponent(contactsIndustryFilter)}`;
      }

      console.log(`Dashboard - Searching contacts directly: ${url}`);

      setContactsIsLoading(true);

      fetch(url, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Error searching contacts: ${response.status}`);
          }
          return response.json();
        })
        .then((data) => {
          console.log(`Dashboard - Search results received:`, data);

          // Process search API response
          let contactsArray: Contact[] = [];
          let hasMoreResults = false;

          if (Array.isArray(data)) {
            contactsArray = data;
            hasMoreResults = data.length === contactsPageSize;
          } else if (data.contacts && Array.isArray(data.contacts)) {
            contactsArray = data.contacts;
            hasMoreResults =
              data.hasMore || contactsArray.length === contactsPageSize;
          } else {
            console.error(
              "Dashboard - Unexpected search response format:",
              data
            );
          }

          // Filter to active contacts only and replace, don't append
          contactsArray = contactsArray.filter((c) => c?.isActive === true);
          setContacts(contactsArray);
          setContactsHasMore(hasMoreResults);
        })
        .catch((error) => {
          console.error("Dashboard - Error searching contacts:", error);
          setContacts([]);
          setContactsHasMore(false);
        })
        .finally(() => {
          setContactsIsLoading(false);
        });
    }, 500); // 500ms debounce
  };

  // Clear search
  const clearContactSearch = () => {
    // Clear any existing timeout
    if (searchTimeoutRef.current) {
      window.clearTimeout(searchTimeoutRef.current);
    }

    // First reset search-related state
    setContactsIsSearching(false);

    setContactsSortBy('name');
    setContactsSortOrder('asc');

    // Force page to 1 explicitly
    setContactsPage(1);
    setContactsHasMore(true);

    // Then reset search value
    setContactsSearchValue("");

    // Use direct fetch instead of setTimeout to avoid race conditions
    const token = localStorage.getItem("authToken");
    let url;


    // Check if industry filter is active
    if (contactsIndustryFilter) {
      // If industry filter is active, use industry filter API
      url = `${API_BASE_URL}/236492DD?industry=${encodeURIComponent(contactsIndustryFilter)}&page=1&pageSize=${contactsPageSize}`;
      console.log(`Dashboard - Clearing search with active industry filter, using industry API: ${url}`);
    } else {
      // If no industry filter, use regular contacts API
      const memberParam7574 = contactsMemberUserIdsRef.current.length > 0 ? `&memberUserIds=${contactsMemberUserIdsRef.current.join(",")}` : "";
      url = `${API_BASE_URL}/F4012DB6?page=1&pageSize=${contactsPageSize}&filter=${contactsFilter}${contactsRoleFilterId && currentUserRoleId ? `&filterId=${encodeURIComponent(contactsRoleFilterId)}&roleId=${encodeURIComponent(currentUserRoleId)}` : ""}${memberParam7574}`;
      console.log(`Dashboard - Clearing search, fetching contacts: ${url}`);
    }

    setContactsIsLoading(true);

    fetch(url, {
      method: "GET",
      headers: {
        authToken: token || "",
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Error fetching contacts: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        console.log(
          `Dashboard - Contacts data received after clearing search:`,
          data
        );

        // Handle new API response format: { Contacts: [...], HasMore: boolean }
        let contactsArray: Contact[] = [];
        let hasMoreResults = false;

        if (Array.isArray(data)) {
          // Legacy format - direct array (fallback for older APIs)
          contactsArray = data;
          hasMoreResults = data.length === contactsPageSize;
          console.log(`[handleContactSearchClear] Using legacy array format, ${contactsArray.length} contacts`);
        } else if (data && typeof data === 'object') {
          // New format - object with Contacts and HasMore properties
          if (data.Contacts && Array.isArray(data.Contacts)) {
            contactsArray = data.Contacts;
            hasMoreResults = data.HasMore === true;
            console.log(`[handleContactSearchClear] Using new object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
          } else if (data.contacts && Array.isArray(data.contacts)) {
            // Alternative casing (lowercase)
            contactsArray = data.contacts;
            hasMoreResults = data.hasMore === true || data.HasMore === true;
            console.log(`[handleContactSearchClear] Using lowercase object format, ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);
          } else {
            console.error("Unexpected contacts response format in handleContactSearchClear:", data);
            contactsArray = [];
            hasMoreResults = false;
          }
        } else {
          console.error("Invalid contacts response in handleContactSearchClear:", data);
          contactsArray = [];
          hasMoreResults = false;
        }

        // Filter to only active contacts
        const activeContacts = contactsArray.filter((c) => c?.isActive === true);
        console.log(`Dashboard - Processed ${activeContacts.length} active contacts after clearing search`);

        // Replace contacts completely, don't append
        setContacts(activeContacts);
        setContactsHasMore(hasMoreResults);
      })
      .catch((error) => {
        console.error("Dashboard - Error clearing search:", error);
        setContacts([]);
        setContactsHasMore(false);
      })
      .finally(() => {
        setContactsIsLoading(false);
      });
  };

  // Load more contacts
  const loadMoreContacts = () => {
    if (!contactsHasMore || contactsIsLoading) return;

    // Load more contacts from next page
    const nextPage = contactsPage + 1;
    console.log(`Dashboard - Loading more contacts, page ${nextPage}`);

    // Set the next page
    setContactsPage(nextPage);

    // Determine which API to use based on current filters/sorting
    if (contactsIsSearching) {
      // Use search API
      fetchContacts(nextPage, false);
    } else if (contactsIndustryFilter) {
      // Use industry filter API
      fetchContactsByIndustry(contactsIndustryFilter, nextPage, false);
    } else if (contactsSortBy !== 'name' || contactsSortOrder !== 'asc') {
      // Use sorting API if not default sort
      fetchSortedContacts(contactsSortBy, contactsSortOrder, nextPage, false);
    } else {
      // Use regular contacts API
      fetchContacts(nextPage, false);
    }
  };

  // Handle company search input changes with debounce
  const companiesSearchTimeoutRef = useRef<number | null>(null);

  const handleCompanySearchChange = (value: string) => {
    setCompaniesSearchValue(value);

    setCompaniesSortBy('name');
    setCompaniesSortOrder('asc');

    // Clear any existing timeout
    if (companiesSearchTimeoutRef.current) {
      window.clearTimeout(companiesSearchTimeoutRef.current);
    }

    // If search is cleared, reset to normal fetch mode
    if (!value.trim()) {
      // Reset all search-related state
      setCompaniesIsSearching(false);
      setCompaniesPage(1);
      setCompaniesHasMore(true);


      // Use the /47D7D715 API endpoint for fetching all companies instead of search API
      const token = localStorage.getItem("authToken");
      const memberParam47D = companiesMemberUserIdsRef.current.length > 0 ? `&memberUserIds=${companiesMemberUserIdsRef.current.join(",")}` : "";
      const url = `${API_BASE_URL}/47D7D715?page=1&pageSize=${companiesPageSize}${companiesRoleFilterId && currentUserRoleId ? `&filterId=${encodeURIComponent(companiesRoleFilterId)}&roleId=${encodeURIComponent(currentUserRoleId)}` : ""}${memberParam47D}`;


      console.log(`Dashboard - Fetching all companies using /47D7D715 endpoint`);


      setCompaniesIsLoading(true);


      fetch(url, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Error fetching companies: ${response.status}`);
          }
          return response.json();
        })
        .then((data) => {
          console.log(`Dashboard - All companies results received:`, data);


          // Process API response
          let companiesArray: Company[] = [];
          let hasMoreResults = false;


          if (Array.isArray(data)) {
            companiesArray = data;
            hasMoreResults = data.length === companiesPageSize;
          } else if (data.companies && Array.isArray(data.companies)) {
            companiesArray = data.companies;
            hasMoreResults =
              data.hasMore || companiesArray.length === companiesPageSize;
          } else {
            console.error(
              "Dashboard - Unexpected company response format:",
              data
            );
            companiesArray = [];
          }


          // Update state with results
          setCompanies(companiesArray);
          setCompaniesHasMore(hasMoreResults);
          setCompaniesIsSearching(false);
          setCompaniesIsLoading(false);
        })
        .catch((error) => {
          console.error("Dashboard - Error fetching all companies:", error);
          setCompaniesIsSearching(false);
          setCompaniesIsLoading(false);
          setCompanies([]);
          setCompaniesHasMore(false);
        });


      return;
    }

    // Set a new timeout for the search
    companiesSearchTimeoutRef.current = window.setTimeout(() => {
      console.log(`Dashboard - Searching companies with query: ${value}`);

      // First update the searching state - do this BEFORE making API call
      setCompaniesIsSearching(true);

      // Reset page to 1 for new search
      setCompaniesPage(1);

      // Use direct fetch instead of setTimeout to avoid race conditions
      // Only call the search API with the current search value
      const token = localStorage.getItem("authToken");
      const url = `${API_BASE_URL}/CC70ADA0?query=${encodeURIComponent(
        value
      )}&page=1&pageSize=${companiesPageSize}`;

      console.log(`Dashboard - Searching companies directly: ${url}`);

      setCompaniesIsLoading(true);

      fetch(url, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Error searching companies: ${response.status}`);
          }
          return response.json();
        })
        .then((data) => {
          console.log(`Dashboard - Company search results received:`, data);

          // Process search API response
          let companiesArray: Company[] = [];
          let hasMoreResults = false;

          if (Array.isArray(data)) {
            companiesArray = data;
            hasMoreResults = data.length === companiesPageSize;
          } else if (data.companies && Array.isArray(data.companies)) {
            companiesArray = data.companies;
            hasMoreResults =
              data.hasMore || companiesArray.length === companiesPageSize;
          } else {
            console.error(
              "Dashboard - Unexpected company search response format:",
              data
            );
            companiesArray = [];
            hasMoreResults = false;
          }

          // Replace companies completely, don't append
          setCompanies(companiesArray);
          setCompaniesHasMore(hasMoreResults);
        })
        .catch((error) => {
          console.error("Dashboard - Error searching companies:", error);
          setCompanies([]);
          setCompaniesHasMore(false);
        })
        .finally(() => {
          setCompaniesIsLoading(false);
        });
    }, 500); // 500ms debounce
  };

  // Handle newly added company - automatically search for it and select it
  const handleCompanyAdded = (companyName: string) => {
    // Reset all API response states
    setCompanyApiResponse(null);
    setCompanyApiResponseB(null);
    setCompanyApiResponseC(null);
    setCompanyApiResponseD(null);
    setCompanyApiResponseE(null);
    setCompanyApiResponseF(null);
    setCompanyApiResponseKeyPersonnel(null);
    setCompanyApiResponsePeopleYouKnow(null);
    setStockGraphApiResponse(null);
    setTickerNewsResponse(null);


    // Set loading state
    setIsNewCompanyLoading(true);
    console.log(
      `Dashboard - Company added: ${companyName}, reset states and setting search value`
    );

    // First set the search value to trigger the search
    setCompaniesSearchValue(companyName);
    setCompaniesIsSearching(true);
    setCompaniesPage(1);

    // Clear any existing timeout
    if (companiesSearchTimeoutRef.current) {
      window.clearTimeout(companiesSearchTimeoutRef.current);
    }

    // Use direct fetch to search for the company
    const token = localStorage.getItem("authToken");
    const url = `${API_BASE_URL}/CC70ADA0?query=${encodeURIComponent(
      companyName
    )}&page=1&pageSize=${companiesPageSize}`;

    console.log(
      `Dashboard - Searching companies directly for newly added company: ${url}`
    );

    setCompaniesIsLoading(true);

    fetch(url, {
      method: "GET",
      headers: {
        authToken: token || "",
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Error searching companies: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        console.log(
          `Dashboard - Search results received for newly added company:`,
          data
        );

        // Process search API response
        let companiesArray: Company[] = [];
        let hasMoreResults = false;

        if (Array.isArray(data)) {
          companiesArray = data;
          hasMoreResults = data.length === companiesPageSize;
        } else if (data.companies && Array.isArray(data.companies)) {
          companiesArray = data.companies;
          hasMoreResults =
            data.hasMore || companiesArray.length === companiesPageSize;
        } else {
          console.error("Dashboard - Unexpected search response format:", data);
        }

        // Update companies list
        setCompanies(companiesArray);
        setCompaniesHasMore(hasMoreResults);

        // Find the newly added company in the search results
        const newCompany = companiesArray.find(
          (company) => company.name.trim() === companyName.trim()
        );

        if (newCompany) {
          console.log(
            `Dashboard - Found newly added company in search results:`,
            newCompany
          );

          // Select the company
          setSelectedCompany(newCompany.name.trim());
          setSelectedCompanyObject(newCompany);
          setSelectedCompanyId(newCompany.id);
          setSelectedMenu("companies");

          // Update URL to reflect the selected company
          navigate(`/a/${newCompany.id}`);

          // Fetch and load the company data
          fetchCompanyData(newCompany.website || "", newCompany.id, true);
        } else {
          console.log(
            `Dashboard - Newly added company not found in search results`
          );
        }
      })
      .catch((error) => {
        console.error("Dashboard - Error searching companies:", error);
        setCompanies([]);
        setCompaniesHasMore(false);
      })
      .finally(() => {
        setCompaniesIsLoading(false);
      });
  };

  // Handle company deletion - clear tabs and reset state
  const handleCompanyDeleted = (deletedCompanyId: string) => {
    console.log(`Dashboard - Company deleted: ${deletedCompanyId}, clearing tabs and resetting state`);


    // Check if the deleted company is currently selected
    if (selectedCompanyObject && selectedCompanyObject.id === deletedCompanyId) {
      // Clear selected company state
      setSelectedCompany('');
      setSelectedCompanyObject(null);
      setSelectedCompanyId(null);


      // Reset all API response states
      setCompanyApiResponse(null);
      setCompanyApiResponseB(null);
      setCompanyApiResponseC(null);
      setCompanyApiResponseD(null);
      setCompanyApiResponseE(null);
      setCompanyApiResponseF(null);
      setCompanyApiResponseKeyPersonnel(null);
      setCompanyApiResponsePeopleYouKnow(null);
      setStockGraphApiResponse(null);
      setTickerNewsResponse(null);


      // Clear loading states
      setIsNewCompanyLoading(false);


      console.log('Dashboard - Cleared selected company state after deletion');
    }


    // The TabManager will automatically clear tabs when selectedCompanyObject becomes null
    // This mimics the behavior when route matches '/a'
  };

  // Handle newly added contact - automatically search for it and select it
  const handleContactAdded = (contactName: string, contactId: string) => {
    console.log(
      `Dashboard - Contact added: ${contactName}, setting search value`
    );

    // First set the search value to trigger the search
    setContactsSearchValue(contactName);
    setContactsIsSearching(true);
    setContactsPage(1);

    // Clear any existing timeout
    if (searchTimeoutRef.current) {
      window.clearTimeout(searchTimeoutRef.current);
    }

    // Use direct fetch to search for the contact
    const token = localStorage.getItem("authToken");
    let url = `${API_BASE_URL}/0DD9175F?query=${encodeURIComponent(
      contactName
    )}&page=1&pageSize=${contactsPageSize}`;
    if (contactsIndustryFilter) {
      url += `&industry=${encodeURIComponent(contactsIndustryFilter)}`;
    }

    console.log(
      `Dashboard - Searching contacts directly for newly added contact: ${url}`
    );

    setContactsIsLoading(true);

    fetch(url, {
      method: "GET",
      headers: {
        authToken: token || "",
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Error searching contacts: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        console.log(
          `Dashboard - Search results received for newly added contact:`,
          data
        );

        // Process search API response
        let contactsArray: Contact[] = [];
        let hasMoreResults = false;

        if (Array.isArray(data)) {
          contactsArray = data;
          hasMoreResults = data.length === contactsPageSize;
        } else if (data.contacts && Array.isArray(data.contacts)) {
          contactsArray = data.contacts;
          hasMoreResults =
            data.hasMore || contactsArray.length === contactsPageSize;
        } else {
          console.error("Dashboard - Unexpected search response format:", data);
        }

        // Filter to active contacts only and update contacts list
        contactsArray = contactsArray.filter((c) => c?.isActive === true);
        setContacts(contactsArray);
        setContactsHasMore(hasMoreResults);

        // Find the newly added contact in the search results — use ID if available
        const newContact = contactId
          ? contactsArray.find((contact) => contact.id === contactId)
          : contactsArray.find(
              (contact) =>
                `${contact.firstName} ${contact.lastName}`.trim() ===
                contactName.trim()
            );

        if (newContact) {
          console.log(
            `Dashboard - Found newly added contact in search results:`,
            newContact
          );

          // Select the contact
          setSelectedContact(
            `${newContact.firstName} ${newContact.lastName}`.trim()
          );
          setSelectedContactId(newContact.id);
          setSelectedContactEmail(newContact.email);
          setSelectedContactPhone(newContact.phone);
          setSelectedMenu("contacts");

          // Update URL to reflect the new contact so the enrichment URL uses its ID
          navigate(`/c/${newContact.id}`);

          // Fetch and load the contact data
          fetchContactData(newContact);
        } else {
          console.log(
            `Dashboard - Newly added contact not found in search results, navigating directly`
          );
          // Navigate directly so the URL-based loader can resolve the contact by ID
          if (contactId) {
            setSelectedMenu("contacts");
            navigate(`/c/${contactId}`);
          }
        }
      })
      .catch((error) => {
        console.error("Dashboard - Error searching contacts:", error);
        setContacts([]);
        setContactsHasMore(false);
      })
      .finally(() => {
        setContactsIsLoading(false);
      });
  };

  // Handle contact deletion - clear tabs and reset state
  const handleContactDeleted = (deletedContactId: string) => {
    console.log(`Dashboard - Contact deleted: ${deletedContactId}, clearing tabs and resetting state`);


    // Check if the deleted contact is currently selected
    if (selectedContactId === deletedContactId) {
      // Clear selected contact state
      setSelectedContact('');
      setSelectedContactId(null);
      setSelectedContactEmail('');
      setSelectedContactPhone('');


      // Reset all contact API response states
      setContactApiResponse(null);
      setContactApiResponseKeyPersonnel(null);
      setPersonalityInsightsApiResponse(null);
      setLinkedInPostsApiResponse(null);


      // Clear loading states
      setLoading(false);


      console.log('Dashboard - Cleared selected contact state after deletion');
    }


    // The TabManager will automatically clear tabs when selectedContact becomes empty
    // This mimics the behavior when route matches '/c'
  };

  // Clear company search
  const clearCompanySearch = () => {
    // Clear any existing timeout
    if (companiesSearchTimeoutRef.current) {
      window.clearTimeout(companiesSearchTimeoutRef.current);
    }

    // First reset search-related state BEFORE updating the search value
    setCompaniesIsSearching(false);
    setCompaniesPage(1);
    setCompaniesHasMore(true);

    setCompaniesSortBy('name');
    setCompaniesSortOrder('asc');

    // Then reset search value
    setCompaniesSearchValue("");

    // Use direct fetch instead of fetchCompanies
    const token = localStorage.getItem("authToken");
    const url = `${API_BASE_URL}/47D7D715?page=1&pageSize=${companiesPageSize}&filter=${companiesFilter}${companiesRoleFilterId && currentUserRoleId ? `&filterId=${encodeURIComponent(companiesRoleFilterId)}&roleId=${encodeURIComponent(currentUserRoleId)}` : ""}`;

    console.log(
      `Dashboard - Clearing company search, fetching companies: ${url}`
    );

    setCompaniesIsLoading(true);

    fetch(url, {
      method: "GET",
      headers: {
        authToken: token || "",
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Error fetching companies: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        console.log(
          `Dashboard - Companies data received after clearing search:`,
          data
        );

        // Process regular companies API response
        let companiesArray = [];


        // Handle different response formats
        if (Array.isArray(data)) {
          // Direct array response
          companiesArray = data;
        } else if (data && typeof data === 'object') {
          // Check if data has a data property that's an array
          if (data.data && Array.isArray(data.data)) {
            companiesArray = data.data;
          } else if (data.companies && Array.isArray(data.companies)) {
            companiesArray = data.companies;
          }
        }


        console.log(`Dashboard - Processed ${companiesArray.length} companies after clearing search`);


        const hasMoreResults = companiesArray.length === companiesPageSize;

        // Replace companies completely, don't append
        setCompanies(companiesArray);
        setCompaniesHasMore(hasMoreResults);
      })
      .catch((error) => {
        console.error("Dashboard - Error clearing company search:", error);
        setCompanies([]);
        setCompaniesHasMore(false);
      })
      .finally(() => {
        setCompaniesIsLoading(false);
      });
  };

  // Load more companies
  const loadMoreCompanies = () => {
    if (!companiesHasMore || companiesIsLoading) return;

    // Load more companies from next page
    const nextPage = companiesPage + 1;
    console.log(`Dashboard - Loading more companies, page ${nextPage}`);

    // Set the next page
    setCompaniesPage(nextPage);

    // Determine which API to use based on current filters/sorting
    if (companiesIsSearching) {
      // Use search API
      fetchCompanies(nextPage, false);
    } else if (companiesIndustryFilter) {
      // Use industry filter API
      fetchCompaniesByIndustry(companiesIndustryFilter, nextPage, false);
    } else if (companiesSortBy !== 'name' || companiesSortOrder !== 'asc') {
      // Use sorting API if not default sort
      fetchSortedCompanies(companiesSortBy, companiesSortOrder, nextPage, false);
    } else {
      // Use regular companies API
      fetchCompanies(nextPage, false);
    }
  };

  const fetchActions = async () => {
    try {
      // We'll let the ActionList component handle the API call and filtering
      // This is just a placeholder to trigger the refresh
      // Refreshing actions
      // The actual API call is in the ActionList component
      setActions([]);
    } catch (error) {
      // Handle error fetching actions
      setActions([]); // Fallback to empty array
    }
  };

  const fetchKnowledgeGroups = async () => {
    setIsLoadingKnowledgeGroups(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/5D6FBF0C`, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        console.error(`Groups HTTP error! status: ${response.status}`);
        return [];
      }
      const data: KnowledgeGroupQuestionModel[] = await response.json();
      setKnowledgeGroups(data);
    } catch (error) {
      console.error("Error fetching groups:", error);
      setKnowledgeGroups([]); // Fallback to empty array
    } finally {
      setIsLoadingKnowledgeGroups(false);
    }
  };

  const fetchBattleCardTemplates = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/844A78AF`, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        console.error(
          `Battle Card Templates HTTP error! status: ${response.status}`
        );
        return [];
      }
      const data: BattleCardTemplateModel[] = await response.json();
      setBattleCardTemplates(data);
    } catch (error) {
      console.error("Error fetching battle card templates:", error);
      setBattleCardTemplates([]); // Fallback to empty array
    }
  };

  const fetchManageBattleCards = async () => {
    setIsBattleCardsLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${API_BASE_URL}/${API_ENDPOINTS.GET_BATTLE_CARDS}`,
        {
          method: "GET",
          headers: {
            authToken: token || "",
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) {
        console.error(`Battle Cards HTTP error! status: ${response.status}`);
        return [];
      }
      const data: BattleCardModel[] = await response.json();
      // Process battle card data
      setManageBattleCards(data);
    } catch (error) {
      console.error("Error fetching battle card templates:", error);
      setManageBattleCards([]); // Fallback to empty array
    } finally {
      setIsBattleCardsLoading(false);
    }
  };

  const fetchPlaybooks = async () => {
    setIsPlaybooksLoading(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${API_BASE_URL}/${API_ENDPOINTS.GET_PLAYBOOKS}`,
        {
          method: "GET",
          headers: {
            authToken: token || "",
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) {
        console.error(`Playbooks HTTP error! status: ${response.status}`);
        setManagePlaybooks([]);
        return [];
      }
      const data: PlaybookResponseModel = await response.json();
      setManagePlaybooks(data.data);
      return data.data; // Return the playbooks data
    } catch (error) {
      console.error("Error fetching playbooks:", error);
      setManagePlaybooks([]); // Fallback to empty array
      return [];
    } finally {
      setIsPlaybooksLoading(false);
    }
  };



  const fetchMeetings = async () => {
    try {
      // Set empty array to let MeetingList component handle the API call
      setManageMeetings([]);

      // Clear the session storage flag to force a fresh fetch in MeetingList
      sessionStorage.removeItem("hasFetchedEventsInSession");

      console.log(
        "Dashboard - Cleared meetings data to let MeetingList fetch from API"
      );
    } catch (error) {
      console.error("Error in fetchMeetings:", error);
      setManageMeetings([]); // Fallback to empty array
    }
  };

  const [isLoadingGroups, setIsLoadingGroups] = useState(false);

  const fetchGroups = async () => {
    setIsLoadingGroups(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/5D6FBF0C`, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const rawData = await response.json();
      // Map groupId to id if needed for GroupQuestionModel compatibility
      const data: GroupQuestionModel[] = rawData.map((item: any) => ({
        ...item,
        id: item.id || item.groupId,
      }));
      setGroups(data);
      // Sync selectedGroup with fresh data so child components re-render
      if (selectedGroup) {
        const refreshed = data.find((g) => g.id === selectedGroup.id);
        if (refreshed) {
          setSelectedGroup(refreshed);
        }
      }
    } catch (error) {
      console.error("Error fetching groups:", error);
      setGroups([]); // Fallback to empty array
    } finally {
      setIsLoadingGroups(false);
    }
  };

  const fetchIntegrations = async () => {
    try {
      const token = localStorage.getItem("authToken") || "";


      // Always fetch all integrations and provider types
      const allResponse = await fetch(`${API_BASE_URL}/${GetIntegrations}`, {
        method: "GET",
        headers: {
          authToken: token,
          "Content-Type": "application/json",
        },
      });
      if (!allResponse.ok)
        throw new Error(`HTTP error! status: ${allResponse.status}`);
      const allData: Integration[] = await allResponse.json();
      setAllIntegrations(allData);

      // Fetch installed integrations based on route
      let installedEndpoint;
      if (selectedMenu === "my-integrations") {
        // For /myintegrations route, use /A9F8B334
        installedEndpoint = GetInstalledIntegrations;
      } else {
        // For /integrations route, use /5E6440D4
        installedEndpoint = "5E6440D4";
      }

      const installedResponse = await fetch(
        `${API_BASE_URL}/${installedEndpoint}`,
        {
          method: "GET",
          headers: {
            authToken: token,
            "Content-Type": "application/json",
          },
        }
      );
      if (!installedResponse.ok)
        throw new Error(`HTTP error! status: ${installedResponse.status}`);
      const installedData: Integration[] = await installedResponse.json();
      setInstalledIntegrations(installedData);

      setSelectedProviderType(null);
    } catch (error) {
      console.error("Error fetching integrations:", error);
      setAllIntegrations([]);
      setInstalledIntegrations([]);
    }
  };

  const fetchMenuItems_old = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("No auth token found");
      }

      const response = await fetch(`${API_BASE_URL}/${GetMenuItems}`, {
        method: "GET",
        headers: {
          authToken: token,
          "Content-Type": "application/json",
        },
      });

      if (response.status === 401) {
        handleAuthFailure();
        return;
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: MenuItem[] = await response.json();
      console.log(data);
      const grouped = data.reduce((acc, item) => {
        const existingGroup = acc.find((g) => g.moduleId === item.moduleId);
        if (existingGroup) existingGroup.items.push(item);
        else acc.push({ moduleId: item.moduleId, items: [item] });
        return acc;
      }, [] as { moduleId: string; items: MenuItem[] }[]);

      // Inject "Dashboards" as a top-level group
      grouped.unshift({
        moduleId: "Dashboards",
        items: [
          { id: "dash-1", name: "Dashboards", moduleId: "Dashboards", isActive: true }
        ]
      });

      setMenuGroups(grouped);
    } catch (error) {
      console.error("Error fetching menu items:", error);
      // Only set default menu items if there's a token but API failed
      if (localStorage.getItem("authToken")) {
        setMenuGroups([
          {
            moduleId: "CRM",
            items: [
              { id: "1", name: "Users", moduleId: "CRM", isActive: true },
              { id: "2", name: "Companies", moduleId: "CRM", isActive: true },
              { id: "3", name: "Actions", moduleId: "CRM", isActive: true },
              { id: "4", name: "Prompts", moduleId: "CRM", isActive: true },
              { id: "5", name: "Success", moduleId: "CRM", isActive: true },
            ],
          },
        ]);
      }
    }
  };

  const handleAddGroup = async (groupData: {
    name: string;
    description: string;
    showSequence: number;
  }) => {
    try {
      const utcNow = new Date().toISOString();
      const response = await fetch(`${API_BASE_URL}/FDEBE911`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
        body: JSON.stringify({
          Id: "00000000-0000-0000-0000-000000000000",
          Name: groupData.name,
          Description: groupData.description,
          CreatedDate: utcNow,
          ModifiedDate: utcNow,
          IsActive: true,
          ShowSequence: groupData.showSequence,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create group");
      }

      // Try to use the POST response body first for immediate UI update
      try {
        const created: KnowledgeGroupQuestionModel = await response.json();
        if (created?.groupId) {
          setKnowledgeGroups((prev) => [...prev, { ...created, questions: created.questions ?? [] }]);
        } else {
          await fetchKnowledgeGroups();
        }
      } catch {
        await fetchKnowledgeGroups();
      }
      toast({ title: "Group added" });
    } catch (error) {
      console.error("Error creating group:", error);
      toast({ title: "Failed to add group", variant: "destructive" });
    }
  };

  const handleAddGroupSection = async (groupData: {
    name: string;
    description: string;
    showSequence: number;
  }) => {
    try {
      const utcNow = new Date().toISOString();
      const response = await fetch(`${API_BASE_URL}/FDEBE911`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
        body: JSON.stringify({
          Id: "00000000-0000-0000-0000-000000000000",
          Name: groupData.name,
          Description: groupData.description,
          CreatedDate: utcNow,
          ModifiedDate: utcNow,
          IsActive: true,
          ShowSequence: groupData.showSequence,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create group");
      }

      await fetchGroups();
      toast({ title: "Group added" });
    } catch (error) {
      console.error("Error creating group:", error);
      toast({ title: "Failed to add group", variant: "destructive" });
    }
  };

  const handleAddCustomer = async (customerData: {
    name: string;
    email: string;
    phone: string;
    isTrial: boolean;
  }) => {
    try {
      const utcNow = new Date("2025-03-08T07:22:32Z").toISOString(); // Converting local time to UTC
      const response = await fetch(`${API_BASE_URL}/8AFDD50C`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
        body: JSON.stringify({
          Id: "00000000-0000-0000-0000-000000000000",
          Name: customerData.name,
          Email: customerData.email,
          Phone: customerData.phone,
          CreatedDate: utcNow,
          ModifiedDate: utcNow,
          IsActive: true,
          IsTrial: customerData.isTrial,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create customer");
      }
      fetchCustomers();
    } catch (error) {
      console.error("Error creating customer:", error);
    }
  };

  const handleAddUser = async (userData: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    linkedin: string;
    canAccess: boolean;
    roleList: { roleId: string }[];
  }) => {
    setLoadingUsers(true);
    try {
      setLoadingRoleAction("create");
      const response = await fetch(`${API_BASE_URL}/890297CE`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
        body: JSON.stringify({
          FirstName: userData.firstName,
          LastName: userData.lastName,
          Email: userData.email,
          Phone: userData.phone,
          LinkedIn: userData.linkedin,
          CanAccess: userData.canAccess,
          RoleList: userData.roleList,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create user");
      }

      await fetchUsers(); // Refresh user list
      toast({
        description: `User "${userData.firstName} ${userData.lastName}" has been created successfully`,
        variant: "default",
      });
    } catch (error) {
      console.error("Error creating user:", error);
      toast({
        description: "Failed to create user",
        variant: "destructive",
      });
    } finally {
      setLoadingUsers(false);
      setLoadingRoleAction(null);
    }
  };

  const handleAddBattleCardTemplate = async (battleCardTemplateData: {
    name: string;
    description: string;
    showSequence: number;
  }) => {
    try {
      const utcNow = new Date("2025-03-10T12:48:30+05:30").toISOString();
      const response = await fetch(`${API_BASE_URL}/CB6D708A`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
        body: JSON.stringify({
          TemplateName: battleCardTemplateData.name,
          ShowSequence: battleCardTemplateData.showSequence,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create battle card template");
      }

      const newBattleCardTemplate: BattleCardTemplateModel = {
        id: crypto.randomUUID(),
        isActive: true,
        createdDate: utcNow,
        modifiedDate: utcNow,
        templateName: battleCardTemplateData.name,
        showSequence: battleCardTemplateData.showSequence,
      };
      toast({
        description: `Battle card template "${battleCardTemplateData.name}" has been created successfully`,
        variant: "default",
      });
      setBattleCardTemplates((prevTemplates) => [
        ...prevTemplates,
        newBattleCardTemplate,
      ]);
    } catch (error) {
      console.error("Error creating template:", error);
    }
  };

  const handleAddBattleCard = async (battleCardData: {
    competitorName: string;
    competitorDomain: string;
    aka: string;
    showSequence: number;
    templateContentReturnModels: TemplateContentReturnModel[];
  }) => {
    try {
      const utcNow = new Date().toISOString();
      const response = await fetch(
        `${API_BASE_URL}/${API_ENDPOINTS.CREATE_BATTLE_CARD}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          body: JSON.stringify({
            compititorName: battleCardData.competitorName,
            compititorDomain: battleCardData.competitorDomain,
            aka: battleCardData.aka || "",
            showSequence: battleCardData.showSequence,
            templateContentReturnModels:
              battleCardData.templateContentReturnModels,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create battle card");
      }
      toast({
        description: `Battle card "${battleCardData.competitorName}" has been created successfully`,
        variant: "default",
      });
      //  const data = await response.json();
      fetchManageBattleCards();
      setSelectedSecondaryItem(null);
    } catch (error) {
      console.error("Error creating battle card:", error);
    }
  };

  const handleAddPlaybook = async (playbookData: {
    playbookName: string;
    stages: Array<{
      id: string;
      stage: string;
      isActive: boolean;
      showSequence: number;
      headings: PlaybookHeadingModel[];
    }>;
  }) => {
    try {
      const token = localStorage.getItem("authToken");


      // Create headings with stage information for the new API structure
      const allHeadingPayloads: any[] = [];
      let globalHeadingSequence = 1;


      playbookData.stages.forEach((stage) => {
        stage.headings.forEach((heading) => {
          allHeadingPayloads.push({
            Id: null, // Use null for new headings
            PlaybookStageId: stage.id,
            PlaybookStageName: stage.stage,
            HeadingName: heading.name,
            ShowSequence: globalHeadingSequence++,
            QuestionPayloads: heading.questions.map((question) => ({
              Id: null, // Use null for new questions
              Question: question.question,
              ShowSequence: question.showSequence,
            })),
          });
        });
      });

      const payload = {
        PlaybookName: playbookData.playbookName,
        HeadingPayloads: allHeadingPayloads,
      };

      const response = await fetch(
        `${API_BASE_URL}/${API_ENDPOINTS.SAVE_PLAYBOOK}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authToken: token || "",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Fetch updated playbooks list
      const updatedPlaybooks = await fetchPlaybooks();

      // Update the state with the latest data from the server
      setManagePlaybooks(updatedPlaybooks);

      // Find and select the newly created playbook by name
      const newPlaybook = updatedPlaybooks.find(p => p.name === playbookData.playbookName);
      if (newPlaybook) {
        setSelectedManagePlaybook(newPlaybook);
        setSelectedSecondaryItem("details");
      } else {
        // Fallback: Reset the UI state if playbook not found
        setSelectedSecondaryItem(null);
      }

      // Show success toast
      toast({
        description: `Playbook "${playbookData.playbookName}" has been created successfully`,
        variant: "default",
      });
    } catch (error) {
      console.error("Error saving playbook:", error);
      // Show error toast
      toast({
        description: "Failed to create playbook. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEditPlaybook = async (playbookData: {
    playbookName: string;
    stages: Array<{
      id: string;
      stage: string;
      isActive: boolean;
      showSequence: number;
      headings: PlaybookHeadingModel[];
    }>;
  }) => {
    try {
      const token = localStorage.getItem("authToken");


      if (!selectedManagePlaybook) {
        throw new Error("No playbook selected for editing");
      }


      // Create headings with stage information for the new API structure
      const allHeadingPayloads: any[] = [];
      let globalHeadingSequence = 1;


      playbookData.stages.forEach((stage) => {
        stage.headings.forEach((heading) => {
          allHeadingPayloads.push({
            Id: heading.id, // Keep existing ID for updates
            PlaybookStageId: stage.id === "default-stage" ? null : stage.id, // Handle default stage
            PlaybookStageName: stage.id === "default-stage" ? null : stage.stage,
            HeadingName: heading.name,
            ShowSequence: globalHeadingSequence++,
            QuestionPayloads: heading.questions.map((question) => ({
              Id: question.id, // Keep existing ID for updates
              Question: question.question,
              ShowSequence: question.showSequence,
            })),
          });
        });
      });

      const payload = {
        PlaybookName: playbookData.playbookName,
        HeadingPayloads: allHeadingPayloads,
      };

      const response = await fetch(
        `${API_BASE_URL}/${API_ENDPOINTS.EDIT_PLAYBOOK}/${selectedManagePlaybook.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            authToken: token || "",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Fetch updated playbooks list
      const updatedPlaybooks = await fetchPlaybooks();

      // Update the state with the latest data from the server
      setManagePlaybooks(updatedPlaybooks);

      // Update the selected playbook with the latest data
      const updatedPlaybook = updatedPlaybooks.find(
        (p) => p.id === selectedManagePlaybook.id
      );
      if (updatedPlaybook) {
        setSelectedManagePlaybook(updatedPlaybook);
      }

      // Show success toast
      toast({
        description: `Playbook "${playbookData.playbookName}" has been updated successfully`,
        variant: "default",
      });

      // Reset the UI state
      setSelectedSecondaryItem("details");
    } catch (error) {
      console.error("Error updating playbook:", error);
      // Show error toast
      toast({
        description: "Failed to update playbook. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateQuestions = (
    groupId: string,
    updatedQuestions: Question[]
  ) => {
    setGroups((prevGroups) =>
      prevGroups.map((group) =>
        group.id === groupId ? { ...group, questions: updatedQuestions } : group
      )
    );
  };

  const handleUpdateBattleCardTemplate = async (
    updatedTemplate: BattleCardTemplateModel
  ) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/ABC1931F/${updatedTemplate.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          body: JSON.stringify({
            TemplateName: updatedTemplate.templateName,
            ShowSequence: updatedTemplate.showSequence,
            IsActive: updatedTemplate.isActive,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update battle card template");
      }

      setBattleCardTemplates((prevTemplates) =>
        prevTemplates.map((template) =>
          template.id === updatedTemplate.id ? updatedTemplate : template
        )
      );
      setSelectedBattleCardTemplate(updatedTemplate);
      setSelectedSecondaryItem("details");
    } catch (error) {
      console.error("Error updating template:", error);
    }
  };

  const handleDeleteBattleCardTemplate = async (templateId: string) => {
    setLoadingTemplateAction("delete");
    try {
      const response = await fetch(`${API_BASE_URL}/1F2A6321/${templateId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete battle card template");
      }

      // Remove the deleted template from state
      setBattleCardTemplates((prevTemplates) =>
        prevTemplates.filter((template) => template.id !== templateId)
      );

      // If the deleted template was selected, clear the selection
      if (selectedBattleCardTemplate?.id === templateId) {
        setSelectedBattleCardTemplate(null);
        setSelectedSecondaryItem(null);
      }

      setNotification({
        message: "Battle card template deleted successfully",
        type: "success",
      });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error("Error deleting battle card template:", error);
      setNotification({
        message: "Failed to delete battle card template. Please try again.",
        type: "error",
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoadingTemplateAction(null);
    }
  };

  const handleUpdateManageBattleCard = async (updatedCard: BattleCardModel) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/${API_ENDPOINTS.EDIT_BATTLE_CARD}/${updatedCard.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          body: JSON.stringify({
            compititorName: updatedCard.compititorName,
            compititorDomain: updatedCard.compititorDomain,
            aka: updatedCard.aka || "",
            showSequence: updatedCard.showSequence,
            templateContentReturnModels:
              updatedCard.templateContentReturnModels,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update battle card");
      }

      setManageBattleCards((prevCards) =>
        prevCards.map((card) =>
          card.id === updatedCard.id ? updatedCard : card
        )
      );
      setSelectedManageBattleCard(updatedCard);
      setSelectedSecondaryItem("details");
    } catch (error) {
      console.error("Error updating card:", error);
    }
  };

  const handleDeleteBattleCard = async (battleCard: BattleCardModel) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/${API_ENDPOINTS.DELETE_BATTLE_CARD}/${battleCard.id}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete battle card");
      }

      // Remove the deleted battle card from state
      setManageBattleCards(
        manageBattleCards.filter((card) => card.id !== battleCard.id)
      );
      setSelectedManageBattleCard(null);
      setSelectedSecondaryItem(null);
      fetchManageBattleCards();
    } catch (error) {
      console.error("Error deleting battle card:", error);
    }
  };

  const handleDeletePlaybook = async (playbook: PlaybookModel) => {
    setLoadingRoleAction("delete");
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${API_BASE_URL}/${API_ENDPOINTS.DELETE_PLAYBOOK}/${playbook.id}`,
        {
          method: "DELETE",
          headers: {
            authToken: token || "",
          },
        }
      );

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);

      // Refresh the playbooks list
      await fetchPlaybooks();

      // Reset selected playbook if the deleted one was selected
      if (selectedManagePlaybook?.id === playbook.id) {
        setSelectedManagePlaybook(null);
      }

      // Show success toast
      toast({
        description: `Playbook "${playbook.name}" deleted successfully`,
        variant: "default",
      });

      // Go back to the main list view
      setSelectedSecondaryItem(null);
    } catch (error) {
      console.error("Error deleting playbook:", error);
      // Show error toast
      toast({
        description: `Failed to delete playbook "${playbook.name}". Please try again.`,
        variant: "destructive",
      });
      throw error; // Re-throw to let PlaybookList handle the error state
    } finally {
      setLoadingRoleAction(null);
    }
  };

  const handleEditPlaybookClick = (playbook: PlaybookModel) => {
    setSelectedManagePlaybook(playbook);
    setSelectedSecondaryItem("edit");
  };

  const handleSavePlaybook = async (playbook: PlaybookModel) => {
    setLoadingRoleAction("update");
    try {
      const token = localStorage.getItem("authToken");
      const payload = {
        PlaybookName: playbook.name,
        HeadingPayloads: playbook.headings.map((heading) => ({
          Id: heading.id,
          PlaybookStageId: null, // For existing playbooks, stage info might not be available
          PlaybookStageName: null, // For existing playbooks, stage info might not be available
          HeadingName: heading.name,
          ShowSequence: heading.showSequence,
          QuestionPayloads: heading.questions.map((question) => ({
            Id: question.id,
            Question: question.question,
            ShowSequence: question.showSequence,
          })),
        })),
      };

      const response = await fetch(
        `${API_BASE_URL}/${API_ENDPOINTS.EDIT_PLAYBOOK}/${playbook.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            authToken: token || "",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Refresh the playbooks list
      const updatedPlaybooks = await fetchPlaybooks();

      // Update the selected playbook with the latest data
      const updatedPlaybook = updatedPlaybooks.find(
        (p) => p.id === playbook.id
      );
      if (updatedPlaybook) {
        setSelectedManagePlaybook(updatedPlaybook);
      }

      // Show success toast
      toast({
        description: `Playbook "${playbook.name}" has been updated successfully`,
        variant: "default",
      });

      // Go back to the details view
      setSelectedSecondaryItem("details");
    } catch (error) {
      console.error("Error updating playbook:", error);
      // Show error toast
      toast({
        description: "Failed to update playbook. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoadingRoleAction(null);
    }
  };

  const content = menuGroups
    .flatMap((group) => group.items)
    .reduce((acc, item) => {
      acc[item.name.toLowerCase().replace(/\s+/g, "-")] = {
        title: `${item.name} Details`,
        description: `This is the detailed view for the ${item.name} section.`,
      };
      return acc;
    }, {} as Record<string, { title: string; description: string }>);

  const selectedContent = selectedMenu
    ? content[selectedMenu.toLowerCase().replace(/\s+/g, "-")]
    : {
      title: "Select an Item",
      description: "Click a navigation item to see details.",
    };

  // Client-side stage filter: derive filtered contacts from already-loaded list
  const stageFilteredContacts = contactsStageFilter
    ? contacts.filter(c => getContactActivityStage(c) === contactsStageFilter)
    : contacts;

  // Overlay enrichment from contactApiResponse onto the currently-selected contact at
  // render time. The hydration effect above also tries to setContacts(), but subsequent
  // fetchContacts / setContacts([...]) calls can wholesale-replace the array and wipe the
  // patch — this render-time overlay survives those replacements so the sidebar row stays
  // enriched. Matching is by selectedContactId (not apiData.id) because contactApiResponse
  // is by definition the enrichment for whichever contact is currently selected.
  const enrichedContacts = (() => {
    const apiData = contactApiResponse?.data;
    if (!apiData || !selectedContactId) return stageFilteredContacts;
    return stageFilteredContacts.map(c => {
      if (c.id !== selectedContactId) return c;
      return {
        ...c,
        firstName: c.firstName || apiData.first_name || '',
        lastName: c.lastName || apiData.last_name || '',
        displayName: c.displayName || apiData.display_name || '',
        designation: c.designation || apiData.current_work?.position || apiData.current_work?.role || '',
        companyName: c.companyName || apiData.current_work?.company_name || '',
      };
    });
  })();

  return (
    <div className="h-screen w-full flex flex-col bg-teams text-teams-foreground overflow-hidden">
      <AppHeader />
      <div className="flex-1 flex overflow-hidden max-w-full">
        <Sidebar
          menuGroups={menuGroups}
          setSelectedMenu={setSelectedMenu}
          selectedMenu={selectedMenu}
          fetchIntegrations={fetchIntegrations}
        />

        {accessDenied ? (
          <AccessDenied />
        ) : (
          <>
            {(selectedMenu === "dashboards" || selectedMenu === "dashboard") ? (
              <div className="flex w-full h-full">
                <div className="w-[320px] min-w-[320px] h-full bg-teams border-r border-teams-divider flex flex-col flex-shrink-0">
                  <div className="p-4 flex justify-between items-center">
                    <h2 className="text-[20px] font-semibold">Dashboards</h2>
                  </div>
                  <div className="px-2 mb-4 overflow-y-auto no-scrollbar">
                    <div className="space-y-0.5">
                      {[
                        { id: "cro-command-center", label: "CRO Command Center", icon: <ShieldCheck className="w-4 h-4" /> },
                        { id: "rep-command-center", label: "Rep Command Center", icon: <ShieldCheck className="w-4 h-4" /> },
                        { id: "all-deals", label: "All Deals", icon: <LayoutDashboard className="w-4 h-4" /> },
                        { id: "pipeline-forecast", label: "Pipeline & Forecast", icon: <TrendingUp className="w-4 h-4" /> },
                        { id: "deal-workspace", label: "Deal Workspace", icon: <Briefcase className="w-4 h-4" /> },
                        { id: "forecast-commit", label: "Forecast & Commit", icon: <TrendingUp className="w-4 h-4" /> },

                        { id: "team-performance", label: "Team Performance", icon: <BarChart2 className="w-4 h-4" /> },
                        { id: "dojo", label: "Dojo", icon: <Zap className="w-4 h-4" /> },
                        { id: "growth-journey", label: "Growth Journey", icon: <Activity className="w-4 h-4" /> },
                      ].map((db) => (
                        <button
                          key={db.id}
                          onClick={() => setDashboardsSubTab(db.id)}
                          className={cn(
                            "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-200",
                            dashboardsSubTab === db.id 
                              ? "bg-teams-hover text-white font-medium" 
                              : "text-muted-foreground hover:bg-teams-hover/50 hover:text-foreground"
                          )}
                        >
                          <span className={cn(
                            "p-1.5 rounded-md",
                            dashboardsSubTab === db.id ? "bg-teams-accent text-white" : "bg-teams-hover/50 text-muted-foreground"
                          )}>
                            {db.icon}
                          </span>
                          {db.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex-1 flex flex-col overflow-hidden bg-background">
                    {dashboardsSubTab === "cro-command-center" ? (
                      <CROCommandCenter />
                    ) : dashboardsSubTab === "rep-command-center" ? (
                      <RepCommandCenter />
                    ) : dashboardsSubTab === "dojo" ? (
                      <div className="flex-1 flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-teams-divider flex justify-between items-center bg-teams-hover/20">
                          <div className="flex items-center gap-3">
                            <Zap className="w-5 h-5 text-teams-accent" />
                            <h2 className="text-lg font-bold">Dojo — Live Simulation</h2>
                          </div>
                          <div className="w-[300px]">
                            <Select 
                              value={selectedDealId || ""} 
                              onValueChange={(val) => {
                                const deal = deals.find(d => d.id === val);
                                if (deal) {
                                  setSelectedDeal(deal);
                                  setSelectedDealId(deal.id);
                                }
                              }}
                            >
                              <SelectTrigger className="w-full bg-teams-hover border-teams-divider text-xs h-9">
                                <SelectValue placeholder="Select a deal to simulate..." />
                              </SelectTrigger>
                              <SelectContent>
                                {deals.map((deal) => (
                                  <SelectItem key={deal.id} value={deal.id}>
                                    {deal.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="flex-1 overflow-hidden p-0">
                          {selectedDeal ? (
                            <div className="h-full p-4 overflow-auto">
                              <DealCoachingTab 
                                dealId={selectedDeal.id} 
                                availablePeople={(() => {
                                  const contacts = (selectedDeal.Contacts || selectedDeal.contacts || []);
                                  const companyName = selectedDeal.Companies?.[0]?.CompanyName || selectedDeal.companies?.[0]?.companyName || "Client";
                                  
                                  if (contacts.length > 0) {
                                    return contacts.map(c => ({
                                      id: 'ContactId' in c ? c.ContactId : c.contactId,
                                      name: 'ContactName' in c ? c.ContactName : c.contactName,
                                      email: 'ContactEmail' in c ? c.ContactEmail : c.contactEmail,
                                      title: "Stakeholder",
                                      avatar: `https://i.pravatar.cc/150?u=${('ContactEmail' in c ? c.ContactEmail : c.contactEmail) || Math.random()}`
                                    }));
                                  }
                                  
                                  // Fallback to synthetic personas if no contacts
                                  return [
                                    { id: 'syn1', name: `Sarah (CFO @ ${companyName})`, email: `sarah@${companyName.toLowerCase().replace(/\s+/g, '')}.com`, title: "CFO", avatar: "https://i.pravatar.cc/150?u=sarah" },
                                    { id: 'syn2', name: `Alex (VP Eng @ ${companyName})`, email: `alex@${companyName.toLowerCase().replace(/\s+/g, '')}.com`, title: "VP Engineering", avatar: "https://i.pravatar.cc/150?u=alex" },
                                    { id: 'syn3', name: `Marcus (Sponsor @ ${companyName})`, email: `marcus@${companyName.toLowerCase().replace(/\s+/g, '')}.com`, title: "Economic Buyer", avatar: "https://i.pravatar.cc/150?u=marcus" }
                                  ];
                                })()} 
                                simulationConfig={null}
                              />
                            </div>
                          ) : (
                            <div className="h-full flex flex-col items-center justify-center text-center p-10">
                              <div className="w-20 h-20 rounded-2xl bg-teams-accent/10 flex items-center justify-center mb-6">
                                <Zap className="w-10 h-10 text-teams-accent animate-pulse" />
                              </div>
                              <h3 className="text-xl font-bold mb-2 text-white">Choose Your Deal</h3>
                              <p className="text-muted-foreground max-w-sm">
                                To begin a live coaching simulation, select a deal from the dropdown above. We'll pull in the relevant stakeholders automatically.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : dashboardsSubTab === "growth-journey" ? (
                      <div className="flex-1 flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-teams-divider flex justify-between items-center bg-teams-hover/20">
                          <div className="flex items-center gap-3">
                            <Activity className="w-5 h-5 text-indigo-400" />
                            <h2 className="text-lg font-bold">Growth Journey</h2>
                          </div>
                          <div className="w-[300px]">
                            <Select 
                              value={selectedDealId || ""} 
                              onValueChange={(val) => {
                                const deal = deals.find(d => d.id === val);
                                if (deal) {
                                  setSelectedDeal(deal);
                                  setSelectedDealId(deal.id);
                                }
                              }}
                            >
                              <SelectTrigger className="w-full bg-teams-hover border-teams-divider text-xs h-9">
                                <SelectValue placeholder="Select a deal to review..." />
                              </SelectTrigger>
                              <SelectContent>
                                {deals.map((deal) => (
                                  <SelectItem key={deal.id} value={deal.id}>
                                    {deal.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="flex-1 overflow-hidden">
                          {selectedDeal ? (
                            <PerformanceDebriefTab 
                              onTryAgain={() => setDashboardsSubTab("dojo")}
                              onBackToHub={() => setDashboardsSubTab("all-deals")}
                              availablePeople={(() => {
                                const contacts = (selectedDeal.Contacts || selectedDeal.contacts || []);
                                const companyName = selectedDeal.Companies?.[0]?.CompanyName || selectedDeal.companies?.[0]?.companyName || "Client";
                                
                                if (contacts.length > 0) {
                                  return contacts.map(c => ({
                                    id: 'ContactId' in c ? c.ContactId : c.contactId,
                                    name: 'ContactName' in c ? c.ContactName : c.contactName,
                                    email: 'ContactEmail' in c ? c.ContactEmail : c.contactEmail,
                                    title: "Stakeholder",
                                    avatar: `https://i.pravatar.cc/150?u=${('ContactEmail' in c ? c.ContactEmail : c.contactEmail) || Math.random()}`
                                  }));
                                }
                                
                                return [
                                  { id: 'syn1', name: `Sarah (CFO @ ${companyName})`, email: `sarah@${companyName.toLowerCase().replace(/\s+/g, '')}.com`, title: "CFO", avatar: "https://i.pravatar.cc/150?u=sarah" },
                                  { id: 'syn2', name: `Alex (VP Eng @ ${companyName})`, email: `alex@${companyName.toLowerCase().replace(/\s+/g, '')}.com`, title: "VP Engineering", avatar: "https://i.pravatar.cc/150?u=alex" }
                                ];
                              })()}
                            />
                          ) : (
                            <div className="h-full flex flex-col items-center justify-center text-center p-10">
                              <div className="w-20 h-20 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-6">
                                <Activity className="w-10 h-10 text-indigo-400" />
                              </div>
                              <h3 className="text-xl font-bold mb-2 text-white">Review Performance</h3>
                              <p className="text-muted-foreground max-w-sm">
                                Select a deal to view your growth journey and performance debriefs across all simulation sessions.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : dashboardsSubTab === "all-deals" ? (
                      <AllDealsDashboard deals={deals} />
                    ) : dashboardsSubTab === "pipeline-forecast" ? (
                      <PipelineForecastTab deals={deals} />
                    ) : dashboardsSubTab === "forecast-commit" ? (
                      <ForecastCommitTab />
                    ) : dashboardsSubTab === "team-performance" ? (
                      <TeamPerformanceTab />
                    ) : dashboardsSubTab === "deal-workspace" ? (
                     <DealWorkspaceView 
                       deals={deals}
                       selectedDeal={selectedDeal}
                       users={users}
                       onDealSelect={(deal) => {
                         setSelectedDeal(deal);
                         setSelectedDealId(deal.id);
                       }}
                       onCompanyClick={(id, name, website) => {
                         setSelectedMenu("companies");
                         setSelectedCompanyId(id);
                         setSelectedCompany(name);
                         setSelectedCompanyDomain(website || null);
                       }}
                       onOrgChartClick={(id, name, website) => {
                         setSelectedMenu("companies");
                         setSelectedCompanyId(id);
                         setSelectedCompany(name);
                         setSelectedCompanyDomain(website || null);
                         // Logic for org chart view usually involves setting a subview state
                         // but here we just navigate to the company for now
                       }}
                     />
                   ) : (
                     <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
                       <div className="w-20 h-20 rounded-2xl bg-teams-accent/10 flex items-center justify-center mb-6">
                         <Zap className="w-10 h-10 text-teams-accent" />
                       </div>
                       <h1 className="text-2xl font-bold mb-2">
                          {(dashboardsSubTab || "Dashboard").split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} Dashboard
                       </h1>
                       <p className="text-muted-foreground max-w-md">
                         This dashboard is currently under development. Content for this section will be added in future updates.
                       </p>
                     </div>
                   )}
                </div>
              </div>
            ) : selectedMenu === "companies" ? (
              <div className="flex w-full h-full overflow-x-auto">
                {/* CompanyListSimple with fixed width - always visible */}
                <div className="w-[300px] min-w-[300px] flex-shrink-0 sticky left-0 bg-teams z-10 h-full overflow-y-auto shadow-md">
                  <CompanyListSimple
                    companies={companies}
                    selectedMenu={selectedMenu}
                    selectedCompany={selectedCompany}
                    selectedSecondaryItem={selectedSecondaryItem}
                    handleGroupClick={handleMenuItemClick}
                    refreshCompanies={async (pageNum?: number, isInitialLoad?: boolean) => {
                      const nextPage = pageNum ?? 1;
                      const initial = isInitialLoad ?? false;

                      if (companiesIsSearching) {
                        await fetchCompanies(nextPage, initial);
                      } else if (companiesIndustryFilter) {
                        await fetchCompaniesByIndustry(companiesIndustryFilter, nextPage, initial);
                      } else if (companiesSortBy !== 'name' || companiesSortOrder !== 'asc') {
                        await fetchSortedCompanies(companiesSortBy, companiesSortOrder, nextPage, initial);
                      } else {
                        await fetchCompanies(nextPage, initial);
                      }
                    }}
                    setSelectedSecondaryItem={setSelectedSecondaryItem}
                    searchValue={companiesSearchValue}
                    onSearchChange={handleCompanySearchChange}
                    onClearSearch={clearCompanySearch}
                    isLoading={companiesIsLoading}
                    hasMore={companiesHasMore}
                    onLoadMore={loadMoreCompanies}
                    isSearching={companiesIsSearching}
                    onCompanyAdded={handleCompanyAdded}
                    onCompanyDeleted={handleCompanyDeleted}
                    onIndustryFilterChange={handleCompanyIndustryFilterChange}
                    selectedIndustryFilter={companiesIndustryFilter}
                    onSortChange={handleCompanySortChange}
                    sortBy={companiesSortBy}
                    sortOrder={companiesSortOrder}
                    roleFilters={roleFilters}
                    selectedRoleFilterId={companiesRoleFilterId}
                    onRoleFilterChange={handleCompanyRoleFilterChange}
                    isTeamManager={isTeamManager}
                    currentUserId={currentUserId}
                    teamMembers={teamMembers}
                    selectedMemberUserIds={companiesMemberUserIds}
                    onMemberFilterChange={handleCompanyMemberFilterChange}
                  />
                </div>
                {/* CompanyTabWrapper with overflow handling */}
                <div className="flex-1 min-w-0 overflow-hidden">
                  <CompanyTabWrapper
                    selectedCompany={selectedCompanyObject}
                    companyData={{
                      companyApiResponse: companyApiResponse,
                      companyApiResponseB: companyApiResponseB,
                      companyApiResponseC: companyApiResponseC,
                      companyApiResponseD: companyApiResponseD,
                      companyApiResponseE: companyApiResponseE,
                      companyApiResponseF: companyApiResponseF,
                      stockGraphApiResponse: stockGraphApiResponse,
                      tickerNewsResponse: tickerNewsResponse,
                      companyApiResponseKeyPersonnel:
                        companyApiResponseKeyPersonnel,
                      companyApiResponsePeopleYouKnow:
                        companyApiResponsePeopleYouKnow,
                      selectedItemName: selectedItemName,
                      selectedCompanyDomain: selectedCompanyDomain,
                      selectedCompanyId: selectedCompanyId,
                      currentInterval: currentInterval,
                      onIntervalChange: async (interval) => {
                        setCurrentInterval(interval);
                        if (
                          selectedCompany &&
                          companyApiResponse?.data?.stock_symbol
                        ) {
                          const symbol = companyApiResponse?.data?.stock_symbol;
                          const newData = await fetchStockData(symbol, interval);
                          setStockGraphApiResponse(newData);
                          await saveData(newData);
                        }
                      },
                      onToggleDetails: toggleCompanyDetailsPanel,
                      onAddContact: handleAddContactFromPersonnel,
                      isNewCompanyLoading: isNewCompanyLoading,
                      onNewCompanyLoadingComplete: handleNewCompanyLoadingComplete,
                      companyApiErrors: companyApiErrors,
                    }}
                    fetchCompanyData={fetchCompanyData}
                    fetchContactData={fetchContactData}
                    contactData={{
                      onToggleDetails: toggleContactDetailsPanel,
                      selectedItemName: selectedContact,
                      contactData: contactApiResponse,
                      contactApiResponseKeyPersonnel:
                        contactApiResponseKeyPersonnel,
                      personalityInsightsData: personalityInsightsApiResponse,
                      linkedInPostsData: linkedInPostsApiResponse,
                      phone: selectedContactPhone || "",
                      onAddContact: handleAddContactFromPersonnel,
                      onRefreshContact: (refreshData, updatedContact) => {
                        if (selectedContact) {
                          // Use updated contact data if provided, otherwise fall back to contacts list
                          let contactToUse;
                          if (updatedContact) {
                            // If only ID is provided (from refresh button), look up full contact
                            if (updatedContact.id && (!updatedContact.email && !updatedContact.linkedin)) {
                              // 1. Try contacts list
                              let fullContact: any = contacts.find((c) => c.id === updatedContact.id);

                              // 2. If not in list, check if it matches currently loaded data
                              if (!fullContact && contactApiResponse?.data?.id === updatedContact.id) {
                                const data = contactApiResponse.data;
                                fullContact = {
                                  id: data.id,
                                  firstName: data.first_name,
                                  lastName: data.last_name,
                                  email: data.email,
                                  linkedin: data.linkedin_url,
                                  designation: data.current_work?.title || ''
                                };
                              }

                              if (fullContact) {
                                contactToUse = fullContact;
                                console.log(`Found full contact by ID: ${fullContact.id}`);
                              } else {
                                contactToUse = selectedContactId
                                  ? contacts.find((c) => c.id === selectedContactId)
                                  : undefined;

                              }
                            } else if (updatedContact.id && updatedContact.linkedin && !updatedContact.email) {
                              // LinkedIn-only update (Wrong LinkedIn Match?) — use base contact but override linkedin with new URL
                              let baseContact: any = contacts.find((c) => c.id === updatedContact.id);
                              if (!baseContact && contactApiResponse?.data?.id === updatedContact.id) {
                                const data = contactApiResponse.data;
                                baseContact = {
                                  id: data.id,
                                  firstName: data.first_name,
                                  lastName: data.last_name,
                                  email: data.email,
                                  linkedin: data.linkedin_url,
                                  designation: data.current_work?.title || ''
                                };
                              }
                              contactToUse = baseContact
                                ? { ...baseContact, linkedin: updatedContact.linkedin }
                                : { id: updatedContact.id, linkedin: updatedContact.linkedin, email: '', firstName: '', lastName: '', designation: '' };
                            } else {
                              // Full updated contact provided
                              contactToUse = {
                                id: updatedContact.id || '',
                                firstName: updatedContact.firstName || '',
                                lastName: updatedContact.lastName || '',
                                email: updatedContact.email || '',
                                linkedin: updatedContact.linkedin || '',
                                designation: updatedContact.designation || '',
                              };
                            }
                          } else {
                            contactToUse = selectedContactId
                              ? contacts.find((c) => c.id === selectedContactId)
                              : undefined;

                          }


                          if (contactToUse) {
                            // Set the current contact ID to track which contact we're refreshing
                            currentContactIdRef.current = contactToUse.id;
                            console.log(
                              `Setting current contact ID to: ${contactToUse.id} (onRefreshContact with ${updatedContact ? 'updated' : 'existing'} contact data)`
                            );
                            fetchContactData(contactToUse, refreshData, true);
                          } else {
                            // Fallback: contact not found in list — build from known Dashboard state
                            const fallbackId = updatedContact?.id || selectedContactId;
                            if (fallbackId) {
                              const nameParts = (selectedContact || '').trim().split(' ');
                              const fallbackContact = {
                                id: fallbackId,
                                firstName: nameParts[0] || '',
                                lastName: nameParts.slice(1).join(' ') || '',
                                email: selectedContactEmail || '',
                                phone: selectedContactPhone || '',
                                linkedin: updatedContact?.linkedin || '',
                                isActive: true,
                                userId: '',
                                orgId: '',
                                createdDate: new Date().toISOString(),
                                modifiedDate: new Date().toISOString(),
                              } as Contact;
                              currentContactIdRef.current = fallbackContact.id;
                              setLoading(true);
                              fetchContactData(fallbackContact, refreshData, true);
                            }
                          }
                        }
                      },
                      onToggleContactList: toggleContactList,
                      isContactListCollapsed: isContactListCollapsed,
                      showContactDetailsPanel: showContactDetailsPanel,
                      isLoading: loading,
                      showOnlyPersonalIntelligence: showOnlyPersonalIntelligence,
                      isContactEnriched: isContactEnriched,
                    }}
                  />
                </div>
                {/* <CompanyTabularView
              onToggleDetails={toggleCompanyDetailsPanel}
              companyApiResponse={companyApiResponse}
              companyApiResponseB={companyApiResponseB}
              companyApiResponseC={companyApiResponseC}
              companyApiResponseD={companyApiResponseD}
              companyApiResponseE={companyApiResponseE}
              companyApiResponseF={companyApiResponseF}
              companyApiResponseKeyPersonnel={companyApiResponseKeyPersonnel}
              companyApiResponsePeopleYouKnow={companyApiResponsePeopleYouKnow}
              stockGraphApiResponse={stockGraphApiResponse}
              tickerNewsResponse={tickerNewsResponse}
              selectedItemName={selectedCompany}
              selectedCompanyDomain={selectedCompanyDomain}
              selectedCompanyId={selectedCompanyId}
              earningsCallData={earningsCallData}
              onAddContact={handleAddContactFromPersonnel}
              currentInterval={currentInterval}
              orgChartEmbedUrl={orgChartEmbedUrl}
              onIntervalChange={async (interval) => {
                setCurrentInterval(interval);
                if (selectedCompany && companyApiResponse?.data?.stock_symbol) {
                  const symbol = companyApiResponse?.data?.stock_symbol;
                  const newData = await fetchStockData(symbol, interval);
                  setStockGraphApiResponse(newData);
                  await saveData(newData);
                }
              }}
            /> */}
                {showCompanyDetailsPanel && <CompanyDetailsPanel />}
              </div>
            ) : selectedMenu === "deals" ? (
              <div className="flex w-full h-full">
                {/* Always show DealList in a collapsed or expanded state */}
                <div
                  className={`${isDealListCollapsed ? "w-20" : "w-[300px] min-w-[300px]"
                    }`}
                >
                  <DealList
                    selectedDeal={selectedDeal ? selectedDeal.id : ""}
                    selectedSecondaryItem={selectedSecondaryItem}
                    handleGroupClick={handleDealClick}
                    deals={deals}
                    className={isDealListCollapsed ? "w-20" : ""}
                    onAddDeal={handleAddDeal}
                    refreshDeals={fetchDeals}
                    setSelectedSecondaryItem={setSelectedSecondaryItem}
                    searchValue={dealsSearchValue}
                    onSearchChange={(value) => setDealsSearchValue(value)}
                    onClearSearch={() => setDealsSearchValue("")}
                    isLoading={dealsIsLoading}
                    hasMore={dealsHasMore}
                    onLoadMore={loadMoreDeals}
                    isSearching={dealsIsSearching}
                    isTeamManager={isTeamManager}
                    currentUserId={currentUserId}
                    teamMembers={teamMembers}
                    selectedMemberUserIds={dealsMemberUserIds}
                    onMemberFilterChange={handleDealsMemberFilterChange}
                    onDashboardClick={handleDashboardClick}
                    selectedDashboard={selectedDashboard}
                  />
                </div>

                {/* Always render DealTabWrapper which contains TabManager for Chrome-like tabs */}
                <div className="flex-1">
                  {selectedDashboard === "deal-workspace" ? (
                    <DealWorkspaceView 
                      deals={deals}
                      selectedDeal={selectedDeal}
                      onDealSelect={(deal) => {
                        setSelectedDeal(deal);
                        setSelectedDealId(deal.id);
                      }}
                      onCompanyClick={(id, name, website) => {
                        setSelectedMenu("companies");
                        setSelectedCompanyId(id);
                        setSelectedCompany(name);
                        setSelectedCompanyDomain(website || null);
                      }}
                      onOrgChartClick={(id, name, website) => {
                        setSelectedMenu("companies");
                        setSelectedCompanyId(id);
                        setSelectedCompany(name);
                        setSelectedCompanyDomain(website || null);
                      }}
                    />
                  ) : selectedDashboard === "all-deals" ? (
                    <AllDealsDashboard deals={deals} />
                  ) : selectedDashboard ? (
                    <div className="flex-1 flex flex-col items-center justify-center bg-background p-10 text-center">
                      <div className="w-20 h-20 rounded-2xl bg-teams-accent/10 flex items-center justify-center mb-6">
                        <Zap className="w-10 h-10 text-teams-accent" />
                      </div>
                      <h1 className="text-2xl font-bold mb-2">
                        {selectedDashboard.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')} Dashboard
                      </h1>
                      <p className="text-muted-foreground max-w-md">
                        This dashboard is currently under development. Content for this section will be added in future updates.
                      </p>
                    </div>
                  ) : (
                    <DealTabWrapper
                      selectedDeal={selectedDeal}
                      fetchCompanyData={fetchCompanyData}
                      fetchContactData={fetchContactData}
                      companyData={{
                        companyApiResponse: companyApiResponse,
                        companyApiResponseB: companyApiResponseB,
                        companyApiResponseC: companyApiResponseC,
                        companyApiResponseD: companyApiResponseD,
                        companyApiResponseE: companyApiResponseE,
                        companyApiResponseF: companyApiResponseF,
                        stockGraphApiResponse: stockGraphApiResponse,
                        tickerNewsResponse: tickerNewsResponse,
                        companyApiResponseKeyPersonnel:
                          companyApiResponseKeyPersonnel,
                        companyApiResponsePeopleYouKnow:
                          companyApiResponsePeopleYouKnow,
                        selectedItemName: selectedItemName,
                        selectedCompanyDomain: selectedCompanyDomain,
                        selectedCompanyId: selectedCompanyId,
                        currentInterval: currentInterval,
                        onIntervalChange: async (interval) => {
                          setCurrentInterval(interval);
                          if (
                            selectedCompany &&
                            companyApiResponse?.data?.stock_symbol
                          ) {
                            const symbol = companyApiResponse?.data?.stock_symbol;
                            const newData = await fetchStockData(symbol, interval);
                            setStockGraphApiResponse(newData);
                            await saveData(newData);
                          }
                        },
                        onToggleDetails: toggleCompanyDetailsPanel,
                        onAddContact: handleAddContactFromPersonnel,
                      }}
                      contactData={{
                        onToggleDetails: toggleContactDetailsPanel,
                        selectedItemName: selectedContact,
                        contactData: contactApiResponse,
                        contactApiResponseKeyPersonnel:
                          contactApiResponseKeyPersonnel,
                        personalityInsightsData: personalityInsightsApiResponse,
                        linkedInPostsData: linkedInPostsApiResponse,
                        phone: selectedContactPhone || "",
                        onAddContact: handleAddContactFromPersonnel,
                        onRefreshContact: (refreshData, updatedContact) => {
                        if (selectedContact) {
                          // Use updated contact data if provided, otherwise fall back to contacts list
                          let contactToUse;
                          if (updatedContact) {
                            // If only ID is provided (from refresh button), look up full contact
                            if (updatedContact.id && (!updatedContact.email && !updatedContact.linkedin)) {
                              // 1. Try contacts list
                              let fullContact: any = contacts.find((c) => c.id === updatedContact.id);

                              // 2. If not in list, check if it matches currently loaded data
                              if (!fullContact && contactApiResponse?.data?.id === updatedContact.id) {
                                const data = contactApiResponse.data;
                                fullContact = {
                                  id: data.id,
                                  firstName: data.first_name,
                                  lastName: data.last_name,
                                  email: data.email,
                                  linkedin: data.linkedin_url,
                                  designation: data.current_work?.title || ''
                                };
                              }

                              if (fullContact) {
                                contactToUse = fullContact;
                                console.log(`Found full contact by ID: ${fullContact.id}`);
                              } else {
                                contactToUse = selectedContactId
                                  ? contacts.find((c) => c.id === selectedContactId)
                                  : undefined;

                              }
                            } else if (updatedContact.id && updatedContact.linkedin && !updatedContact.email) {
                              // LinkedIn-only update (Wrong LinkedIn Match?) — use base contact but override linkedin with new URL
                              let baseContact: any = contacts.find((c) => c.id === updatedContact.id);
                              if (!baseContact && contactApiResponse?.data?.id === updatedContact.id) {
                                const data = contactApiResponse.data;
                                baseContact = {
                                  id: data.id,
                                  firstName: data.first_name,
                                  lastName: data.last_name,
                                  email: data.email,
                                  linkedin: data.linkedin_url,
                                  designation: data.current_work?.title || ''
                                };
                              }
                              contactToUse = baseContact
                                ? { ...baseContact, linkedin: updatedContact.linkedin }
                                : { id: updatedContact.id, linkedin: updatedContact.linkedin, email: '', firstName: '', lastName: '', designation: '' };
                            } else {
                              // Full updated contact provided
                              contactToUse = {
                                id: updatedContact.id || '',
                                firstName: updatedContact.firstName || '',
                                lastName: updatedContact.lastName || '',
                                email: updatedContact.email || '',
                                linkedin: updatedContact.linkedin || '',
                                designation: updatedContact.designation || '',
                              };
                            }
                          } else {
                            contactToUse = selectedContactId
                              ? contacts.find((c) => c.id === selectedContactId)
                              : undefined;

                          }


                          if (contactToUse) {
                            // Set the current contact ID to track which contact we're refreshing
                            currentContactIdRef.current = contactToUse.id;
                            console.log(
                              `Setting current contact ID to: ${contactToUse.id} (onRefreshContact with ${updatedContact ? 'updated' : 'existing'} contact data)`
                            );
                            fetchContactData(contactToUse, refreshData, true);
                          } else {
                            // Fallback: contact not found in list — build from known Dashboard state
                            const fallbackId = updatedContact?.id || selectedContactId;
                            if (fallbackId) {
                              const nameParts = (selectedContact || '').trim().split(' ');
                              const fallbackContact = {
                                id: fallbackId,
                                firstName: nameParts[0] || '',
                                lastName: nameParts.slice(1).join(' ') || '',
                                email: selectedContactEmail || '',
                                phone: selectedContactPhone || '',
                                linkedin: updatedContact?.linkedin || '',
                                isActive: true,
                                userId: '',
                                orgId: '',
                                createdDate: new Date().toISOString(),
                                modifiedDate: new Date().toISOString(),
                              } as Contact;
                              currentContactIdRef.current = fallbackContact.id;
                              setLoading(true);
                              fetchContactData(fallbackContact, refreshData, true);
                            }
                          }
                        }
                      },
                      onToggleContactList: toggleContactList,
                      isContactListCollapsed: isContactListCollapsed,
                      showContactDetailsPanel: showContactDetailsPanel,
                      isLoading: loading,
                      showOnlyPersonalIntelligence: showOnlyPersonalIntelligence,
                      isContactEnriched: isContactEnriched,
                    }}
                  />
                )}
              </div>
            </div>
            ) : selectedMenu === "contacts" ? (
              <>
                <ContactListSimple
                  contacts={enrichedContacts}
                  selectedSecondaryItem={selectedSecondaryItem}
                  selectedContact={selectedContact}
                  handleGroupClick={handleMenuItemClick}
                  refreshContacts={async (pageNum?: number, isInitialLoad?: boolean) => {
                    const nextPage = pageNum ?? 1;
                    const initial = isInitialLoad ?? false;

                    if (contactsSearchValue) {
                      setContactsSortBy('name');
                      setContactsSortOrder('asc');
                    }

                    if (contactsIsSearching) {
                      await fetchContacts(nextPage, initial);
                    } else if (contactsIndustryFilter) {
                      await fetchContactsByIndustry(contactsIndustryFilter, nextPage, initial);
                    } else if (contactsSortBy !== 'name' || contactsSortOrder !== 'asc') {
                      await fetchSortedContacts(contactsSortBy, contactsSortOrder, nextPage, initial);
                    } else {
                      await fetchContacts(nextPage, initial);
                    }
                  }}
                  setSelectedSecondaryItem={setSelectedSecondaryItem}
                  initialSearchValue={searchParam || ""}
                  searchValue={contactsSearchValue}
                  onSearchChange={handleContactSearchChange}
                  onClearSearch={clearContactSearch}
                  isLoading={contactsIsLoading}
                  hasMore={contactsHasMore}
                  onLoadMore={loadMoreContacts}
                  isSearching={contactsIsSearching}
                  className={isContactListCollapsed ? "w-20" : ""}
                  onContactAdded={handleContactAdded}
                  onContactUpdated={async (updatedContact) => {
                    // If the updated contact is currently selected, refresh the ContactTabularView
                    const contactName = `${updatedContact.firstName} ${updatedContact.lastName}`;
                    if (selectedContact === contactName) {
                      console.log(`Refreshing ContactTabularView for updated contact: ${contactName}`);

                      // Set loading state immediately
                      setLoading(true);
                      currentContactIdRef.current = updatedContact.id;

                      try {
                        // Refresh the contacts list in the background (don't wait for it)
                        const refreshPromise = contactsIsSearching
                          ? fetchContacts(1, true)
                          : contactsIndustryFilter
                            ? fetchContactsByIndustry(contactsIndustryFilter, 1, true)
                            : (contactsSortBy !== 'name' || contactsSortOrder !== 'asc')
                              ? fetchSortedContacts(contactsSortBy, contactsSortOrder, 1, true)
                              : fetchContacts(1, true);

                        refreshPromise.catch(error => {
                          console.error('Error refreshing contacts list:', error);
                        });

                        // Directly fetch the updated contact data from API with force refresh
                        // Use the updated contact object with fresh data (including LinkedIn, etc.)
                        await fetchContactData(updatedContact, true); // Force refresh with refreshData=true
                      } catch (error) {
                        console.error('Error refreshing contact data after update:', error);
                        setLoading(false);
                      }
                    }
                  }}
                  onContactDeleted={handleContactDeleted}
                  onIndustryFilterChange={handleContactIndustryFilterChange}
                  onStageFilterChange={handleContactStageFilterChange}
                  onSortChange={handleContactSortChange}
                  onViewFilterChange={handleContactViewFilterChange}
                  selectedIndustryFilter={contactsIndustryFilter}
                  selectedStageFilter={contactsStageFilter}
                  selectedViewFilter={contactsFilter === "mydeals" ? "mydeals" : "all"}
                  sortBy={contactsSortBy}
                  sortOrder={contactsSortOrder}
                  roleFilters={roleFilters}
                  selectedRoleFilterId={contactsRoleFilterId}
                  onRoleFilterChange={handleContactRoleFilterChange}
                  isTeamManager={isTeamManager}
                  currentUserId={currentUserId}
                  teamMembers={teamMembers}
                  selectedMemberUserIds={contactsMemberUserIds}
                  onMemberFilterChange={handleContactMemberFilterChange}
                />
                <div className="flex-1 min-w-0 min-h-0 h-full overflow-hidden">
                  <ContactTabWrapper
                    onContactTabClose={() => {
                      setSelectedContactId(null);
                      setSelectedContact(null);
                      setSelectedContactEmail(null);
                      setSelectedContactPhone(null);
                      setSelectedSecondaryItem(null);
                    }}
                    selectedContact={
                      // Always resolve by unique ID to support contacts with duplicate names.
                      // Overlay contactApiResponse fields on top so the tab chip title
                      // (derived from displayName/firstName/lastName in TabManager) reflects
                      // the enriched name even when the contacts list entry is still stale.
                      // contactApiResponse is by definition the enrichment for the currently
                      // selected contact, so we don't require apiData.id === selectedContactId.
                      (() => {
                        if (!selectedContactId) return null;
                        const apiData = contactApiResponse?.data;
                        const base = contacts.find((c) => c.id === selectedContactId);
                        if (base) {
                          if (!apiData) return base;
                          return {
                            ...base,
                            firstName: base.firstName || apiData.first_name || '',
                            lastName: base.lastName || apiData.last_name || '',
                            displayName: base.displayName || apiData.display_name || '',
                            designation: base.designation || apiData.current_work?.position || apiData.current_work?.role || '',
                          };
                        }
                        const selectedFirst = selectedContact?.split(' ')[0] || '';
                        const selectedLast = selectedContact?.split(' ').slice(1).join(' ') || '';
                        return {
                          id: selectedContactId,
                          firstName: (apiData?.first_name) || selectedFirst,
                          lastName: (apiData?.last_name) || selectedLast,
                          displayName: (apiData?.display_name) || selectedContact || '',
                          email: (apiData?.email) || selectedContactEmail || '',
                          phone: selectedContactPhone || '',
                          linkedin: (apiData?.linkedin_url) || '',
                          designation: (apiData?.current_work?.position || apiData?.current_work?.role || ''),
                          isActive: true,
                          userId: '',
                          orgId: '',
                          createdDate: new Date().toISOString(),
                          modifiedDate: new Date().toISOString(),
                        } as Contact;
                      })()
                    }
                    fetchCompanyData={fetchCompanyData}
                    fetchContactData={fetchContactData}
                    companyData={{
                      companyApiResponse: companyApiResponse,
                      companyApiResponseB: companyApiResponseB,
                      companyApiResponseC: companyApiResponseC,
                      companyApiResponseD: companyApiResponseD,
                      companyApiResponseE: companyApiResponseE,
                      companyApiResponseF: companyApiResponseF,
                      stockGraphApiResponse: stockGraphApiResponse,
                      tickerNewsResponse: tickerNewsResponse,
                      companyApiResponseKeyPersonnel: companyApiResponseKeyPersonnel,
                      companyApiResponsePeopleYouKnow: companyApiResponsePeopleYouKnow,
                      selectedItemName: selectedItemName,
                      selectedCompanyDomain: selectedCompanyDomain,
                      selectedCompanyId: selectedCompanyId,
                      currentInterval: currentInterval,
                      onIntervalChange: async (interval) => {
                        setCurrentInterval(interval);
                        if (selectedCompany && companyApiResponse?.data?.stock_symbol) {
                          const symbol = companyApiResponse?.data?.stock_symbol;
                          const newData = await fetchStockData(symbol, interval);
                          setStockGraphApiResponse(newData);
                          await saveData(newData);
                        }
                      },
                      onToggleDetails: toggleCompanyDetailsPanel,
                      onAddContact: handleAddContactFromPersonnel,
                      isNewCompanyLoading: isNewCompanyLoading,
                      onNewCompanyLoadingComplete: handleNewCompanyLoadingComplete,
                    }}
                    contactData={{
                      onToggleDetails: toggleContactDetailsPanel,
                      selectedItemName: selectedContact,
                      contactData: contactApiResponse,
                      contactApiResponseKeyPersonnel: contactApiResponseKeyPersonnel,
                      personalityInsightsData: personalityInsightsApiResponse,
                      linkedInPostsData: linkedInPostsApiResponse,
                      phone: selectedContactPhone || "",
                      onAddContact: handleAddContactFromPersonnel,
                      onRefreshContact: (refreshData, updatedContact) => {
                        console.log("DEBUG: Dashboard onRefreshContact called with:", { refreshData, updatedContact, selectedContact });
                        if (selectedContact || updatedContact?.id) {
                          // Use updated contact data if provided, otherwise fall back to contacts list
                          let contactToUse;
                          if (updatedContact) {
                            // If only ID is provided (from refresh button), look up full contact
                            if (updatedContact.id && (!updatedContact.email && !updatedContact.linkedin)) {
                              // 1. Try contacts list
                              let fullContact: any = contacts.find((c) => c.id === updatedContact.id);

                              // 2. If not in list, check if it matches currently loaded data (by ID match)
                              if (!fullContact && contactApiResponse?.data?.id === updatedContact.id) {
                                const data = contactApiResponse.data;
                                fullContact = {
                                  id: data.id,
                                  firstName: data.first_name,
                                  lastName: data.last_name,
                                  email: data.email,
                                  linkedin: data.linkedin_url,
                                  designation: data.current_work?.title || ''
                                };
                              }

                              // 3. If still not found, construct from contactApiResponse data (company page context)
                              if (!fullContact && contactApiResponse?.data) {
                                const data = contactApiResponse.data;
                                fullContact = {
                                  id: updatedContact.id,
                                  firstName: data.first_name || '',
                                  lastName: data.last_name || '',
                                  email: data.email || '',
                                  linkedin: data.linkedin_url || '',
                                  designation: data.current_work?.title || ''
                                };
                                console.log(`Constructed contact from API response for ID: ${updatedContact.id}`);
                              }

                              if (fullContact) {
                                contactToUse = fullContact;
                                console.log(`Found full contact by ID: ${fullContact.id}`);
                              } else {
                                contactToUse = selectedContactId
                                  ? contacts.find((c) => c.id === selectedContactId)
                                  : undefined;

                              }
                            } else if (updatedContact.id && updatedContact.linkedin && !updatedContact.email) {
                              // LinkedIn-only update (Wrong LinkedIn Match?) — use base contact but override linkedin with new URL
                              let baseContact: any = contacts.find((c) => c.id === updatedContact.id);
                              if (!baseContact && contactApiResponse?.data?.id === updatedContact.id) {
                                const data = contactApiResponse.data;
                                baseContact = {
                                  id: data.id,
                                  firstName: data.first_name,
                                  lastName: data.last_name,
                                  email: data.email,
                                  linkedin: data.linkedin_url,
                                  designation: data.current_work?.title || ''
                                };
                              }
                              contactToUse = baseContact
                                ? { ...baseContact, linkedin: updatedContact.linkedin }
                                : { id: updatedContact.id, linkedin: updatedContact.linkedin, email: '', firstName: '', lastName: '', designation: '' } as Contact;
                            } else {
                              // Full updated contact provided
                              contactToUse = {
                                id: updatedContact.id || '',
                                firstName: updatedContact.firstName || '',
                                lastName: updatedContact.lastName || '',
                                email: updatedContact.email || '',
                                linkedin: updatedContact.linkedin || '',
                                designation: updatedContact.designation || '',
                              } as Contact;
                            }
                          } else {
                            contactToUse = selectedContactId
                              ? contacts.find((c) => c.id === selectedContactId)
                              : undefined;

                          }


                          if (contactToUse) {
                            // Set the current contact ID to track which contact we're refreshing
                            currentContactIdRef.current = contactToUse.id;
                            console.log(
                              `Setting current contact ID to: ${contactToUse.id} (onRefreshContact with ${updatedContact ? 'updated' : 'existing'} contact data)`
                            );
                            if (updatedContact) {
                              console.log("Updated contact info for refresh - linkedin:", contactToUse.linkedin);
                            }
                            // Set loading state immediately for better UX
                            setLoading(true);
                            fetchContactData(contactToUse, refreshData, true);
                          } else {
                            // Fallback: contact not found in list — build from known Dashboard state
                            const fallbackId = updatedContact?.id || selectedContactId;
                            if (fallbackId) {
                              const nameParts = (selectedContact || '').trim().split(' ');
                              const fallbackContact = {
                                id: fallbackId,
                                firstName: nameParts[0] || '',
                                lastName: nameParts.slice(1).join(' ') || '',
                                email: selectedContactEmail || '',
                                phone: selectedContactPhone || '',
                                linkedin: updatedContact?.linkedin || '',
                                isActive: true,
                                userId: '',
                                orgId: '',
                                createdDate: new Date().toISOString(),
                                modifiedDate: new Date().toISOString(),
                              } as Contact;
                              currentContactIdRef.current = fallbackContact.id;
                              setLoading(true);
                              fetchContactData(fallbackContact, refreshData, true);
                            } else {
                              fetchContacts();
                            }
                          }
                        }
                      },
                      onToggleContactList: toggleContactList,
                      isContactListCollapsed: isContactListCollapsed,
                      showContactDetailsPanel: showContactDetailsPanel,
                      isLoading: loading,
                      showOnlyPersonalIntelligence: showOnlyPersonalIntelligence,
                      isContactEnriched: isContactEnriched,
                      contacts: contacts,
                    }}
                  />
                </div>
                {showContactDetailsPanel &&
                  selectedContact &&
                  selectedContactId && (
                    <ContactDetailPanel
                      key={`contact-detail-${selectedContactId}`}
                      contactId={selectedContactId}
                      linkedInUrl={contactApiResponse?.data?.linkedin_url || ""}
                      contacts={contacts}
                    />
                  )}
              </>
            ) : selectedMenu === "roles" ? (
              <>
                <RoleList
                  selectedMenu={selectedMenu}
                  selectedRole={selectedRole}
                  handleRoleClick={handleRoleClick}
                  handleEditClick={handleEditRoleClick}
                  roles={roles}
                  onAddRole={handleAddRole}
                  onDeleteRole={handleDeleteRole}
                  selectedSecondaryItem={selectedSecondaryItem}
                  fetchFeaturesAndPermissions={fetchFeaturesAndPermissions}
                  features={featurePermissions}
                  loadingAction={loadingRoleAction}
                  isLoading={isRolesLoading}
                />
                {selectedSecondaryItem === "details" && selectedRole && (
                  <RoleDetailView
                    role={selectedRole}
                    onEdit={() => setSelectedSecondaryItem("edit")}
                  />
                )}
                {selectedSecondaryItem === "edit" && selectedRole && (
                  <EditRoleForm
                    role={selectedRole}
                    roleFeatureModels={selectedRole.roleFeatureModels || []}
                    fetchFeaturesAndPermissions={fetchFeaturesAndPermissionsData}
                    onSubmit={handleEditRole}
                    onClose={() => setSelectedSecondaryItem("details")}
                    isLoading={loadingRoleAction === "update"}
                  />
                )}
              </>
            ) : selectedMenu === "handover" ? (
              <RoleConfigPageView />
            ) : selectedMenu === "integrations" ? (
              <>
                <IntegrationTypeList
                  integrations={allIntegrations}
                  selectedProviderType={selectedProviderType}
                  onSelectProviderType={handleProviderTypeClick}
                />
                {selectedSecondaryItem === "details" && (
                  <div className="flex-1 overflow-hidden">
                    {selectedProvider ? (
                      selectedProvider.authType === 1 ? (
                        <div className="flex justify-center items-center h-full">
                          <div className="text-xs text-gray-600">
                            Please wait while we redirect you to the authentication
                            page...
                          </div>
                        </div>
                      ) : selectedProvider.authType === 2 ? (
                        <UploadForm
                          provider={selectedProvider}
                          onBack={handleBackToIntegrations}
                          onSubmit={handleFileUpload}
                          isEditing={editMode}
                        />
                      ) : null
                    ) : (
                      <IntegrationList
                        allIntegrations={allIntegrations}
                        installedIntegrations={installedIntegrations}
                        selectedProviderType={selectedProviderType}
                        onInstall={handleInstallIntegration}
                        onApiKeyInstall={handleApiKeyInstall}
                        onEdit={handleInstallIntegration}
                      />
                    )}
                  </div>
                )}
                {selectedSecondaryItem === "clientCredentials" && selectedProvider && (
                  <div className="flex-1 overflow-hidden">
                    <ClientCredentialsForm
                      provider={selectedProvider}
                      onBack={handleBackToIntegrations}
                      onSubmit={handleClientCredentialsSubmit}
                      isEditing={editMode}
                    />
                  </div>
                )}
                {selectedSecondaryItem === "apiToken" && selectedProvider && (
                  <div className="flex-1 overflow-hidden">
                    <ApiToken
                      provider={selectedProvider}
                      onBack={handleBackToIntegrations}
                      onSubmit={handleApiKeySubmit}
                      isEditing={editMode}
                    />
                  </div>
                )}
                {/* Empty state when nothing selected */}
                {!selectedSecondaryItem && (
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center text-muted-foreground">
                        <p className="text-xs">No selection yet.</p>
                        <p className="text-xs mt-1">Choose an integration type from the left to get started.</p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : selectedMenu === "my-integrations" ? (
              <>
                <MyIntegrationTypeList
                  integrations={allIntegrations}
                  selectedProviderType={selectedProviderType}
                  onSelectProviderType={handleProviderTypeClick}
                />
                {selectedSecondaryItem === "myIntegrationDetail" && selectedProvider && (
                  <div className="flex-1 overflow-hidden">
                    <MyIntegrationDetail
                      provider={selectedProvider}
                      onBack={handleBackToIntegrations}
                      onRelogin={handleReloginIntegration}
                      onRemove={handleRemoveIntegration}
                      onInstall={handleInstallIntegration}
                    />
                  </div>
                )}
                {selectedSecondaryItem === "details" && (
                  <div className="flex-1 overflow-hidden">
                    {selectedProvider ? (
                      selectedProvider.authType === 1 ? (
                        <div className="flex justify-center items-center h-full">
                          <div className="text-xs text-gray-600">
                            Please wait while we redirect you to the authentication
                            page...
                          </div>
                        </div>
                      ) : selectedProvider.authType === 2 ? (
                        <UploadForm
                          provider={selectedProvider}
                          onBack={handleBackToIntegrations}
                          onSubmit={handleFileUpload}
                          isEditing={editMode}
                        />
                      ) : null
                    ) : (
                      <MyIntegrationList
                        allIntegrations={allIntegrations}
                        installedIntegrations={installedIntegrations}
                        selectedProviderType={selectedProviderType}
                        onInstall={handleInstallIntegration}
                        onApiKeyInstall={handleApiKeyInstall}
                        onEdit={handleEditIntegration}
                      />
                    )}
                  </div>
                )}
                {selectedSecondaryItem === "clientCredentials" && selectedProvider && (
                  <div className="flex-1 overflow-hidden">
                    <ClientCredentialsForm
                      provider={selectedProvider}
                      onBack={handleBackToIntegrations}
                      onSubmit={handleClientCredentialsSubmit}
                      isEditing={editMode}
                    />
                  </div>
                )}
                {selectedSecondaryItem === "apiToken" && selectedProvider && (
                  <div className="flex-1 overflow-hidden">
                    <ApiToken
                      provider={selectedProvider}
                      onBack={handleBackToIntegrations}
                      onSubmit={handleApiKeySubmit}
                      isEditing={editMode}
                    />
                  </div>
                )}
                {/* Empty state when nothing selected */}
                {!selectedSecondaryItem && (
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center text-muted-foreground">
                        <p className="text-xs">No selection yet.</p>
                        <p className="text-xs mt-1">Choose an integration type from the left to get started.</p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : selectedMenu === "users" ? (
              <>
                <UserList
                  users={users}
                  selectedMenu={selectedMenu}
                  selectedUser={selectedUser}
                  selectedSecondaryItem={selectedSecondaryItem}
                  handleUserClick={handleUserClick}
                  handleEditClick={handleEditUser}
                  onAddUser={handleAddUser}
                  fetchRoles={fetchRoles}
                  isLoading={loadingUsers}
                />
                {selectedSecondaryItem === "details" && (
                  <UserDetailView
                    user={
                      selectedUser
                        ? users?.find((u) => u.id === selectedUser.id)
                        : null
                    }
                    onEdit={() => setSelectedSecondaryItem("edit")}
                  />
                )}
                {selectedSecondaryItem === "edit" && selectedUser && (
                  <EditUserForm
                    user={
                      users?.find((u) => u.id === selectedUser.id) || selectedUser
                    }
                    fetchRoles={fetchRoles}
                    onSubmit={handleEditUser}
                    onClose={() => setSelectedSecondaryItem(null)}
                  />
                )}
              </>
            ) : selectedMenu === "teams" ? (
              <>
                <TeamList
                  teams={teams}
                  selectedTeam={selectedTeam}
                  isLoading={loadingTeams}
                  handleTeamClick={handleTeamClick}
                  onAddTeam={() => {
                    setSelectedTeam(null);
                    setShowAddTeamForm(true);
                    setSelectedSecondaryItem("");
                  }}
                  onEditTeam={(team) => {
                    setSelectedTeam(team);
                    setShowAddTeamForm(false);
                    setSelectedSecondaryItem("edit");
                  }}
                  onDeleteTeam={handleDeleteTeam}
                />
                {showAddTeamForm ? (
                  <AddTeamForm
                    onClose={() => {
                      setShowAddTeamForm(false);
                      setSelectedSecondaryItem("details");
                    }}
                    onSubmit={handleCreateTeam}
                    users={users}
                  />
                ) : selectedSecondaryItem === "edit" && selectedTeam ? (
                  <EditTeamForm
                    team={selectedTeam}
                    users={users}
                    onSubmit={handleUpdateTeam}
                    onCancel={() => setSelectedSecondaryItem("details")}
                  />
                ) : (
                  <TeamDetailView
                    team={selectedTeam}
                  />
                )}
              </>
            ) : selectedMenu === "release-notes" ? (
              <ReleaseNotesPage />
            ) : selectedMenu === "customers" ? (
              <>
                <CustomerList
                  customers={customers}
                  selectedSecondaryItem={selectedSecondaryItem}
                  selectedCustomer={selectedCustomer}
                  handleCustomerClick={handleCustomerClick}
                  handleEditClick={handleEditCustomer}
                  onAddCustomer={handleAddCustomer}
                  onDeleteCustomer={handleDeleteCustomer}
                  isLoading={isCustomersLoading}
                />
                {selectedSecondaryItem === "details" && selectedCustomer && (
                  <CustomerDetailView
                    customer={selectedCustomer}
                    onEdit={() => setSelectedSecondaryItem("edit")}
                    onToggleDetails={toggleDetailsPanel}
                  />
                )}
                {selectedSecondaryItem === "edit" && selectedCustomer && (
                  <CustomerView
                    customer={selectedCustomer}
                    onEdit={handleEditCustomer}
                    onClose={() => setSelectedSecondaryItem(null)}
                  />
                )}
                {(!selectedCustomer || !selectedSecondaryItem) && (
                  <CustomerEmptyState />
                )}
              </>
            ) : selectedMenu === "knowledge-base-groups" ? (
              <>
                <GroupList
                  groups={groups}
                  isLoading={isLoadingGroups}
                  selectedMenu={selectedMenu}
                  selectedGroup={selectedGroup?.name || ""}
                  selectedSecondaryItem={selectedSecondaryItem}
                  handleGroupClick={handleGroupClick}
                  handleEditClick={handleEditGroup}
                  onAddGroup={handleAddGroupSection}
                  onDeleteGroup={(groupId) => {
                    if (selectedGroup?.id === groupId) setSelectedGroup(null);
                    fetchGroups();
                  }}
                />
                {selectedSecondaryItem === "edit" ? (
                  <GroupView
                    group={selectedGroup}
                    onToggleDetails={toggleDetailsPanel}
                    onUpdate={(updatedGroup) => {
                      setSelectedGroup(updatedGroup);
                      fetchGroups();
                    }}
                    onDelete={(groupId) => {
                      setSelectedGroup(null);
                      fetchGroups();
                    }}
                  />
                ) : selectedSecondaryItem === "details" ? (
                  <GroupDetailView
                    group={selectedGroup}
                    onToggleDetails={toggleDetailsPanel}
                    onUpdateQuestions={handleUpdateQuestions}
                    onRefetch={fetchGroups}
                  />
                ) : null}
              </>
            ) : selectedMenu === "knowledge-base" ? (
              <>
                <KnowledgeList
                  groups={knowledgeGroups}
                  isLoading={isLoadingKnowledgeGroups}
                  selectedMenu={selectedMenu}
                  selectedGroup={selectedKnowledgeGroup?.groupId || ""}
                  selectedSecondaryItem={selectedSecondaryItem}
                  handleGroupClick={handleKnowledgeGroupClick}
                  handleEditClick={handleEditKnowledgeGroup}
                  onAddGroup={handleAddGroup}
                />
                <div className="flex flex-1">
                  {selectedKnowledgeGroup && (
                    <KnowledgeDetailView
                      key={selectedKnowledgeGroup.groupId}
                      group={selectedKnowledgeGroup}
                      groups={knowledgeGroups}
                      onToggleDetails={toggleDetailsPanel}
                      onQuestionsUpdated={fetchKnowledgeGroups}
                      onGroupsUpdated={(groupId, questions) => {
                        setKnowledgeGroups(prev => prev.map(g =>
                          g.groupId === groupId ? { ...g, questions } : g
                        ));
                        if (selectedKnowledgeGroup?.groupId === groupId) {
                          setSelectedKnowledgeGroup(prev => prev ? { ...prev, questions } : prev);
                        }
                      }}
                    />
                  )}
                  {showDetailsPanel && <KnowledgeChatView />}
                </div>
              </>
            ) : selectedMenu === "battle-card-template" ? (
              <>
                <BattleCardTemplateList
                  battleCardTemplates={battleCardTemplates}
                  selectedMenu={selectedMenu}
                  selectedBattleCardTemplate={selectedBattleCardTemplate}
                  selectedSecondaryItem={selectedSecondaryItem}
                  handleBattleCardTemplateClick={handleBattleCardTemplateClick}
                  handleEditClick={handleEditBattleCardTemplate}
                  onAddBattleCardTemplate={handleAddBattleCardTemplate}
                  onDeleteBattleCardTemplate={handleDeleteBattleCardTemplate}
                  loadingAction={loadingTemplateAction}
                />
                {selectedSecondaryItem === "edit" && selectedBattleCardTemplate ? (
                  <BattleCardTemplateEdit
                    template={selectedBattleCardTemplate}
                    onSave={handleUpdateBattleCardTemplate}
                    onCancel={() => setSelectedSecondaryItem("details")}
                  />
                ) : selectedSecondaryItem === "details" ? (
                  <BattleCardTemplateView
                    template={selectedBattleCardTemplate}
                    onEdit={() => setSelectedSecondaryItem("edit")}
                  />
                ) : null}
              </>
            ) : selectedMenu === "manage-battle-cards" ? (
              <>
                <ManageBattleCardList
                  manageBattleCards={manageBattleCards}
                  selectedMenu={selectedMenu}
                  selectedManageBattleCard={selectedManageBattleCard}
                  selectedSecondaryItem={selectedSecondaryItem}
                  handleManageBattleCardClick={handleManageBattleCardClick}
                  handleEditClick={handleEditManageBattleCard}
                  onAddBattleCard={handleAddBattleCard}
                  templates={battleCardTemplates.map((template) => ({
                    templateId: template.id,
                    templateName: template.templateName,
                    content: template.templateName,
                    isActive: template.isActive,
                  }))}
                  setSelectedSecondaryItem={setSelectedSecondaryItem}
                />
                {selectedSecondaryItem === "add" && (
                  <AddManageBattleCardView
                    onSubmit={(data) => {
                      handleAddBattleCard(data);
                      setSelectedSecondaryItem("details");
                    }}
                    onCancel={() => setSelectedSecondaryItem(null)}
                    templates={battleCardTemplates.map((template) => ({
                      templateId: template.id,
                      templateName: template.templateName,
                      content: template.templateName,
                      isActive: template.isActive,
                    }))}
                  />
                )}
                {selectedManageBattleCard && selectedSecondaryItem !== "add" && (
                  <ManageBattleCardView
                    selectedBattleCard={selectedManageBattleCard}
                    onEdit={handleUpdateManageBattleCard}
                    onDelete={handleDeleteBattleCard}
                    isEditing={selectedSecondaryItem === "edit"}
                    onEditCancel={() => setSelectedSecondaryItem("details")}
                    setSelectedSecondaryItem={setSelectedSecondaryItem}
                    templates={battleCardTemplates.map((template) => ({
                      templateId: template.id,
                      templateName: template.templateName,
                      content: template.templateName,
                      isActive: template.isActive,
                    }))}
                  />
                )}
              </>
            ) : selectedMenu === "battle-cards" ? (
              <>
                <BattleCardList
                  battleCards={manageBattleCards}
                  isLoading={isBattleCardsLoading}
                  selectedMenu={selectedMenu}
                  selectedBattleCard={selectedManageBattleCard}
                  selectedSecondaryItem={selectedSecondaryItem}
                  handleBattleCardClick={handleManageBattleCardClick}
                  handleEditClick={handleEditManageBattleCard}
                  setSelectedSecondaryItem={setSelectedSecondaryItem}
                />
                <BattleCardView selectedBattleCard={selectedManageBattleCard} />
              </>
            ) : selectedMenu === "playbooks" ? (
              <>
                <PlaybookList
                  playbooks={managePlaybooks}
                  selectedMenu={selectedMenu}
                  selectedPlaybook={selectedManagePlaybook}
                  selectedSecondaryItem={selectedSecondaryItem}
                  handlePlaybookClick={handleManagePlaybookClick}
                  handleEditClick={handleEditPlaybookClick}
                  handleDeleteClick={handleDeletePlaybook}
                  onAddPlaybook={handleAddPlaybook}
                  setSelectedSecondaryItem={setSelectedSecondaryItem}
                  isLoading={isPlaybooksLoading}
                />
                {selectedSecondaryItem === "edit" && (
                  <div className="flex-1">
                    <AddPlaybookForm
                      onClose={() => setSelectedSecondaryItem("details")}
                      onSubmit={handleEditPlaybook}
                      editingPlaybook={selectedManagePlaybook}
                      isEditing={true}
                    />
                  </div>
                )}
                {selectedSecondaryItem !== "add" && selectedSecondaryItem !== "edit" && (
                  <PlaybookDetailView
                    selectedPlaybook={selectedManagePlaybook}
                    isEditing={false}
                    onEdit={handleSavePlaybook}
                    onEditCancel={() => setSelectedSecondaryItem("details")}
                    setSelectedSecondaryItem={setSelectedSecondaryItem}
                  />
                )}
              </>
            ) : selectedMenu === "dms" ? (
              <DMManager selectedMenu={selectedMenu} selectedDmId={dmId} />
            ) : selectedMenu === "email-templates" ? (
              <EmailTemplateManager selectedMenu={selectedMenu} />
            ) : selectedMenu === "actions" ? (
              <>
                <ActionList
                  actions={actions}
                  selectedSecondaryItem={selectedSecondaryItem}
                  selectedMenu={selectedMenu}
                  selectedAction={selectedAction}
                  handleGroupClick={(id) => {
                    setSelectedSecondaryItem(id);
                    setSelectedAction(id);
                  }}
                  refreshActions={fetchActions}
                />
                <ActionView
                  selectedActionId={selectedSecondaryItem}
                  refreshActions={fetchActions}
                />
              </>
            ) : selectedMenu === "prompts" ? (
              <PromptsPageView />
            ) : selectedMenu === "soundbites" ? (
              <div className="flex h-full w-full">
                <SoundBiteList
                  onSoundBiteClick={(soundBite) => setSelectedSoundBite(soundBite)}
                  selectedSoundBiteId={selectedSoundBite?.id || null}
                  refreshTrigger={soundBitesRefreshCounter}
                />
                <div className="flex-1 overflow-hidden">
                  <SoundBiteDetailView
                    soundBite={selectedSoundBite}
                    onUpdate={() => {
                      // Increment the refresh counter to trigger a refresh in SoundBiteList
                      setSoundBitesRefreshCounter((prev) => prev + 1);
                      // Reset selected sound bite
                      setSelectedSoundBite(null);
                    }}
                  />
                </div>
              </div>
            ) : selectedMenu === "success" ? (
              <>
                <SuccessList
                  successes={successes}
                  selectedMenu={selectedMenu}
                  selectedSuccess={selectedSuccess}
                  selectedSecondaryItem={selectedSecondaryItem}
                  searchValue={successesSearchValue}
                  onSearchChange={handleSuccessSearchChange}
                  handleSuccessClick={(success) => {
                    setSelectedSuccess(success);
                    setSelectedSecondaryItem("details");
                    // Navigate to the success details route
                    navigate(`/s/${success.id}`);
                  }}
                  handleEditClick={(success) => {
                    setSelectedSuccess(success);
                    setSelectedSecondaryItem("edit");
                  }}
                  handleDeleteClick={(successId) => {
                    // Filter out the deleted success from the list
                    setSuccesses(successes.filter((s) => s.id !== successId));
                    // If the deleted success was selected, clear the selection
                    if (selectedSuccess?.id === successId) {
                      setSelectedSuccess(null);
                      setSelectedSecondaryItem(null);
                      // Navigate back to the main success list
                      navigate("/s");
                    }
                    toast({
                      description: "Success story deleted successfully",
                      variant: "default",
                    });
                  }}
                  setSelectedSecondaryItem={setSelectedSecondaryItem}
                  isLoading={isSuccessesLoading}
                  hasMore={successesHasMore}
                  onLoadMore={loadMoreSuccesses}
                  onRefresh={handleRefreshSuccesses}
                  totalCount={successesTotalCount}
                  currentPage={successesPage}
                  pageSize={successesPageSize}
                  className=""
                />
                {selectedSecondaryItem === "details" && (
                  <SuccessDetailView
                    success={selectedSuccess}
                    onBack={() => {
                      setSelectedSuccess(null);
                      setSelectedSecondaryItem(null);
                      navigate("/s");
                    }}
                    onEdit={(success) => {
                      setSelectedSuccess(success);
                      setSelectedSecondaryItem("edit");
                    }}
                    onUpdate={(updatedSuccess) => {
                      // Update the success in the list
                      setSuccesses(
                        successes.map((s) =>
                          s.id === updatedSuccess.id ? updatedSuccess : s
                        )
                      );
                      // Go back to details view
                      setSelectedSecondaryItem("details");
                      toast({
                        description: "Success story updated successfully",
                        variant: "default",
                      });
                    }}
                    isEditing={false}
                    isLoading={isSuccessesLoading}
                  />
                )}
                {selectedSuccess && selectedSecondaryItem === "edit" && (
                  <SuccessDetailView
                    success={selectedSuccess}
                    onBack={() => {
                      setSelectedSecondaryItem("details");
                    }}
                    onEdit={(success) => {
                      // This won't be called in edit mode
                    }}
                    onUpdate={(updatedSuccess) => {
                      // Update the success in the list
                      setSuccesses(
                        successes.map((s) =>
                          s.id === updatedSuccess.id ? updatedSuccess : s
                        )
                      );
                      // Update the selectedSuccess with the updated data
                      setSelectedSuccess(updatedSuccess);
                      // Go back to details view
                      setSelectedSecondaryItem("details");
                      toast({
                        description: "Success story updated successfully",
                        variant: "default",
                      });
                    }}
                    isEditing={true}
                    isLoading={isSuccessesLoading}
                  />
                )}
              </>
            ) : selectedMenu === "vivi" ? (
              <AskVivi />
            ) : selectedMenu === "meetings" ? (
              <>
                {!isMeetingListCollapsed && (
                  <MeetingList
                    meetings={manageMeetings}
                    selectedMenu={selectedMenu}
                    playbooks={managePlaybooks}
                    selectedMeeting={selectedManageMeeting}
                    selectedSecondaryItem={selectedSecondaryItem}
                    handleMeetingClick={handleManageMeetingClick}
                    setSelectedSecondaryItem={setSelectedSecondaryItem}
                  />
                )}
                <div className="flex flex-1">
                  {/* MeetingTabWrapper contains TabManager for Chrome-like tabs */}
                  <MeetingTabWrapper
                    selectedMeeting={selectedManageMeeting}
                    fetchCompanyData={fetchCompanyData}
                    fetchContactData={fetchContactData}
                    companyData={{
                      companyApiResponse: companyApiResponse,
                      companyApiResponseB: companyApiResponseB,
                      companyApiResponseC: companyApiResponseC,
                      companyApiResponseD: companyApiResponseD,
                      companyApiResponseE: companyApiResponseE,
                      companyApiResponseF: companyApiResponseF,
                      stockGraphApiResponse: stockGraphApiResponse,
                      tickerNewsResponse: tickerNewsResponse,
                      companyApiResponseKeyPersonnel:
                        companyApiResponseKeyPersonnel,
                      companyApiResponsePeopleYouKnow:
                        companyApiResponsePeopleYouKnow,
                      selectedItemName: selectedItemName,
                      selectedCompanyDomain: selectedCompanyDomain,
                      selectedCompanyId: selectedCompanyId,
                      currentInterval: currentInterval,
                      onIntervalChange: async (interval) => {
                        setCurrentInterval(interval);
                        if (
                          selectedCompany &&
                          companyApiResponse?.data?.stock_symbol
                        ) {
                          const symbol = companyApiResponse?.data?.stock_symbol;
                          const newData = await fetchStockData(symbol, interval);
                          setStockGraphApiResponse(newData);
                          await saveData(newData);
                        }
                      },
                      onToggleDetails: toggleCompanyDetailsPanel,
                      onAddContact: handleAddContactFromPersonnel,
                    }}
                    contactData={{
                      onToggleDetails: toggleContactDetailsPanel,
                      selectedItemName: selectedContact,
                      contactData: contactApiResponse,
                      contactApiResponseKeyPersonnel:
                        contactApiResponseKeyPersonnel,
                      personalityInsightsData: personalityInsightsApiResponse,
                      linkedInPostsData: linkedInPostsApiResponse,
                      phone: selectedContactPhone || "",
                      onAddContact: handleAddContactFromPersonnel,
                      onRefreshContact: (refreshData, updatedContact) => {
                        const buildContactFromApi = (id?: string) => {
                          if (!id) return undefined;
                          if (contactApiResponse?.data?.id === id) {
                            const data = contactApiResponse.data;
                            return {
                              id: data.id,
                              firstName: data.first_name || "",
                              lastName: data.last_name || "",
                              email: data.email || "",
                              phone: data.phone || "",
                              linkedin: data.linkedin_url || "",
                              designation: data.current_work?.title || "",
                              isActive: true,
                              userId: data.user_id || "",
                              orgId: data.org_id || "",
                              createdDate: data.created_at || new Date().toISOString(),
                              modifiedDate: data.updated_at || new Date().toISOString(),
                            } satisfies Contact;
                          }
                          return undefined;
                        };

                        const findContactById = (id?: string | null) => {
                          if (!id) return undefined;
                          return contacts.find((c) => c.id === id) || buildContactFromApi(id);
                        };

                        let contactToUse = findContactById(updatedContact?.id);

                        if (!contactToUse && selectedContactId) {
                          contactToUse = findContactById(selectedContactId);
                        }

                        if (contactToUse) {
                          // Merge updated contact details if available
                          if (updatedContact) {
                            contactToUse = { ...contactToUse, ...updatedContact };
                            // Ensure nested objects are handled if needed, or just specific fields like linkedin
                            if (updatedContact.linkedin) contactToUse.linkedin = updatedContact.linkedin;
                            console.log("DEBUG: MeetingTabWrapper merging updated linkedin:", contactToUse.linkedin);
                          }

                          currentContactIdRef.current = contactToUse.id;
                          setSelectedContact(
                            `${contactToUse.firstName} ${contactToUse.lastName}`.trim()
                          );
                          setSelectedContactId(contactToUse.id);
                          setSelectedContactEmail(contactToUse.email);
                          setSelectedContactPhone(contactToUse.phone);
                          fetchContactData(contactToUse, refreshData, true);
                          return;
                        }

                        const contactIdToFetch = updatedContact?.id || selectedContactId;
                        if (!contactIdToFetch) {
                          console.warn(
                            "Meeting contact refresh skipped - no contact ID available"
                          );
                          return;
                        }

                        const fallbackName =
                          updatedContact?.firstName || updatedContact?.lastName
                            ? `${updatedContact?.firstName ?? ""} ${updatedContact?.lastName ?? ""}`.trim() ||
                            undefined
                            : selectedContact || undefined;
                        const fallbackEmail = updatedContact?.email || selectedContactEmail || undefined;

                        setSelectedContactId(contactIdToFetch);
                        if (fallbackName) {
                          setSelectedContact(fallbackName);
                        }
                        if (fallbackEmail) {
                          setSelectedContactEmail(fallbackEmail);
                        }

                        currentContactIdRef.current = contactIdToFetch;

                        fetchContactById(contactIdToFetch, fallbackEmail, fallbackName, updatedContact?.linkedin || undefined, {
                          skipNavigation: true,
                          refreshData: refreshData ?? false,
                        });
                      },
                      onToggleContactList: toggleContactList,
                      isContactListCollapsed: isContactListCollapsed,
                      showContactDetailsPanel: showContactDetailsPanel,
                      isLoading: loading,
                      showOnlyPersonalIntelligence: showOnlyPersonalIntelligence,
                      isContactEnriched: isContactEnriched,
                    }}
                    onToggleMeetingList={() => setIsMeetingListCollapsed(prev => !prev)}
                    isMeetingListCollapsed={isMeetingListCollapsed}
                  />
                  {showDetailsPanel && (
                    <MeetingPlaybookView
                      playbook={selectedPlaybook}
                      onClose={() => {
                        // Close the details panel
                        setShowDetailsPanel(false);

                        // If the meeting list is collapsed, expand it
                        if (isMeetingListCollapsed) {
                          setIsMeetingListCollapsed(false);
                        }
                      }}
                      isRecording={false}
                    />
                  )}
                </div>
              </>
            ) : selectedMenu === "reports" ? (
              <ReportsPage />
            ) : selectedMenu === "users" ? (
              <>
                <UserList
                  selectedMenu={selectedMenu}
                  selectedUser={selectedUser}
                  handleUserClick={handleUserClick}
                  handleEditClick={(user: User | { id: string; firstName: string; lastName: string; email: string; phone: string; linkedin: string; canAccess: boolean; roleList: { roleId: string }[] }) => {
                    // Handle different user types if necessary, but forcing to User for now or casting
                    // UserList passes a specific object shape. 
                    // We'll update state and show edit form
                    // Need to ensure we have a full User object or fetch it.
                    // Simulating selection:
                    // If it's a full User, great. If partial, might need logic.
                    // Assuming standard User object for now.
                    const userObj = user as User;
                    setSelectedUser(userObj);
                    setSelectedSecondaryItem("edit");
                    // Sync userId to URL
                    if (userObj.id) {
                      const params = new URLSearchParams(searchParams);
                      params.set("userId", userObj.id);
                      setSearchParams(params, { replace: true });
                    }
                  }}
                  users={users}
                  onAddUser={handleAddUser}
                  onImportUsers={() => { }} // Placeholder if needed
                  fetchRoles={fetchRoles}
                  isLoading={loadingUsers}
                />
                {selectedSecondaryItem === "add" && (
                  <div className="flex-1 overflow-y-auto">
                    <AddUserForm
                      onClose={() => setSelectedSecondaryItem(null)}
                      onSubmit={handleAddUser}
                      roles={roles}
                    />
                  </div>
                )}
                {/* User Details View */}
                {selectedUser && selectedSecondaryItem !== "edit" && selectedSecondaryItem !== "add" && (
                  <div className="flex-1 overflow-y-auto">
                    <UserDetailView
                      user={selectedUser}
                    />
                  </div>
                )}
                {/* Edit User View */}
                {selectedUser && selectedSecondaryItem === "edit" && (
                  <div className="flex-1 overflow-y-auto">
                    <EditUserForm
                      user={selectedUser}
                      onClose={() => setSelectedSecondaryItem(null)}
                      onSubmit={handleEditUser}
                      fetchRoles={fetchRoles}
                      isLoading={loadingUsers}
                    />
                  </div>
                )}
              </>
            ) : selectedMenu === "roles" ? (
              <>
                <RoleList
                  selectedMenu={selectedMenu}
                  selectedRole={selectedRole}
                  handleRoleClick={handleRoleClick}
                  handleEditClick={handleEditRoleClick}
                  roles={roles}
                  onAddRole={handleAddRole}
                  onDeleteRole={handleDeleteRole}
                  selectedSecondaryItem={selectedSecondaryItem}
                  fetchFeaturesAndPermissions={fetchFeaturesAndPermissions}
                  features={featurePermissions}
                  loadingAction={loadingRoleAction}
                  isLoading={isRolesLoading}
                />
                {selectedSecondaryItem === "details" && selectedRole && (
                  <RoleDetailView
                    role={selectedRole}
                    onEdit={() => setSelectedSecondaryItem("edit")}
                  />
                )}
                {selectedSecondaryItem === "edit" && selectedRole && (
                  <EditRoleForm
                    role={selectedRole}
                    roleFeatureModels={selectedRole.roleFeatureModels || []}
                    fetchFeaturesAndPermissions={fetchFeaturesAndPermissionsData}
                    onSubmit={handleEditRole}
                    onClose={() => setSelectedSecondaryItem("details")}
                    isLoading={loadingRoleAction === "update"}
                  />
                )}
              </>
            ) : selectedMenu === "handover" ? (
              <RoleConfigPageView />
            ) : selectedMenu === "content-manager" ? (
              <FilesPageView mode="content-manager" />
            ) : selectedMenu === "my-files" ? (
              <FilesPageView mode="my-files" />
            ) : selectedMenu === "icps" ? (
              <IcpSection />
            ) : (
              <>
                <ChatList />
                <ChatView onToggleDetails={toggleDetailsPanel} />
                {showDetailsPanel && <ChatDetailsPanel />}
              </>
            )}
          </>
        )}
      </div>

      {/* Timezone Update Modal */}
      <TimezoneUpdateModal
        isOpen={showTimezoneModal}
        storedTimezone={timezoneData?.stored || ""}
        currentTimezone={timezoneData?.current || ""}
        isUpdating={isUpdatingTimezone}
        onUpdate={handleTimezoneUpdate}
        onDismiss={handleTimezoneDismiss}
      />
    </div>
  );
};

export default Dashboard;

