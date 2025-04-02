import { useState, useEffect } from "react";
import Masonry from "react-masonry-css";
import { ContactApiResponse, KeyPersonnelResponse, PersonalityInsightsApiResponse, PersonalityInsightsResponse, Personnel } from "@/types";
import { Loader2, User2 } from "lucide-react";
import ContactHeader from "./ContactHeader";
import ContactBasicInfoCard from "./cards/ContactBasicInfoCard";
import ContactInfoCard from "./cards/ContactInfoCard";
import ContactWorkCard from "./cards/ContactWorkCard";
import ContactEducationCard from "./cards/ContactEducationCard";
import ContactLanguagesCard from "./cards/ContactLanguagesCard";
import ContactLocationsCard from "./cards/ContactLocationsCard";
import ContactPersonalityCard from "./cards/ContactPersonalityCard";
import ContactCommunicationCard from "./cards/ContactCommunicationCard";
import ContactInteractionTipsCard from "./cards/ContactInteractionTipsCard";
import KeyPersonnelCard from "../cards/KeyPersonnelCard";

interface ContactViewProps {
  onToggleDetails: () => void;
  selectedItemName: string | null;
  contactData?: ContactApiResponse;
  contactApiResponseKeyPersonnel?: KeyPersonnelResponse;
  personalityInsightsData?: PersonalityInsightsResponse;
  onAddContact?: (person: Personnel) => void;
}

export default function ContactView({ 
  onToggleDetails,
  selectedItemName,
  contactData,
  personalityInsightsData,
  contactApiResponseKeyPersonnel,
  onAddContact
 }: ContactViewProps) {
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState("");

  useEffect(() => {
    // Keep loading true if contactData is undefined (initial load or fetching)
    // Set to false if we have data or explicit null (error)
    setLoading(contactData === undefined || contactData === null);
  }, [contactData]);

  const keyPersonnelData = contactApiResponseKeyPersonnel?.data;
  if (loading) {
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ContactHeader 
          title={!selectedItemName ? "Loading..." : selectedItemName} 
          onToggleDetails={onToggleDetails} 
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-teams-icon-hover" />
            <p className="text-teams-foreground">Loading contact data...</p>
          </div>
        </div>  
      </div>
    );
  }
  //  else if (contactData === null || !contactData?.data) {
  //   return (
  //     <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
  //       <ContactHeader 
  //         title={!selectedItemName ? "No Contact Selected" : selectedItemName} 
  //         onToggleDetails={onToggleDetails} 
  //       />
  //       <div className="flex-1 flex items-center justify-center">
  //         <div className="text-center p-8">
  //           <User2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
  //           <p className="text-muted-foreground max-w-md">
  //             Could not load contact data. The contact may have been deleted or there might be a connection issue.
  //           </p>
  //         </div>
  //       </div>  
  //     </div>
  //   );
  // }

  return (
    <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
      <ContactHeader title={selectedItemName} onToggleDetails={onToggleDetails} />
      {loading && (
        <div className="bg-teams-hover text-teams-foreground py-2 px-4 text-sm flex items-center justify-center border-b border-teams-divider">
          <Loader2 className="w-4 h-4 animate-spin mr-2 text-teams-icon-hover" />
          Fetching additional data...
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="h-full flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-teams-icon-hover" />
              <p className="text-teams-foreground">Loading contact data...</p>
            </div>
          </div>
        ) : (
          <Masonry
            breakpointCols={{ default: 3, 1100: 2, 700: 1 }}
            className="flex w-auto -ml-4"
            columnClassName="pl-4"
          >
            {contactData?.data && [
              <ContactBasicInfoCard key="basic" data={contactData.data} />,
              <ContactInfoCard key="info" data={contactData.data} />,
              <ContactWorkCard key="work" data={contactData.data} />,
              <ContactEducationCard key="education" data={contactData.data} />,
              <ContactLanguagesCard key="languages" data={contactData.data} />,
              <ContactLocationsCard key="locations" data={contactData.data} />
            ].filter(Boolean)}
            {personalityInsightsData && [
              <ContactPersonalityCard key="personality" data={personalityInsightsData} />,
              <ContactCommunicationCard key="communication" data={personalityInsightsData} />,
              <ContactInteractionTipsCard key="interaction" data={personalityInsightsData} />
            ].filter(Boolean)}
            {/* Key Personnel */}
            {keyPersonnelData?.personnel && (
              <KeyPersonnelCard
                key="personnel"
                data={keyPersonnelData.personnel}
                onAddContact={onAddContact}
              />
            )}
          </Masonry>
        )}
      </div>
    </div>
  );
}
