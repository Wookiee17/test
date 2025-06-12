import React, { useState, useEffect } from "react";
import { SyncLoader } from "react-spinners";
import Masonry from "react-masonry-css";
import { X, User2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Import components and types
import {
  ContactApiResponse,
  KeyPersonnelResponse,
  PersonalityInsightsApiResponse,
  Personnel,
} from "@/types";
import { LinkedInPost } from "@/types/linkedin";
import ContactHeader from "./ContactHeader";
import ContactBasicInfoCard from "./cards/ContactBasicInfoCard";
import ContactInfoCard from "./cards/ContactInfoCard";
import ContactWorkCard from "./cards/ContactWorkCard";
import ContactEducationCard from "./cards/ContactEducationCard";
import ContactLanguagesCard from "./cards/ContactLanguagesCard";
import ContactLocationsCard from "./cards/ContactLocationsCard";
import ContactPersonalityCard from "./cards/ContactPersonalityCard";
import ContactCommunicationCard from "./cards/ContactCommunicationCard";
import ContactWhatToSayCard from "./cards/ContactWhatToSayCard";
import ContactWhatNotToSayCard from "./cards/ContactWhatNotToSayCard";
import ContactInterestsCard from "./cards/ContactInterestsCard";
import ContactFollowUpActionsCard from "./cards/ContactFollowUpActionsCard";
import EmailPersonalizationCard from "./cards/EmailPersonalizationCard";
import ContactPastMeetingsCard from "./cards/ContactPastMeetingsCard";
import KeyPersonnelCard from "../cards/KeyPersonnelCard";
import LinkedInPostsCard from "./cards/LinkedInPostsCard";
import { AskViviContact } from "../askVivi/AskViviContact";

// Card interfaces for the API response
interface CardFeature {
  id: string;
  name: string;
  moduleId: string;
  description: string;
  first: boolean;
  second: boolean;
  third: boolean;
  fourth: boolean;
  isAdmin: boolean;
  createdDate: string;
  modifiedDate: string;
  isActive: boolean;
  showSequence: number;
  hasSecondaryView: boolean;
  orgId: string;
}

interface CardCustomer {
  id: string;
  orgId: string;
  name: string;
  email: string;
  domain: string;
  phone: string;
  isPaid: boolean;
  isTrial: boolean | null;
  createdDate: string;
  modifiedDate: string;
  isActive: boolean;
}

interface Card {
  id: string;
  name: string;
  description: string;
  featureId: string;
  feature: CardFeature;
  showCounter: boolean;
  showMore: boolean;
  hasActions: boolean;
  showHeader: boolean;
  showFooter: boolean;
  isActive: boolean;
  showSequence: number;
  createdDate: string;
  modifiedDate: string;
  customerId: string;
  customer: CardCustomer;
  orgId: string;
}

// Define tab categories
type TabCategory = 
  | "prospect intelligence"
  | "ask-vivi";

interface ContactTabularViewProps {
  onToggleDetails: () => void;
  selectedItemName: string | null;
  contactData?: ContactApiResponse;
  contactApiResponseKeyPersonnel?: KeyPersonnelResponse;
  personalityInsightsData?: PersonalityInsightsApiResponse;
  linkedInPostsData?: LinkedInPost[];
  onAddContact?: (person: Personnel) => Promise<void>;
  onRefreshContact?: (refreshData: boolean) => void;
  onToggleContactList?: () => void;
  isContactListCollapsed?: boolean;
  showContactDetailsPanel?: boolean;
}

export default function ContactTabularView({
  onToggleDetails,
  selectedItemName,
  contactData,
  personalityInsightsData,
  linkedInPostsData,
  contactApiResponseKeyPersonnel,
  onAddContact,
  onRefreshContact,
  onToggleContactList,
  isContactListCollapsed,
  showContactDetailsPanel,
}: ContactTabularViewProps) {
  // State for cards from localStorage
  const [contactCards, setContactCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabCategory>("prospect intelligence");
  const [showEditContactPopup, setShowEditContactPopup] = useState(false);
  const { toast } = useToast();

  // Load cards from localStorage
  useEffect(() => {
    setLoading(true);
    // Debug the incoming contact data
    console.log("ContactTabularView received contactData:", contactData);
    
    let activeCardsConfig: Card[] = [];
    try {
      const storedCardsRaw = localStorage.getItem('askViviCards');
      if (storedCardsRaw) {
        const parsedCards = JSON.parse(storedCardsRaw) as Card[];
        // Ensure card.feature exists before accessing card.feature.name
        activeCardsConfig = parsedCards.filter(
          (card: Card) => card.feature && card.feature.name === "Contacts"
        );
      }

      if (activeCardsConfig.length === 0) {
        // If no cards from localStorage, or no "Contacts" feature cards found, use a default set.
        const defaultCardNames = [
          "Basic Information", "Contact Information", "Locations", "Interests",
          "Work History", "Education", "Languages", // Assuming these names from typical contact views
          "Personality", "Communication Style", "What To Say", "What Not To Say", // Assuming these
          // Card names derived from imports in ContactTabularView.tsx
          "Key Personnel", 
          "LinkedIn Posts", 
          "Past Meetings", 
          "Follow Up Actions", 
          "Email Personalization"
        ];

        const now = new Date().toISOString();
        activeCardsConfig = defaultCardNames.map((name, index) => ({
          id: `default-${name.toLowerCase().replace(/\s+/g, '-')}-${index}`,
          name: name,
          description: `Default configuration for ${name}`,
          featureId: "default-contacts-feature", // Static placeholder
          feature: { 
            id: "default-contacts-feature", name: "Contacts", moduleId: "contacts", description: "Contacts feature",
            first: false, second: false, third: false, fourth: false, isAdmin: false,
            createdDate: now, modifiedDate: now, isActive: true, showSequence: index, 
            hasSecondaryView: false, orgId: "default-org" // Static placeholder
          },
          showCounter: false, showMore: true, hasActions: false, showHeader: true, showFooter: false,
          isActive: true, showSequence: index, createdDate: now, modifiedDate: now,
          customerId: "default-customer", // Static placeholder
          customer: { 
              id: "default-customer", orgId: "default-org", name: "Default Customer", 
              email: "", domain: "", phone: "", isPaid: false, isTrial: null, 
              createdDate: now, modifiedDate: now, isActive: true
          },
          orgId: "default-org" // Static placeholder
        } as Card)); // Cast to Card, assuming this structure is sufficient for the component's needs
      }
      setContactCards(activeCardsConfig);

    } catch (error) {
      console.error('Error loading or defaulting card configurations:', error);
      // Fallback to an empty array if any error occurs during setup, to prevent crashes
      setContactCards([]); 
    }
    
    // Reset loading state when contactData changes
    setLoading(false);
  }, [contactData]);

  // Handle refresh button click
  const handleRefresh = () => {
    if (onRefreshContact) {
      setLoading(true);
      toast({
        description: "Refreshing contact data...",
        variant: "default",
      });
      onRefreshContact(true);
    }
  };

  // Functions to handle edit contact popup
  const handleOpenEditContact = () => {
    setShowEditContactPopup(true);
  };

  const handleCloseEditContact = () => {
    setShowEditContactPopup(false);
  };
  
  // Function to handle form submission
  const handleSubmitContactEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const firstName = (form.elements.namedItem('firstName') as HTMLInputElement).value;
    const lastName = (form.elements.namedItem('lastName') as HTMLInputElement).value;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value;
    const linkedin = (form.elements.namedItem('linkedin') as HTMLInputElement).value;
    const designation = (form.elements.namedItem('designation') as HTMLInputElement).value;
    
    // Here you would typically save the contact data to the API
    // For now, we'll just close the popup and refresh the data
    handleCloseEditContact();
    
    // Refresh the contact data
    if (onRefreshContact) {
      toast({
        description: "Refreshing contact data...",
        variant: "default",
      });
      onRefreshContact(true);
    }
  };

  // Check if we have key personnel data
  const keyPersonnelData = contactApiResponseKeyPersonnel || null;

  // Check if there's a Role Play card with empty GUID and feature name Contacts
  const hasRolePlayCard = contactCards.some(
    (card) => card.id === "00000000-0000-0000-0000-000000000000" && card.feature.name === "Contacts"
  );

  // Define loading message based on what's being loaded
  const getLoadingMessage = () => {
    // Check if contact data is still loading
    if (contactData === undefined || contactData === null) return "Loading contact data...";

    // If contact data is loaded, check which additional data is loading
    const loadingItems = [];

    if (personalityInsightsData === undefined)
      loadingItems.push("personality insights");
    if (linkedInPostsData === undefined) loadingItems.push("LinkedIn posts");
    if (contactApiResponseKeyPersonnel === undefined)
      loadingItems.push("key personnel");

    if (loadingItems.length === 0) return "Loading additional data...";
    if (loadingItems.length === 1) return `Loading ${loadingItems[0]}...`;
    if (loadingItems.length === 2)
      return `Loading ${loadingItems[0]} and ${loadingItems[1]}...`;

    // If more than 2 items are loading, format as a list with the last item using "and"
    const lastItem = loadingItems.pop();
    return `Loading ${loadingItems.join(", ")} and ${lastItem}...`;
  };

  // Get personal info cards
  const getPersonalInfoCards = () => {
    if (!contactData?.data) return [];

    return [
      // Basic info card
      contactCards.some(card => card.name === "Basic Information") && (
        <ContactBasicInfoCard
          key="basic-info"
          data={contactData.data}
        />
      ),
      
      // Contact info card
      contactCards.some(card => card.name === "Contact Information") && (
        <ContactInfoCard
          key="contact-info"
          data={contactData.data}
        />
      ),
      
      // Locations card
      contactCards.some(card => card.name === "Locations") && (
        <ContactLocationsCard
          key="locations"
          data={contactData.data}
        />
      ),
      
      // Interests card
      personalityInsightsData?.data && contactCards.some(card => card.name === "Interests") && (
        <ContactInterestsCard
          key="interests"
          data={personalityInsightsData.data}
        />
      ),
    ].filter(Boolean);
  };

  // Get professional info cards
  const getProfessionalInfoCards = () => {
    if (!contactData?.data) return [];

    return [
      // Work card
      contactCards.some(card => card.name === "Work Experience") && (
        <ContactWorkCard
          key="work"
          data={contactData.data}
        />
      ),
      
      // Education card
      contactCards.some(card => card.name === "Education") && (
        <ContactEducationCard
          key="education"
          data={contactData.data}
        />
      ),
      
      // Languages card
      contactCards.some(card => card.name === "Languages") && (
        <ContactLanguagesCard
          key="languages"
          data={contactData.data}
        />
      ),
      
      // Key Personnel card
      keyPersonnelData?.data?.personnel && contactCards.some(card => card.name === "ELT (Executive Leadership Team)") && (
        <KeyPersonnelCard
          key="personnel"
          data={keyPersonnelData.data.personnel}
          onAddContact={onAddContact}
        />
      ),
      
      // Past Meetings card
      contactData?.data?.email && contactCards.some(card => card.name === "Past Meetings") && (
        <ContactPastMeetingsCard
          key="past-meetings"
          emailId={contactData.data.email}
        />
      ),
    ].filter(Boolean);
  };

  // Get personality insights cards
  const getPersonalityInsightsCards = () => {
    if (!personalityInsightsData?.data) return [];

    return [
      // Personality traits card
      contactCards.some(card => card.name === "Personality Traits") && (
        <ContactPersonalityCard
          key="personality"
          data={personalityInsightsData.data}
        />
      ),
      
      // Follow-up actions card
      contactCards.some(card => card.name === "Follow-up Actions") && (
        <ContactFollowUpActionsCard
          key="follow-up-actions"
          data={personalityInsightsData.data}
        />
      ),
    ].filter(Boolean);
  };

  // Get communication cards
  const getCommunicationCards = () => {
    if (!personalityInsightsData?.data) return [];

    return [
      // Communication style card
      contactCards.some(card => card.name === "Communication Style") && (
        <ContactCommunicationCard
          key="communication"
          data={personalityInsightsData.data}
        />
      ),
      
      // What to say card
      contactCards.some(card => card.name === "What to Say") && (
        <ContactWhatToSayCard
          key="what-to-say"
          data={personalityInsightsData.data}
        />
      ),
      
      // What not to say card
      contactCards.some(card => card.name === "What Not to Say") && (
        <ContactWhatNotToSayCard
          key="what-not-to-say"
          data={personalityInsightsData.data}
        />
      ),
      
      // Email personalization card
      contactCards.some(card => card.name === "Email Personalization") && (
        <EmailPersonalizationCard
          key="email-personalization"
          contactId={contactData?.data?.id}
        />
      ),
    ].filter(Boolean);
  };

  // Get social media cards
  const getSocialMediaCards = () => {
    return [
      // LinkedIn posts card
      linkedInPostsData && contactCards.some(card => card.name === "Recent LinkedIn Posts") && (
        <LinkedInPostsCard
          key="linkedin-posts"
          posts={Array.isArray(linkedInPostsData) ? linkedInPostsData : []}
        />
      ),
    ].filter(Boolean);
  };

  // Get all cards
  const getAllCards = () => {
    return [
      ...getPersonalInfoCards(),
      ...getProfessionalInfoCards(),
      ...getPersonalityInsightsCards(),
      ...getCommunicationCards(),
      ...getSocialMediaCards(),
    ];
  };

  // Get cards based on active tab
  const getActiveTabCards = () => {
    switch (activeTab) {
      case "prospect intelligence":
        return getAllCards();
      case "ask-vivi":
        return [];
      default:
        return getAllCards();
    }
  };

  // Check if contactData is null and we're not loading
  // Show error only if we're not in loading state
  console.log("contactDAta: ", contactData );
  if (contactData === null) {
    // If we're loading, show loading spinner instead of error
    if (loading) {
      return (
        <div
          className={`flex-1 flex flex-col h-full bg-teams overflow-hidden ${
            showContactDetailsPanel ? "w-full" : ""
          }`}
        >
          <ContactHeader
            title={selectedItemName}
            onToggleDetails={onToggleDetails}
            onRefresh={handleRefresh}
            onToggleContactList={onToggleContactList}
            isContactListCollapsed={isContactListCollapsed}
            showRolePlayIcon={hasRolePlayCard}
          />
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center p-8 max-w-md">
              <div className="mb-4">
                <SyncLoader color="#4F46E5" size={8} margin={2} />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-teams-foreground">
                Loading Contact
              </h3>
              <p className="text-teams-foreground-secondary mb-4">
                Please wait while we load the contact data...
              </p>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div
        className={`flex-1 flex flex-col h-full bg-teams overflow-hidden ${
          showContactDetailsPanel ? "w-full" : ""
        }`}
      >
        <ContactHeader
          title={selectedItemName}
          onToggleDetails={onToggleDetails}
          onRefresh={handleRefresh}
          onToggleContactList={onToggleContactList}
          isContactListCollapsed={isContactListCollapsed}
          showRolePlayIcon={hasRolePlayCard}
        />
        {/* This section was commented out and moved to the main error state */}
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center p-8 flex flex-col items-center">
            <User2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground max-w-md mb-4">
              Add the LinkedIn data to fetch the contact details.
            </p>
            <button
              onClick={handleOpenEditContact}
              className="bg-teams-icon-hover text-white px-4 py-2 rounded-md teams-transition flex items-center justify-center gap-2 text-sm font-medium hover:bg-teams-icon-hover/90 mx-auto"
            >
              Edit Contact
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex-1 flex flex-col h-full bg-teams overflow-hidden ${
        showContactDetailsPanel ? "w-full" : ""
      }`}
    >
      <ContactHeader
        title={selectedItemName}
        onToggleDetails={onToggleDetails}
        onRefresh={handleRefresh}
        onToggleContactList={onToggleContactList}
        isContactListCollapsed={isContactListCollapsed}
        showRolePlayIcon={hasRolePlayCard}
      />
      
      {/* Edit Contact button is now only shown when contactData is null */}

      {/* Tabs with styling similar to CompanyTabularView */}
      <div className="flex px-4 pt-2 bg-teams-background border-b border-teams-divider overflow-x-auto">
        {[
          "prospect intelligence",
          "ask-vivi",
        ]
          .filter(Boolean)
          .map((tab) => (
            <button
              key={tab}
              className={`
              px-6 py-2 font-medium text-sm relative overflow-hidden
              transition-all duration-300 ease-in-out rounded-t-lg
              ${
                activeTab === tab
                  ? "text-white bg-black/80 font-semibold"
                  : "text-teams-foreground hover:text-white hover:bg-black/50"
              }
              focus:outline-none focus:ring-0 mx-1 first:ml-0 last:mr-0
            `}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActiveTab(tab as TabCategory);
              }}
            >
              {/* Tab text with scale animation on active */}
              <span
                className={`
                relative z-10 capitalize block transition-transform duration-200
                ${activeTab === tab ? "transform scale-105" : ""}
              `}
              >
                {tab}
              </span>

              {/* Subtle glow effect for active tab */}
              {activeTab === tab && (
                <span className="absolute inset-0 bg-black/20 opacity-50 animate-pulse-subtle" />
              )}

              {/* Ripple effect on click */}
              <span
                className={`
                absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                w-0 h-0 rounded-full bg-white opacity-20
                ${activeTab === tab ? "animate-ripple" : ""}
              `}
              />
            </button>
          ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div
          className="transition-opacity duration-300 ease-in-out"
          style={{ opacity: loading ? 0.5 : 1 }}
        >
          {loading && (
            <div className="h-full flex items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <SyncLoader color="#4F46E5" size={8} margin={2} />
                <p className="text-teams-foreground">{getLoadingMessage()}</p>
              </div>
            </div>
          )}
          
          {!loading && activeTab === "ask-vivi" ? (
            <div className="w-full h-[calc(100vh-180px)] flex flex-col">
                          <div className="h-full">
                            <AskViviContact
                              contactName={selectedItemName || undefined}
                              contactEmail={contactData?.data?.email || undefined}
                              contactId={contactData?.data?.id || undefined}
                            />
                          </div>
                        </div>
          ) : (
            <div>
              <Masonry
                breakpointCols={{ default: 3, 1100: 2, 700: 1 }}
                className="flex w-auto -ml-4"
                columnClassName="pl-4"
              >
                {getActiveTabCards()}
              </Masonry>
            </div>
          )}
        </div>
      </div>
      
      {/* Edit Contact Popup */}
      {showEditContactPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-teams p-6 rounded-lg shadow-lg w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Edit Contact</h2>
              <button
                onClick={handleCloseEditContact}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form className="space-y-4" onSubmit={handleSubmitContactEdit}>
              <div className="space-y-2">
                <label htmlFor="firstName" className="block text-sm font-medium">
                  First Name
                </label>
                <input
                  type="text"
                  id="firstName"
                  className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground"
                  defaultValue={contactData?.data?.first_name || ''}
                />
              </div>
              
              <div className="space-y-2">
                <label htmlFor="lastName" className="block text-sm font-medium">
                  Last Name
                </label>
                <input
                  type="text"
                  id="lastName"
                  className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground"
                  defaultValue={contactData?.data?.last_name || ''}
                />
              </div>
              
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground"
                  defaultValue={contactData?.data?.email || ''}
                />
              </div>
              
              <div className="space-y-2">
                <label htmlFor="linkedin" className="block text-sm font-medium">
                  LinkedIn URL <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="linkedin"
                  className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground"
                  defaultValue={contactData?.data?.linkedin_url || ''}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <label htmlFor="designation" className="block text-sm font-medium">
                  Designation
                </label>
                <input
                  type="text"
                  id="designation"
                  className="w-full p-2 border border-teams-divider rounded bg-teams-hover text-teams-foreground"
                  defaultValue={contactData?.data?.current_work?.position || ''}
                />
              </div>
              
              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={handleCloseEditContact}
                  className="px-4 py-2 border border-teams-divider rounded-md hover:bg-teams-hover teams-transition text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teams-icon-hover text-white rounded-md teams-transition text-sm font-medium hover:bg-teams-icon-hover/90"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
