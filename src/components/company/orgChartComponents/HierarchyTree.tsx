'use client';

import React, { useState, useRef } from 'react';
import { ChevronDown, ChevronRight, Filter, User, ExternalLink, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BuyerRole, OrgChartPosition, PersonaType } from './types';
import { ContactResponse } from './OrgChart';

interface HierarchyTreeProps {
  data: OrgChartPosition[];
  onPersonClick: (person: OrgChartPosition) => void;
  getPersonRole: (id: string) => BuyerRole | undefined;
  getPersonPersona: (id: string) => PersonaType | undefined;
  highlightRole?: BuyerRole | null;
  highlightPersona?: PersonaType | null;
  isPersonMatching?: (person: OrgChartPosition) => boolean;
  searchTerm?: string;
  focusNodeId?: string | null;
  handleCreateContact?: (
    personId: string,
    personName: string,
    personLinkedinUrl?: string
  ) => Promise<ContactResponse | null>;
}

interface TreeNodeProps {
  node: OrgChartPosition;
  onPersonClick: (person: OrgChartPosition) => void;
  getPersonRole: (id: string) => BuyerRole | undefined;
  getPersonPersona: (id: string) => PersonaType | undefined;
  highlightRole?: BuyerRole | null;
  highlightPersona?: PersonaType | null;
  isExpanded?: boolean;
  onToggle?: () => void;
  isPersonMatching?: (person: OrgChartPosition) => boolean;
  searchTerm?: string;
  isDirectMatch: boolean;
  hasActiveFilters: boolean;
  focusNodeId?: string | null;
  handleCreateContact?: (
    personId: string,
    personName: string,
    personLinkedinUrl?: string
  ) => Promise<ContactResponse | null>;
}

function TreeNode({
  node,
  onPersonClick,
  getPersonRole,
  getPersonPersona,
  highlightRole,
  highlightPersona,
  isExpanded = true,
  onToggle,
  isPersonMatching = () => true,
  searchTerm,
  isDirectMatch = false,
  hasActiveFilters = false,
  focusNodeId,
  handleCreateContact
}: TreeNodeProps) {
  const [expanded, setExpanded] = React.useState(isExpanded);
  const [isNavigating, setIsNavigating] = useState(false);
  // Guard against duplicate navigations (state updates are async)
  const navigatingRef = useRef(false);
  const nodeRef = useRef<HTMLDivElement>(null);

  // Scroll into view when focusNodeId matches
  React.useEffect(() => {
    if (focusNodeId === node.id && nodeRef.current) {
      nodeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Add a temporary highlight effect
      nodeRef.current.classList.add('ring-4', 'ring-blue-400');
      setTimeout(() => {
        if (nodeRef.current) {
          nodeRef.current.classList.remove('ring-4', 'ring-blue-400');
        }
      }, 2000);
    }
  }, [focusNodeId, node.id]);

  const role = getPersonRole(node.id);
  const persona = getPersonPersona(node.id);

  const isHighlighted =
    (highlightRole && role === highlightRole) ||
    (highlightPersona && persona === highlightPersona);

  // Normalize values and determine if badges should render
  const roleValue = typeof role === 'string' ? role.trim() : role;
  const personaValue = typeof persona === 'string' ? persona.trim() : persona;
  const shouldShowRole = !!roleValue && roleValue.toLowerCase() !== 'none';
  const shouldShowPersona = !!personaValue && personaValue.toLowerCase() !== 'none';

  const isAlumni = node.isAlumni || false;
  const hasChildren = node.children && node.children.length > 0;
  const children = hasChildren ? node.children : [];

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded(!expanded);
    onToggle?.();
  };

  const handlePersonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPersonClick(node);
  };

  // Single place to trigger contact navigation safely
  const navigateToContact = async () => {
    if (navigatingRef.current || !handleCreateContact) return;
    navigatingRef.current = true;
    try {
      setIsNavigating(true);
      await handleCreateContact(node.id, node.fullName, node.linkedInUrl);
    } catch (error) {
      console.error('Error navigating to contact:', error);
    } finally {
      setIsNavigating(false);
      navigatingRef.current = false;
    }
  };

  // Determine visual styling based on filtering
  const getNodeStyling = () => {
    if (!hasActiveFilters) {
      // No filters active, normal display
      return '';
    }

    if (isDirectMatch) {
      // This node directly matches the filter/search - highlight it
      return 'ring-2 ring-primary/50 shadow-md bg-primary/10 border-primary';
    }

    // This node doesn't match - dim it significantly
    return 'opacity-30 grayscale';
  };

  const nodeFiltering = getNodeStyling();

  // Use the already defined children array
  const nodeChildren = hasChildren ? node.children : [];

  return (
    <div className="relative" ref={nodeRef}>
      <div
        className={`flex items-center space-x-3 p-3 rounded-lg border transition-all duration-200 cursor-pointer hover:shadow-md bg-card border-border hover:border-primary/50 ${isHighlighted && isDirectMatch ? 'bg-primary/10 border-primary shadow-md' : ''
          } ${isAlumni ? 'opacity-60' : ''
          } ${nodeFiltering}`}
        onClick={handlePersonClick}
      >
        {hasChildren && (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e: React.MouseEvent) => handleToggle(e)}
            className="p-1 h-auto"
          >
            {expanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </Button>
        )}

        <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center text-primary-foreground font-semibold text-sm">
          {node.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold truncate text-foreground flex items-center">
              {highlightSearchTerms(node.fullName || 'Unknown', searchTerm)}
              {node.isAlumniPending && (
                <span
                  className="ml-1 text-xs font-semibold text-muted-foreground"
                  title="Pending alumni approval"
                >
                  #
                </span>
              )}
            </h3>
            {isAlumni && (
              <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-200 text-xs">
                Alum
              </Badge>
            )}
          </div>
          <p className="text-sm truncate text-body text-muted-foreground">
            {highlightSearchTerms(node.title || '', searchTerm)}
          </p>
          <div className="flex items-center space-x-2 mt-1">
            {shouldShowRole && (
              <Badge variant="secondary" className="text-xs">
                {roleValue}
              </Badge>
            )}
            {shouldShowPersona && (
              <Badge variant="outline" className="text-xs">
                {personaValue}
              </Badge>
            )}
          </div>

          <div className="flex items-center space-x-1 mt-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={isNavigating}
              onClick={(e) => {
                e.stopPropagation();
                if (!isNavigating) navigateToContact();
              }}
              className={`p-1 h-auto ${!isDirectMatch ? 'opacity-50' : ''} ${isNavigating ? 'cursor-wait pointer-events-none' : ''}`}
              title="Open in new tab"
            >
              {isNavigating ? (
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              ) : (
                <User className="w-4 h-4 text-muted-foreground hover:text-primary" />
              )}
            </Button>
            {node.linkedInUrl && (
              <Button
                variant="ghost"
                size="sm"
                disabled={isNavigating}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isNavigating) navigateToContact();
                }}
                className={`p-1 h-auto ${!isDirectMatch ? 'opacity-50' : ''} ${isNavigating ? 'cursor-wait pointer-events-none' : ''}`}
                title="Open contact details"
              >
                {isNavigating ? (
                  <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                ) : (
                  <ExternalLink className="w-4 h-4 text-muted-foreground hover:text-primary" />
                )}
              </Button>
            )}
          </div>
        </div>
      </div>

      {expanded && hasChildren && nodeChildren.length > 0 && (
        <div className="ml-8 mt-2 space-y-2 border-l-2 border-border pl-4">
          {nodeChildren.map((child) => {
            const childMatches = isPersonMatching ? isPersonMatching(child) : false;

            return (
              <TreeNode
                key={child.id}
                node={child}
                onPersonClick={onPersonClick}
                getPersonRole={getPersonRole}
                getPersonPersona={getPersonPersona}
                highlightRole={highlightRole}
                highlightPersona={highlightPersona}
                isPersonMatching={isPersonMatching}
                searchTerm={searchTerm}
                isDirectMatch={childMatches}
                hasActiveFilters={hasActiveFilters}
                focusNodeId={focusNodeId}
                handleCreateContact={handleCreateContact}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

// Helper function to highlight search terms in text
function highlightSearchTerms(text: string, searchTerm?: string): React.ReactNode {
  if (!searchTerm || !searchTerm.trim()) {
    return text;
  }

  const terms = searchTerm.trim().split(/\s+/).filter(term => term.length > 0);
  if (terms.length === 0) {
    return text;
  }

  // Create a regex that matches any of the search terms (case-insensitive)
  const regex = new RegExp(`(${terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');

  const parts = text.split(regex);

  return parts.map((part, index) => {
    const isMatch = terms.some(term => part.toLowerCase() === term.toLowerCase());
    return isMatch ? (
      <mark key={index} className="bg-yellow-200 text-yellow-900 px-1 rounded">
        {part}
      </mark>
    ) : (
      part
    );
  });
}

export function HierarchyTree({
  data,
  onPersonClick,
  getPersonRole,
  getPersonPersona,
  highlightRole,
  highlightPersona,
  isPersonMatching = () => true,
  searchTerm,
  focusNodeId,
  handleCreateContact
}: HierarchyTreeProps) {
  const hasActiveFilters = !!(highlightRole || highlightPersona || searchTerm);

  // Ensure data is an array and has items
  const displayData = React.useMemo(() => Array.isArray(data) ? data : [], [data]);

  // Build a map of managerId to direct reports
  const managerMap = React.useMemo(() => {
    const map = new Map<string, OrgChartPosition[]>();
    displayData.forEach(person => {
      if (person.managerId) {
        if (!map.has(person.managerId)) {
          map.set(person.managerId, []);
        }
        map.get(person.managerId)?.push(person);
      }
    });
    return map;
  }, [displayData]);

  // Find root nodes (nodes with no manager or manager not in the data)
  const rootNodes = React.useMemo(() => {
    return displayData.filter(node => {
      // If no managerId, it's a root node
      if (!node.managerId) return true;

      // If managerId exists but manager is not in the data, it's a root node
      return !displayData.some(p => p.id === node.managerId);
    });
  }, [displayData]);

  // If no root nodes found, use the first node as root
  const nodesToRender = React.useMemo(() => {
    return rootNodes.length > 0 ? rootNodes : displayData.slice(0, 1);
  }, [rootNodes, displayData]);

  if (displayData.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Filter className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>No people found in the hierarchy</p>
      </div>
    );
  }



  return (
    <div className="space-y-4">
      {nodesToRender.map((node) => {
        const nodeMatches = isPersonMatching ? isPersonMatching(node) : false;

        return (
          <TreeNode
            key={node.id}
            node={node}
            onPersonClick={onPersonClick}
            getPersonRole={getPersonRole}
            getPersonPersona={getPersonPersona}
            highlightRole={highlightRole}
            highlightPersona={highlightPersona}
            isPersonMatching={isPersonMatching}
            searchTerm={searchTerm}
            isDirectMatch={nodeMatches}
            hasActiveFilters={hasActiveFilters}
            focusNodeId={focusNodeId}
            handleCreateContact={handleCreateContact}
          />
        );
      })}
    </div>
  );
}