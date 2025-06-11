import React, { useState, useEffect } from "react";
import { SyncLoader } from "react-spinners";
import Masonry from "react-masonry-css";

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

  // Load cards from localStorage
  useEffect(() => {
    // Debug the incoming contact data
    console.log("ContactTabularView received contactData:", contactData);
    
    try {
      const storedCards = localStorage.getItem('askViviCards');
      if (storedCards) {
        const parsedCards = JSON.parse(storedCards);
        // Filter cards for the Contacts feature
        const contactsCards = parsedCards.filter(
          (card: Card) => card.feature.name === "Contacts"
        );
        setContactCards(contactsCards);
      }
    } catch (error) {
      console.error('Error loading cards from localStorage:', error);
    }
  }, [contactData]);

  // Handle refresh button click
  const handleRefresh = () => {
    if (onRefreshContact) {
      setLoading(true);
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

  // Check if contactData is null, which indicates an error
  if (contactData === null) {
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
            <div className="mb-4 text-red-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-12 w-12 mx-auto"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2 text-teams-foreground">
              Error Loading Contact
            </h3>
            <p className="text-teams-foreground-secondary mb-4">
              We couldn't load the contact data. This might be due to network
              issues or the contact may not exist.
            </p>
            <button
              onClick={handleRefresh}
              className="bg-teams-accent text-white px-4 py-2 rounded hover:bg-teams-accent-hover transition-colors"
            >
              Try Again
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
    </div>
  );
}
