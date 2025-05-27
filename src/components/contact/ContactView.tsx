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
import { Loader2, User2 } from "lucide-react";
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
import KeyPersonnelCard from "../cards/KeyPersonnelCard";
import LinkedInPostsCard from "./cards/LinkedInPostsCard";
import { LinkedInPost } from "@/types/linkedin";
import { SyncLoader } from "react-spinners";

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
  const [loading, setLoading] = useState(false);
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

  useEffect(() => {
    // Log all relevant state changes
    console.log("ContactView State:", {
      selectedItemName,
      contactData: contactData || "No contact data",
      loading,
      hasData: contactData?.data !== undefined,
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

  // Show error state when data failed to load
  if (contactData === null || !contactData?.data) {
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
          <div className="text-center p-8">
            <User2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground max-w-md">
              Please add LinkedIn or email to find insights for this contact.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Define loading message based on what's being loaded
  const getLoadingMessage = () => {
    // Check if contact data is still loading
    if (contactData === undefined) return "Loading contact data...";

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
      {loading && selectedItemName && contactData?.data !== undefined && (
        <div className="bg-teams-hover text-teams-foreground py-2 px-4 text-sm flex items-center justify-center border-b border-teams-divider">
          <SyncLoader color="#4F46E5" size={10} margin={2} />
          {getLoadingMessage()}
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-4">
        {!contactData?.data ? (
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
                <ContactBasicInfoCard key="basic" data={contactData.data} />,
                <ContactInfoCard key="info" data={contactData.data} />,
                <ContactWorkCard key="work" data={contactData.data} />,
                <ContactEducationCard
                  key="education"
                  data={contactData.data}
                />,
                <ContactLanguagesCard
                  key="languages"
                  data={contactData.data}
                />,
                <ContactLocationsCard
                  key="locations"
                  data={contactData.data}
                />,
              ].filter(Boolean)}
            {personalityInsightsData &&
              personalityInsightsData.data &&
              [
                <ContactPersonalityCard
                  key="personality"
                  data={personalityInsightsData.data}
                />,
                <ContactCommunicationCard
                  key="communication"
                  data={personalityInsightsData.data}
                />,
                <ContactWhatToSayCard
                  key="what-to-say"
                  data={personalityInsightsData.data}
                />,
                <ContactWhatNotToSayCard
                  key="what-not-to-say"
                  data={personalityInsightsData.data}
                />,
                <ContactInterestsCard
                  key="interests"
                  data={personalityInsightsData.data}
                />,
                <ContactFollowUpActionsCard
                  key="follow-up-actions"
                  data={personalityInsightsData.data}
                />,
              ].filter(Boolean)}
            {/* Key Personnel */}
            {keyPersonnelData?.personnel && (
              <KeyPersonnelCard
                key="personnel"
                data={keyPersonnelData.personnel}
                onAddContact={onAddContact}
              />
            )}
            {/* LinkedIn Posts */}
            {linkedInPostsData && (
              <LinkedInPostsCard
                key="linkedin-posts"
                posts={
                  Array.isArray(linkedInPostsData) ? linkedInPostsData : []
                }
              />
            )}
            {/* Email Personalization */}
            <EmailPersonalizationCard
              key="email-personalization"
              contactId={contactData?.data?.id}
            />
          </Masonry>
        )}
      </div>
    </div>
  );
}
