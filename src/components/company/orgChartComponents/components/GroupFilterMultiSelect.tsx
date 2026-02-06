'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Check, ChevronDown, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { GROUP_FILTERS } from '../utils/groupUtils';
import { API_BASE_URL } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface GroupFilterMultiSelectProps {
  selectedGroups: string[];
  onSelectionChange: (selectedGroups: string[]) => void;
  className?: string;
}

export function GroupFilterMultiSelect({ 
  selectedGroups, 
  onSelectionChange, 
  className = "" 
}: GroupFilterMultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [openUpwards, setOpenUpwards] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const [isSaving, setIsSaving] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Recalculate dropdown position & direction based on viewport space
  useEffect(() => {
    function updateDirection() {
      if (!isOpen) return;
      const btn = triggerRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      // Heuristic: if space below < 300px and space above is greater, open upwards
      const shouldOpenUpwards = spaceBelow < 300 && spaceAbove > spaceBelow;
      setOpenUpwards(shouldOpenUpwards);

      // Compute clamped left and top for fixed dropdown
      const viewportPadding = 8;
      const availableWidth = window.innerWidth - 2 * viewportPadding;
      const computedWidth = Math.min(rect.width, Math.min(availableWidth, 800));
      // Prefer aligning left to trigger's left, but clamp within viewport using computed width
      const desiredLeft = rect.left;
      const clampedLeft = Math.max(
        viewportPadding,
        Math.min(desiredLeft, window.innerWidth - viewportPadding - computedWidth)
      );
      const top = shouldOpenUpwards ? rect.top - viewportPadding : rect.bottom + viewportPadding;
      setDropdownStyle({
        position: 'fixed',
        left: clampedLeft,
        top: shouldOpenUpwards ? undefined : top,
        bottom: shouldOpenUpwards ? window.innerHeight - rect.top + viewportPadding : undefined,
        width: computedWidth,
        zIndex: 50
      });
    }
    updateDirection();
    if (!isOpen) return;
    window.addEventListener('resize', updateDirection);
    window.addEventListener('scroll', updateDirection, true);
    return () => {
      window.removeEventListener('resize', updateDirection);
      window.removeEventListener('scroll', updateDirection, true);
    };
  }, [isOpen]);

  // Fetch default groups on mount and apply to selection
  useEffect(() => {
    const fetchDefaultGroups = async () => {
      try {
        const token = localStorage.getItem('authToken') || '';
        if (!token) return; // silently skip if not signed in
        const res = await fetch(`${API_BASE_URL}/281085C8`, {
          method: 'GET',
          headers: { authToken: token },
        });
        if (!res.ok) return;
        // Try JSON first; if that fails, fallback to text
        let data: unknown;
        const text = await res.text();
        try {
          data = text ? JSON.parse(text) : '';
        } catch {
          data = text;
        }
        // Expected: array of strings, or comma-separated string, or empty string
        if (Array.isArray(data)) {
          const groups = (data as unknown[]).filter((g): g is string => typeof g === 'string');
          // Only update if different to avoid loops
          const currentSet = new Set(selectedGroups);
          const isSame = groups.length === selectedGroups.length && groups.every(g => currentSet.has(g));
          if (!isSame) onSelectionChange(groups);
        } else if (typeof data === 'string') {
          const raw = data.trim();
          if (raw.length > 0) {
            const names = raw.split(',').map((s) => s.trim()).filter(Boolean);
            // Validate against known group names
            const validSet = new Set(GROUP_FILTERS.map(g => g.name));
            const groups = names.filter((n) => validSet.has(n));
            const currentSet = new Set(selectedGroups);
            const isSame = groups.length === selectedGroups.length && groups.every(g => currentSet.has(g));
            if (!isSame) onSelectionChange(groups);
          }
          // if empty string, leave as-is
        }
        // If empty string, leave selection as-is
      } catch {
        // swallow errors to avoid UX disruption
      }
    };
    fetchDefaultGroups();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredGroups = GROUP_FILTERS.filter(group =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleGroupToggle = (groupName: string) => {
    const newSelection = selectedGroups.includes(groupName)
      ? selectedGroups.filter(g => g !== groupName)
      : [...selectedGroups, groupName];
    
    onSelectionChange(newSelection);
  };

  const handleSelectAll = () => {
    onSelectionChange(GROUP_FILTERS.map(g => g.name));
  };

  const handleClearAll = () => {
    onSelectionChange([]);
  };

  const handleSaveDefault = async () => {
    try {
      setIsSaving(true);
      const token = localStorage.getItem('authToken') || '';
      if (!token) {
        toast({ title: 'Not signed in', description: 'No auth token found. Please sign in again.', variant: 'destructive' });
        return;
      }
      const response = await fetch(`${API_BASE_URL}/054E8C8D`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          authToken: token
        },
        body: JSON.stringify({ Groups: selectedGroups }),
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Request failed with status ${response.status}`);
      }
      toast({ title: 'Saved', description: 'Default group filter updated successfully.' });
      // Optionally close dropdown after save
      // setIsOpen(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Could not save default filter.';
      toast({ title: 'Save failed', description: message, variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  const selectedCount = selectedGroups.length;
  const totalCount = GROUP_FILTERS.length;
  const isAllSelected = selectedCount === totalCount;
  const isNoneSelected = selectedCount === 0;

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full sm:w-44 md:w-56 justify-between text-left font-normal h-9 text-sm"
        ref={triggerRef}
      >
        <div className="flex items-center gap-1.5">
          <Filter className="w-4 h-4" />
          <span className="truncate">
            {isAllSelected ? 'All Groups' : 
             isNoneSelected ? 'No Groups Selected' :
             `${selectedCount} of ${totalCount} Groups`}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </Button>

      {isOpen && (
        <div
          className={`bg-card border border-border rounded-lg shadow-lg max-h-[70vh] overflow-auto w-auto overflow-x-auto`}
          style={dropdownStyle}
        >
          {/* Header with search and actions */}
          <div className="p-3 border-b border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-foreground">Select Groups</span>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSelectAll}
                  className="h-6 px-2 text-xs"
                >
                  All
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearAll}
                  className="h-6 px-2 text-xs"
                >
                  None
                </Button>
              </div>
            </div>
            
            <div className="relative">
              <input
                type="text"
                placeholder="Search groups..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-1 text-xs border border-border rounded bg-input text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              {searchTerm && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-5 w-5 p-0"
                >
                  <X className="w-3 h-3" />
                </Button>
              )}
            </div>
          </div>

          {/* Group list */}
          <div className="max-h-64 overflow-y-auto">
            {filteredGroups.length === 0 ? (
              <div className="p-3 text-center text-sm text-muted-foreground">
                No groups found matching "{searchTerm}"
              </div>
            ) : (
              <div className="p-1">
                {filteredGroups.map((group) => {
                  const isSelected = selectedGroups.includes(group.name);
                  
                  return (
                    <div
                      key={group.name}
                      className="flex items-start space-x-2 p-2 rounded hover:bg-muted/50 cursor-pointer"
                      onClick={() => handleGroupToggle(group.name)}
                    >
                      <Checkbox
                        checked={isSelected}
                        onChange={() => handleGroupToggle(group.name)}
                        className="mt-0.5"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-foreground">
                            {group.name}
                          </span>
                          {isSelected && (
                            <Check className="w-3 h-3 text-primary" />
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {group.specificTitles.slice(0, 3).join(', ')}
                          {group.specificTitles.length > 3 && ` +${group.specificTitles.length - 3} more`}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer with selection summary and save button */}
          <div className="p-3 border-t border-border bg-muted/30">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs text-muted-foreground">
                <span>{selectedCount} of {totalCount} groups selected</span>
                {/* {selectedCount > 0 && selectedCount < totalCount && (
                  <Badge variant="secondary" className="ml-2 text-xs">Filtered</Badge>
                )} */}
              </div>
              <Button
                size="sm"
                onClick={handleSaveDefault}
                disabled={isSaving}
                className="h-7 px-3 bg-teams-icon-hover text-primary-foreground hover:bg-teams-icon-hover/90"
                title="Save as default filter"
              >
                {isSaving ? 'Saving...' : 'Save as default'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
