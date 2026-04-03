'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Person, OrgChartPosition, BuyerRole, PersonaType, ViewMode, PersonAssignment, NewPersonData } from './types';
import { buildHierarchy, buildFilteredHierarchy } from './utils';
import { API_BASE_URL, GoLang_Company_Url } from '@/lib/utils';
import { trackEvent } from '@/utils/tracking';
import { toast } from '@/hooks/use-toast';
import { GROUP_FILTERS, matchesGroupFilter } from './utils/groupUtils';


export function useOrgChart(initialData: OrgChartPosition[], mode: 'default' | 'my' | 'buying' = 'default', domain: string = '') {
  // Define state first, then effects
  const [data, setData] = useState<OrgChartPosition[]>(initialData);
  
  
  // Update internal data when initialData changes
  useEffect(() => {
    if (initialData && initialData.length > 0) {
      setData(initialData);
    }
  }, [initialData]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<BuyerRole | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<PersonaType | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('visual');
  const [assignments, setAssignments] = useState<Record<string, PersonAssignment>>({});
  const [showAlumni, setShowAlumni] = useState(false);
  const [showMatchedOnly, setShowMatchedOnly] = useState(false);
  const [selectedGroups, setSelectedGroups] = useState<string[]>(GROUP_FILTERS.map(g => g.name));
  const [isHydrated, setIsHydrated] = useState(false);


  useEffect(() => {
    // Reset to all groups when company (domain) changes
    // GroupFilterMultiSelect will apply user's saved defaults on mount via API
    // Note: mode is intentionally NOT a dependency — switching views within the same company should preserve group selection
    setSelectedGroups(GROUP_FILTERS.map(g => g.name));
    setIsHydrated(true);
  }, [domain]);

  // Build hierarchy data
  const hierarchyData = useMemo(() => {
    console.log('Building hierarchy with data:', data);
    const hierarchy = data.length > 0 ? buildHierarchy(data) : [];
    console.log('Built hierarchy:', hierarchy);
    return hierarchy;
  }, [data]);

  // Update person details (edit flow)
  const updatePerson = useCallback(
    async (
      personId: string,
      personData: NewPersonData,
      domain: string
    ): Promise<OrgChartPosition> => {
      try {
        const clientEnv = getClientEnvironment();
        const cleanedDomain = cleanDomain(domain);

        const payload = {
          id: personId,
          fullName: personData.fullName,
          title: personData.title,
          email: personData.email || '',
          phoneNumber: personData.phoneNumber || '',
          linkedInUrl: personData.linkedInUrl || '',
          managerId: personData.managerId || '',
          notes: personData.notes || ''
        };

        const response = await fetch(
          `${GoLang_Company_Url}/api/v1/21C8FF8C?domain=${encodeURIComponent(cleanedDomain)}&x-client=${clientEnv}`,
          {
            method: 'PATCH',
            headers: {
              accept: 'application/json',
              'Content-Type': 'application/json',
              authToken: localStorage.getItem('authToken') || ''
            },
            body: JSON.stringify(payload)
          }
        );

        if (!response.ok) {
          const errorText = await response.text();
          console.error('API Error Response:', errorText);
          throw new Error(`Failed to update person: ${response.status}`);
        }

        // Update local state to reflect changes
        let updatedPerson: OrgChartPosition | null = null;
        setData(prev => prev.map(p => {
          if (p.id !== personId) return p;
          updatedPerson = {
            ...p,
            fullName: personData.fullName || p.fullName,
            title: personData.title || p.title,
            email: personData.email ?? p.email,
            linkedInUrl: personData.linkedInUrl ?? p.linkedInUrl,
            managerId: personData.managerId ?? p.managerId,
          };
          return updatedPerson;
        }));

        toast({ title: 'Success', description: 'Person updated successfully', variant: 'default' });

        if (!updatedPerson) {
          // Fallback if not found in local state
          updatedPerson = {
            id: personId,
            positionId: 0,
            fullName: personData.fullName,
            title: personData.title,
            email: personData.email,
            linkedInUrl: personData.linkedInUrl,
            managerId: personData.managerId,
            externalId: '',
            isApproved: true,
            isInserted: true,
            nodeType: 'person',
            isAlumni: false,
            addedDate: new Date().toISOString(),
            children: [],
            level: 0,
          };
        }

        return updatedPerson;
      } catch (error) {
        console.error('Error updating person:', error);
        toast({
          title: 'Error',
          description: 'Failed to update person. Please try again.',
          variant: 'destructive',
        });
        throw error;
      }
    },
    []
  );

  // Build filtered hierarchy for tree view
  const filteredHierarchyData = useMemo(() => {
    const hasActiveFilters = !!(searchTerm || selectedRole || selectedPersona || selectedGroups.length < GROUP_FILTERS.length || showMatchedOnly);
    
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

      // Support sentinel 'any' meaning: person has any buyer role assigned
      const selectedRoleStr = (selectedRole as unknown as string) || '';
      const isAnyRole = selectedRoleStr === 'any';
      // Prefer assignment role; fallback to role on person (from API)
      const personRole = assignments[person.id]?.role ?? (('role' in person) ? (person as unknown as { role?: BuyerRole }).role : undefined);
      const matchesRole = isAnyRole ? !!personRole : (!selectedRole || personRole === selectedRole);
      const matchesPersona = !selectedPersona || assignments[person.id]?.persona === selectedPersona;
      const matchesAlumniFilter = showAlumni || !person.isAlumni;
      const matchesMatchedOnly = !showMatchedOnly || (typeof person.externalId === 'string' && person.externalId.trim().length > 0);

      // Group filter: if all groups selected, don't filter; otherwise check if title matches selected groups
      const selectedGroupFilters = GROUP_FILTERS.filter(g => selectedGroups.includes(g.name));
      const personMatchesGroupFilter = selectedGroups.length === GROUP_FILTERS.length ||
        matchesGroupFilter(person.title, selectedGroupFilters);

      return matchesSearch && matchesRole && matchesPersona && matchesAlumniFilter && matchesMatchedOnly && personMatchesGroupFilter;
    });

    // Build filtered hierarchy that includes matching people and their organizational paths
    return buildFilteredHierarchy(data, matchingPeople);
  }, [data, searchTerm, selectedRole, selectedPersona, showAlumni, assignments, hierarchyData, selectedGroups, showMatchedOnly]);

  // Add new person
  const addPerson = useCallback(async (personData: NewPersonData, domain: string) => {
    try {
      // Prepare API call
      const clientEnv = getClientEnvironment();
      const cleanedDomain = cleanDomain(domain);
      
      // Make API call to add the person
      const response = await fetch(
        `${GoLang_Company_Url}/api/v1/87B71232?domain=${encodeURIComponent(cleanedDomain)}&x-client=${clientEnv}`,
        {
          method: 'POST',
          headers: {
            'accept': 'application/json',
            'Content-Type': 'application/json',
            'authToken': localStorage.getItem('authToken') || ''
          },
          body: JSON.stringify({
            fullName: personData.fullName,
            title: personData.title,
            email: personData.email || '',
            phoneNumber: personData.phoneNumber || '',
            linkedInUrl: personData.linkedInUrl || '',
            managerId: personData.managerId || '',
            notes: personData.notes || '',
            manages: personData.manages || []
          })
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`Failed to add person: ${response.status}`);
      }

      // Parse the response
      const result = await response.json();
      console.log('Person added successfully:', result);
      
      // Create a new person object with the response data
      const newPerson: OrgChartPosition = {
        id: result.id || `person_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        positionId: result.positionId || Math.max(...data.map(p => p.positionId), 0) + 1,
        fullName: personData.fullName,
        externalId: result.externalId || '',
        isApproved: true,
        isInserted: true,
        title: personData.title,
        email: personData.email,
        linkedInUrl: personData.linkedInUrl,
        managerId: personData.managerId,
        nodeType: 'person',
        isAlumni: false,
        addedDate: new Date().toISOString(),
        children: [],
        level: 0
      };

      // Update local state
      setData(prev => [...prev, newPerson]);
      
      toast({
        title: 'Success',
        description: 'Person added successfully',
        variant: 'default',
      });
      
      return newPerson;
    } catch (error) {
      console.error('Error adding person:', error);
      toast({
        title: 'Error',
        description: 'Failed to add person. Please try again.',
        variant: 'destructive',
      });
      throw error;
    }
  }, [data]);

  // Helper function to get x-client value based on environment
  const getClientEnvironment = () => {
    const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
    
    if (hostname.includes('localhost') || hostname.includes('develop.')) {
      return 'saleslife-dev';
    } else if (hostname.includes('staging.')) {
      return 'saleslife-staging';
    }
    return 'saleslife'; // production
  };

  // Helper function to clean domain by removing http://, https://, and www.
  const cleanDomain = (domain: string): string => {
    if (!domain) return '';
    // Remove http:// or https://
    let cleaned = domain.replace(/^https?:\/\//i, '');
    // Remove www. if present
    cleaned = cleaned.replace(/^www\./i, '');
    // Remove any trailing slashes
    return cleaned.replace(/\/+$/, '');
  };

  // Make API call to update alumni status
  const updateAlumniStatus = useCallback(async (personId: string, domain: string, isAlumni: boolean, notes?: string) => {
    try {
      const clientEnv = getClientEnvironment();
      const cleanedDomain = cleanDomain(domain);
      // Select endpoint based on current org chart mode
      // Default org chart -> 42E0D05B
      // My org chart -> 234ED39D
      console.log("mode", mode);
      const endpointCode = mode === 'my' ? '234ED39D' : '42E0D05B';
      const response = await fetch(`${GoLang_Company_Url}/api/v1/${endpointCode}?domain=${encodeURIComponent(cleanedDomain)}&x-client=${clientEnv}`, {
        method: 'PATCH',
        headers: {
          'accept': 'application/json',
          'Content-Type': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        },
        body: JSON.stringify({
          id: personId,
          isAlumni,
          notes: notes || ''
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update alumni status');
      }

      return await response.json();
    } catch (error) {
      console.error('Error updating alumni status:', error);
      throw error;
    }
  }, [mode]);

  // Mark person as alumni
  const markAsAlumni = useCallback(async (person: Person,domain: string, notes?: string) => {
    try {
      // First call the API
      await updateAlumniStatus(person.id, domain, true, notes);
      
      // Then update local state
      setData(prevData => {
        // Use initialData as fallback if prevData is empty
        const currentData = prevData.length > 0 ? prevData : initialData;
        console.log('Current data length:', currentData.length);
        console.log('Looking for person ID:', person.id);
        
        const newData = currentData.map(p => 
          p.id === person.id 
            ? { 
                ...p, 
                isAlumni: true,
                alumniDate: new Date().toISOString()
              }
            : p
        );
        
        const updatedPerson = newData.find(p => p.id === person.id);
        console.log('After mark update:', updatedPerson);
        
        if (!updatedPerson) {
          console.error('Person not found in data after update:', person.id);
        }
        
        return newData;
      });

      // Force show alumni
      setShowAlumni(true);
      
      toast({
        title: 'Success',
        description: 'Person marked as alumni',
        variant: 'default',
      });
    } catch (error) {
      // Optionally show error to user
      console.error('Failed to mark as alumni:', error);
      throw error;
    }
  }, [initialData, updateAlumniStatus]);

  // Unmark person as alumni
  const unmarkAsAlumni = useCallback(async (person: Person,domain: string, notes?: string) => {
    try {
      // First call the API
      await updateAlumniStatus(person.id, domain, false, notes);
      
      // Then update local state
      setData(prevData => {
        // Use initialData as fallback if prevData is empty
        const currentData = prevData.length > 0 ? prevData : initialData;
        console.log('Current data length:', currentData.length);
        console.log('Looking for person ID:', person.id);
        
        const newData = currentData.map(p => 
          p.id === person.id 
            ? { 
                ...p, 
                isAlumni: false,
                alumniDate: undefined
              }
            : p
        );
        
        const updatedPerson = newData.find(p => p.id === person.id);
        console.log('After unmark update:', updatedPerson);
        
        if (!updatedPerson) {
          console.error('Person not found in data after update:', person.id);
        }
        
        return newData;
      });
      
      toast({
        title: 'Success',
        description: 'Person unmarked as alumni',
        variant: 'default',
      });
      
    } catch (error) {
      // Optionally show error to user
      console.error('Failed to unmark as alumni:', error);
      throw error;
    }
  }, [initialData, updateAlumniStatus]);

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
    setSelectedGroups(GROUP_FILTERS.map(g => g.name)); // Reset to all groups selected
  }, []);

  return {
    data,
    setData, 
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
    showMatchedOnly,
    setShowMatchedOnly,
    selectedGroups,
    setSelectedGroups,
    hierarchyData,
    filteredHierarchyData,
    assignments,
    addPerson,
    updatePerson,
    markAsAlumni,
    unmarkAsAlumni,
    assignRole,
    identifyPersona,
    getPersonRole,
    getPersonPersona,
    clearFilters
  };
}