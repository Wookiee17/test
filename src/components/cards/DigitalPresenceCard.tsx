import React from "react";
import { Globe, Linkedin, Facebook, Instagram, Youtube } from "lucide-react";
import { DigitalPresence } from "@/types";
import CardActions from "../ui/CardActions";
import { toast } from "@/components/ui/use-toast";

interface DigitalPresenceCardProps {
  data: DigitalPresence;
}


const XIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

// Custom Wikipedia Icon (Simple Icons official path)
const WikipediaIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M12.09 13.119c-.936 1.932-2.217 4.548-2.853 5.728-.616 1.074-1.127.931-1.532.029-1.406-3.321-4.293-9.144-5.651-12.409-.251-.601-.441-.987-.619-1.139-.181-.15-.554-.24-1.122-.271C.103 5.033 0 4.982 0 4.898v-.455l.052-.045c.924-.005 5.401 0 5.401 0l.051.045v.434c0 .119-.075.176-.225.176l-.564.031c-.485.029-.727.164-.727.436 0 .135.053.33.166.601 1.082 2.646 4.818 10.521 4.818 10.521l.136.046 2.411-4.81-.482-1.067-1.658-3.264s-.318-.654-.428-.872c-.728-1.443-.712-1.518-1.447-1.617-.207-.023-.313-.05-.313-.149v-.468l.06-.045h4.292l.113.037v.451c0 .105-.076.15-.227.15l-.308.047c-.792.061-.661.381-.136 1.422l1.582 3.252 1.758-3.504c.293-.64.233-.801-.3-.852l-.29-.04c-.076-.018-.164-.063-.164-.163v-.451l.06-.045c1.001.01 3.717 0 3.717 0l.06.045v.468c0 .105-.07.154-.21.154-.938.03-1.163.125-1.797 1.205l-1.478 2.935.549 1.199 1.97-3.92c.361-.71.313-.852-.334-.907l-.346-.04c-.112 0-.168-.08-.168-.163v-.451l.068-.045c.8-.004 3.609 0 3.609 0l.06.045v.468c0 .105-.076.16-.218.16-.79.007-1.009.103-1.63 1.089l-2.208 4.483.136.045 2.217-4.408c.261-.54.42-.72-.069-.822l-.385-.076c-.15-.023-.15-.09-.15-.16v-.451l.06-.045c.6-.004 3.598 0 3.598 0l.06.045v.468c0 .105-.075.158-.218.158-.707.03-.921.121-1.461 1.011l-3.162 6.178-.068.119-1.531 2.982c-.51.991-.848 1.08-1.253.23-.654-1.353-1.939-3.945-2.857-5.821z" />
  </svg>
);

// Custom Crunchbase Icon (Simple Icons official path)
const CrunchbaseIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M21.6 0H2.4A2.41 2.41 0 0 0 0 2.4v19.2A2.41 2.41 0 0 0 2.4 24h19.2a2.41 2.41 0 0 0 2.4-2.4V2.4A2.41 2.41 0 0 0 21.6 0zM7.045 14.465A2.11 2.11 0 0 1 4.94 12.36c0-1.163.94-2.105 2.105-2.105a2.11 2.11 0 0 1 2.105 2.105 2.11 2.11 0 0 1-2.105 2.105zm9.345 3.12a4.234 4.234 0 0 1-4.23-4.23c0-2.335 1.895-4.23 4.23-4.23s4.23 1.895 4.23 4.23-1.895 4.23-4.23 4.23zm0-6.345a2.11 2.11 0 0 0-2.115 2.115 2.11 2.11 0 0 0 2.115 2.115 2.11 2.11 0 0 0 2.115-2.115 2.12 2.12 0 0 0-2.115-2.115z" />
  </svg>
);

export default function DigitalPresenceCard({
  data,
}: DigitalPresenceCardProps) {
  if (!data) return null;

  const socialLinks = [
    { name: "Website", icon: Globe, url: data.website },
    { name: "Twitter", icon: XIcon, url: data.twitter },
    { name: "LinkedIn", icon: Linkedin, url: data.linkedin },
    { name: "Facebook", icon: Facebook, url: data.facebook },
    { name: "Instagram", icon: Instagram, url: data.instagram },
    { name: "YouTube", icon: Youtube, url: data.youtube },
    { name: "Wikipedia", icon: WikipediaIcon, url: data.wikipedia },
    { name: "Crunchbase", icon: CrunchbaseIcon, url: data.crunchbaseUrl },
  ].filter((link) => link.url);

  if (socialLinks.length === 0) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        {/* <Globe className="w-5 h-5 mr-2 text-teams-accent" /> */}
        Digital Presence
      </h2>
      <div className="flex items-center gap-4">
        {socialLinks.map((link) => (
          <button
            key={link.name}
            onClick={() => {
              const newWindow = window.open(link.url, 'social_window', 'noopener,noreferrer,width=1024,height=768');
              if (!newWindow) {
                toast({ title: "Popup blocked", description: `Please allow popups for this site to open ${link.name}.` });
              }
            }}
            className="text-teams-link hover:text-teams-link-hover transition-colors"
            title={link.name}
          >
            <link.icon className="w-5 h-5" />
          </button>
        ))}
      </div>
      <CardActions cardName="Digital Presence" />
    </div>
  );
}


