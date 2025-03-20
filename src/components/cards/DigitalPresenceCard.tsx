import React from "react";
import { Globe, Twitter, Linkedin, Facebook, Instagram } from "lucide-react";
import { DigitalPresence } from "@/types";

interface DigitalPresenceCardProps {
  data: DigitalPresence;
}

export default function DigitalPresenceCard({ data }: DigitalPresenceCardProps) {
  if (!data) return null;

  const socialLinks = [
    { name: "Website", icon: Globe, url: data.website },
    { name: "Twitter", icon: Twitter, url: data.twitter },
    { name: "LinkedIn", icon: Linkedin, url: data.linkedin },
    { name: "Facebook", icon: Facebook, url: data.facebook },
    { name: "Instagram", icon: Instagram, url: data.instagram },
  ].filter((link) => link.url);

  if (socialLinks.length === 0) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center text-teams-foreground">
        <Globe className="w-5 h-5 mr-2 text-teams-accent" />
        Digital Presence
      </h2>
      <div className="space-y-3">
        {socialLinks.map((link) => (
          <a
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center text-sm text-teams-foreground hover:text-teams-accent transition-colors"
          >
            <link.icon className="w-4 h-4 mr-2" />
            <span>{link.name}</span>
          </a>
        ))}
      </div>
    </div>
  );
}