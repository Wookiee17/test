import React, { useMemo, useRef, useState } from 'react';
import { Linkedin, RefreshCw, Search, Users, X } from 'lucide-react';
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

function ContactRow({
  contact,
  onClick,
}: {
  contact: ContactResponse;
  onClick?: () => void;
}) {
  const initial = contact.name?.charAt(0)?.toUpperCase() || '?';
  const avatarColor = getAvatarColor(contact.name || '');

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-3 border-b border-teams-border last:border-b-0 transition-colors',
        onClick ? 'cursor-pointer hover:bg-muted/50' : 'hover:bg-muted/30'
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
  if (!domain) return null;
  return <CompanyContactsCardInner domain={domain} onContactClick={onContactClick} />;
}

function CompanyContactsCardInner({
  domain,
  onContactClick,
}: {
  domain: string;
  onContactClick?: (contact: ContactResponse) => void;
}) {
  const { contacts, isLoading, error, refetch } = useCompanyContacts(domain, true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const filteredContacts = useMemo(() => {
    if (!searchTerm.trim()) return contacts;
    const q = searchTerm.toLowerCase();
    return contacts.filter(
      (c) => c.name?.toLowerCase().includes(q) || c.email?.toLowerCase().includes(q) || c.designation?.toLowerCase().includes(q)
    );
  }, [contacts, searchTerm]);

  // Only show the card if API returned contacts (like other cards in Prospecting Intelligence)
  if (!isLoading && contacts.length === 0) return null;

  return (
    <div className="bg-teams-secondary rounded-lg border border-teams-border shadow-md mb-4">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-teams-border">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-semibold text-foreground">My Contacts</span>
        </div>
        <div className="flex items-center gap-2">
          {!isLoading && !error && contacts.length > 0 && (
            <button
              onClick={() => {
                setSearchOpen((prev) => {
                  if (prev) setSearchTerm('');
                  return !prev;
                });
                setTimeout(() => searchRef.current?.focus(), 50);
              }}
              className="p-1 rounded hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-colors"
              title="Search contacts"
            >
              <Search className="w-4 h-4" />
            </button>
          )}
          {!isLoading && !error && contacts.length > 0 && (
            <span className="text-xs bg-muted text-muted-foreground rounded-full px-2 py-0.5 font-medium">
              {filteredContacts.length}
            </span>
          )}
        </div>
      </div>

      {/* Search input */}
      {searchOpen && (
        <div className="px-4 py-2 border-b border-teams-border">
          <div className="flex items-center gap-2 border border-border rounded px-2 py-1.5 bg-background">
            <Search className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <input
              ref={searchRef}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search contacts..."
              className="flex-1 text-xs bg-transparent outline-none text-foreground placeholder:text-muted-foreground min-w-0"
              autoFocus
            />
            {searchTerm && (
              <button
                onClick={() => { setSearchTerm(''); searchRef.current?.focus(); }}
                className="text-muted-foreground hover:text-foreground flex-shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Loading skeleton */}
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

      {/* Error state */}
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

      {/* Empty state */}
      {!isLoading && !error && contacts.length === 0 && (
        <div className="px-4 py-8 text-center">
          <Users className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No contacts found</p>
        </div>
      )}

      {/* No search results */}
      {!isLoading && !error && contacts.length > 0 && filteredContacts.length === 0 && (
        <div className="px-4 py-6 text-center">
          <p className="text-sm text-muted-foreground">No contacts match "{searchTerm}"</p>
        </div>
      )}

      {/* Contact list */}
      {!isLoading && !error && filteredContacts.length > 0 && (
        <div className="max-h-72 overflow-y-auto">
          {filteredContacts.map((contact, idx) => (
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
