import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Filter, RefreshCw, Search, Users, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useCompanyContacts } from './hooks/useCompanyContacts';
import { ContactResponse } from './OrgChart';

interface ContactListPanelProps {
  domain: string;
  existingPersonEmails: Set<string>;
  existingPersonExternalIds: Set<string>;
  onContactClick?: (contact: ContactResponse) => void;
  className?: string;
}

export function ContactListPanel({
  domain,
  existingPersonEmails,
  existingPersonExternalIds,
  onContactClick,
  className,
}: ContactListPanelProps) {
  const { contacts, isLoading, error, refetch } = useCompanyContacts(domain);

  // Collapse state — auto-collapse on narrow screens
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return typeof window !== 'undefined' && window.innerWidth < 1024;
  });

  // Search state
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Role filter state
  const [selectedRole, setSelectedRole] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [roleSearch, setRoleSearch] = useState('');

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) setIsCollapsed(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSearch = () => {
    if (showSearch) {
      setShowSearch(false);
      setSearchQuery('');
    } else {
      setShowSearch(true);
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  };

  // Unique roles derived from loaded contacts (sorted, non-empty only)
  const uniqueRoles = useMemo(() => {
    const roles = contacts
      .map((c) => c.designation?.trim())
      .filter((d): d is string => !!d);
    return [...new Set(roles)].sort();
  }, [contacts]);

  // Filtered contacts — intersection of search query and role filter
  const filteredContacts = useMemo(() => {
    let list = contacts;
    if (selectedRole) {
      list = list.filter((c) => c.designation?.trim() === selectedRole);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (c) =>
          c.name?.toLowerCase().includes(q) ||
          c.email?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [contacts, selectedRole, searchQuery]);

  const isInChart = (contact: ContactResponse) => {
    const emailMatch = contact.email && existingPersonEmails.has(contact.email.toLowerCase());
    const idMatch = contact.contactId && existingPersonExternalIds.has(contact.contactId);
    return !!(emailMatch || idMatch);
  };

  return (
    <div
      className={cn(
        'bg-card border border-border rounded-lg shadow-sm w-[314px] select-none',
        className
      )}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-3 py-2 cursor-pointer"
        onClick={() => setIsCollapsed((v) => !v)}
      >
        <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
          <Users className="w-3.5 h-3.5" />
          <span>
            Contacts{!isLoading && filteredContacts.length > 0 ? ` (${filteredContacts.length})` : ''}
          </span>
        </div>

        {/* Right-side action icons */}
        <div className="flex items-center gap-1">
          {/* Role filter — only shown when contacts have designations */}
          {!isLoading && !error && uniqueRoles.length > 0 && (
            <Popover open={filterOpen} onOpenChange={(o) => { setFilterOpen(o); if (!o) setRoleSearch(''); }}>
              <PopoverTrigger asChild>
                <button
                  className="relative p-0.5 rounded hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-colors"
                  onClick={(e) => e.stopPropagation()}
                  title="Filter by role"
                >
                  <Filter className="w-3.5 h-3.5" />
                  {selectedRole && (
                    <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-blue-500" />
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-48 p-1">
                {/* Role search */}
                <div className="flex items-center gap-1 border border-border rounded px-2 py-1 mb-1 bg-background">
                  <Search className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  <input
                    value={roleSearch}
                    onChange={(e) => setRoleSearch(e.target.value)}
                    placeholder="Search roles…"
                    className="flex-1 text-xs bg-transparent outline-none text-foreground placeholder:text-muted-foreground min-w-0"
                  />
                  {roleSearch && (
                    <button onClick={() => setRoleSearch('')} className="text-muted-foreground hover:text-foreground flex-shrink-0">
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
                {/* Role list — max height with scroll */}
                <div className="max-h-36 overflow-y-auto">
                  {(['', ...uniqueRoles] as string[])
                    .filter((role) => !role || role.toLowerCase().includes(roleSearch.toLowerCase()))
                    .map((role) => (
                      <button
                        key={role || '__all__'}
                        onClick={() => { setSelectedRole(role); setFilterOpen(false); setRoleSearch(''); }}
                        className="w-full flex items-center gap-2 px-2 py-1.5 text-xs rounded hover:bg-muted transition-colors text-left"
                      >
                        <span className="w-3 flex-shrink-0">{selectedRole === role ? '✓' : ''}</span>
                        <span className={cn('truncate', !role && 'text-muted-foreground')}>
                          {role || 'All roles'}
                        </span>
                      </button>
                    ))}
                </div>
              </PopoverContent>
            </Popover>
          )}

          {/* Search toggle */}
          <button
            className={cn(
              'p-0.5 rounded hover:bg-muted/60 transition-colors',
              showSearch ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
            onClick={(e) => { e.stopPropagation(); toggleSearch(); }}
            title="Search contacts"
          >
            <Search className="w-3.5 h-3.5" />
          </button>

          {/* Collapse chevron */}
          {isCollapsed ? (
            <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
          )}
        </div>
      </div>

      {/* Search input row */}
      {showSearch && (
        <div className="px-2 pb-2 pt-0">
          <div className="flex items-center gap-1 border border-border rounded px-2 py-1 bg-background">
            <Search className="w-3 h-3 text-muted-foreground flex-shrink-0" />
            <input
              ref={searchInputRef}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search contacts…"
              className="flex-1 text-xs bg-transparent outline-none text-foreground placeholder:text-muted-foreground min-w-0"
            />
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(''); searchInputRef.current?.focus(); }}
                className="text-muted-foreground hover:text-foreground flex-shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Body */}
      {!isCollapsed && (
        <div className="border-t border-border">
          {/* Loading skeleton */}
          {isLoading && (
            <div className="px-3 py-2 space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse space-y-1">
                  <div className="h-3 bg-muted rounded w-3/4" />
                  <div className="h-2.5 bg-muted rounded w-1/2" />
                </div>
              ))}
            </div>
          )}

          {/* Error state */}
          {!isLoading && error && (
            <div className="px-3 py-2 space-y-1.5">
              <p className="text-xs text-destructive">{error}</p>
              <button
                onClick={(e) => { e.stopPropagation(); refetch(); }}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                Retry
              </button>
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !error && filteredContacts.length === 0 && (
            <div className="px-3 py-3 text-center">
              <p className="text-xs text-muted-foreground">
                {contacts.length > 0 ? 'No contacts match' : 'No contacts found'}
              </p>
            </div>
          )}

          {/* Contact rows */}
          {!isLoading && !error && filteredContacts.length > 0 && (
            <div className="max-h-48 overflow-y-auto">
              {filteredContacts.map((contact, idx) => {
                const alreadyInChart = isInChart(contact);
                return (
                  <div
                    key={contact.contactId || contact.email || idx}
                    draggable={!alreadyInChart}
                    onDragStart={(e) => {
                      if (alreadyInChart) { e.preventDefault(); return; }
                      e.dataTransfer.setData('application/json', JSON.stringify(contact));
                      e.dataTransfer.effectAllowed = 'copy';
                      (e.currentTarget as HTMLElement).style.opacity = '0.5';
                    }}
                    onDragEnd={(e) => {
                      (e.currentTarget as HTMLElement).style.opacity = '1';
                    }}
                    onClick={() => onContactClick?.(contact)}
                    className={cn(
                      'px-3 py-2 border-b border-border last:border-b-0 transition-colors',
                      alreadyInChart
                        ? 'opacity-50 cursor-default'
                        : 'cursor-grab hover:bg-muted/50 active:cursor-grabbing'
                    )}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-foreground truncate">
                          {contact.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {contact.email}
                        </p>
                      </div>
                      {alreadyInChart && (
                        <span className="shrink-0 text-[10px] bg-muted text-muted-foreground rounded px-1 py-0.5 mt-0.5">
                          In chart
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
