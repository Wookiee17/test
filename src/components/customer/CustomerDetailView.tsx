import { GetCustomerModel, Feature, FeaturePermission, FeatureWithPermission, CustomerUserModel } from "@/types";
import { cn, GoLang_Company_Url } from "@/lib/utils";
import { format } from "date-fns";
import { Pencil, Mail, Check, Loader2, Shield, X, Plus, CreditCard, BarChart, Send, Info, MoreHorizontal, Settings, Linkedin } from "lucide-react";
import { useState, useEffect } from "react";
import ChatHeader from "../ChatHeader";
import { API_BASE_URL } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import CustomerAnalyticsModal from "./CustomerAnalyticsModal";
import CustomerAnalyticsCardsManagerModal from "./CustomerAnalyticsCardsManagerModal";

interface CustomerDetailViewProps {
  customer: GetCustomerModel;
  onEdit: () => void;
  onToggleDetails: () => void;
  className?: string;
}

interface CustomerFeature {
  id: string;
  name: string;
  description: string;
  first: boolean; // canRead
  second: boolean; // canCreate
  third: boolean; // canUpdate
  fourth: boolean; // canDelete
  isAdmin: boolean;
  moduleId: string;
  showSequence: number;
  hasSecondaryView: boolean;
  isActive: boolean;
}

interface CardPayload {
  Name: string;
  Description: string;
  FeatureId: string;
  ShowCounter: boolean;
  ShowMore: boolean;
  HasActions: boolean;
  ShowHeader: boolean;
  ShowFooter: boolean;
  ShowSequence: number;
  CustomerId: string;
}

interface FeatureViewType {
  cardId: string;
  cardName: string;
  featureId: string;
  featureName: string;
  viewTypeId: string;
  viewTypeName: string;
  isAssigned: boolean;
}

interface FeatureWithViewTypes {
  feature: CustomerFeature;
  viewTypes: FeatureViewType[];
}

interface EditableViewType extends FeatureViewType {
  isModified?: boolean;
}

export default function CustomerDetailView({
  customer,
  onEdit,
  onToggleDetails,
  className,
}: CustomerDetailViewProps) {
  const [sendingEmailTo, setSendingEmailTo] = useState<string | null>(null);
  const [sendingOnboardingEmailTo, setSendingOnboardingEmailTo] = useState<string | null>(null);
  const [showPermissionsPopup, setShowPermissionsPopup] = useState<boolean>(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState<boolean>(false);
  const [showAnalyticsCardsManager, setShowAnalyticsCardsManager] = useState<boolean>(false);
  const [customerFeatures, setCustomerFeatures] = useState<CustomerFeature[]>([]);
  const [featureViewTypes, setFeatureViewTypes] = useState<FeatureViewType[]>([]);
  const [isLoadingFeatures, setIsLoadingFeatures] = useState<boolean>(false);
  const [featuresWithViewTypes, setFeaturesWithViewTypes] = useState<FeatureWithViewTypes[]>([]);
  const [editedViewTypes, setEditedViewTypes] = useState<EditableViewType[]>([]);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [showUserActionsModal, setShowUserActionsModal] = useState<boolean>(false);
  const [selectedUserForActions, setSelectedUserForActions] = useState<CustomerUserModel | null>(null);
  const [linkedInOverrides, setLinkedInOverrides] = useState<Record<string, string>>({});
  const [linkedInDraft, setLinkedInDraft] = useState<string>("");
  const [showLinkedInModal, setShowLinkedInModal] = useState<boolean>(false);

  // Card creation states
  const [showCardPopup, setShowCardPopup] = useState<boolean>(false);
  const [availableFeatures, setAvailableFeatures] = useState<CustomerFeature[]>([]);
  const [isLoadingCardFeatures, setIsLoadingCardFeatures] = useState<boolean>(false);
  const [isCreatingCard, setIsCreatingCard] = useState<boolean>(false);
  const [cardData, setCardData] = useState<CardPayload>({
    Name: '',
    Description: '',
    FeatureId: '',
    ShowCounter: false,
    ShowMore: false,
    HasActions: false,
    ShowHeader: true,
    ShowFooter: true,
    ShowSequence: 1,
    CustomerId: customer?.id || ''
  });

  // Metrics email state
  const [showMetricsEmailModal, setShowMetricsEmailModal] = useState(false);
  const [email, setEmail] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailError, setEmailError] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem("customerUserLinkedInOverrides");
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === "object") {
        setLinkedInOverrides(parsed as Record<string, string>);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSendMetricsEmail = async () => {
    if (!email) {
      setEmailError('Please enter a valid email address');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    try {
      setIsSendingEmail(true);
      setEmailError('');

      const response = await fetch(API_BASE_URL + '/api/Track/send-metrics-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipientEmail: email,
          customerId: customer.id
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send metrics email');
      }

      toast({
        title: 'Success',
        description: 'Metrics email sent successfully',
        variant: 'default',
      });

      setShowMetricsEmailModal(false);
      setEmail('');
    } catch (error) {
      console.error('Error sending metrics email:', error);
      toast({
        title: 'Error',
        description: 'Failed to send metrics email. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSendingEmail(false);
    }
  };

  const openUserActions = (user: CustomerUserModel) => {
    setSelectedUserForActions(user);
    const override = linkedInOverrides[user.userId];
    const anyUser = user as unknown as Record<string, unknown>;
    const rawFromApi =
      (anyUser.linkedinUrl as string | undefined) ??
      (anyUser.linkedInUrl as string | undefined) ??
      (anyUser.linkedinURL as string | undefined) ??
      (anyUser.linkedInURL as string | undefined);
    setLinkedInDraft(override ?? rawFromApi ?? "");
    setShowUserActionsModal(true);
  };

  const closeUserActions = () => {
    setShowUserActionsModal(false);
    setSelectedUserForActions(null);
    setLinkedInDraft("");
  };

  const openLinkedInModal = () => {
    setShowUserActionsModal(false);
    setShowLinkedInModal(true);
  };

  const closeLinkedInModal = () => {
    setShowLinkedInModal(false);
    setLinkedInDraft("");
    setShowUserActionsModal(true);
  };

  const normalizeLinkedInUrl = (url?: string) => {
    if (!url) return null;
    const trimmed = url.trim();
    if (!trimmed) return null;
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const getUserLinkedInUrl = (user: CustomerUserModel) => {
    const anyUser = user as unknown as Record<string, unknown>;
    const override = linkedInOverrides[user.userId];
    const raw =
      (override as string | undefined) ??
      (anyUser.linkedinUrl as string | undefined) ??
      (anyUser.linkedInUrl as string | undefined) ??
      (anyUser.linkedinURL as string | undefined) ??
      (anyUser.linkedInURL as string | undefined);
    return normalizeLinkedInUrl(raw);
  };

  const handleSaveLinkedInUrl = () => {
    if (!selectedUserForActions) return;
    const cleaned = (linkedInDraft || "").trim();
    const next = { ...linkedInOverrides };

    if (cleaned) {
      next[selectedUserForActions.userId] = cleaned;
    } else {
      delete next[selectedUserForActions.userId];
    }

    setLinkedInOverrides(next);
    try {
      localStorage.setItem("customerUserLinkedInOverrides", JSON.stringify(next));
    } catch {
      // ignore
    }

    setShowLinkedInModal(false);
    setShowUserActionsModal(true);
  };

  if (!customer) {
    return (
      <div
        className={cn("flex-1 p-8 flex items-center justify-center", className)}
      >
        <p className="text-muted-foreground">
          Select a customer to view details
        </p>
      </div>
    );
  }

  // Sort users by access status and last access time
  // Guard against null/undefined customerUserList (e.g. API 500 response)
  const users = [...(customer.customerUserList ?? [])].sort((a, b) => {
    // First sort by access status
    if (a.canAccess !== b.canAccess) {
      return a.canAccess ? -1 : 1; // Users with access come first
    }
    // Then sort by last access time (most recent first)
    return new Date(b.lastAccessTime).getTime() - new Date(a.lastAccessTime).getTime();
  });

  const handleShowPermissions = async () => {
    setShowPermissionsPopup(true);
    setIsLoadingFeatures(true);

    try {
      const token = localStorage.getItem("authToken");

      // Fetch features
      const featuresResponse = await fetch(`${API_BASE_URL}/77039187?customerId=${customer.id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "authToken": token,
        }
      });

      if (!featuresResponse.ok) {
        throw new Error(`Failed to fetch customer features: ${featuresResponse.statusText}`);
      }

      const featuresData = await featuresResponse.json();
      setCustomerFeatures(Array.isArray(featuresData) ? featuresData : []);

      // Fetch view types
      const viewTypesResponse = await fetch(`${API_BASE_URL}/A3B7E2F9?customerId=${customer.id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "authToken": token,
        }
      });

      if (!viewTypesResponse.ok) {
        throw new Error(`Failed to fetch view types: ${viewTypesResponse.statusText}`);
      }

      const viewTypesRaw = await viewTypesResponse.json();
      // Normalize to camelCase – the API may return PascalCase keys for some view types (e.g. CRM Chat)
      const viewTypesData: FeatureViewType[] = (Array.isArray(viewTypesRaw) ? viewTypesRaw : []).map((vt: Record<string, unknown>) => ({
        cardId: ((vt.cardId ?? vt.CardId ?? '') as string),
        cardName: ((vt.cardName ?? vt.CardName ?? '') as string),
        featureId: ((vt.featureId ?? vt.FeatureId ?? '') as string),
        featureName: ((vt.featureName ?? vt.FeatureName ?? '') as string),
        viewTypeId: ((vt.viewTypeId ?? vt.ViewTypeId ?? '') as string),
        viewTypeName: ((vt.viewTypeName ?? vt.ViewTypeName ?? '') as string),
        isAssigned: ((vt.isAssigned ?? vt.IsAssigned ?? false) as boolean),
      }));
      setFeatureViewTypes(viewTypesData);

      // Combine features with their view types
      const combinedData = featuresData.map(feature => ({
        feature,
        viewTypes: viewTypesData.filter(vt => vt.featureId === feature.id)
      }));

      setFeaturesWithViewTypes(combinedData);
      setEditedViewTypes(viewTypesData);
    } catch (error) {
      console.error("Error fetching customer features:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load customer features. Please try again.",
        duration: 3000,
      });
    } finally {
      setIsLoadingFeatures(false);
    }
  };

  const handleClosePermissionsPopup = () => {
    setShowPermissionsPopup(false);
    setEditedViewTypes([]);
  };

  const handleShowCardPopup = async () => {
    setShowCardPopup(true);
    setIsLoadingCardFeatures(true);

    try {
      const token = localStorage.getItem("authToken");

      // Fetch features for card creation
      const featuresResponse = await fetch(`${API_BASE_URL}/77039187?customerId=${customer.id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "authToken": token,
        }
      });

      if (!featuresResponse.ok) {
        throw new Error(`Failed to fetch features: ${featuresResponse.statusText}`);
      }

      const featuresData = await featuresResponse.json();
      setAvailableFeatures(Array.isArray(featuresData) ? featuresData : []);

      // Reset card data with the customer ID
      setCardData({
        Name: '',
        Description: '',
        FeatureId: '',
        ShowCounter: false,
        ShowMore: false,
        HasActions: false,
        ShowHeader: true,
        ShowFooter: true,
        ShowSequence: 1,
        CustomerId: customer.id
      });
    } catch (error) {
      console.error("Error fetching features for card creation:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load features. Please try again.",
        duration: 3000,
      });
    } finally {
      setIsLoadingCardFeatures(false);
    }
  };

  const handleCloseCardPopup = () => {
    setShowCardPopup(false);
  };

  const handleCardInputChange = (field: keyof CardPayload, value: string | boolean | number) => {
    setCardData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCreateCard = async () => {
    // Validate required fields
    if (!cardData.Name || !cardData.FeatureId) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Name and Feature are required fields.",
        duration: 3000,
      });
      return;
    }

    setIsCreatingCard(true);

    try {
      const token = localStorage.getItem("authToken");

      // Send the card data to the API
      const response = await fetch(`${API_BASE_URL}/D9E4B1C6`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authToken': token
        },
        body: JSON.stringify(cardData)
      });

      if (!response.ok) {
        throw new Error(`Failed to create card: ${response.statusText}`);
      }

      toast({
        title: "Card Created",
        description: "The card has been created successfully.",
        duration: 3000,
      });

      // Close the popup after successful creation
      handleCloseCardPopup();
    } catch (error) {
      console.error("Error creating card:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create card. Please try again.",
        duration: 3000,
      });
    } finally {
      setIsCreatingCard(false);
    }
  };

  const handleToggleViewTypeAssignment = (viewType: FeatureViewType) => {
    setEditedViewTypes(prev =>
      prev.map(vt =>
        (vt.cardId === viewType.cardId &&
          vt.cardName === viewType.cardName &&
          vt.featureId === viewType.featureId)
          ? { ...vt, isAssigned: !vt.isAssigned, isModified: true }
          : vt
      )
    );
  };

  const handleSaveViewTypeChanges = async () => {
    setIsSaving(true);
    try {
      const modifiedViewTypes = editedViewTypes.filter(vt => vt.isModified);

      if (modifiedViewTypes.length === 0) {
        toast({
          title: "No changes to save",
          description: "You haven't made any changes to the view types.",
          duration: 3000,
        });
        return;
      }

      const token = localStorage.getItem("authToken") || "9e24d1f4-9077-49ab-9e91-ff3eb30bd9d3";

      // Format the data according to the required API structure
      const requestData = modifiedViewTypes.map(vt => ({
        FeatureId: vt.featureId,
        ViewTypeId: vt.viewTypeId,
        CardId: vt.cardId,
        ViewTypeName: vt.cardName || vt.viewTypeName,
        IsAssigned: vt.isAssigned
      }));

      // Send the data to the API
      const response = await fetch(`${API_BASE_URL}/F7C4E9A2?customerId=${customer.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authToken': token
        },
        body: JSON.stringify(requestData)
      });

      if (!response.ok) {
        throw new Error(`Failed to save view type changes: ${response.statusText}`);
      }

      // Update the featuresWithViewTypes state with the edited view types
      setFeaturesWithViewTypes(prev =>
        prev.map(item => ({
          ...item,
          viewTypes: item.viewTypes.map(vt => {
            const editedVT = editedViewTypes.find(evt =>
              evt.cardId === vt.cardId &&
              evt.cardName === vt.cardName &&
              evt.featureId === vt.featureId
            );
            return editedVT ? { ...vt, isAssigned: editedVT.isAssigned } : vt;
          })
        }))
      );

      // Clear the isModified flag
      setEditedViewTypes(prev =>
        prev.map(vt => ({ ...vt, isModified: false }))
      );

      toast({
        title: "Changes saved",
        description: "View type assignments have been updated successfully.",
        duration: 3000,
      });
    } catch (error) {
      console.error("Error saving view type changes:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save changes. Please try again.",
        duration: 3000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendWelcomeEmail = async (userId: string, userEmail: string) => {
    setSendingEmailTo(userId);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/BF39B5EB?userId=${userId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "authToken": token || "",
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to send welcome email: ${response.statusText}`);
      }

      // Update the local state to show the email has been sent
      const updatedUsers = (customer.customerUserList ?? []).map(user =>
        user.userId === userId ? { ...user, isWelcomeEmailSent: true } : user
      );

      // Here we're just updating the local state, in a real app you might want to
      // update the customer object in the parent component or refetch data
      customer.customerUserList = updatedUsers;

      toast({
        title: "Welcome email sent",
        description: `Welcome email has been sent to ${userEmail}`,
        duration: 3000,
      });
    } catch (error) {
      console.error("Error sending welcome email:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send welcome email. Please try again.",
        duration: 3000,
      });
    } finally {
      setSendingEmailTo(null);
    }
  };

  const handleSendOnboardingEmail = async (userId: string, userEmail: string) => {
    setSendingOnboardingEmailTo(userId);
    try {
      const token = localStorage.getItem("authToken") || "";
      const user = (customer.customerUserList ?? []).find(u => u.userId === userId);
      const firstName = user?.name?.split(' ')[0] || '';

      const response = await fetch(
        `${GoLang_Company_Url}/api/v1/9DE331BD?userEmail=${encodeURIComponent(userEmail)}&firstName=${encodeURIComponent(firstName)}&x-client=saleslife`,
        {
          method: "GET",
          headers: {
            "accept": "application/json",
            "authToken": token
          }
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to send onboarding email: ${response.statusText}`);
      }

      // Update the local state to show the email has been sent
      const updatedUsers = (customer.customerUserList ?? []).map(user =>
        user.userId === userId ? { ...user, isOnboardingEmailSent: true } : user
      );

      customer.customerUserList = updatedUsers;

      toast({
        title: "Onboarding email sent",
        description: `Onboarding email has been sent to ${userEmail}`,
        duration: 3000,
      });
    } catch (error) {
      console.error("Error sending onboarding email:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send onboarding email. Please try again.",
        duration: 3000,
      });
    } finally {
      setSendingOnboardingEmailTo(null);
    }
  };

  return (
    <div
      className={cn(
        "flex-1 flex flex-col h-screen bg-teams overflow-hidden",
        className
      )}
    >
      <div className="h-14 border-b border-teams-divider px-4 flex items-center justify-between bg-teams">
        <div className="flex items-center gap-3">
          <div className="teams-avatar w-8 h-8 bg-primary/80 flex items-center justify-center rounded-md">
            <span className="text-xs font-medium text-white">
              {customer.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)}
            </span>
          </div>
          <h2 className="font-semibold">{customer.name}</h2>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowAnalyticsModal(true)}
            className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 transition-colors whitespace-nowrap"
          >
            <BarChart className="w-3.5 h-3.5 mr-1.5" />
            Analytics
          </button>
          <button
            onClick={() => setShowMetricsEmailModal(true)}
            className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 transition-colors whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5 mr-1.5" />
            Send Metrics
          </button>
          <button
            onClick={handleShowCardPopup}
            className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 transition-colors whitespace-nowrap"
          >
            <CreditCard className="w-3.5 h-3.5 mr-1.5" />
            Create Card
          </button>
          <button
            onClick={handleShowPermissions}
            className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 transition-colors whitespace-nowrap"
          >
            <Shield className="w-3.5 h-3.5 mr-1.5" />
            Permissions
          </button>
          <button
            onClick={onToggleDetails}
            className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
            title="Toggle details"
          >
            <Info className="w-4 h-4 text-teams-icon-hover" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto min-h-0 w-full">
        <div className="w-full space-y-8 p-0">
          <div className="bg-teams-secondary rounded-lg p-6 space-y-6">
            <div className="space-y-4">
              <div>
                <div className="mt-2 space-y-2">
                  <p className="text-xs">
                    <span className="text-muted-foreground">Email:</span>{" "}
                    <span className="text-foreground">{customer.email}</span>
                  </p>
                  <p className="text-xs">
                    <span className="text-muted-foreground">Phone:</span>{" "}
                    <span className="text-foreground">{customer.phone}</span>
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-medium text-muted-foreground">
                  Account Status
                </h3>
                <div className="mt-2 space-y-2">
                  <p className="text-xs">
                    <span className="text-muted-foreground">Status:</span>{" "}
                    <span
                      className={cn(
                        "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
                        customer.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      )}
                    >
                      {customer.isActive ? "Active" : "Inactive"}
                    </span>
                  </p>
                  <p className="text-xs">
                    <span className="text-muted-foreground">Subscription:</span>{" "}
                    <span
                      className={cn(
                        "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
                        customer.isPaid
                          ? "bg-blue-100 text-blue-800"
                          : "bg-yellow-100 text-yellow-800"
                      )}
                    >
                      {customer.isPaid ? "Paid" : "Free"}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* User List */}
            <div>
              <h3 className="text-xs font-medium text-muted-foreground mb-4">
                Users
              </h3>
              <div className="bg-teams rounded-lg w-full overflow-x-auto max-h-[60vh] overflow-y-auto">
                <table className="w-full min-w-[980px] table-fixed">
                  <colgroup>
                    <col style={{ width: "14%" }} />
                    <col style={{ width: "20%" }} />
                    <col style={{ width: "12%" }} />
                    <col style={{ width: "12%" }} />
                    <col style={{ width: "12%" }} />
                    <col style={{ width: "20%" }} />
                    <col style={{ width: "10%" }} />
                    <col style={{ width: "10%" }} />
                  </colgroup>
                  <thead>
                    <tr className="border-b border-teams-border">
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Name
                      </th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Email
                      </th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        LinkedIn
                      </th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Role
                      </th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Has Access
                      </th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Last Access
                      </th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Welcome
                      </th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr
                        key={user.userId}
                        className="border-b border-teams-border hover:bg-teams-hover teams-transition"
                      >
                        <td className="py-2 px-4 text-sm">{user.name}</td>
                        <td className="py-2 px-4 text-sm text-muted-foreground">
                          {user.email}
                        </td>
                        <td className="py-2 px-4 text-sm text-muted-foreground truncate">
                          {getUserLinkedInUrl(user) ? (
                            <a
                              href={getUserLinkedInUrl(user) as string}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-400 hover:text-blue-300 underline"
                              title={getUserLinkedInUrl(user) as string}
                            >
                              LinkedIn
                            </a>
                          ) : (
                            <span className="text-xs text-muted-foreground">-</span>
                          )}
                        </td>
                        <td className="py-2 px-4 text-sm text-muted-foreground">
                          {user.role}
                        </td>
                        <td className="py-2 px-4 text-sm">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${user.canAccess
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                              }`}
                          >
                            {user.canAccess ? "Has Access" : "No Access"}
                          </span>
                        </td>
                        <td className="py-2 px-4 text-sm text-muted-foreground">
                          {format(new Date(user.lastAccessTime), "PPp")}
                        </td>
                        <td className="py-2 px-4 text-sm">
                          {user.isWelcomeEmailSent ? (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
                              <Check className="w-3 h-3 mr-1" />
                              Welcome Sent
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground">Not Sent</span>
                          )}
                        </td>
                        <td className="py-2 px-4 text-sm">
                          <button
                            onClick={() => openUserActions(user)}
                            className="inline-flex items-center px-3 py-1.5 rounded-md text-xs bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5 mr-1.5" />
                            Actions
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card Creation Popup */}
      {showCardPopup && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-teams rounded-lg shadow-lg w-full max-w-lg overflow-hidden flex flex-col border border-teams-border" style={{ backgroundColor: '#292929' }}>
            <div className="flex items-center justify-between p-4 border-b border-teams-border">
              <h2 className="text-xs font-medium">Create New Card for {customer.name}</h2>
              <button
                onClick={handleCloseCardPopup}
                className="p-1 rounded-full hover:bg-teams-hover teams-transition"
                disabled={isCreatingCard}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4">
              {isLoadingCardFeatures ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin text-teams-primary" />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Name *</label>
                    <input
                      type="text"
                      value={cardData.Name}
                      onChange={(e) => handleCardInputChange('Name', e.target.value)}
                      className="w-full p-2 rounded-md bg-teams-secondary border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-primary"
                      placeholder="Card Name"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Description</label>
                    <textarea
                      value={cardData.Description}
                      onChange={(e) => handleCardInputChange('Description', e.target.value)}
                      className="w-full p-2 rounded-md bg-teams-secondary border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-primary min-h-[80px]"
                      placeholder="Card Description"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Feature *</label>
                    <select
                      value={cardData.FeatureId}
                      onChange={(e) => handleCardInputChange('FeatureId', e.target.value)}
                      className="w-full p-2 rounded-md bg-teams-secondary border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-primary"
                    >
                      <option value="">Select a feature</option>
                      {availableFeatures.map((feature) => (
                        <option key={feature.id} value={feature.id}>
                          {feature.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Show Sequence</label>
                    <input
                      type="number"
                      value={cardData.ShowSequence}
                      onChange={(e) => handleCardInputChange('ShowSequence', parseInt(e.target.value))}
                      className="w-full p-2 rounded-md bg-teams-secondary border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-primary"
                      min="1"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="showCounter"
                        checked={cardData.ShowCounter}
                        onChange={(e) => handleCardInputChange('ShowCounter', e.target.checked)}
                        className="mr-2"
                      />
                      <label htmlFor="showCounter" className="text-xs">Show Counter</label>
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="showMore"
                        checked={cardData.ShowMore}
                        onChange={(e) => handleCardInputChange('ShowMore', e.target.checked)}
                        className="mr-2"
                      />
                      <label htmlFor="showMore" className="text-xs">Show More</label>
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="hasActions"
                        checked={cardData.HasActions}
                        onChange={(e) => handleCardInputChange('HasActions', e.target.checked)}
                        className="mr-2"
                      />
                      <label htmlFor="hasActions" className="text-xs">Has Actions</label>
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="showHeader"
                        checked={cardData.ShowHeader}
                        onChange={(e) => handleCardInputChange('ShowHeader', e.target.checked)}
                        className="mr-2"
                      />
                      <label htmlFor="showHeader" className="text-xs">Show Header</label>
                    </div>

                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="showFooter"
                        checked={cardData.ShowFooter}
                        onChange={(e) => handleCardInputChange('ShowFooter', e.target.checked)}
                        className="mr-2"
                      />
                      <label htmlFor="showFooter" className="text-xs">Show Footer</label>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-teams-border p-4 flex justify-end space-x-3">
              <button
                onClick={handleCloseCardPopup}
                className="px-4 py-2 rounded-md border border-teams-border hover:bg-teams-hover teams-transition"
                disabled={isCreatingCard}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCard}
                disabled={isCreatingCard || isLoadingCardFeatures}
                className="flex items-center justify-center px-4 py-2 rounded-md bg-teams-primary text-white hover:bg-teams-primary/90 disabled:opacity-50 disabled:cursor-not-allowed teams-transition"
              >
                {isCreatingCard ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>Create Card</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LinkedIn Modal */}
      {showLinkedInModal && selectedUserForActions && (
        <div className="fixed inset-0 bg-black/40 dark:bg-black/80 flex items-center justify-center z-50">
          <div className="bg-teams text-teams-foreground rounded-lg shadow-lg w-full max-w-md overflow-hidden flex flex-col border border-teams-border">
            <div className="flex items-center justify-between p-4 border-b border-teams-border text-teams-foreground">
              <h2 className="text-xs font-medium">LinkedIn for {selectedUserForActions.name}</h2>
              <button
                onClick={closeLinkedInModal}
                className="p-1 rounded-full hover:bg-teams-hover teams-transition text-teams-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <label className="block text-sm font-medium text-muted-foreground">LinkedIn URL</label>
              <input
                type="text"
                value={linkedInDraft}
                onChange={(e) => setLinkedInDraft(e.target.value)}
                placeholder="https://www.linkedin.com/in/..."
                className="w-full p-2 rounded-md bg-teams-secondary border border-teams-border focus:outline-none focus:ring-1 focus:ring-teams-primary"
              />

              <div className="flex gap-3">
                <button
                  onClick={closeLinkedInModal}
                  className="flex-1 px-4 py-2 rounded-md border border-teams-border hover:bg-teams-hover teams-transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveLinkedInUrl}
                  className="flex-1 px-4 py-2 rounded-md bg-teams-icon-hover text-white text-sm font-medium disabled:opacity-50 teams-transition"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Modal */}
      {showAnalyticsModal && (
        <CustomerAnalyticsModal
          customerId={customer.id}
          customerName={customer.name}
          onClose={() => setShowAnalyticsModal(false)}
        />
      )}

      {/* Analytics Cards Manager Modal */}
      {showAnalyticsCardsManager && selectedUserForActions && (
        <CustomerAnalyticsCardsManagerModal
          customerId={customer.id}
          customerName={customer.name}
          userId={selectedUserForActions.userId}
          onClose={() => setShowAnalyticsCardsManager(false)}
        />
      )}

      {/* User Actions Modal */}
      {showUserActionsModal && selectedUserForActions && (
        <div className="fixed inset-0 bg-black/40 dark:bg-black/80 flex items-center justify-center z-50">
          <div className="bg-teams text-teams-foreground rounded-lg shadow-lg w-full max-w-md overflow-hidden flex flex-col border border-teams-border">
            <div className="flex items-center justify-between p-4 border-b border-teams-border text-teams-foreground">
              <h2 className="text-xs font-medium">Actions for {selectedUserForActions.name}</h2>
              <button
                onClick={closeUserActions}
                className="p-1 rounded-full hover:bg-teams-hover teams-transition text-teams-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              {getUserLinkedInUrl(selectedUserForActions) && (
                <a
                  href={getUserLinkedInUrl(selectedUserForActions) as string}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center px-3 py-2 rounded-md text-sm border border-teams-border hover:bg-teams-hover teams-transition"
                >
                  Open LinkedIn
                </a>
              )}

              <button
                onClick={openLinkedInModal}
                className="w-full inline-flex items-center justify-center px-3 py-2 rounded-md text-sm bg-teams-icon-hover text-white disabled:opacity-50"
              >
                <Linkedin className="w-4 h-4 mr-2" />
                {getUserLinkedInUrl(selectedUserForActions) ? "Update LinkedIn" : "Add LinkedIn"}
              </button>

              <button
                onClick={async () => {
                  await handleSendWelcomeEmail(selectedUserForActions.userId, selectedUserForActions.email);
                }}
                disabled={sendingEmailTo === selectedUserForActions.userId}
                className="w-full inline-flex items-center justify-center px-3 py-2 rounded-md text-sm bg-teams-icon-hover text-white disabled:opacity-50"
              >
                {sendingEmailTo === selectedUserForActions.userId ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending welcome...
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" /> Send Welcome Email
                  </>
                )}
              </button>
              <button
                onClick={async () => {
                  await handleSendOnboardingEmail(selectedUserForActions.userId, selectedUserForActions.email);
                }}
                disabled={sendingOnboardingEmailTo === selectedUserForActions.userId || selectedUserForActions.isOnboardingEmailSent}
                className={`w-full inline-flex items-center justify-center px-3 py-2 rounded-md text-sm text-white disabled:opacity-70 disabled:cursor-not-allowed ${selectedUserForActions.isOnboardingEmailSent
                  ? 'bg-teams-icon-hover'
                  : 'bg-teams-icon-hover'
                  }`}
              >
                {sendingOnboardingEmailTo === selectedUserForActions.userId ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Sending onboarding...
                  </>
                ) : selectedUserForActions.isOnboardingEmailSent ? (
                  <>
                    <Check className="w-4 h-4 mr-2" /> Mail Sent
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" /> Send Onboarding Email
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  // Close the actions modal but preserve selectedUserForActions so we can pass userId
                  setShowUserActionsModal(false);
                  setShowAnalyticsCardsManager(true);
                }}
                className="w-full inline-flex items-center justify-center px-3 py-2 rounded-md text-sm border border-teams-border hover:bg-teams-hover teams-transition"
              >
                <BarChart className="w-4 h-4 mr-2" /> Manage Analytics Cards
              </button>
            </div>
            <div className="border-t border-teams-border p-3 flex justify-end">
              <button onClick={closeUserActions} className="px-4 py-2 rounded-md border border-teams-border hover:bg-teams-hover teams-transition">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Permissions Popup */}
      {showPermissionsPopup && (
        <div className="fixed inset-0 bg-black/40 dark:bg-black/80 flex items-center justify-center z-50">
          <div className="bg-teams text-teams-foreground rounded-lg shadow-lg w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col border border-teams-border">
            <div className="flex items-center justify-between p-4 border-b border-teams-border text-teams-foreground">
              <h2 className="text-xs font-medium">Permissions for {customer.name}</h2>
              <button
                onClick={handleClosePermissionsPopup}
                className="p-1 rounded-full hover:bg-teams-hover teams-transition text-teams-foreground"
                disabled={isSaving}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col">
              <div className="flex-1 overflow-y-auto p-4">
                {isLoadingFeatures ? (
                  <div className="flex items-center justify-center p-8">
                    <Loader2 className="w-8 h-8 animate-spin text-teams-icon-hover" />
                    <span className="ml-3 text-muted-foreground">Loading features...</span>
                  </div>
                ) : featuresWithViewTypes.length > 0 ? (
                  <div className="space-y-8">

                    {/* View Types Section */}
                    <div>
                      <h3 className="text-xs font-medium mb-3">Feature View Types</h3>
                      <div className="space-y-4">
                        {featuresWithViewTypes.map(({ feature, viewTypes }) => (
                          <div key={feature.id} className="border border-teams-border rounded-md overflow-hidden">
                            <div className="bg-teams-hover p-3 font-medium">{feature.name}</div>
                            {viewTypes.length > 0 ? (
                              <div className="p-3">
                                <table className="w-full">
                                  <thead>
                                    <tr className="border-b border-teams-border">
                                      <th className="text-left py-2 text-sm font-medium text-muted-foreground">Card Name</th>
                                      <th className="text-left py-2 text-sm font-medium text-muted-foreground">View Type</th>
                                      <th className="text-center py-2 text-sm font-medium text-muted-foreground">Assigned</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {viewTypes.map((viewType) => (
                                      <tr key={`${viewType.cardId}-${viewType.cardName}-${viewType.featureId}`} className="border-b border-teams-border hover:bg-teams-hover/50 teams-transition">
                                        <td className="py-2">{viewType.cardName}</td>
                                        <td className="py-2">{viewType.viewTypeName}</td>
                                        <td className="text-center py-2">
                                          <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                              type="checkbox"
                                              className="sr-only peer"
                                              checked={
                                                // Find the matching viewType in editedViewTypes
                                                // If found, use its isAssigned value
                                                // If not found, use the original viewType.isAssigned
                                                (editedViewTypes.find(vt =>
                                                  vt.cardId === viewType.cardId &&
                                                  vt.cardName === viewType.cardName &&
                                                  vt.featureId === viewType.featureId
                                                )?.isAssigned !== undefined)
                                                  ? editedViewTypes.find(vt =>
                                                    vt.cardId === viewType.cardId &&
                                                    vt.cardName === viewType.cardName &&
                                                    vt.featureId === viewType.featureId
                                                  )?.isAssigned
                                                  : viewType.isAssigned
                                              }
                                              onChange={() => handleToggleViewTypeAssignment(viewType)}
                                            />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                                          </label>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ) : (
                              <div className="p-4 text-center text-muted-foreground">
                                No view types available for this feature
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 text-muted-foreground">
                    <Shield className="w-12 h-12 mb-2" />
                    <p>No features assigned to this customer</p>
                  </div>
                )}
              </div>

              {/* Footer with Save and Close buttons */}
              <div className="border-t border-teams-border p-4 flex justify-end space-x-3">
                <button
                  onClick={handleClosePermissionsPopup}
                  className="px-4 py-2 rounded-md border border-teams-border hover:bg-teams-hover teams-transition"
                  disabled={isSaving}
                >
                  Close
                </button>
                <button
                  onClick={handleSaveViewTypeChanges}
                  disabled={isSaving || !editedViewTypes.some(vt => vt.isModified)}
                  className="flex items-center justify-center px-4 py-2 rounded-md border border-teams-primary bg-teams-primary text-white hover:bg-teams-primary/90 disabled:opacity-50 disabled:cursor-not-allowed teams-transition"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>Save Changes</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Metrics Email Modal */}
      {showMetricsEmailModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-semibold">Send Metrics Email</h3>
              <button
                onClick={() => {
                  setShowMetricsEmailModal(false);
                  setEmail('');
                  setEmailError('');
                }}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Recipient Email
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full px-3 py-2 border ${emailError ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-md shadow-sm focus:ring-teams-primary focus:border-teams-primary dark:bg-gray-700 dark:text-white`}
                  placeholder="Enter recipient email"
                  disabled={isSendingEmail}
                />
                {emailError && (
                  <p className="mt-1 text-sm text-red-600 dark:text-red-400">{emailError}</p>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowMetricsEmailModal(false);
                    setEmail('');
                    setEmailError('');
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teams-primary disabled:opacity-50"
                  disabled={isSendingEmail}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSendMetricsEmail}
                  disabled={isSendingEmail || !email}
                  className="px-4 py-2 text-sm font-medium text-white bg-teams-primary border border-transparent rounded-md hover:bg-teams-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teams-primary disabled:opacity-50 flex items-center"
                >
                  {isSendingEmail ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    'Send Email'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

