'use client';

import React from 'react';
import { ChevronDown, ChevronRight, Filter } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { HierarchyNode, BuyerRole, PersonaType } from './types';

interface HierarchyTreeProps {
  data: HierarchyNode[];
  onPersonClick: (person: HierarchyNode) => void;
  getPersonRole: (id: string) => BuyerRole | undefined;
  getPersonPersona: (id: string) => PersonaType | undefined;
  highlightRole?: BuyerRole | null;
  highlightPersona?: PersonaType | null;
  isPersonMatching?: (person: HierarchyNode) => boolean;
  searchTerm?: string;
}

interface TreeNodeProps {
  node: HierarchyNode;
  onPersonClick: (person: HierarchyNode) => void;
  getPersonRole: (id: string) => BuyerRole | undefined;
  getPersonPersona: (id: string) => PersonaType | undefined;
  highlightRole?: BuyerRole | null;
  highlightPersona?: PersonaType | null;
  isExpanded?: boolean;
  onToggle?: () => void;
  isPersonMatching?: (person: HierarchyNode) => boolean;
  searchTerm?: string;
  isDirectMatch: boolean;
  hasActiveFilters: boolean;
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
  isPersonMatching,
  searchTerm,
  isDirectMatch,
  hasActiveFilters
}: TreeNodeProps) {
  const [expanded, setExpanded] = React.useState(isExpanded);
  const role = getPersonRole(node.id);
  const persona = getPersonPersona(node.id);
  
  const isHighlighted = 
    (highlightRole && role === highlightRole) ||
    (highlightPersona && persona === highlightPersona);

  const isAlumni = node.isAlumni;

  const handleToggle = () => {
    setExpanded(!expanded);
    onToggle?.();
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

  return (
    <div className="relative">
      <div 
        className={`flex items-center space-x-3 p-3 rounded-lg border transition-all duration-200 cursor-pointer hover:shadow-md bg-card border-border hover:border-primary/50 ${
          isHighlighted && isDirectMatch ? 'bg-primary/10 border-primary shadow-md' : ''
        } ${
          isAlumni ? 'opacity-60' : ''
        } ${nodeFiltering}`}
        onClick={() => onPersonClick(node)}
      >
        {node.children.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleToggle();
            }}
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
            <h3 className="font-semibold truncate text-foreground">
              {highlightSearchTerms(node.fullName, searchTerm)}
            </h3>
            {isAlumni && (
              <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-200 text-xs">
                Alum
              </Badge>
            )}
          </div>
          <p className="text-sm truncate text-body text-muted-foreground">
            {highlightSearchTerms(node.title, searchTerm)}
          </p>
          <div className="flex items-center space-x-2 mt-1">
            {role && (
              <Badge variant="secondary" className="text-xs">
                {role}
              </Badge>
            )}
            {persona && (
              <Badge variant="outline" className="text-xs">
                {persona}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {expanded && node.children.length > 0 && (
        <div className="ml-8 mt-2 space-y-2 border-l-2 border-border pl-4">
          {node.children.map((child) => {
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
  isPersonMatching,
  searchTerm
}: HierarchyTreeProps) {
  const hasActiveFilters = !!(highlightRole || highlightPersona || searchTerm);

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Filter className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>No people found in the hierarchy</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {data.map((node) => {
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
          />
        );
      })}
    </div>
  );
}