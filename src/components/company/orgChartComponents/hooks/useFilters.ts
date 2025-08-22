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
      // Support sentinel 'any' meaning: person has any buyer role assigned
      const selectedRoleStr = (filters.selectedRole as unknown as string) || '';
      const isAnyRole = selectedRoleStr === 'any';
      // Prefer assignment role; fallback to role on person (from API)
      type MaybeApiRole = { role?: BuyerRole };
      const apiRole = (('role' in person) ? (person as unknown as MaybeApiRole).role : undefined);
      const personRole = assignments[person.id]?.role ?? apiRole;
      const matchesRole = isAnyRole ? !!personRole : (!filters.selectedRole || personRole === filters.selectedRole);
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
    const roleStr = (filters.selectedRole as unknown as string) || '';
    const roleActive = !!filters.selectedRole || roleStr === 'any';
    return !!(roleActive || filters.selectedPersona || filters.searchTerm);
  }, []);

  return {
    applyFilters,
    hasActiveFilters
  };
}