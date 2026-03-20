import React from 'react';
import { Linkedin, RefreshCw, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCompanyContacts } from '@/components/company/orgChartComponents/hooks/useCompanyContacts';
import { ContactResponse } from '@/components/company/orgChartComponents/OrgChart';

interface CompanyContactsCardProps {
  domain: string | null;
  onContactClick?: (contact: ContactResponse) => void;
}

const AVATAR_COLORS = [
  'bg-blue-500',
  'bg-emerald-500',
  'bg-violet-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-cyan-500',
  'bg-indigo-500',
  'bg-teal-500',
];

function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function ContactRow({ contact, onClick }: { contact: ContactResponse; onClick?: () => void }) {
  const initial = contact.name?.charAt(0)?.toUpperCase() || '?';
  const avatarColor = getAvatarColor(contact.name || '');

  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3 border-b border-teams-border last:border-b-0 transition-colors",
        onClick ? "cursor-pointer hover:bg-muted/50" : "hover:bg-muted/30"
      )}
      onClick={onClick}
    >
      {/* Avatar */}
      <div
        className={cn(
          'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold',
          avatarColor
        )}
      >
        {initial}
      </div>

      {/* Name + designation */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{contact.name}</p>
        {contact.designation && (
          <p className="text-xs text-muted-foreground truncate">{contact.designation}</p>
        )}
      </div>

      {/* Email */}
      {contact.email && (
        <a
          href={`mailto:${contact.email}`}
          className="text-xs text-muted-foreground hover:text-foreground truncate max-w-[160px] hidden md:block transition-colors"
          title={contact.email}
          onClick={(e) => e.stopPropagation()}
        >
          {contact.email}
        </a>
      )}

      {/* LinkedIn */}
      {contact.linkedin && (
        <a
          href={contact.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-shrink-0 text-muted-foreground hover:text-blue-600 transition-colors"
          title="View on LinkedIn"
          onClick={(e) => e.stopPropagation()}
        >
          <Linkedin className="w-4 h-4" />
        </a>
      )}
    </div>
  );
}

export function CompanyContactsCard({ domain, onContactClick }: CompanyContactsCardProps) {
  // No-domain guard (FR-008)
  if (!domain) return null;

  return <CompanyContactsCardInner domain={domain} onContactClick={onContactClick} />;
}

function CompanyContactsCardInner({ domain, onContactClick }: { domain: string; onContactClick?: (contact: ContactResponse) => void }) {
  const { contacts, isLoading, error, refetch } = useCompanyContacts(domain);

  return (
    <div className="bg-teams-secondary rounded-lg border border-teams-border shadow-md mb-4">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-teams-border">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-semibold text-foreground">Contacts</span>
          {!isLoading && !error && contacts.length > 0 && (
            <span className="text-xs bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-medium">
              {contacts.length}
            </span>
          )}
        </div>
      </div>

      {/* Loading skeleton (FR-005) */}
      {isLoading && (
        <div className="px-4 py-3 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-3 animate-pulse">
              <div className="w-8 h-8 rounded-full bg-muted flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 bg-muted rounded w-1/3" />
                <div className="h-2.5 bg-muted rounded w-1/4" />
              </div>
              <div className="h-2.5 bg-muted rounded w-32 hidden md:block" />
            </div>
          ))}
        </div>
      )}

      {/* Error state (FR-007) */}
      {!isLoading && error && (
        <div className="px-4 py-4 flex items-center gap-3">
          <p className="text-sm text-destructive flex-1">{error}</p>
          <button
            onClick={refetch}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Empty state (FR-006) */}
      {!isLoading && !error && contacts.length === 0 && (
        <div className="px-4 py-8 text-center">
          <Users className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No contacts found</p>
        </div>
      )}

      {/* Contact list (FR-003, FR-004, FR-009) */}
      {!isLoading && !error && contacts.length > 0 && (
        <div className="max-h-72 overflow-y-auto">
          {contacts.map((contact, idx) => (
            <ContactRow
              key={contact.contactId || contact.email || idx}
              contact={contact}
              onClick={onContactClick ? () => onContactClick(contact) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
