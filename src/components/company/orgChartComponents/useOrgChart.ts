'use client';

import { useState, useMemo, useCallback } from 'react';
import { Person, OrgChartPosition, BuyerRole, PersonaType, ViewMode, PersonAssignment, NewPersonData } from './types';
import { buildHierarchy, buildFilteredHierarchy } from './utils';

export function useOrgChart(initialData: OrgChartPosition[]) {
  const [data, setData] = useState<OrgChartPosition[]>(initialData);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<BuyerRole | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<PersonaType | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('visual');
  const [assignments, setAssignments] = useState<Record<string, PersonAssignment>>({});
  const [showAlumni, setShowAlumni] = useState(false);

  // Build hierarchy data
  const hierarchyData = useMemo(() => {
    console.log('Building hierarchy with data:', data);
    const hierarchy = data.length > 0 ? buildHierarchy(data) : [];
    console.log('Built hierarchy:', hierarchy);
    return hierarchy;
  }, [data]);

  // Build filtered hierarchy for tree view
  const filteredHierarchyData = useMemo(() => {
    const hasActiveFilters = !!(searchTerm || selectedRole || selectedPersona);
    
    if (!hasActiveFilters) {
      // No filters, show all (respecting alumni setting)
      if (showAlumni) {
        return hierarchyData;
      } else {
        return buildHierarchy(data.filter(p => !p.isAlumni));
      }
    }

    // Apply filters to determine matching people
    const matchingPeople = data.filter(person => {
      const matchesSearch = !searchTerm || 
        person.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        person.title.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesRole = !selectedRole || assignments[person.id]?.role === selectedRole;
      const matchesPersona = !selectedPersona || assignments[person.id]?.persona === selectedPersona;
      const matchesAlumniFilter = showAlumni || !person.isAlumni;

      return matchesSearch && matchesRole && matchesPersona && matchesAlumniFilter;
    });

    // Build filtered hierarchy that includes matching people and their organizational paths
    return buildFilteredHierarchy(data, matchingPeople);
  }, [data, searchTerm, selectedRole, selectedPersona, showAlumni, assignments, hierarchyData]);

  // Add new person
  const addPerson = useCallback((personData: OrgChartPosition) => {
    const newPerson: OrgChartPosition = {
      id: `person_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      positionId: Math.max(...data.map(p => p.positionId)) + 1,
      fullName: personData.fullName,
      externalId: personData.externalId,
      isApproved: personData.isApproved,
      isInserted: personData.isInserted,
      title: personData.title,
      linkedInUrl: personData.linkedInUrl,
      managerId: personData.managerId,
      nodeType: 'person',
      isAlumni: false,
      addedDate: new Date().toISOString(),
      children: [],
      level: 0
    };

    setData(prev => [...prev, newPerson]);
  }, [data]);

  // Mark person as alumni
  const markAsAlumni = useCallback((person: Person, notes?: string) => {
    setData(prev => prev.map(p => 
      p.id === person.id 
        ? { 
            ...p, 
            isAlumni: true, 
            alumniDate: new Date().toISOString(),
            alumniNotes: notes 
          }
        : p
    ));
  }, []);

  // Unmark person as alumni
  const unmarkAsAlumni = useCallback((person: OrgChartPosition) => {
    setData(prev => prev.map(p => 
      p.id === person.id 
        ? { 
            ...p, 
            isAlumni: false, 
            alumniDate: undefined,
            alumniNotes: undefined 
          }
        : p
    ));
  }, []);

  // Assignment functions
  const assignRole = useCallback((personId: string, role: BuyerRole) => {
    setAssignments(prev => ({
      ...prev,
      [personId]: {
        ...prev[personId],
        role
      }
    }));
  }, []);

  const identifyPersona = useCallback((personId: string, persona: PersonaType) => {
    setAssignments(prev => ({
      ...prev,
      [personId]: {
        ...prev[personId],
        persona
      }
    }));
  }, []);

  const getPersonRole = useCallback((personId: string): BuyerRole | undefined => {
    return assignments[personId]?.role;
  }, [assignments]);

  const getPersonPersona = useCallback((personId: string): PersonaType | undefined => {
    return assignments[personId]?.persona;
  }, [assignments]);

  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedRole(null);
    setSelectedPersona(null);
  }, []);

  return {
    data,
    searchTerm,
    setSearchTerm,
    selectedRole,
    setSelectedRole,
    selectedPersona,
    setSelectedPersona,
    viewMode,
    setViewMode,
    showAlumni,
    setShowAlumni,
    hierarchyData,
    filteredHierarchyData,
    assignments,
    addPerson,
    markAsAlumni,
    unmarkAsAlumni,
    assignRole,
    identifyPersona,
    getPersonRole,
    getPersonPersona,
    clearFilters
  };
}