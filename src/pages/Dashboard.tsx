import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import AppHeader from "@/components/AppHeader";
import OrgChartPopup from "@/components/OrgChartPopup";
import {
  initDB,
  getContact,
  saveContact,
  getCompany,
  saveCompany,
  clearDB,
  getContactPersonnel,
  saveContactPersonnel,
  YahooFinanceStockData,
  YahooFinanceNewsData,
} from "@/utils/indexedDB";
import Sidebar from "@/components/Sidebar";
import ChatList from "@/components/ChatList";
import ChatView from "@/components/ChatView";
import ChatDetailsPanel from "@/components/ChatDetailsPanel";
import Notification from "@/components/Notification";
import ActionList from "@/components/action/ActionList";
import ActionView from "@/components/action/ActionView";
import {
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
  Person_enrichment_GoLang_API_BASE_URL,
} from "@/lib/utils";
import {
  CompanyApiResponseSetD,
  GetCustomerModel,
  MeetingModel,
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
} from "@/types";
import CompanyListSimple from "@/components/company/CompanyListSimple";
import CompanyView from "@/components/company/CompanyView";
import CompanyDetailsPanel from "@/components/company/CompanyDetailsPanel";
import ContactDetailsPanel from "@/components/contact/ContactDetailPanel";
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
import { Toast, ToastType } from "@/components/common/Toast";
import { AskVivi } from "@/components/askVivi/AskVivi";
import PromptManagementView from "@/components/prompts/PromptManagementView";
import { MeetingList } from "@/components/meetings/MeetingList";
import { MeetingDetail } from "@/components/meetings/MeetingDetail";
import MeetingPlaybookView from "@/components/meetings/MeetingPlaybookView";
import RoleList from "@/components/roleManagement/RoleList";
import RoleDetailView from "@/components/roleManagement/RoleDetailView"; // Import RoleDetailView
import EditRoleForm from "@/components/roleManagement/EditRoleForm"; // Import EditRoleForm
import UserList from "@/components/userManagement/UserList";
import UserDetailView from "@/components/userManagement/UserDetailView";
import EditUserForm from "@/components/userManagement/EditUserForm";
import CustomerList from "@/components/customer/CustomerList";
import CustomerDetailView from "@/components/customer/CustomerDetailView";
import CustomerView from "@/components/customer/CustomerView";
import IntegrationTypeList from "@/components/integrations/IntegrationTypeList";
import IntegrationList from "@/components/integrations/IntegrationList";
import ApiToken from "@/components/integrations/ApiToken";
import { Provider, LinkedInPostsResponse } from "@/types";
import UploadForm from "@/components/integrations/UploadForm";
import ContactListSimple from "@/components/contact/ContactListSimple";
import ContactView from "@/components/contact/ContactView";
import { LinkedInPost } from "@/types/linkedin";
import CompanyTabularView from "@/components/company/CompanyTabularView";

const Dashboard = () => {
  // Get route parameters
  const { companyId, contactId } = useParams<{ companyId?: string; contactId?: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  // Parse query parameters
  const queryParams = new URLSearchParams(location.search);
  const searchParam = queryParams.get('search');

  const [showDetailsPanel, setShowDetailsPanel] = useState(false);
  const [showCompanyDetailsPanel, setShowCompanyDetailsPanel] = useState(false);
  const [showContactDetailsPanel, setShowContactDetailsPanel] = useState(false);
  const [menuGroups, setMenuGroups] = useState<
    { moduleId: string; items: MenuItem[] }[]
  >([]);
  const [selectedMenu, setSelectedMenu] = useState<string>("ask-vivi");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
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
  const [roles, setRoles] = useState<RoleResponseModel[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [featurePermissions, setFeaturePermissions] = useState<
    FeatureWithPermission[]
  >([]);
  const [linkedInPosts, setLinkedInPosts] = useState<LinkedInPostsResponse | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [customers, setCustomers] = useState<GetCustomerModel[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companiesPage, setCompaniesPage] = useState(1);
  const [companiesPageSize] = useState(10);
  const [companiesHasMore, setCompaniesHasMore] = useState(true);
  const [companiesIsLoading, setCompaniesIsLoading] = useState(false);
  const [companiesFilter, setCompaniesFilter] = useState<'alphabetical' | 'latest'>('alphabetical');
  const [companiesSearchValue, setCompaniesSearchValue] = useState("");
  const [companiesIsSearching, setCompaniesIsSearching] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [contactsPage, setContactsPage] = useState(1);
  const [contactsPageSize] = useState(10);
  const [contactsHasMore, setContactsHasMore] = useState(true);
  const [contactsIsLoading, setContactsIsLoading] = useState(false);
  const [contactsFilter, setContactsFilter] = useState<'alphabetical' | 'latest'>('alphabetical');
  const [contactsSearchValue, setContactsSearchValue] = useState("");
  const [contactsIsSearching, setContactsIsSearching] = useState(false);
  const [knowledgeGroups, setKnowledgeGroups] = useState<
    KnowledgeGroupQuestionModel[]
  >([]);
  const [battleCardTemplates, setBattleCardTemplates] = useState<
    BattleCardTemplateModel[]
  >([]);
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
      `https://bc4e9f1e.1pageplus.com/api/v2/history?symbol=${symbol}&interval=${interval}&diffandsplits=false`,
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
  const [manageSampleTemplates, setManageSampleTemplates] = useState<
    SampleTemplateModel[]
  >([]);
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
    useState<PersonalityInsightsResponse | null>(null);
  const [linkedInPostsApiResponse, setLinkedInPostsApiResponse] =
    useState<LinkedInPost[] | null>(null);
  const [companyApiResponseB, setCompanyApiResponseB] =
    useState<CompanyApiResponseSetB | null>(null);
  const [companyApiResponseC, setCompanyApiResponseC] =
    useState<CompanyApiResponseSetC | null>(null);
  const [companyApiResponseD, setCompanyApiResponseD] =
    useState<CompanyApiResponseSetD | null>(null);
  const [companyApiResponseE, setCompanyApiResponseE] =
    useState<CompanyApiResponseSetE | null>();
  const [companyApiResponseF, setCompanyApiResponseF] =
    useState<CompanyApiResponseSetF | null>();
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
  const [loadingRoleAction, setLoadingRoleAction] = useState<
    "create" | "update" | "delete" | null
  >(null);
  const [fetchFeaturesAndPermissionsData, setFetchFeaturesAndPermissionsData] =
    useState<RoleFeatureModel[]>([]);

  useEffect(() => {
    const init = async () => {
      try {
        // Initialize IndexedDB
        await initDB();
        const token = localStorage.getItem("authToken");
        if (token) {
          fetchMenuItems();
        }
      } catch (error) {
        console.error("Error initializing:", error);
      }
    };
    init();
  }, []);

  // Handle route parameters when component mounts
  useEffect(() => {
    const handleRouteParams = async () => {
      if (companyId) {
        // Set the menu to companies
        setSelectedMenu("companies");
        // Fetch companies and find the one with matching ID
        await fetchCompanies();
        const company = companies.find(c => c.id === companyId);
        if (company) {
          setSelectedCompany(company.name);
          setSelectedSecondaryItem(company.website);
          fetchCompanyData(company.website);
        }
      } else if (contactId) {
        // Set the menu to contacts
        setSelectedMenu("contacts");

        // First check if the contact is already in our list
        const contact = contacts.find(c => c.id === contactId);
        if (contact) {
          setSelectedContact(contact.firstName + " " + contact.lastName);
          setSelectedSecondaryItem(contact.id);
          fetchContactData(contact);
        } else {
          // If not found in current list, fetch it directly by ID
          console.log("Contact not found in current list during route handling, fetching by ID:", contactId);
          setSelectedSecondaryItem(contactId);
          fetchContactById(contactId);
        }

        // If there's a search parameter, it will be automatically used by ContactList
        // through the initialSearchValue prop we added
      }
    };

    // Only run this effect once when the component mounts
    handleRouteParams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId, contactId, location.search]);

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
      fetchSamplePlaybooks();
    } else if (selectedMenu === "meetings") {
      fetchPlaybooks();
      fetchMeetings();
    } else if (selectedMenu === "roles") {
      fetchRoles();
      fetchFeaturesAndPermissions();
    } else if (selectedMenu === "users") {
      fetchRoles();
      fetchUsers();
    } else if (selectedMenu === "customers") {
      fetchCustomers();
    } else if (selectedMenu === "integrations") {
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
  }, [selectedMenu]);

  useEffect(() => {
    const fetchData = async () => {
      const permissions = await fetchFeaturesAndPermissions();
      setFetchFeaturesAndPermissionsData(permissions);
    };
    fetchData();
  }, []);

  // Listen for navigation events from ActionView
  useEffect(() => {
    const handleNavigateToAction = (event: CustomEvent) => {
      setSelectedSecondaryItem(event.detail);
      setSelectedAction(event.detail);
    };

    const handleNavigateToMenu = (event: CustomEvent) => {
      setSelectedMenu(event.detail);
    };

    const handleCreatePromptWithAction = (event: CustomEvent) => {
      // Store the action ID to pass to the PromptManagementView
      localStorage.setItem('selectedActionForPrompt', event.detail);
    };

    window.addEventListener('navigateToAction', handleNavigateToAction as EventListener);
    window.addEventListener('navigateToMenu', handleNavigateToMenu as EventListener);
    window.addEventListener('createPromptWithAction', handleCreatePromptWithAction as EventListener);

    return () => {
      window.removeEventListener('navigateToAction', handleNavigateToAction as EventListener);
      window.removeEventListener('navigateToMenu', handleNavigateToMenu as EventListener);
      window.removeEventListener('createPromptWithAction', handleCreatePromptWithAction as EventListener);
    };
  }, []);

  const toggleDetailsPanel = (playbook?: PlaybookModel) => {
    setShowDetailsPanel(!showDetailsPanel);
    if (playbook) {
      setSelectedPlaybook(playbook);
    }
  };

  const toggleCompanyDetailsPanel = () => {
    setShowCompanyDetailsPanel(!showCompanyDetailsPanel);
  };

  const toggleContactDetailsPanel = () => {
    setShowContactDetailsPanel(!showContactDetailsPanel);
  };

  const handleGroupClick = (group: GroupQuestionModel) => {
    setSelectedGroup(group);
    setSelectedSecondaryItem("details");
  };

  const handleCustomerClick = (customer: GetCustomerModel) => {
    setSelectedCustomer(customer);
    setSelectedSecondaryItem("details");
  };

  const handleUserClick = (user: User) => {
    setSelectedUser(user);
    setSelectedSecondaryItem("details");
  };

  const handleAddContactFromPersonnel = async (person: Personnel) => {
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

      const response = await fetch(`${API_BASE_URL}/${CreateContact}`, {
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

      // Fetch contact data
      //  await fetchContactData(newContact);

      // Show success notification
      setNotification({
        message: `Added ${person.name} as a contact`,
        type: "success",
      });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error("Error adding contact:", error);
      setNotification({
        message: `Failed to add contact: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
        type: "error",
      });
      setTimeout(() => setNotification(null), 3000);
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
        data += "&state=" + localStorage.getItem("orgId") || "";
        data += "_" + localStorage.getItem("userId") || "";
        if (data) {
          console.log(data);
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
    } else {
      setSelectedProvider(provider);
      setSelectedSecondaryItem("details");
      setEditMode(false);
    }
  };

  const handleEditIntegration = async (provider: Provider) => {
    setSelectedProvider(provider);
    setSelectedSecondaryItem("details");
    setEditMode(true);
  };

  const handleApiTokenSubmit = async (apiKey: string, providerId: string) => {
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
        // Refresh the integrations list
        fetchIntegrations();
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

  const handleBackToIntegrations = () => {
    setSelectedProvider(null);
    setSelectedSecondaryItem("details");
    setEditMode(false);
  };

  const handleBattleCardTemplateClick = (
    battleCardTemplate: BattleCardTemplateModel
  ) => {
    setSelectedBattleCardTemplate(battleCardTemplate);

    // Navigate to BattleCardTemplateView for viewing template details
    setSelectedSecondaryItem("details");
  };

  const handleManageBattleCardClick = (battleCard: BattleCardModel) => {
    setSelectedManageBattleCard(battleCard);
    setSelectedSecondaryItem("details");
  };

  const handleManagePlaybookClick = (playbook: PlaybookModel) => {
    setSelectedManagePlaybook(playbook);
    setSelectedSecondaryItem("details");
  };

  const handleManageMeetingClick = (meeting: MeetingModel) => {
    setSelectedManageMeeting(meeting);
    setSelectedSecondaryItem("details");
  };

  const handleKnowledgeGroupClick = (group: KnowledgeGroupQuestionModel) => {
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

  const handleEditUser = async (userData: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    canAccess: boolean;
    roles: { roleId: string }[];
  }) => {
    // Set the selected user and switch to edit mode
    const userToEdit = users.find((u) => u.id === userData.id);
    if (userToEdit) {
      setSelectedUser(userToEdit);
      setSelectedSecondaryItem("edit");
      return;
    }

    // If we're here, we're updating an existing user
    if (!selectedUser) {
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/E3E78B55/${selectedUser.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            canAccess: userData.canAccess,
            roleList: userData.roles,
          }),
        }
      );
      if (!response.ok) {
        throw new Error("Failed to update user");
      }
      // setUsers((prevUsers) =>
      //   prevUsers.map((u) => (u.id === selectedUser.id ? { ...u, ...userData } : u))
      // );
      setSelectedSecondaryItem(null); // Close the edit form
      fetchUsers();
    } catch (error) {
      console.error(error);
      // Handle error (e.g., show notification)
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
      const company = companies.find((c) => c.id === itemName);
      if (company && company.website) {
        // Update URL to reflect the selected company
        navigate(`/dashboard/company/${company.id}`);

        setCompanyApiResponse(null);
        setCompanyApiResponseB(null);
        setCompanyApiResponseC(null);
        setSelectedCompany(company.name);
        await fetchCompanyData(company.website);
      }
      setShowAddCompanyForm(false);
    } else if (selectedMenu === "contacts") {
      setContactApiResponse(null);
      setPersonalityInsightsApiResponse(null);
      setLinkedInPostsApiResponse(null);
      const contact = contacts.find((c) => c.id === itemName);
      if (contact) {
        // Update URL to reflect the selected contact
        navigate(`/dashboard/contact/${contact.id}`);

        setTimeout(() => {
          console.log("contact", contact);
          setSelectedContact(contact.firstName + " " + contact.lastName);
          fetchContactData(contact);
        }, 0);
      } else if (itemName) {
        // Contact not found in current list, fetch it by ID
        console.log("Contact not found in current list, fetching by ID:", itemName);
        fetchContactById(itemName);
      }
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
      await fetchRoles();
      setNotification({
        message: "Role updated successfully",
        type: "success",
      });
      setTimeout(() => setNotification(null), 3000);
      setSelectedSecondaryItem("details");
    } catch (error) {
      setNotification({
        message: "Failed to update role. Please try again.",
        type: "error",
      });
      setTimeout(() => setNotification(null), 3000);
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
      setNotification({
        message: "Role created successfully",
        type: "success",
      });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      setNotification({
        message: "Failed to create role. Please try again.",
        type: "error",
      });
      setTimeout(() => setNotification(null), 3000);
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
      await fetchRoles();
      setNotification({
        message: "Role deleted successfully",
        type: "success",
      });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error("Error deleting role:", error);
      setNotification({
        message: "Failed to delete role. Please try again.",
        type: "error",
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoadingRoleAction(null);
    }
  };

  const handleRoleClick = (role: RoleResponseModel) => {
    if (!role) return;
    setSelectedRole(role);
    setSelectedSecondaryItem("details");
  };

  const handleEditRoleClick = (role: RoleResponseModel) => {
    if (!role) return;
    setSelectedRole(role);
    setSelectedSecondaryItem("edit");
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

  const fetchContactData = async (contactData: Contact) => {
    try {
      console.log("Fetching contact data for:", contactData);
      const email = contactData.email?.trim() || null;
      const linkedin = contactData.linkedin?.trim() || null;
      const contactId = email || linkedin || contactData.id; // Fallback to id if both are null

      setLoading(true);

      let cachedContactPersonnel = null;
      let cachedContact = null;

      // Ensure IndexedDB is initialized
      try {
        await initDB();

        // First check local cache and show immediately if available
        [cachedContactPersonnel, cachedContact] = await Promise.all([
          getContactPersonnel(contactId),
          getContact(contactId),
        ]);
      } catch (error) {
        console.error(
          "Error initializing IndexedDB or accessing cache:",
          error
        );
        throw error;
      }

      if (cachedContactPersonnel) {
        setContactApiResponseKeyPersonnel(cachedContactPersonnel.data);
      }
      if (cachedContact) {
        setContactApiResponse(cachedContact.data.contactData);
        console.log("cachedContact.data", cachedContact.data);
        setPersonalityInsightsApiResponse(cachedContact.data.personalityData);
        setLinkedInPostsApiResponse(cachedContact.data.linkedInPosts);
      }

      // Construct API URL for fresh data fetch
      let finalUrl = `${Person_enrichment_GoLang_API_BASE_URL}/74683A13?`;
      if (contactData.email) {
        finalUrl += `email=${contactData.email}&`;
      }
      if (contactData.linkedin) {
        finalUrl += `linkedin_url=${contactData.linkedin}`;
      }
      finalUrl += `&x-client=saleslife&ln=en`;

      // Clear any existing data first
      setContactApiResponse(undefined);
      setContactApiResponseKeyPersonnel(null);
      setPersonalityInsightsApiResponse(null);
      setLinkedInPostsApiResponse(null);

      // Start background fetch for fresh data
      const fetchFreshData = async () => {
        try {
          console.log("Fetching contact data from:", finalUrl);
          // Fetch basic person data
          const response = await fetch(finalUrl, {
            method: "GET",
            headers: {
              accept: "application/json",
              authToken: localStorage.getItem("authToken") || "",
              "Content-Type": "application/json",
            },
          });

          if (!response.ok) {
            console.log("Contact API failed with status:", response.status);
            // Set contact data to null to indicate error
            setContactApiResponse(null);
            setLoading(false);

            const errorMessage =
              response.status === 400
                ? "Could not load contact data: Missing required information"
                : `Could not load contact data: Server error (${response.status})`;

            setError(errorMessage);
            setNotification({
              message: errorMessage,
              type: "error",
            });

            // If we have cached data, restore it after indicating error
            if (cachedContact) {
              console.log("Restoring cached contact data");
              setTimeout(() => {
                setContactApiResponse(cachedContact.data.contactData);
                setPersonalityInsightsApiResponse(
                  cachedContact.data.personalityData
                );
                setLinkedInPostsApiResponse(cachedContact.data.linkedInPosts);
              }, 0);
            }
            return;
          }

          const contactResponse = await response.json();

          // Update UI with contact data immediately
          setContactApiResponse(contactResponse);

          // Fetch personality insights
          const personalityInsightsUrl = `${Person_enrichment_GoLang_API_BASE_URL}/${contactResponse?.data?.id}/391ECA2F?new=false&x-client=saleslife&ln=en`;
          const personalityResponse = await fetch(personalityInsightsUrl, {
            method: "GET",
            headers: {
              accept: "application/json",
              authToken: localStorage.getItem("authToken") || "",
              "Content-Type": "application/json",
            },
          }).then((response) => {
            if (!response.ok) {
              throw new Error(
                `Set personality insights HTTP error! status: ${response.status}`
              );
            }
            return response.json();
          });

          const fetchPostsAndComments = `${Person_enrichment_GoLang_API_BASE_URL}/CACDC50C?x-client=saleslife&linkedin_url=${contactResponse?.data?.linkedin_url}`;
          console.log('Fetching LinkedIn posts from:', fetchPostsAndComments);
          const linkedInPostsResponse = await fetch(fetchPostsAndComments, {
            method: "GET",
            headers: {
              accept: "application/json",
              authToken: localStorage.getItem("authToken") || "",
              "Content-Type": "application/json",
            },
          }).then((response) => {
            if (!response.ok) {
              throw new Error(
                `Set LinkedIn posts HTTP error! status: ${response.status}`
              );
            }
            return response.json() as Promise<LinkedInPostsResponse>;
          });
          console.log('LinkedIn posts response:', linkedInPostsResponse);
          console.log('Setting LinkedIn posts:', linkedInPostsResponse?.data?.posts || []);
          setLinkedInPostsApiResponse(linkedInPostsResponse?.data?.posts || []);

          // Fetch key personnel if email is available
          let keyPersonnelResponse = null;
          if (contactData.email) {
            const domain = contactData.email?.split("@")?.[1];
            if (!domain) {
              setContactApiResponseKeyPersonnel(null);
              return;
            }

            try {
              const keyPersonnelResult = await fetch(
                `${GoLang_API_BASE_URL}/EB41E1BB?x-client=saleslife`,
                {
                  method: "POST",
                  headers: {
                    accept: "application/json",
                    authToken: localStorage.getItem("authToken") || "",
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    domains: [domain],
                  }),
                }
              );

              if (!keyPersonnelResult.ok) {
                setContactApiResponseKeyPersonnel(null);
                return;
              }

              keyPersonnelResponse = await keyPersonnelResult.json();
            } catch (error) {
              console.error("Error fetching key personnel:", error);
              setContactApiResponseKeyPersonnel(null);
            }
          }

          // Update IndexedDB and state atomically
          await Promise.all([
            saveContact(contactId, {
              contactData: contactResponse.data,
              personalityData: personalityResponse.data,
              keyPersonnel: keyPersonnelResponse?.data,
              linkedInPosts: linkedInPostsResponse?.data?.posts,
            }),
            keyPersonnelResponse
              ? saveContactPersonnel(contactId, keyPersonnelResponse)
              : Promise.resolve(),
          ]);

          // Update UI state with fresh data
          console.log("personalityResponse.data", personalityResponse.data);
          setPersonalityInsightsApiResponse(personalityResponse.data);
          if (keyPersonnelResponse) {
            setContactApiResponseKeyPersonnel(keyPersonnelResponse.data);
          }
        } catch (error) {
          // Always set state to null on API failure
          setContactApiResponse(null);
          setContactApiResponseKeyPersonnel(null);

          const errorMessage =
            error instanceof Error ? error.message : "An error occurred";
          setError(errorMessage);
          setNotification({
            message: errorMessage,
            type: "error",
          });

          // If we have cached data, restore it
          if (cachedContact) {
            setContactApiResponse(cachedContact.data);
          }
          if (cachedContactPersonnel) {
            setContactApiResponseKeyPersonnel(cachedContactPersonnel.data);
          }
        } finally {
          setLoading(false);
        }
      };

      // Start background fetch
      fetchFreshData();
    } catch (error) {
      console.error("Error in fetchContactData:", error);
      const errorMessage =
        error instanceof Error ? error.message : "An error occurred";
      setError(errorMessage);
      setNotification({
        message: `Failed to fetch contact data: ${errorMessage}`,
        type: "error",
      });
      setTimeout(() => setNotification(null), 3000);
      setLoading(false);
    }
  };

  const fetchCompanyData = async (website: string) => {
    setLoading(true);

    try {
      // Fetch fresh data
      // Extract domain from website URL
      const domainMatch = website.match(/(?:https?:\/\/)?(?:www\.)?([^/]+)/i);
      const domain = domainMatch ? domainMatch[1] : website;

      console.log("Fetching org chart data for domain:", domain);
      // Fetch org chart data
      const orgChartPromise = fetch(
        `https://bc4e9f1e.1pageplus.com/api/v2/orgchart?domain=${domain}`,
        {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
        }
      ).then(async (response) => {
        if (!response.ok) {
          console.error("Org chart HTTP error!", response);
          throw new Error(`Org chart HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log("Org chart data:", data);
        setOrgChartEmbedUrl(data.embedUrl);
        setShowOrgChart(true);
        return data;
      });

      // Check IndexedDB first
      const cachedCompany = await getCompany(website);
      if (cachedCompany) {
        const now = Date.now();
        const cacheAge = now - cachedCompany.timestamp;
        const oneHour = 60 * 60 * 1000;
        console.log("Cache age:", cacheAge);
        // If cache is less than 1 hour old, use it
        if (cacheAge < oneHour) {
          setCompanyApiResponse(cachedCompany.data.companyData);
          setCompanyApiResponseB(cachedCompany.data.companyDataB);
          setCompanyApiResponseC(cachedCompany.data.companyDataC);
          setCompanyApiResponseD(cachedCompany.data.companyDataD);
          setCompanyApiResponseE(cachedCompany.data.companyDataE);
          console.log(
            "cachedCompany.data.companyDataF",
            cachedCompany.data.companyDataF
          );
          setCompanyApiResponseF(cachedCompany.data.companyDataF);
          setCompanyApiResponseKeyPersonnel(cachedCompany.data.keyPersonnel);
          setCompanyApiResponsePeopleYouKnow(cachedCompany.data.peopleYouKnow);

          setStockGraphApiResponse(cachedCompany.data.stockGraphData);
          setTickerNewsResponse(cachedCompany.data.tickerNewsData);
          setLoading(false);
          return;
        }
      }

      // Fetch Set A
      const setAPromise = fetch(
        `${GoLang_API_BASE_URL}/AF39FD55?x-client=saleslife`,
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
        if (!response.ok)
          throw new Error(`Set A HTTP error! status: ${response.status}`);
        const data = await response.json();
        setCompanyApiResponse(data);
        return data;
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
        if (!response.ok)
          throw new Error(`Set B HTTP error! status: ${response.status}`);
        const data = await response.json();
        setCompanyApiResponseB(data);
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
        if (!response.ok)
          throw new Error(`Set C HTTP error! status: ${response.status}`);
        const data = await response.json();
        setCompanyApiResponseC(data);
        return data;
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
        if (!response.ok)
          throw new Error(`Set D HTTP error! status: ${response.status}`);
        const data = await response.json();
        setCompanyApiResponseD(data);
        return data;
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
        if (!response.ok)
          console.error(`Key Personnel HTTP error! status: ${response.status}`);
        const data = await response.json();
        setCompanyApiResponseKeyPersonnel(data);
        return data;
      });

      // Fetch People you know api
      const setPeopleYouKnowPromise = fetch(
        `${GoLang_API_BASE_URL}/43EDAF7F?domain=${domain}&x-client=saleslife`,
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
        if (!response.ok)
          throw new Error(
            `People You Know HTTP error! status: ${response.status}`
          );
        const data = await response.json();
        setCompanyApiResponsePeopleYouKnow(data);
        return data;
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
        if (!response.ok)
          throw new Error(`Set E HTTP error! status: ${response.status}`);
        const data = await response.json();
        setCompanyApiResponseE(data);
        return data;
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
        if (!response.ok)
          throw new Error(`Set F HTTP error! status: ${response.status}`);
        const data = await response.json();
        setCompanyApiResponseF(data);
        return data;
      });

       // Get the ticker symbol from Set A response
       console.log("about to call ticker");
       const tickerSymbol = companyApiResponse.data.stock_symbol;
console.log("tickerSymbol", tickerSymbol);
       const fetchStockData = async (symbol: string, interval: string) => {
         const response = await fetch(
           `https://bc4e9f1e.1pageplus.com/api/v2/history?symbol=${symbol}&interval=${interval}&diffandsplits=false`,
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

       let stockGraphData = null;
       let tickerNewsData = null;

       // Only fetch stock and news data if we have a ticker symbol
       if (tickerSymbol) {
         console.log("Fetching data for ticker:", tickerSymbol);

         // Fetch stock data
         stockGraphData = await fetchStockData(tickerSymbol, "1h");

         // Fetch ticker news data
         try {
           const newsResponse = await fetch(
             `https://bc4e9f1e.1pageplus.com/api/v2/news?symbol=${tickerSymbol}`,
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
             throw new Error(`Ticker news data HTTP error! status: ${newsResponse.status}`);
           }

           tickerNewsData = await newsResponse.json();
         } catch (error) {
           console.error("Error fetching ticker news:", error);
           // Don't throw here, allow the app to continue even if news fetch fails
         }
       } else {
         console.log("No ticker symbol available, skipping stock and news data fetch");
       }

       // Update state with stock data
       setStockGraphApiResponse(stockGraphData);
       setTickerNewsResponse(tickerNewsData);
       setCurrentInterval("5m");

      // Wait for company data API calls to complete
      const [
        companyData,
        companyDataB,
        companyDataC,
        companyDataD,
        keyPersonnel,
        peopleYouKnow,
        companyDataE,
        companyDataF,
        orgChartData,
      ] = await Promise.all([
        setAPromise,
        setBPromise,
        setCPromise,
        setDPromise,
        setKeyPersonnelPromise,
        setPeopleYouKnowPromise,
        setEPromise,
        setFPromise,
        orgChartPromise,
      ]);

      console.log("ticker about to call");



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
    } finally {
      setLoading(false);
    }
  };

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
        console.error(`Features and Permissions HTTP error! status: ${response.status}`);
      const data = await response.json();
      setFeaturePermissions(data || []);
      return data;
    } catch (error) {
      console.error("Error fetching features:", error);
      return [];
    }
  };

  const fetchRoles = async (): Promise<RoleResponseModel[]> => {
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
    }
  };

  const fetchUsers = async () => {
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
    }
  };

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/839058B0`, {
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

  const fetchCompanies = async (pageNum: number = 1, isInitialLoad: boolean = false) => {
    try {
      setCompaniesIsLoading(true);

      const token = localStorage.getItem("authToken");
      const url = companiesIsSearching && companiesSearchValue.trim()
        ? `${API_BASE_URL}/SearchCompanies?query=${encodeURIComponent(companiesSearchValue)}&page=${pageNum}&pageSize=${companiesPageSize}`
        : `${API_BASE_URL}/9067620A?page=${pageNum}&pageSize=${companiesPageSize}&filter=${companiesFilter}`;

      console.log(`Fetching companies: ${url}`);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        console.error(`Companies HTTP error! status: ${response.status}`);
        setCompanies([]);
        setCompaniesHasMore(false);
        return;
      }

      const data = await response.json();

      // Debug log the API response
      console.log("Companies API Response:", JSON.stringify(data));

      // Handle different response formats
      let companiesArray: Company[] = [];
      let hasMoreResults = false;

      if (companiesIsSearching) {
        // Search API response format
        companiesArray = Array.isArray(data) ? data : data.companies || [];
        hasMoreResults = Array.isArray(data) ? companiesArray.length === companiesPageSize : (data.hasMore || false);
      } else {
        // Regular companies API response format - direct array in this API
        companiesArray = Array.isArray(data) ? data : data.companies || [];
        hasMoreResults = Array.isArray(data) ? companiesArray.length === companiesPageSize : (data.hasMore || false);
      }

      console.log(`Received ${companiesArray.length} companies, hasMore: ${hasMoreResults}`);

      // Update companies state
      setCompanies(prev => isInitialLoad || pageNum === 1 ? companiesArray : [...prev, ...companiesArray]);
      setCompaniesHasMore(hasMoreResults);
      setCompaniesPage(pageNum);
    } catch (error) {
      console.error("Error fetching companies:", error);
      setCompanies([]); // Fallback to empty array
      setCompaniesHasMore(false);
    } finally {
      setCompaniesIsLoading(false);
    }
  };

  const fetchContacts = async (pageNum: number = 1, isInitialLoad: boolean = false) => {
    try {
      setContactsIsLoading(true);

      const token = localStorage.getItem("authToken");
      const url = contactsIsSearching && contactsSearchValue.trim()
        ? `${API_BASE_URL}/SearchContacts?query=${encodeURIComponent(contactsSearchValue)}&page=${pageNum}&pageSize=${contactsPageSize}`
        : `${API_BASE_URL}/D19EDEBA?page=${pageNum}&pageSize=${contactsPageSize}&filter=${contactsFilter}`;

      console.log(`Fetching contacts: ${url}`);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        console.error(`Contacts HTTP error! status: ${response.status}`);
        setContacts([]);
        setContactsHasMore(false);
        return;
      }

      const data = await response.json();

      // Debug log the API response
      console.log("API Response:", JSON.stringify(data));

      // Handle different response formats
      let contactsArray: Contact[] = [];
      let hasMoreResults = false;

      if (contactsIsSearching) {
        // Search API response format
        contactsArray = Array.isArray(data) ? data : data.contacts || [];
        hasMoreResults = Array.isArray(data) ? contactsArray.length === contactsPageSize : (data.hasMore || false);
      } else {
        // Regular contacts API response format - direct array in this API
        contactsArray = data;
        hasMoreResults = data.length === contactsPageSize;
      }

      console.log(`Received ${contactsArray.length} contacts, hasMore: ${hasMoreResults}`);

      // Update contacts state
      setContacts(prev => isInitialLoad || pageNum === 1 ? contactsArray : [...prev, ...contactsArray]);
      setContactsHasMore(hasMoreResults);
      setContactsPage(pageNum);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      setContacts([]); // Fallback to empty array
      setContactsHasMore(false);
    } finally {
      setContactsIsLoading(false);
    }
  };

  const fetchContactById = async (contactId: string) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/D19EDEBA/${contactId}`, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        console.error(`Contact fetch by ID HTTP error! status: ${response.status}`);
        setNotification({
          message: "Failed to fetch contact details",
          type: "error",
        });
        setTimeout(() => setNotification(null), 3000);
        return;
      }

      const contact: Contact = await response.json();

      // Update URL to reflect the selected contact
      navigate(`/dashboard/contact/${contact.id}`);

      // Update the contacts list to include this contact if it's not already there
      setContacts(prevContacts => {
        if (!prevContacts.some(c => c.id === contact.id)) {
          return [...prevContacts, contact];
        }
        return prevContacts;
      });

      // Set the selected contact and fetch its data
      setSelectedContact(contact.firstName + " " + contact.lastName);
      fetchContactData(contact);
    } catch (error) {
      console.error("Error fetching contact by ID:", error);
      setNotification({
        message: `Failed to fetch contact: ${error instanceof Error ? error.message : "Unknown error"}`,
        type: "error",
      });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  // Handle search input changes with debounce
  const searchTimeoutRef = useRef<number | null>(null);

  const handleContactSearchChange = (value: string) => {
    setContactsSearchValue(value);

    // Clear any existing timeout
    if (searchTimeoutRef.current) {
      window.clearTimeout(searchTimeoutRef.current);
    }

    // If search is cleared, reset to normal fetch mode
    if (!value.trim()) {
      console.log('Search cleared, resetting to full contact list with page 1');

      // Reset all search-related state
      setContactsIsSearching(false);
      setContactsPage(1);
      setContactsHasMore(true);

      // Fetch contacts with page 1
      fetchContacts(1, true);
      return;
    }

    // Set a new timeout for the search
    searchTimeoutRef.current = window.setTimeout(() => {
      console.log('Search timeout triggered, searching with page 1');
      setContactsIsSearching(true);
      setContactsPage(1);
      fetchContacts(1, true);
    }, 500); // 500ms debounce
  };

  // Clear search
  const clearContactSearch = () => {
    console.log('Clear search button clicked, resetting to page 1');

    // Reset search value
    setContactsSearchValue('');

    // Reset all search-related state
    setContactsIsSearching(false);
    setContactsPage(1);
    setContactsHasMore(true);

    // Fetch contacts with page 1
    fetchContacts(1, true);
  };

  // Load more contacts
  const loadMoreContacts = () => {
    if (!contactsHasMore || contactsIsLoading) return;

    console.log('Loading more contacts, page:', contactsPage + 1);
    fetchContacts(contactsPage + 1, false);
  };

  // Handle company search input changes with debounce
  const companiesSearchTimeoutRef = useRef<number | null>(null);

  const handleCompanySearchChange = (value: string) => {
    setCompaniesSearchValue(value);

    // Clear any existing timeout
    if (companiesSearchTimeoutRef.current) {
      window.clearTimeout(companiesSearchTimeoutRef.current);
    }

    // If search is cleared, reset to normal fetch mode
    if (!value.trim()) {
      console.log('Company search cleared, resetting to full company list with page 1');

      // Reset all search-related state
      setCompaniesIsSearching(false);
      setCompaniesPage(1);
      setCompaniesHasMore(true);

      // Fetch companies with page 1
      fetchCompanies(1, true);
      return;
    }

    // Set a new timeout for the search
    companiesSearchTimeoutRef.current = window.setTimeout(() => {
      console.log('Company search timeout triggered, searching with page 1');
      setCompaniesIsSearching(true);
      setCompaniesPage(1);
      fetchCompanies(1, true);
    }, 500); // 500ms debounce
  };

  // Clear company search
  const clearCompanySearch = () => {
    console.log('Clear company search button clicked, resetting to page 1');

    // Reset search value
    setCompaniesSearchValue('');

    // Reset all search-related state
    setCompaniesIsSearching(false);
    setCompaniesPage(1);
    setCompaniesHasMore(true);

    // Fetch companies with page 1
    fetchCompanies(1, true);
  };

  // Load more companies
  const loadMoreCompanies = () => {
    if (!companiesHasMore || companiesIsLoading) return;

    console.log('Loading more companies, page:', companiesPage + 1);
    fetchCompanies(companiesPage + 1, false);
  };

  const fetchActions = async () => {
    try {
      // We'll let the ActionList component handle the API call and filtering
      // This is just a placeholder to trigger the refresh
      console.log("Refreshing actions...");
      // The actual API call is in the ActionList component
      setActions([]);
    } catch (error) {
      console.error("Error fetching actions:", error);
      setActions([]); // Fallback to empty array
    }
  };

  const fetchKnowledgeGroups = async () => {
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
        console.error(`Battle Card Templates HTTP error! status: ${response.status}`);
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
      console.log(data);
      setManageBattleCards(data);
    } catch (error) {
      console.error("Error fetching battle card templates:", error);
      setManageBattleCards([]); // Fallback to empty array
    }
  };

  const fetchPlaybooks = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${API_BASE_URL}/${API_ENDPOINTS.GET_PLAYBOOKS}`,
        {
          method: "POST",
          headers: {
            authToken: token || "",
            "Content-Type": "application/json",
          },
        }
      );
      if (!response.ok) {
        console.error(`Playbooks HTTP error! status: ${response.status}`);
        return [];
      }
      const data: PlaybookResponseModel = await response.json();
      setManagePlaybooks(data.data);
    } catch (error) {
      console.error("Error fetching playbooks:", error);
      setManagePlaybooks([]); // Fallback to empty array
    }
  };

  const fetchSamplePlaybooks = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/5B4E530E`, {
        method: "POST",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        console.error(`Sample Templates HTTP error! status: ${response.status}`);
        return [];
      }
      const data: SampleTemplateModel[] = await response.json();
      setManageSampleTemplates(data);
    } catch (error) {
      console.error("Error fetching sample templates:", error);
      setManageSampleTemplates([]); // Fallback to empty array
    }
  };

  const fetchMeetings = async () => {
    try {
      // const token = localStorage.getItem("authToken");
      // const response = await fetch(`${API_BASE_URL}/5B4E530E`, {
      //   method: "POST",
      //   headers: {
      //     authToken: token || "",
      //     "Content-Type": "application/json",
      //   },
      // });
      // if (!response.ok)
      //    console.error(`Meetings HTTP error! status: ${response.status}`);
      const dummyMeetings: MeetingModel[] = [
        {
          meetingId: "1",
          meetingName: "Sales Team Weekly Sync",
          startTime: "2025-03-13T14:00:00",
          endTime: "2025-03-13T15:00:00",
          description:
            "Weekly sync to discuss sales pipeline, targets, and upcoming opportunities",
          attendees: [
            {
              attendeeId: "1",
              attendeeName: "John Doe",
              attendeeEmail: "john.doe@example.com",
              attendeeRole: "Sales Manager",
            },
            {
              attendeeId: "2",
              attendeeName: "Jane Smith",
              attendeeEmail: "jane.smith@example.com",
              attendeeRole: "Account Executive",
            },
            {
              attendeeId: "3",
              attendeeName: "Mike Johnson",
              attendeeEmail: "mike.j@example.com",
              attendeeRole: "Sales Representative",
            },
          ],
        },
        {
          meetingId: "2",
          meetingName: "Client Presentation: Apple",
          startTime: "2025-04-14T11:30:00",
          endTime: "2025-04-14T12:30:00",
          description:
            "Product demo and solution presentation for Apple's executive team",
          attendees: [
            {
              attendeeId: "4",
              attendeeName: "Sarah Williams",
              attendeeEmail: "sarah.w@example.com",
              attendeeRole: "Product Specialist",
            },
            {
              attendeeId: "5",
              attendeeName: "Alex Chen",
              attendeeEmail: "alex.c@example.com",
              attendeeRole: "Solution Architect",
            },
          ],
        },
        {
          meetingId: "3",
          meetingName: "Q1 Performance Review",
          startTime: "2025-03-15T15:45:00",
          endTime: "2025-03-15T16:45:00",
          description: "Quarterly performance review and goal setting for Q2",
          attendees: [
            {
              attendeeId: "6",
              attendeeName: "Emily Brown",
              attendeeEmail: "emily.b@example.com",
              attendeeRole: "HR Manager",
            },
            {
              attendeeId: "7",
              attendeeName: "David Wilson",
              attendeeEmail: "david.w@example.com",
              attendeeRole: "Department Head",
            },
          ],
        },
        {
          meetingId: "4",
          meetingName: "Product Roadmap Planning",
          startTime: "2025-03-16T10:00:00",
          endTime: "2025-03-16T11:30:00",
          description:
            "Strategic planning session for Q2 product features and releases",
          attendees: [
            {
              attendeeId: "8",
              attendeeName: "Rachel Green",
              attendeeEmail: "rachel.g@example.com",
              attendeeRole: "Product Manager",
            },
            {
              attendeeId: "9",
              attendeeName: "Tom Harris",
              attendeeEmail: "tom.h@example.com",
              attendeeRole: "Tech Lead",
            },
            {
              attendeeId: "10",
              attendeeName: "Lisa Wong",
              attendeeEmail: "lisa.w@example.com",
              attendeeRole: "UX Designer",
            },
          ],
        },
      ];

      const data: MeetingModel[] = await dummyMeetings;
      setManageMeetings(data);
    } catch (error) {
      console.error("Error fetching meetings:", error);
      setManageMeetings([]); // Fallback to empty array
    }
  };

  const fetchGroups = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/1286A54F`, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const data: GroupQuestionModel[] = await response.json();
      setGroups(data);
    } catch (error) {
      console.error("Error fetching groups:", error);
      setGroups([]); // Fallback to empty array
    }
  };

  const fetchIntegrations = async () => {
    try {
      const allResponse = await fetch(`${API_BASE_URL}/${GetIntegrations}`, {
        method: "GET",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
      });
      if (!allResponse.ok)
        throw new Error(`HTTP error! status: ${allResponse.status}`);
      const allData: Integration[] = await allResponse.json();
      setAllIntegrations(allData);

      const token = localStorage.getItem("authToken");
      const installedResponse = await fetch(
        `${API_BASE_URL}/${GetInstalledIntegrations}`,
        {
          method: "GET",
          headers: {
            authToken: token || "",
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

  const fetchMenuItems = async () => {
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
        localStorage.removeItem("authToken");
        localStorage.removeItem("orgId");
        window.location.href = "/auth/login";
        return;
      }

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: MenuItem[] = await response.json();
      const grouped = data.reduce((acc, item) => {
        const existingGroup = acc.find((g) => g.moduleId === item.moduleId);
        if (existingGroup) existingGroup.items.push(item);
        else acc.push({ moduleId: item.moduleId, items: [item] });
        return acc;
      }, [] as { moduleId: string; items: MenuItem[] }[]);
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
      const utcNow = new Date("2025-03-08T07:22:32Z").toISOString(); // Converting local time to UTC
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

      const newGroup: GroupQuestionModel = {
        id: crypto.randomUUID(),
        name: groupData.name,
        description: groupData.description,
        showSequence: groupData.showSequence,
        questions: [],
      };
      setGroups((prevGroups) => [...prevGroups, newGroup]);
    } catch (error) {
      console.error("Error creating group:", error);
    }
  };

  const handleAddCustomer = async (customerData: {
    name: string;
    email: string;
    phone: string;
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
    roleList: { roleId: string }[];
  }) => {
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
          RoleList: userData.roleList,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create user");
      }

      await fetchUsers(); // Refresh user list
      setNotification({
        message: "User created successfully",
        type: "success",
      });
    } catch (error) {
      console.error("Error creating user:", error);
      setNotification({ message: "Failed to create user", type: "error" });
    } finally {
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
      //  const data = await response.json();
      fetchManageBattleCards();
      setSelectedSecondaryItem(null);
    } catch (error) {
      console.error("Error creating battle card:", error);
    }
  };

  const handleAddPlaybook = async (playbookData: {
    playbookName: string;
    headings: PlaybookHeadingModel[];
  }) => {
    try {
      const token = localStorage.getItem("authToken");
      const payload = {
        PlaybookName: playbookData.playbookName,
        HeadingPayloads: playbookData.headings.map((heading) => ({
          Id: "00000000-0000-0000-0000-000000000000",
          HeadingName: heading.name,
          ShowSequence: heading.showSequence,
          QuestionPayloads: heading.questions.map((question) => ({
            Id: "00000000-0000-0000-0000-000000000000",
            Question: question.question,
            ShowSequence: question.showSequence,
          })),
        })),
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

      const result = await response.json();
      fetchPlaybooks();
      setManagePlaybooks([...managePlaybooks, result]);
      setSelectedSecondaryItem(null);
    } catch (error) {
      console.error("Error saving playbook:", error);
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

  const handleDeletePlaybook = async (playbookId: string) => {
    setLoadingRoleAction("delete");
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${API_BASE_URL}/${API_ENDPOINTS.DELETE_PLAYBOOK}/${playbookId}`,
        {
          method: "DELETE",
          headers: {
            authToken: token || "",
          },
        }
      );

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      await fetchPlaybooks();
      setNotification({
        message: "Playbook updated successfully",
        type: "success",
      });
      setTimeout(() => setNotification(null), 3000);
      setSelectedSecondaryItem("details");
      setNotification({
        message: "Playbook deleted successfully",
        type: "success",
      });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error("Error deleting playbook:", error);
      setNotification({
        message: "Failed to delete playbook. Please try again.",
        type: "error",
      });
      setTimeout(() => setNotification(null), 3000);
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

      const result = await response.json();
      fetchPlaybooks();
      // setManagePlaybooks((prevPlaybooks) =>
      //   prevPlaybooks.map((p) =>
      //     p.id === playbook.id ? result : p
      //   )
      // );
    } catch (error) {
      console.error("Error updating playbook:", error);
      setNotification({
        message: "Failed to update playbook. Please try again.",
        type: "error",
      });
      setTimeout(() => setNotification(null), 3000);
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

  return (
    <div className="h-screen w-full flex flex-col bg-teams text-teams-foreground overflow-hidden">
      <AppHeader />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          menuGroups={menuGroups}
          setSelectedMenu={setSelectedMenu}
          selectedMenu={selectedMenu}
          fetchIntegrations={fetchIntegrations}
        />

        {selectedMenu === "companies" ? (
          <>
            <CompanyListSimple
              companies={companies}
              selectedMenu={selectedMenu}
              selectedCompany={selectedCompany}
              selectedSecondaryItem={selectedSecondaryItem}
              handleGroupClick={handleMenuItemClick}
              refreshCompanies={fetchCompanies}
              setSelectedSecondaryItem={setSelectedSecondaryItem}
              searchValue={companiesSearchValue}
              onSearchChange={handleCompanySearchChange}
              onClearSearch={clearCompanySearch}
              isLoading={companiesIsLoading}
              hasMore={companiesHasMore}
              onLoadMore={loadMoreCompanies}
              isSearching={companiesIsSearching}
            />
            <CompanyTabularView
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
              onAddContact={handleAddContactFromPersonnel}
              currentInterval={currentInterval}
              orgChartEmbedUrl={orgChartEmbedUrl}
              onIntervalChange={async (interval) => {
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
              }}
            />
            {showCompanyDetailsPanel && <CompanyDetailsPanel />}
          </>
        ) : selectedMenu === "contacts" ? (
          <>
            <ContactListSimple
              contacts={contacts}
              selectedSecondaryItem={selectedSecondaryItem}
              selectedContact={selectedContact}
              handleGroupClick={handleMenuItemClick}
              refreshContacts={fetchContacts}
              setSelectedSecondaryItem={setSelectedSecondaryItem}
              initialSearchValue={searchParam || ""}
              searchValue={contactsSearchValue}
              onSearchChange={handleContactSearchChange}
              onClearSearch={clearContactSearch}
              isLoading={contactsIsLoading}
              hasMore={contactsHasMore}
              onLoadMore={loadMoreContacts}
              isSearching={contactsIsSearching}
            />
            <ContactView
              onToggleDetails={toggleContactDetailsPanel}
              selectedItemName={selectedContact}
              contactData={contactApiResponse}
              contactApiResponseKeyPersonnel={contactApiResponseKeyPersonnel}
              personalityInsightsData={personalityInsightsApiResponse}
              linkedInPostsData={linkedInPostsApiResponse}
              onAddContact={handleAddContactFromPersonnel}
            />
            {showContactDetailsPanel && <ContactDetailsPanel />}
          </>
        ) : selectedMenu === "roles" ? (
          <>
            <RoleList
              roles={roles.map((role) => ({
                id: role.id,
                name: role.name,
                description: role.description,
                showSequence: role.showSequence,
                isActive: true,
                canEdit: true,
                roleFeatureModels: role.roleFeatureModels.map((fm) => ({
                  featureId: fm.featureId,
                  featureName: fm.featureName,
                  roleFeaturePermissionModels: fm.roleFeaturePermissionModels,
                })),
              }))}
              selectedMenu={selectedMenu}
              selectedRole={selectedRole}
              selectedSecondaryItem={selectedSecondaryItem}
              handleRoleClick={(role) =>
                handleRoleClick(roles.find((r) => r.id === role.id)!)
              }
              handleEditClick={(role) =>
                handleEditRoleClick(roles.find((r) => r.id === role.id)!)
              }
              onAddRole={handleAddRole}
              onDeleteRole={handleDeleteRole}
              fetchFeaturesAndPermissions={fetchFeaturesAndPermissions}
              features={featurePermissions}
              loadingAction={loadingRoleAction}
            />
            {selectedSecondaryItem === "details" && (
              <RoleDetailView
                role={selectedRole}
                onEdit={() => handleEditRoleClick(selectedRole!)}
              />
            )}
            {selectedSecondaryItem === "edit" && (
              <EditRoleForm
                role={selectedRole}
                roleFeatureModels={selectedRole?.roleFeatureModels || []}
                fetchFeaturesAndPermissions={fetchFeaturesAndPermissionsData}
                onSubmit={handleEditRole}
                onClose={() => setSelectedSecondaryItem(null)}
              />
            )}
          </>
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
                      <div className="text-lg text-gray-600">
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
                    onEdit={handleEditIntegration}
                  />
                )}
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
              isLoading={!!loadingRoleAction}
            />
            {selectedSecondaryItem === "details" && selectedUser && (
              <UserDetailView
                user={
                  users?.find((u) => u.id === selectedUser.id) || selectedUser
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
        ) : selectedMenu === "customers" ? (
          <>
            <CustomerList
              customers={customers}
              selectedSecondaryItem={selectedSecondaryItem}
              handleCustomerClick={handleCustomerClick}
              handleEditClick={handleEditCustomer}
              onAddCustomer={handleAddCustomer}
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
          </>
        ) : selectedMenu === "knowledge-base-groups" ? (
          <>
            <GroupList
              groups={groups}
              selectedMenu={selectedMenu}
              selectedGroup={selectedGroup?.name || ""}
              selectedSecondaryItem={selectedSecondaryItem}
              handleGroupClick={handleGroupClick}
              handleEditClick={handleEditGroup}
              onAddGroup={handleAddGroup}
            />
            {selectedSecondaryItem === "edit" ? (
              <GroupView
                group={selectedGroup}
                onToggleDetails={toggleDetailsPanel}
                onUpdate={(updatedGroup) => {
                  setGroups((prevGroups) =>
                    prevGroups.map((g) =>
                      g.id === updatedGroup.id ? updatedGroup : g
                    )
                  );
                  setSelectedGroup(updatedGroup);
                }}
                onDelete={(groupId) => {
                  setGroups((prevGroups) =>
                    prevGroups.filter((g) => g.id !== groupId)
                  );
                  setSelectedGroup(null);
                }}
              />
            ) : selectedSecondaryItem === "details" ? (
              <GroupDetailView
                group={selectedGroup}
                onToggleDetails={toggleDetailsPanel}
                onUpdateQuestions={handleUpdateQuestions}
              />
            ) : null}
          </>
        ) : selectedMenu === "knowledge-base" ? (
          <>
            <KnowledgeList
              groups={knowledgeGroups}
              selectedMenu={selectedMenu}
              selectedGroup={selectedGroup?.name || ""}
              selectedSecondaryItem={selectedSecondaryItem}
              handleGroupClick={handleKnowledgeGroupClick}
              handleEditClick={handleEditKnowledgeGroup}
            />
            <div className="flex flex-1">
              {selectedKnowledgeGroup && (
                <KnowledgeDetailView
                  group={selectedKnowledgeGroup}
                  groups={knowledgeGroups}
                  onToggleDetails={toggleDetailsPanel}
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
            />
            {selectedBattleCardTemplate &&
              (selectedSecondaryItem === "edit" ? (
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
              ) : null)}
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
              />
            )}
          </>
        ) : selectedMenu === "battle-cards" ? (
          <>
            <BattleCardList
              battleCards={manageBattleCards}
              selectedMenu={selectedMenu}
              selectedBattleCard={selectedManageBattleCard}
              selectedSecondaryItem={selectedSecondaryItem}
              handleBattleCardClick={handleManageBattleCardClick}
              handleEditClick={handleEditManageBattleCard}
              setSelectedSecondaryItem={setSelectedSecondaryItem}
            />
            {selectedManageBattleCard && (
              <BattleCardView selectedBattleCard={selectedManageBattleCard} />
            )}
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
              sampleTemplates={manageSampleTemplates}
            />
            {selectedManagePlaybook && selectedSecondaryItem !== "add" && (
              <PlaybookDetailView
                selectedPlaybook={selectedManagePlaybook}
                isEditing={selectedSecondaryItem === "edit"}
                onEdit={handleSavePlaybook}
                onEditCancel={() => setSelectedSecondaryItem("details")}
                setSelectedSecondaryItem={setSelectedSecondaryItem}
              />
            )}
          </>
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
          <PromptManagementView />
        ) : selectedMenu === "ask-vivi" ? (
          <AskVivi />
        ) : selectedMenu === "meetings" ? (
          <>
            <MeetingList
              meetings={manageMeetings}
              selectedMenu={selectedMenu}
              playbooks={managePlaybooks}
              selectedMeeting={selectedManageMeeting}
              selectedSecondaryItem={selectedSecondaryItem}
              handleMeetingClick={handleManageMeetingClick}
              setSelectedSecondaryItem={setSelectedSecondaryItem}
            />
            <div className="flex flex-1">
              {selectedManageMeeting && (
                <MeetingDetail
                  selectedMeeting={selectedManageMeeting}
                  playbooks={managePlaybooks}
                  setSelectedSecondaryItem={setSelectedSecondaryItem}
                  onToggleDetails={toggleDetailsPanel}
                />
              )}
              {showDetailsPanel && (
                <MeetingPlaybookView
                  playbook={selectedPlaybook}
                  onClose={() => setShowDetailsPanel(false)}
                  isRecording={false}
                />
              )}
            </div>
          </>
        ) : (
          <>
            <ChatList />
            <ChatView onToggleDetails={toggleDetailsPanel} />
            {showDetailsPanel && <ChatDetailsPanel />}
          </>
        )}
      </div>
      {/* {notification && (
        <Toast
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )} */}
    </div>
  );
};

export default Dashboard;
