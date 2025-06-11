import { useState, useEffect, useCallback } from "react";
import { trackEvent } from "@/utils/analytics";
import Masonry from "react-masonry-css";
import {
  ContactApiResponse,
  KeyPersonnelResponse,
  PersonalityInsightsApiResponse,
  PersonalityInsightsResponse,
  Personnel,
} from "@/types";
import { Loader2, User2, X } from "lucide-react";
import ContactHeader from "./ContactHeader";
import { useToast } from "@/hooks/use-toast";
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
import { LinkedInPost } from "@/types/linkedin";
import { SyncLoader } from "react-spinners";

// Interface for Card API response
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

interface ContactViewProps {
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

export default function ContactView({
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
}: ContactViewProps) {
  // State for cards from the /2EAE28A9 API endpoint
  const [contactCards, setContactCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);
  const [showEditContactPopup, setShowEditContactPopup] = useState(false);
  const { toast } = useToast();

  // Handle refresh button click
  const handleRefresh = useCallback(() => {
    if (onRefreshContact) {
      toast({
        description: "Refreshing contact data...",
        variant: "default",
      });
      onRefreshContact(true);
    }
  }, [onRefreshContact, toast]);

  // Load cards from localStorage
  useEffect(() => {
    // Debug the incoming contact data
    console.log("ContactView received contactData:", contactData);
    
    try {
      const storedCards = localStorage.getItem('askViviCards');
      if (storedCards) {
        const cards: Card[] = JSON.parse(storedCards);
        // Filter cards that belong to Contacts feature
        const filteredCards = cards.filter(card => 
          (card.feature && card.feature.name === "Contacts") ||
          (card.name === "Role Play")
        );
        setContactCards(filteredCards);
        console.log('Contact cards loaded:', filteredCards.length);
      }
    } catch (error) {
      console.error('Error loading cards from localStorage:', error);
    }
  }, [contactData]);

  useEffect(() => {
    // Log all relevant state changes
    console.log("ContactView State:", {
      selectedItemName,
      contactData: contactData || "No contact data",
      loading,
      hasData: contactData?.data !== undefined,
      contactCards: contactCards.length,
    });

    // Add null check before logging
    if (contactApiResponseKeyPersonnel) {
      console.log("Key Personnel:", contactApiResponseKeyPersonnel);
    } else {
      console.log("Key Personnel: Not available");
    }

    // Add debug logs for personality insights and LinkedIn posts
    console.log("Personality Insights Data:", personalityInsightsData);
    console.log("LinkedIn Posts Data:", linkedInPostsData);

    // Show loading when we have a selected contact and any of the data is being fetched
    // For contact data, we show loading when it's undefined (still loading) but not when it's null (failed to load)
    const isContactDataLoading =
      selectedItemName !== null && contactData === undefined;

    // For other data types, we only consider them loading if the main contact data is loaded successfully
    // and the specific data type is undefined (not yet loaded) but not null (failed to load)
    const isPersonalityDataLoading =
      selectedItemName !== null &&
      contactData?.data &&
      personalityInsightsData === undefined;

    const isLinkedInDataLoading =
      selectedItemName !== null &&
      contactData?.data &&
      linkedInPostsData === undefined;

    const isKeyPersonnelLoading =
      selectedItemName !== null &&
      contactData?.data &&
      contactApiResponseKeyPersonnel === undefined;

    const shouldShowLoading =
      isContactDataLoading ||
      isPersonalityDataLoading ||
      isLinkedInDataLoading ||
      isKeyPersonnelLoading;
    console.log("Setting loading to:", shouldShowLoading, {
      isContactDataLoading,
      isPersonalityDataLoading,
      isLinkedInDataLoading,
      isKeyPersonnelLoading,
    });

    setLoading(shouldShowLoading);

    // Track contact view if we have a selected contact
    if (selectedItemName) {
      trackEvent("contact_viewed", {
        contact_name: selectedItemName,
        has_data: contactData?.data !== undefined,
        has_key_personnel:
          contactApiResponseKeyPersonnel?.data?.personnel?.length > 0,
        has_personality_insights: !!personalityInsightsData?.data,
        has_linkedin_posts:
          Array.isArray(linkedInPostsData) && linkedInPostsData.length > 0,
        timestamp: new Date().toISOString(),
      });
    }
  }, [
    contactData,
    selectedItemName,
    loading,
    contactApiResponseKeyPersonnel,
    personalityInsightsData,
    linkedInPostsData,
    contactCards.length,
  ]);

  // Add null check before accessing data
  const keyPersonnelData = contactApiResponseKeyPersonnel?.data;
  if (keyPersonnelData) {
    console.log("Key Personnel Data:", keyPersonnelData);
  } else {
    console.log("Key Personnel Data: Not available");
  }

  // Show 'Select a contact' message when no contact is selected
  if (!selectedItemName) {
    return (
      <div
        className={`flex-1 flex flex-col h-full bg-teams overflow-hidden ${
          showContactDetailsPanel ? "w-full" : ""
        }`}
      >
        <ContactHeader
          title="No Contact Selected"
          onToggleDetails={onToggleDetails}
          onToggleContactList={onToggleContactList}
          isContactListCollapsed={isContactListCollapsed}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center p-8">
            <User2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground max-w-md">
              {showContactDetailsPanel
                ? "Chat panel is open. Close it to view contacts."
                : "Select a contact from the list to view their details."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show loading state when fetching data for a selected contact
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
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <SyncLoader color="#4F46E5" size={8} margin={2} />
            <p className="text-teams-foreground">Loading contact data...</p>
          </div>
        </div>
      </div>
    );
  }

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

  // Show error state when data failed to load or LinkedIn data is missing
  // Check if contactData is null, undefined, or doesn't have the expected structure
  // Only show error state if we're sure data failed to load (contactData is null)
  // If contactData is undefined, it means it's still loading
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
        />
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

  // Check if there's a Role Play card with empty GUID and feature name Contacts
  const hasRolePlayCard = contactCards.some(card => 
    card.name === "Role Play"
  );

  // Log the cards and the result of the check
  console.log('Contact Cards:', contactCards);
  console.log('Role Play Card Found:', hasRolePlayCard);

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
      {loading && selectedItemName && (
        <div className="bg-teams-hover text-teams-foreground py-2 px-4 text-sm flex items-center justify-center border-b border-teams-divider">
          <SyncLoader color="#4F46E5" size={10} margin={2} />
          <span className="ml-2">{getLoadingMessage()}</span>
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-4">
        {!contactData || !contactData.data ? (
          <div className="h-full flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <SyncLoader color="#4F46E5" size={10} margin={2} />
              <p className="text-teams-foreground">Loading contact data...</p>
            </div>
          </div>
        ) : (
          <Masonry
            breakpointCols={{ default: 3, 1100: 2, 700: 1 }}
            className="flex w-auto -ml-4"
            columnClassName="pl-4"
          >
            {contactData?.data &&
              [
                // Show ContactBasicInfoCard only if it's in the API response
                contactCards.some(card => card.name === "Basic Information") && 
                  <ContactBasicInfoCard key="basic" data={contactData.data} />,
                  
                // Show ContactInfoCard only if it's in the API response
                contactCards.some(card => card.name === "Contact Information") && 
                  <ContactInfoCard key="info" data={contactData.data} />,
                  
                // Show ContactWorkCard only if it's in the API response
                contactCards.some(card => card.name === "Work Experience") && 
                  <ContactWorkCard key="work" data={contactData.data} />,
                  
                // Show ContactEducationCard only if it's in the API response
                contactCards.some(card => card.name === "Education") && 
                  <ContactEducationCard
                    key="education"
                    data={contactData.data}
                  />,
                  
                // Show ContactLanguagesCard only if it's in the API response
                contactCards.some(card => card.name === "Languages") && 
                  <ContactLanguagesCard
                    key="languages"
                    data={contactData.data}
                  />,
                  
                // Show ContactLocationsCard only if it's in the API response
                contactCards.some(card => card.name === "Locations") && 
                  <ContactLocationsCard
                    key="locations"
                    data={contactData.data}
                  />,
              ].filter(Boolean)}
            {personalityInsightsData &&
              personalityInsightsData.data &&
              [
                // Show ContactPersonalityCard only if it's in the API response
                contactCards.some(card => card.name === "Personality Traits") && 
                  <ContactPersonalityCard
                    key="personality"
                    data={personalityInsightsData.data}
                  />,
                  
                // Show ContactCommunicationCard only if it's in the API response
                contactCards.some(card => card.name === "Communication Style") && 
                  <ContactCommunicationCard
                    key="communication"
                    data={personalityInsightsData.data}
                  />,
                  
                // Show ContactWhatToSayCard only if it's in the API response
                contactCards.some(card => card.name === "What to Say") && 
                  <ContactWhatToSayCard
                    key="what-to-say"
                    data={personalityInsightsData.data}
                  />,
                  
                // Show ContactWhatNotToSayCard only if it's in the API response
                contactCards.some(card => card.name === "What Not to Say") && 
                  <ContactWhatNotToSayCard
                    key="what-not-to-say"
                    data={personalityInsightsData.data}
                  />,
                  
                // Show ContactInterestsCard only if it's in the API response
                contactCards.some(card => card.name === "Interests") && 
                  <ContactInterestsCard
                    key="interests"
                    data={personalityInsightsData.data}
                  />,
                  
                // Show ContactFollowUpActionsCard only if it's in the API response
                contactCards.some(card => card.name === "Follow-up Actions") && 
                  <ContactFollowUpActionsCard
                    key="follow-up-actions"
                    data={personalityInsightsData.data}
                  />,
              ].filter(Boolean)}
            {/* Key Personnel */}
            {keyPersonnelData?.personnel && contactCards.some(card => card.name === "ELT (Executive Leadership Team)") && (
              <KeyPersonnelCard
                key="personnel"
                data={keyPersonnelData.personnel}
                onAddContact={onAddContact}
              />
            )}
            {/* LinkedIn Posts */}
            {linkedInPostsData && contactCards.some(card => card.name === "Recent LinkedIn Posts") && (
              <LinkedInPostsCard
                key="linkedin-posts"
                posts={
                  Array.isArray(linkedInPostsData) ? linkedInPostsData : []
                }
              />
            )}
            {/* Email Personalization */}
            {contactCards.some(card => card.name === "Email Personalization") && (
              <EmailPersonalizationCard
                key="email-personalization"
                contactId={contactData?.data?.id}
              />
            )}
            {/* Past Meetings */}
            {contactData?.data?.email && contactCards.some(card => card.name === "Past Meetings") && (
              <ContactPastMeetingsCard
                key="past-meetings"
                emailId={contactData.data.email}
              />
            )}
          </Masonry>
        )}
      </div>
    </div>
  );
}
