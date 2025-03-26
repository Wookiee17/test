import { useState, useEffect } from "react";
import AppHeader from "@/components/AppHeader";
import { initDB, getContact, saveContact, getCompany, saveCompany, clearDB } from "@/utils/indexedDB";
import Sidebar from "@/components/Sidebar";
import ChatList from "@/components/ChatList";
import ChatView from "@/components/ChatView";
import ChatDetailsPanel from "@/components/ChatDetailsPanel";
import Notification from "@/components/Notification";
import {
  API_BASE_URL,
  API_ENDPOINTS,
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
  Contact,
  ContactApiResponse,
  PersonalityInsightsApiResponse,
  PlaybookResponseModel,
  BattleCardResponseModel,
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
import CompanyList from "@/components/company/CompanyList";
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
import { Provider } from "@/types";
import UploadForm from "@/components/integrations/UploadForm";
import ContactList from "@/components/contact/ContactList";
import ContactView from "@/components/contact/ContactView";

const Dashboard = () => {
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
  const [users, setUsers] = useState<User[]>([]);
  const [customers, setCustomers] = useState<GetCustomerModel[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [knowledgeGroups, setKnowledgeGroups] = useState<
    KnowledgeGroupQuestionModel[]
  >([]);
  const [battleCardTemplates, setBattleCardTemplates] = useState<
    BattleCardTemplateModel[]
  >([]);
  const [companyApiResponseKeyPersonnel, setCompanyApiResponseKeyPersonnel] =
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
    useState<PersonalityInsightsApiResponse | null>(null);
  const [companyApiResponseB, setCompanyApiResponseB] =
    useState<CompanyApiResponseSetB | null>(null);
  const [companyApiResponseC, setCompanyApiResponseC] =
    useState<CompanyApiResponseSetC | null>(null);
  const [companyApiResponseD, setCompanyApiResponseD] =
    useState<CompanyApiResponseSetD | null>(null);
  const [companyApiResponseE, setCompanyApiResponseE] =
    useState<CompanyApiResponseSetE | null>(null);
  const [showLogout, setShowLogout] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: ToastType } | null>(null);
  const [roleFeaturePermissions, setRoleFeaturePermissions] = useState<
    RoleFeatureModel[]
  >([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedSecondaryItem, setSelectedSecondaryItem] =
    useState<string>("details");
  const [selectedItemName, setSelectedItemName] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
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

  useEffect(() => {
    console.log("SelectedMenu: " + selectedMenu);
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
    }
  }, [selectedMenu]);

  useEffect(() => {
    const fetchData = async () => {
      const permissions = await fetchFeaturesAndPermissions();
      setFetchFeaturesAndPermissionsData(permissions);
    };
    fetchData();
  }, []);

  const toggleDetailsPanel = (playbook?: PlaybookModel) => {
    console.log("Toggling details panel");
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
    console.log(group);
    setSelectedGroup(group);
    setSelectedSecondaryItem("details");
  };

  const handleCustomerClick = (customer: GetCustomerModel) => {
    console.log(customer);
    setSelectedCustomer(customer);
    setSelectedSecondaryItem("details");
  };

  const handleUserClick = (user: User) => {
    console.log(user);
    setSelectedUser(user);
    setSelectedSecondaryItem("details");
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
        const response = await fetch(`${API_BASE_URL}/F47F7540?providerId=${provider.id}`, {
          method: "GET",
          headers: {
            authToken: token || "",
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(
            `HTTP error! status: ${response.status}, message: ${errorText}`
          );
        }

        let data = await response.text();
        data += '&state=' + localStorage.getItem("orgId") || "";
        console.log(data);
        if (data) {
          // Open the OAuth URL in a new window
          const width = 600;
          const height = 700;
          const left = window.screen.width / 2 - width / 2;
          const top = window.screen.height / 2 - height / 2;
          window.open(
            data,
            "oauth-window",
            `width=${width},height=${height},left=${left},top=${top}`
          );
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
        window.open(
          data.url,
          "oauth-window",
          `width=${width},height=${height},left=${left},top=${top}`
        );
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
    console.log(battleCardTemplate);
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
    console.log(group);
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
    console.log("selectedMenu: " + selectedMenu);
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
          console.log("Unknown item:", itemName);
          break;
      }
    } else if (selectedMenu === "companies") {
      const company = companies.find((c) => c.website === itemName);
      if (company && company.website) {
        setCompanyApiResponse(null);
        setCompanyApiResponseB(null);
        setCompanyApiResponseC(null);
        setSelectedCompany(company.name);
        await fetchCompanyData(company.website);
      }
      setShowAddCompanyForm(false);
    } else if (selectedMenu === "contacts") {
      console.log("itemName", itemName);
      setContactApiResponse(null);
      setPersonalityInsightsApiResponse(null);
      setSelectedContact(null); // Clear selected contact first
      const contact = contacts.find((c) => c.id === itemName);
      if (contact) {
        setTimeout(() => {
          setSelectedContact(contact.firstName + " " + contact.lastName);
          fetchContactData(contact);
        }, 0);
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
      setNotification({ message: "Role updated successfully", type: "success" });
      setTimeout(() => setNotification(null), 3000);
      setSelectedSecondaryItem("details");
    } catch (error) {
      console.error("Error updating role:", error);
      setNotification({ message: "Failed to update role. Please try again.", type: "error" });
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
      console.log(roleData);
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
      setNotification({ message: "Role created successfully", type: "success" });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error("Error creating role:", error);
      setNotification({ message: "Failed to create role. Please try again.", type: "error" });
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
      // const data = await response.json();
      // console.log(data);
      await fetchRoles();
      setNotification({ message: "Role deleted successfully", type: "success" });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error("Error deleting role:", error);
      setNotification({ message: "Failed to delete role. Please try again.", type: "error" });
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
    console.log(role);
    setSelectedRole(role);
    setSelectedSecondaryItem("edit");
  };

  useEffect(() => {
    initDB().catch(console.error);
  }, []);

  const fetchContactData = async (contactData: Contact) => {
    try {
      const contactId = contactData.email || contactData.linkedin;
      if (!contactId) {
        throw new Error('Either email or LinkedIn URL is required');
      }

      // Check local cache first
      const cachedContact = await getContact(contactId);
      if (cachedContact) {
        // If we have cached data, show it immediately
        setContactApiResponse(cachedContact.data.contactData);
        setPersonalityInsightsApiResponse(cachedContact.data.personalityData);

        // Check if cache is older than 1 hour
        const ONE_HOUR = 60 * 60 * 1000;
        if (Date.now() - cachedContact.timestamp < ONE_HOUR) {
          return; // Use cached data if less than 1 hour old
        }
      }

      // Construct API URL
      let finalUrl = `${Person_enrichment_GoLang_API_BASE_URL}/74683A13?`;
      if (contactData.email) {
        finalUrl += `email=${contactData.email}&`;
      }
      if (contactData.linkedin) {
        finalUrl += `linkedin_url=${contactData.linkedin}`;
      }
      finalUrl += `&x-client=saleslife&ln=en`;

      // Fetch fresh data
      setLoading(true);
      const setBasicPersonDataPromise = fetch(finalUrl, {
        method: "GET",
        headers: {
          accept: "application/json",
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
      }).then(async (response) => {
        if (!response.ok)
          throw new Error(
            `Set basic person data HTTP error! status: ${response.status}`
          );
        const contactData = await response.json();
        console.log("Set basic person data:", contactData);
        setContactApiResponse(contactData);

        const personalityInsightsUrl = `${Person_enrichment_GoLang_API_BASE_URL}/${contactData?.data?.id}/391ECA2F?new=false&x-client=saleslife&ln=en`;

        // Fetch personality insights
        const personalityData = await fetch(personalityInsightsUrl, {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
        }).then(async (response) => {
          if (!response.ok)
            throw new Error(
              `Set personality insights HTTP error! status: ${response.status}`
            );
          return response.json();
        });

        console.log("Set personality insights data:", personalityData);
        setPersonalityInsightsApiResponse(personalityData);

        // Save to IndexedDB
        await saveContact(contactId, {
          contactData,
          personalityData
        });
      });
    } catch (error) {
      console.error("Error fetching contact data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanyData = async (website: string) => {
    setLoading(true);

    try {
      // Check IndexedDB first
      const cachedCompany = await getCompany(website);
      if (cachedCompany) {
        const now = Date.now();
        const cacheAge = now - cachedCompany.timestamp;
        const oneHour = 60 * 60 * 1000;

        // If cache is less than 1 hour old, use it
        if (cacheAge < oneHour) {
          console.log("Using cached company data");
          setCompanyApiResponse(cachedCompany.data.companyData);
          setCompanyApiResponseB(cachedCompany.data.companyDataB);
          setCompanyApiResponseC(cachedCompany.data.companyDataC);
          setCompanyApiResponseD(cachedCompany.data.companyDataD);
          setCompanyApiResponseE(cachedCompany.data.companyDataE);
          setCompanyApiResponseKeyPersonnel(cachedCompany.data.keyPersonnel);
          setLoading(false);
          return;
        }
      }

      // Fetch fresh data
      // Fetch Set A
      const setAPromise = fetch(
        `${GoLang_API_BASE_URL}/AF39FD55?x-client=saleslife`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            Authorization: `Bearer a3e560da-9d36-4890-b421-46db76348cc5`,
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
        console.log("Set A data:", data);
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
            Authorization: `Bearer a3e560da-9d36-4890-b421-46db76348cc5`,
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
        console.log("Set B data:", data);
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
            Authorization: `Bearer a3e560da-9d36-4890-b421-46db76348cc5`,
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
        console.log("Set C data:", data);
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
            Authorization: `Bearer a3e560da-9d36-4890-b421-46db76348cc5`,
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
        console.log("Set D data:", data);
        setCompanyApiResponseD(data);
        return data;
      });

      // Fetch Key personnel from org
      const setKeyPersonnelPromise = fetch(
        `${GoLang_API_BASE_URL}/EB41E1BB?x-client=saleslife`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            Authorization: `Bearer a3e560da-9d36-4890-b421-46db76348cc5`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            domains: [website],
          }),
        }
      ).then(async (response) => {
        if (!response.ok)
          throw new Error(`Set D HTTP error! status: ${response.status}`);
        const data = await response.json();
        console.log("Set D data:", data);
        setCompanyApiResponseKeyPersonnel(data);
        return data;
      });

      // Fetch Set E
      const setEPromise = fetch(
        `${GoLang_API_BASE_URL}/E28F68DC?x-client=saleslife`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            Authorization: `Bearer a3e560da-9d36-4890-b421-46db76348cc5`,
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
        console.log("Set E data:", data);
        setCompanyApiResponseE(data);
        return data;
      });

      // Wait for all API calls to complete and collect their results
      const [
        companyData,
        companyDataB,
        companyDataC,
        companyDataD,
        keyPersonnel,
        companyDataE,
      ] = await Promise.all([
        setAPromise,
        setBPromise,
        setCPromise,
        setDPromise,
        setKeyPersonnelPromise,
        setEPromise,
      ]);

      // Save to IndexedDB
      await saveCompany(website, {
        companyData,
        companyDataB,
        companyDataC,
        companyDataD,
        companyDataE,
        keyPersonnel
      });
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
        throw new Error(`HTTP error! status: ${response.status}`);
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
        throw new Error(`HTTP error! status: ${response.status}`);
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
        throw new Error(`HTTP error! status: ${response.status}`);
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
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching roles:", error);
    }
  };

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/839058B0`, {
        headers: { authToken: token || "" },
      });
      const data = await response.json();
      setCustomers(data);
    } catch (error) {
      console.error("Error fetching roles:", error);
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

  const fetchCompanies = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/9067620A`, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const data: Company[] = await response.json();
      setCompanies(data);
    } catch (error) {
      console.error("Error fetching companies:", error);
      setCompanies([]); // Fallback to empty array
    }
  };

  const fetchContacts = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/D19EDEBA`, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const data: Contact[] = await response.json();
      setContacts(data);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      setContacts([]); // Fallback to empty array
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
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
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
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const data: BattleCardTemplateModel[] = await response.json();
      console.log(data);
      setBattleCardTemplates(data);
    } catch (error) {
      console.error("Error fetching battle card templates:", error);
      setBattleCardTemplates([]); // Fallback to empty array
    }
  };

  const fetchManageBattleCards = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${GoLang_API_BASE_URL3}/${localStorage.getItem("orgId")}/${API_ENDPOINTS.GET_BATTLE_CARDS}`, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const data: BattleCardResponseModel = await response.json();
      console.log(data);
      setManageBattleCards(data.data);
    } catch (error) {
      console.error("Error fetching battle card templates:", error);
      setManageBattleCards([]); // Fallback to empty array
    }
  };

  const fetchPlaybooks = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${GoLang_API_BASE_URL3}/${localStorage.getItem("orgId")}/${API_ENDPOINTS.GET_PLAYBOOKS}`, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const data: PlaybookResponseModel = await response.json();
      console.log(data);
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
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const data: SampleTemplateModel[] = await response.json();
      console.log(data);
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
      //   throw new Error(`HTTP error! status: ${response.status}`);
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
          meetingName: "Client Presentation: ABC Corp",
          startTime: "2025-03-14T11:30:00",
          endTime: "2025-03-14T12:30:00",
          description:
            "Product demo and solution presentation for ABC Corp's executive team",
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
      console.log(installedData);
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
      setNotification({ message: "User created successfully", type: "success" });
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
    showSequence: number;
    templateContentReturnModels: TemplateContentReturnModel[];
  }) => {
    try {
      const utcNow = new Date().toISOString();
      const response = await fetch(`${GoLang_API_BASE_URL3}/${localStorage.getItem("orgId")}/${API_ENDPOINTS.CREATE_BATTLE_CARD}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
        body: JSON.stringify({
          CompetitorName: battleCardData.competitorName,
          CompetitorDomain: battleCardData.competitorDomain,
          ShowSequence: battleCardData.showSequence,
          TemplateContentModels: battleCardData.templateContentReturnModels,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create battle card");
      }
      const data = await response.json();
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
        name: playbookData.playbookName,
        headings: playbookData.headings.map((heading) => ({
          name: heading.name,
          showSequence: heading.showSequence,
          questions: heading.questions.map((question) => ({
            question: question.question,
            showSequence: question.showSequence,
          })),
        })),
      };

      const response = await fetch(
        `${GoLang_API_BASE_URL3}/${localStorage.getItem("orgId")}/${API_ENDPOINTS.SAVE_PLAYBOOK}`,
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
      console.log(updatedTemplate);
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
      console.log(updatedCard);
      const response = await fetch(
        `${GoLang_API_BASE_URL3}/${localStorage.getItem("orgId")}/${API_ENDPOINTS.EDIT_BATTLE_CARD}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          body: JSON.stringify({
            id: updatedCard.id,
            isActive: true,
            competitorName: updatedCard.competitorName,
            competitorDomain: updatedCard.competitorDomain,
            templateContentModels: updatedCard.templateContent,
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
        `${GoLang_API_BASE_URL3}/${API_ENDPOINTS.DELETE_BATTLE_CARD}/${battleCard.id}`,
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
    } catch (error) {
      console.error("Error deleting battle card:", error);
    }
  };

  const handleDeletePlaybook = async (playbookId: string) => {
    setLoadingRoleAction("delete");
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${GoLang_API_BASE_URL3}/${API_ENDPOINTS.DELETE_PLAYBOOK}/${playbookId}`, {
        method: "DELETE",
        headers: {
          authToken: token || "",
        },
      });

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      // const data = await response.json();
      // console.log(data);
      await fetchPlaybooks();
      setNotification({ message: "Playbook updated successfully", type: "success" });
      setTimeout(() => setNotification(null), 3000);
      setSelectedSecondaryItem("details");
      setNotification({ message: "Playbook deleted successfully", type: "success" });
      setTimeout(() => setNotification(null), 3000);
    } catch (error) {
      console.error("Error deleting playbook:", error);
      setNotification({ message: "Failed to delete playbook. Please try again.", type: "error" });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setLoadingRoleAction(null);
    }
  };

  const handleEditPlaybookClick = (playbook: PlaybookModel) => {
    setSelectedPlaybook(playbook);
    setSelectedSecondaryItem("edit");
  };

  const handleSavePlaybook = async (playbook: PlaybookModel) => {
    setLoadingRoleAction("update");
    try {
      const token = localStorage.getItem("authToken");
      const payload = {
        name: playbook.name,
        isActive: true,
        id: playbook.id,
        headings: playbook.headings.map((heading) => ({
          id: heading.id,
          isActive: true,
          name: heading.name,
          showSequence: heading.showSequence,
          questions: heading.questions.map((question) => ({
            id: question.id,
            isActive: true,
            question: question.question,
            showSequence: question.showSequence,
          })),
        })),
      };

      const response = await fetch(
        `${GoLang_API_BASE_URL3}/${localStorage.getItem("orgId")}/${API_ENDPOINTS.EDIT_PLAYBOOK}`,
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
      setNotification({ message: "Failed to update playbook. Please try again.", type: "error" });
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
            <CompanyList
              companies={companies}
              selectedMenu={selectedMenu}
              selectedCompany={selectedCompany}
              selectedSecondaryItem={selectedSecondaryItem}
              handleGroupClick={handleMenuItemClick}
              refreshCompanies={fetchCompanies}
            />
            <CompanyView
              onToggleDetails={toggleCompanyDetailsPanel}
              companyApiResponse={companyApiResponse}
              companyApiResponseB={companyApiResponseB}
              companyApiResponseC={companyApiResponseC}
              companyApiResponseD={companyApiResponseD}
              companyApiResponseE={companyApiResponseE}
              companyApiResponseKeyPersonnel={companyApiResponseKeyPersonnel}
              selectedItemName={selectedCompany}
            />
            {showCompanyDetailsPanel && <CompanyDetailsPanel />}
          </>
        ) : selectedMenu === "contacts" ? (
          <>
            <ContactList
              contacts={contacts}
              selectedContact={selectedContact}
              selectedSecondaryItem={selectedSecondaryItem}
              handleGroupClick={handleMenuItemClick}
              refreshContacts={fetchContacts}
            />
            <ContactView
              onToggleDetails={toggleContactDetailsPanel}
              selectedItemName={selectedContact}
              contactData={contactApiResponse}
              personalityInsightsData={personalityInsightsApiResponse}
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
                        Please wait while we redirect you to the authentication page...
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
                content: "",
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
                  content: "",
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
      {notification && (
        <Toast
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
    </div>
  );
};

export default Dashboard;
