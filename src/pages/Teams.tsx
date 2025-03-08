import { useState, useEffect } from "react";
import AppHeader from "@/components/AppHeader";
import Sidebar from "@/components/Sidebar";
import ChatList from "@/components/ChatList";
import ChatView from "@/components/ChatView";
import ChatDetailsPanel from "@/components/ChatDetailsPanel";
import {
  API_BASE_URL,
  GetFeatureAndPermissions,
  GetFeatures,
  GetInstalledIntegrations,
  GetIntegrations,
  GetMenuItems,
  GetUsers,
  GoLang_API_BASE_URL,
} from "@/lib/utils";
// import { useRouter } from "next/navigation";
import {
  Company,
  CompanyApiResponse,
  CompanyApiResponseSetB,
  CompanyApiResponseSetC,
  Feature,
  FeatureWithPermission,
  Integration,
  MenuItem,
  Permission,
  RoleResponseModel,
  User,
} from "@/types";
import CompanyList from "@/components/CompanyList";
import CompanyView from "@/components/CompanyView";
import CompanyDetailsPanel from "@/components/CompanyDetailsPanel";

const Teams = () => {
  const [showDetailsPanel, setShowDetailsPanel] = useState(false);
  const [menuGroups, setMenuGroups] = useState<
    { moduleId: string; items: MenuItem[] }[]
  >([]);
  const [selectedMenu, setSelectedMenu] = useState<string | null>("");
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null);
  // const router = useRouter();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [showAddCompanyForm, setShowAddCompanyForm] = useState(false);
  const [companyApiResponse, setCompanyApiResponse] =
    useState<CompanyApiResponse | null>(null);
  const [companyApiResponseB, setCompanyApiResponseB] =
    useState<CompanyApiResponseSetB | null>(null); // Set B
  const [companyApiResponseC, setCompanyApiResponseC] =
    useState<CompanyApiResponseSetC | null>(null); // Set C
  const [showLogout, setShowLogout] = useState(false);
  const [allIntegrations, setAllIntegrations] = useState<Integration[]>([]);
  const [notification, setNotification] = useState<string | null>(null);
  const [installedIntegrations, setInstalledIntegrations] = useState<
    Integration[]
  >([]);
  const [selectedProviderType, setSelectedProviderType] = useState<
    string | null
  >(null);
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<RoleResponseModel[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [featurePermissions, setFeaturePermissions] = useState<
    FeatureWithPermission[]
  >([]);
  const [roleFeaturePermissions, setRoleFeaturePermissions] = useState<
    unknown[]
  >([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedSecondaryItem, setSelectedSecondaryItem] = useState<
    string | null
  >(null);
  const [selectedItemName, setSelectedItemName] = useState<
    string | null
  >(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem("authToken","7bf1d3bb-92ac-454e-9361-4ab98232b1ba");
    fetchMenuItems();
  }, []);

  useEffect(() => {
    if (selectedMenu === "companies") {
      fetchCompanies();
    }
  }, [selectedMenu]);

  const toggleDetailsPanel = () => {
    setShowDetailsPanel(!showDetailsPanel);
  };

  const handleGroupClick = async (itemName: string) => {
    console.log("selectedMenu: " + selectedMenu);
    setSelectedSecondaryItem(itemName);
    if (selectedMenu === "Integrations" && itemName === "All Integrations") {
      await fetchIntegrations();
    } else if (selectedMenu === "Users") {
      switch (itemName) {
        case "All Users":
          await fetchUsersAndGroups();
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
          // await fetchPermissions();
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
    }
  };

  const fetchCompanyData = async (website: string) => {
    try {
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
      });

      // Wait for both API calls to complete
      await Promise.all([setAPromise, setBPromise, setCPromise]);
      setNotification("Company data fetched successfully");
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
    } catch (error) {
      console.error("Error fetching features:", error);
    }
  };

  const fetchRoles = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/F20F055F`, {
        headers: { authToken: token || "" },
      });
      const data = await response.json();
      setRoles(data);
    } catch (error) {
      console.error("Error fetching roles:", error);
    }
  };

  const fetchUsersAndGroups = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/${GetUsers}`, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      const enrichedUsers = (data.users || []).map((user: User) => ({
        ...user,
        lastActive: user.lastActive || new Date().toISOString().split("T")[0],
        dateAdded: user.dateAdded || new Date().toISOString().split("T")[0],
        permissions: user.permissions || ["Data Export", "Data Import"],
      }));
      setUsers(enrichedUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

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

  const fetchIntegrations = async () => {
    try {
      const allResponse = await fetch(`${API_BASE_URL}/${GetIntegrations}`, {
        method: "GET",
        headers: {
          Authorization: "Bearer your-token-here",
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
      const response = await fetch(`${API_BASE_URL}/${GetMenuItems}`, {
        method: "GET",
        headers: {
          authToken: token || "",
          "Content-Type": "application/json",
        },
      });
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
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
              handleGroupClick={handleGroupClick}
            />
            <CompanyView
              onToggleDetails={toggleDetailsPanel}
              companyApiResponse={companyApiResponse}
              companyApiResponseB={companyApiResponseB}
              companyApiResponseC={companyApiResponseC}
              selectedItemName={selectedItemName}
            />
            {showDetailsPanel && <CompanyDetailsPanel />}
          </>
        ) : (
          <>
            <ChatList />
            <ChatView onToggleDetails={toggleDetailsPanel} />
            {showDetailsPanel && <ChatDetailsPanel />}
          </>
        )}
      </div>
    </div>
  );
};

export default Teams;
