import { ContactData } from "@/types";

interface ContactBasicInfoCardProps {
  data: ContactData;
}

export default function ContactBasicInfoCard({ data }: ContactBasicInfoCardProps) {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Basic Information</h2>
      <div className="flex gap-6">
        {data.profile_pic && (
          <div className="flex-shrink-0">
            <img
              src={data.profile_pic}
              alt={`${data.first_name} ${data.last_name}`}
              className="w-24 h-24 rounded-full object-cover border-2 border-teams-border"
            />
          </div>
        )}
        <div className="flex-grow space-y-2 min-w-0">
          {data.display_name && (
            console.log("Bio: ", data),
            <p className="text-sm">
              {data.display_name}
            </p>
          )}
          {(data.email || data.email_ids?.length > 0) && (
            <p className="text-sm">
              {data.current_work.company_name} {data.current_work.position} 
            </p>
          )}
          {data.gender && (
            <p className="text-sm">
              {data.gender}
            </p>
          )}
          {data.birth_year && (
            <p className="text-sm">
              {data.birth_year}
            </p>
          )}
          {data.bio && (
            <div className="mt-4 pt-4 border-t border-teams-border">
              <h3 className="text-sm font-medium mb-2">Bio</h3>
              <p className="text-sm text-teams-foreground whitespace-pre-wrap break-words">{data.bio}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
