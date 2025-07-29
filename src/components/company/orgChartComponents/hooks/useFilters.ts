'use client';

import { useCallback } from 'react';
import { OrgChartPosition, BuyerRole, PersonaType, PersonAssignment } from '../types';

export function useFilters() {
  const applyFilters = useCallback((
    people: OrgChartPosition[],
    filters: {
      selectedRole: BuyerRole | null;
      selectedPersona: PersonaType | null;
      showAlumni: boolean;
    },
    assignments: Record<string, PersonAssignment>
  ): OrgChartPosition[] => {
    return people.filter(person => {
      const matchesRole = !filters.selectedRole || assignments[person.id]?.role === filters.selectedRole;
      const matchesPersona = !filters.selectedPersona || assignments[person.id]?.persona === filters.selectedPersona;
      const matchesAlumniFilter = filters.showAlumni || !person.isAlumni;

      return matchesRole && matchesPersona && matchesAlumniFilter;
    });
  }, []);

  const hasActiveFilters = useCallback((filters: {
    selectedRole: BuyerRole | null;
    selectedPersona: PersonaType | null;
    searchTerm?: string;
  }): boolean => {
    return !!(filters.selectedRole || filters.selectedPersona || filters.searchTerm);
  }, []);

  return {
    applyFilters,
    hasActiveFilters
  };
}