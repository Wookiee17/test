import { Linkedin, Twitter, Globe, Facebook, Edit } from "lucide-react";
import { ContactData } from "@/types";
import CardActions from "@/components/ui/CardActions";

interface ContactInfoCardProps {
  data: Partial<ContactData>;
  onEdit?: () => void;
  isEditable?: boolean;
}

export default function ContactInfoCard({ data, onEdit, isEditable = false }: ContactInfoCardProps) {
  // Filter out additional emails that match the primary email
  const filteredAdditionalEmails = data.email_ids?.filter(
    emailObj => emailObj.email_address.toLowerCase() !== data.email?.toLowerCase()
  );

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-semibold text-teams-foreground">Contact Information</h2>
        {isEditable && onEdit && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onEdit();
            }}
            className="p-1 -mr-1 rounded-full text-teams-foreground/60 hover:bg-teams-hover hover:text-teams-foreground transition-colors"
            aria-label="Edit contact"
          >
            <Edit className="w-4 h-4" />
          </button>
        )}
      </div>
      <div className="space-y-3">
        {/* Primary Email */}
        {data.email && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-teams-foreground/80">Email:</span>
            <span className="text-sm text-teams-foreground">{data.email}</span>
          </div>
        )}
        
        {/* Additional Emails */}
        {filteredAdditionalEmails && filteredAdditionalEmails.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-teams-foreground/80">Additional:</span>
              <div className="flex-1 space-y-1">
                {filteredAdditionalEmails.map((email) => (
                  <div key={email.id} className="flex items-center gap-2">
                    <span className="text-sm text-teams-foreground">{email.email_address}</span>
                    {(email.is_personal || !email.is_active) && (
                      <span className="text-xs text-teams-foreground/60">
                        ({[email.is_personal && 'Personal', !email.is_active && 'Inactive'].filter(Boolean).join(', ')})
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
          <div className="flex items-center gap-4 mt-4">
            {data.linkedin_url && (
              <a
                href={data.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teams-link hover:text-teams-link-hover transition-colors"
                title="LinkedIn Profile"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            )}
            {data.current_work?.twitter && (
              <a
                href={data.current_work.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teams-link hover:text-teams-link-hover transition-colors"
                title="Twitter Profile"
              >
                <Twitter className="w-5 h-5" />
              </a>
            )}
            {data.current_work?.domain && (
              <a
                href={`https://${data.current_work.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teams-link hover:text-teams-link-hover transition-colors"
                title="Company Website"
              >
                <Globe className="w-5 h-5" />
              </a>
            )}
            {data.current_work?.facebook && (
              <a
                href={data.current_work.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teams-link hover:text-teams-link-hover transition-colors"
                title="Facebook Profile"
              >
                <Facebook className="w-5 h-5" />
              </a>
            )}
          </div>
        </div>
        <CardActions cardName="Contact Information" />
    </div>
  );
}
