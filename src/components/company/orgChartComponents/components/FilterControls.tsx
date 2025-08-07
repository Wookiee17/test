'use client';

import React from 'react';
import { Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BuyerRole, PersonaType } from '../types';

interface FilterControlsProps {
  selectedRole: BuyerRole | null;
  selectedPersona: PersonaType | null;
  showAlumni: boolean;
  onRoleChange: (role: BuyerRole | null) => void;
  onPersonaChange: (persona: PersonaType | null) => void;
  onShowAlumniChange: (show: boolean) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
  className?: string;
}

const BUYER_ROLES: BuyerRole[] = [
  'Decision Maker', 'Influencer', 'Champion', 'Detractor', 'Gatekeeper', 
  'User', 'Economic Buyer', 'Technical Buyer', 'Coach', 'Blocker', 
  'Sponsor', 'Procurement', 'Evaluator', 'End User', 'Initiator', 
  'Approver', 'Recommender'
];

const PERSONA_TYPES: PersonaType[] = ['Target Buyer', 'User Persona'];

export function FilterControls({
  selectedRole,
  selectedPersona,
  showAlumni,
  onRoleChange,
  onPersonaChange,
  onShowAlumniChange,
  onClearFilters,
  hasActiveFilters,
  className = ""
}: FilterControlsProps) {
  return (
    <div className={`flex gap-2 items-center ${className}`}>
      {/* <div className="flex items-center space-x-2">
        <Switch
          id="show-alumni"
          checked={showAlumni}
          onCheckedChange={onShowAlumniChange}
        />
        <Label htmlFor="show-alumni" className="text-sm text-foreground">
          Show Alumni
        </Label>
      </div> */}

      <Select 
        value={selectedRole || 'all'} 
        onValueChange={(value) => onRoleChange(value === 'all' ? null : value as BuyerRole)}
      >
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Filter by buyer role" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Buyer Roles</SelectItem>
          {BUYER_ROLES.map(role => (
            <SelectItem key={role} value={role}>{role}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select 
        value={selectedPersona || 'all'} 
        onValueChange={(value) => onPersonaChange(value === 'all' ? null : value as PersonaType)}
      >
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Filter by persona" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Personas</SelectItem>
          {PERSONA_TYPES.map(persona => (
            <SelectItem key={persona} value={persona}>{persona}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasActiveFilters && (
        <Button variant="outline" onClick={onClearFilters} className="flex items-center gap-2">
          <Filter className="w-4 h-4" />
          Clear Filters
        </Button>
      )}
    </div>
  );
}