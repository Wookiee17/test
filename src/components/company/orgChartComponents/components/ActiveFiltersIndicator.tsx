'use client';

import React from 'react';
import { Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { BuyerRole, PersonaType } from '../types';

interface ActiveFiltersIndicatorProps {
  selectedRole: BuyerRole | null;
  selectedPersona: PersonaType | null;
  className?: string;
}

export function ActiveFiltersIndicator({ 
  selectedRole, 
  selectedPersona, 
  className = "" 
}: ActiveFiltersIndicatorProps) {
  const hasFilters = selectedRole || selectedPersona;
  
  if (!hasFilters) return null;

  return (
    <div className={`flex items-center gap-2 text-sm text-muted-foreground bg-primary/10 border border-primary/20 rounded-lg p-3 ${className}`}>
      <Eye className="w-4 h-4 text-primary" />
      <span className="font-medium">Active Filters:</span>
      {selectedRole && (
        <Badge variant="secondary" className="bg-green-100 text-green-800">
          Role: {selectedRole}
        </Badge>
      )}
      {selectedPersona && (
        <Badge variant="secondary" className="bg-purple-100 text-purple-800">
          Persona: {selectedPersona}
        </Badge>
      )}
      <span className="text-muted-foreground">
        • Non-matching cards are dimmed
      </span>
    </div>
  );
}