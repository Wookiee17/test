import { ContactData, ContactApiResponse } from "@/types";
import { User2 } from "lucide-react";
import { toTitleCase } from "@/lib/utils";
import CardActions from "@/components/ui/CardActions";

interface ContactBasicInfoCardProps {
  data: ContactData | ContactApiResponse;
}

export default function ContactBasicInfoCard({ data }: ContactBasicInfoCardProps) {
  const contactData = 'data' in data ? data.data : data;
  const profilePic = contactData.profile_pic;
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      {/* <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Basic Information</h2> */}
      <div className="flex gap-6 mb-4">
        <div className="flex-shrink-0">
          {profilePic ? (
            <img
              src={profilePic}
              alt={`${toTitleCase(contactData.first_name)} ${toTitleCase(contactData.last_name)}`}
              className="w-20 h-20 rounded-full object-cover border-2 border-teams-border"
            />
          ) : (
            <div className="w-20 h-20 rounded-full border-2 border-teams-border bg-teams-hover flex items-center justify-center">
              <User2 className="w-12 h-12 text-teams-foreground/50" />
            </div>
          )}
        </div>
        <div className="flex-grow space-y-2 pt-2 min-w-0">
          {contactData.display_name && (
            <p className="text-sm">
              {toTitleCase(contactData.display_name)}
            </p>
          )}
          {(contactData.email || contactData.email_ids?.length > 0) && (
            <p className="text-sm">
              {contactData.current_work?.company_name} {contactData.current_work?.position} 
            </p>
          )}
          {/* {data.gender && (
            <p className="text-sm">
              {data.gender}
            </p>
          )}
          {data.birth_year && (
            <p className="text-sm">
              {data.birth_year}
            </p>
          )} */}
        </div>
      </div>
      {(Array.isArray(contactData.bio_key_points) && contactData.bio_key_points.length > 0) ? (
        <div className="border-t border-teams-border pt-4">
          <h3 className="text-sm font-medium mb-2">Bio</h3>
          <ul className="list-disc list-inside space-y-1 text-sm text-teams-foreground">
            {contactData.bio_key_points.map((point, idx) => (
              <li key={idx} className="break-words">{point}</li>
            ))}
          </ul>
        </div>
      ) : (
        contactData.bio && (
          <div className="border-t border-teams-border pt-4">
            <h3 className="text-sm font-medium mb-2">Bio</h3>
            <p className="text-sm text-teams-foreground whitespace-pre-wrap break-words">{contactData.bio}</p>
          </div>
        )
      )}
      <CardActions cardName="Basic Information" />
    </div>
  );
}
