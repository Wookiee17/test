import { Linkedin, Twitter, Globe, Facebook } from "lucide-react";
import { ContactData } from "@/types";
import CardActions from "@/components/ui/CardActions";

interface ContactInfoCardProps {
  data: ContactData;
}

export default function ContactInfoCard({ data }: ContactInfoCardProps) {
  // Filter out additional emails that match the primary email
  const filteredAdditionalEmails = data.email_ids?.filter(
    emailObj => emailObj.email_address.toLowerCase() !== data.email?.toLowerCase()
  );

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Contact Information</h2>
      <div className="space-y-2">
          {data.email && (
            <p className="text-sm">
              <strong>Primary Email:</strong> {data.email}
            </p>
          )}
          {filteredAdditionalEmails && filteredAdditionalEmails.length > 0 && (
            <div className="space-y-1">
              <strong className="text-sm">Additional Emails:</strong>
              {filteredAdditionalEmails.map((email) => (
                <p key={email.id} className="text-sm pl-4">
                  {email.email_address}
                  {email.is_personal && " (Personal)"}
                  {!email.is_active && " (Inactive)"}
                </p>
              ))}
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
