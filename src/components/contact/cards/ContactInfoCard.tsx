import { Linkedin, Twitter, Globe, Facebook, Edit, Phone, Mail, ChevronDown, ChevronUp } from "lucide-react";
import { ContactData, CurrentWork } from "@/types";
import CardActions from "@/components/ui/CardActions";
import { useMemo, useState } from "react";

// Function to open URLs without referrer
const openWithoutReferrer = (url: string) => {
  const newWindow = window.open(url, '_blank', 'noreferrer');
  if (newWindow) newWindow.opener = null; // extra security
};



interface ContactInfoCardProps {
  data: Partial<ContactData>;
  onEdit?: () => void;
  isEditable?: boolean;
}

export default function ContactInfoCard({ data, onEdit, isEditable = false }: ContactInfoCardProps) {
  // Filter out additional emails that match the primary email
  const filteredAdditionalEmails = useMemo(
    () =>
      data.email_ids?.filter(
        (emailObj) =>
          emailObj.email_address.toLowerCase() !== data.email?.toLowerCase()
      ) ?? [],
    [data.email_ids, data.email]
  );

  const [showAdditionalEmails, setShowAdditionalEmails] = useState(false);

  // Best-effort extraction of phone from possible data locations (optional fields not in ContactData)
  const phoneFromRoot = (data as (Partial<ContactData> & { phone?: string })).phone;
  const phoneFromWork = (data.current_work as (CurrentWork & { phone?: string }) | undefined)?.phone;
  const phone: string | undefined = phoneFromRoot || phoneFromWork;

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
        {/* Message about adding LinkedIn URL */}
        {!data.linkedin_url && isEditable && (
          <div className="bg-teams-secondary border-l-4 border-teams-border-strong p-4 mb-4 rounded-r">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-teams-accent" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h2a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-teams-foreground">
                  Add a LinkedIn URL to view complete contact details.
                </p>
              </div>
            </div>
          </div>
        )}
        {/* Primary Email */}
        {data.email && (
          <div className="flex items-center gap-2">
            {/* <span className="text-sm font-medium text-teams-foreground/80">Email:</span> */}
            <span className="text-sm text-teams-foreground">{data.email}</span>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const addr = data.email as string;
                const mailto = `mailto:${addr}`;
                
                // Use top-level window location to avoid browser interference
                window.top!.location.href = mailto;
              }}
              className="ml-1 p-1 rounded hover:bg-teams-hover text-teams-link hover:text-teams-link-hover transition-colors"
              title="Open in Mail App"
              aria-label="Open in Mail App"
            >
              <Mail className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Phone Number (if available) */}
        {phone && (
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-teams-foreground/70" />
            <span className="text-sm text-teams-foreground">{phone}</span>
          </div>
        )}
        
        {/* Additional Emails */}
        {filteredAdditionalEmails.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-teams-foreground/80">
                Additional emails ({filteredAdditionalEmails.length})
              </span>
              {filteredAdditionalEmails.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowAdditionalEmails((v) => !v);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-teams-link hover:text-teams-link-hover"
                >
                  {showAdditionalEmails ? (
                    <>
                      Hide <ChevronUp className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      Show <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>

            {!showAdditionalEmails && filteredAdditionalEmails.length > 1 ? (
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-sm text-teams-foreground/90 truncate max-w-[260px] min-w-0">
                  {filteredAdditionalEmails[0]?.email_address}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const addr = filteredAdditionalEmails[0]?.email_address;
                    if (!addr) return;
                    window.top!.location.href = `mailto:${addr}`;
                  }}
                  className="p-1 rounded hover:bg-teams-hover text-teams-link hover:text-teams-link-hover transition-colors"
                  title="Open in Mail App"
                  aria-label="Open in Mail App"
                >
                  <Mail className="w-4 h-4" />
                </button>
                <span className="text-sm text-teams-foreground/60 whitespace-nowrap">
                  {`+${filteredAdditionalEmails.length - 1} more`}
                </span>
              </div>
            ) : (
              <div className="space-y-1">
                {filteredAdditionalEmails.map((email) => (
                  <div key={email.id} className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm text-teams-foreground truncate">
                        {email.email_address}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const addr = email.email_address;
                          window.top!.location.href = `mailto:${addr}`;
                        }}
                        className="p-1 rounded hover:bg-teams-hover text-teams-link hover:text-teams-link-hover transition-colors"
                        title="Open in Mail App"
                        aria-label="Open in Mail App"
                      >
                        <Mail className="w-4 h-4" />
                      </button>
                    </div>
                    {(email.is_personal || !email.is_active) && (
                      <div className="text-xs text-teams-foreground/60">
                        {[email.is_personal && "Personal", !email.is_active && "Inactive"]
                          .filter(Boolean)
                          .join(" • ")}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
          <div className="flex items-center gap-4 mt-4">
            {data.linkedin_url && (
              <button
                onClick={() => openWithoutReferrer(data.linkedin_url!)}
                className="text-teams-link hover:text-teams-link-hover transition-colors"
                title="LinkedIn Profile"
              >
                <Linkedin className="w-5 h-5" />
              </button>
            )}
            {data.current_work?.twitter && (
              <button
                onClick={() => openWithoutReferrer(data.current_work!.twitter!)}
                className="text-teams-link hover:text-teams-link-hover transition-colors"
                title="Twitter Profile"
              >
                <Twitter className="w-5 h-5" />
              </button>
            )}
            {data.current_work?.domain && (
              <button
                onClick={() => openWithoutReferrer(`https://${data.current_work!.domain}`)}
                className="text-teams-link hover:text-teams-link-hover transition-colors"
                title="Company Website"
              >
                <Globe className="w-5 h-5" />
              </button>
            )}
            {data.current_work?.facebook && (
              <button
                onClick={() => openWithoutReferrer(data.current_work!.facebook!)}
                className="text-teams-link hover:text-teams-link-hover transition-colors"
                title="Facebook Profile"
              >
                <Facebook className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
        <CardActions cardName="Contact Information" />
    </div>
  );
}
