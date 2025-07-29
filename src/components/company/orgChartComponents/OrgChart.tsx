'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { PersonCard } from './PersonCard';
import { HierarchyTree } from './HierarchyTree';
import { VisualOrgChart } from './VisualOrgChart';
import { PersonaModal } from './PersonaModal';
import { RoleAssignmentModal } from './RoleAssignmentModal';
import { AddPersonModal } from './AddPersonModal';
import { AlumniModal } from './AlumniModal';
import { useOrgChart } from './useOrgChart';
// Import hooks first
import { useSearch, useFilters } from './hooks';
import { 
  SearchBar, 
  FilterControls, 
  ViewModeSelector, 
  StatsCards, 
  SearchResultsSummary,
  ActiveFiltersIndicator,
  EmptyState,
  ActionButtons,
  PersonDetailsModal
} from './components';
import { BuyerRole, PersonaType, OrgChartPosition } from './types';

// Helper function
const getSearchSummary = (term: string, count: number) => {
  return term ? `Found ${count} ${count === 1 ? 'result' : 'results'} for "${term}"` : '';
};

interface OrgChartProps {
  domain: string;
  className?: string;
}

export function OrgChart({ domain = '', className = '' }: OrgChartProps) {
    // State hooks - all state must be declared at the top
  const [isLoading, setIsLoading] = useState<boolean>(!domain.length);
  const [error, setError] = useState<string | null>(null);
  const [orgData, setOrgData] = useState<OrgChartPosition[]>([]);
  const [rootNodes, setRootNodes] = useState<OrgChartPosition[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<BuyerRole | null>(null);
  const [selectedPersona, setSelectedPersona] = useState<PersonaType | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<OrgChartPosition | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPersonaModal, setShowPersonaModal] = useState(false);
  const [showAddPersonModal, setShowAddPersonModal] = useState(false);
  const [showAlumniModal, setShowAlumniModal] = useState(false);
  
  // Initialize hooks at the top level
  const { searchAndSortPeople } = useSearch();
  const { hasActiveFilters, applyFilters } = useFilters();
  
  // Filter and search logic - memoized to prevent unnecessary recalculations
  const filteredPeople = useMemo(() => {
    if (!orgData.length) return [];
    
    let result = [...orgData]; // Create a copy to avoid mutating the original array
    
    // Apply search if there's a search term
    if (searchTerm) {
      result = searchAndSortPeople(result, searchTerm);
    }
    
    // Create filter options
    const filterOptions = {
      selectedRole: selectedRole as BuyerRole | null,
      selectedPersona: selectedPersona as PersonaType | null,
      showAlumni: true // or get this from state if needed
    };
    
    // Apply filters with proper type casting
    const filtered = applyFilters(result, filterOptions, {});
    
    return hasActiveFilters ? filtered : result;
  }, [orgData, searchTerm, searchAndSortPeople, applyFilters, selectedRole, selectedPersona, hasActiveFilters]);
  
  // Memoized values - after all state declarations
  const activeFilters = useMemo(
    () => hasActiveFilters({ 
      searchTerm, 
      selectedRole: selectedRole as BuyerRole | null, 
      selectedPersona: selectedPersona as PersonaType | null 
    }), 
    [searchTerm, selectedRole, selectedPersona, hasActiveFilters]
  );
  
  const searchSummary = useMemo(
    () => getSearchSummary(searchTerm, filteredPeople.length),
    [searchTerm, filteredPeople.length]
  );

  useEffect(() => {
    // Only fetch if no initial data is provided
    if (domain) {
      const fetchOrgChartData = async () => {
        try {
          setIsLoading(true);
          setError(null);
                    
          const response = await fetch(
            `https://saleslife-stock-data-811039469089.europe-north1.run.app/api/v2/orgchart/v2?domain=${domain}`,
            {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                authToken: localStorage.getItem('authToken') || '',
                // Add any required authentication headers here
              },
            }
          );
          
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          
          const result = await response.json();
          console.log('API Response:', result);
          
          // Transform the flat API response into hierarchical structure
          const flatData = result.data || result;
          console.log('Flat data extracted:', flatData.length, 'items');
          
          // Convert flat data to OrgChartPosition format with children arrays
          const transformedData: OrgChartPosition[] = flatData.map((item: {
            id: string;
            positionId: number;
            fullName: string;
            title: string;
            linkedInUrl?: string;
            managerId?: string;
            nodeType: string;
            isAlumni?: boolean;
            addedDate?: string;
            alumniDate?: string;
          }) => ({
            id: item.id,
            positionId: item.positionId,
            fullName: item.fullName,
            title: item.title,
            linkedInUrl: item.linkedInUrl,
            managerId: item.managerId || '',
            nodeType: item.nodeType,
            children: [], // Will be populated by buildHierarchy
            level: 0, // Will be set by buildHierarchy
            isAlumni: item.isAlumni || false,
            addedDate: item.addedDate,
            alumniDate: item.alumniDate
          }));
          
          // Build hierarchical structure directly here
          console.log('Transformed data:', transformedData.length, 'items');
          
          // Create a map for quick lookups
          const personMap = new Map<string, OrgChartPosition>();
          transformedData.forEach(person => {
            personMap.set(person.id, { ...person, children: [], level: 0 });
          });
          
          // Build parent-child relationships
          const rootNodes: OrgChartPosition[] = [];
          transformedData.forEach(person => {
            const node = personMap.get(person.id);
            if (!node) return;
            
            if (person.managerId && person.managerId !== '') {
              const manager = personMap.get(person.managerId);
              if (manager) {
                manager.children.push(node);
                node.level = (manager.level || 0) + 1;
              } else {
                // If manager not found but specified, add to root
                rootNodes.push(node);
              }
            } else {
              // No manager specified - this is a CEO/root node
              rootNodes.push(node);
            }
          });
          
          console.log(`Built hierarchy with ${rootNodes.length} root nodes`);
          setOrgData(Array.from(personMap.values()));
          // Also store root nodes for direct hierarchy access
          setRootNodes(rootNodes);
        } catch (err) {
          console.error('Error fetching org chart data:', err);
          setError('Failed to load organization chart. Please try again later.');
        } finally {
          setIsLoading(false);
        }
      };
      
      fetchOrgChartData();
    }
  }, [domain]);
  // Get all the data and state from useOrgChart
  const {
    data: currentData,
    viewMode,
    setViewMode,
    showAlumni,
    setShowAlumni,
    hierarchyData,
    filteredHierarchyData,
    data: allPeople, // This is the flat list of all people
    addPerson,
    markAsAlumni,
    unmarkAsAlumni,
    assignRole,
    identifyPersona,
    clearFilters,
    getPersonRole,
    getPersonPersona,
    assignments
  } = useOrgChart(orgData);
  
  // Ensure we have hierarchical data to display
  const displayData = useMemo(() => {
    if (viewMode === 'visual') {
      // First check if we have rootNodes from our own hierarchy building
      if (rootNodes && rootNodes.length > 0) {
        console.log('Using directly built hierarchy with root nodes:', rootNodes.length);
        return rootNodes;
      }
      
      // Fallback to filtered hierarchy from useOrgChart
      const hasActiveFilters = searchTerm || selectedRole || selectedPersona;
      console.log('Using hierarchy data:', hasActiveFilters ? 'filtered' : 'complete', 
        hasActiveFilters ? filteredHierarchyData : hierarchyData);
      
      return hasActiveFilters ? filteredHierarchyData : hierarchyData;
    }
    return [];
  }, [viewMode, searchTerm, selectedRole, selectedPersona, filteredHierarchyData, hierarchyData, rootNodes]);



  // Apply filters first, then search and sort
  // Use allPeople instead of currentData for filtering
  const filteredByFilters = useMemo(() => {
    return applyFilters(allPeople, { selectedRole, selectedPersona, showAlumni }, assignments);
  }, [allPeople, selectedRole, selectedPersona, showAlumni, assignments, applyFilters]);

  // Check if person matches current search/filters
  const isPersonMatching = useCallback((person: OrgChartPosition): boolean => {
    return filteredPeople.some(p => p.id === person.id);
  }, [filteredPeople]);

  const handlePersonClick = useCallback((person: OrgChartPosition) => {
    setSelectedPerson(person);
  }, []);

  const handleRoleAssign = useCallback((person: OrgChartPosition, role: BuyerRole) => {
    assignRole(person.id, role);
    setShowRoleModal(false);
    setSelectedPerson(null);
  }, [assignRole]);

  const handlePersonaIdentify = useCallback((person: OrgChartPosition, persona: PersonaType) => {
    identifyPersona(person.id, persona);
    setShowPersonaModal(false);
    setSelectedPerson(null);
  }, [identifyPersona]);

  const handleMarkAlumni = useCallback((person: OrgChartPosition, notes?: string) => {
    markAsAlumni(person, notes);
    setShowAlumniModal(false);
    setSelectedPerson(null);
  }, [markAsAlumni]);

  const handleUnmarkAlumni = useCallback((person: OrgChartPosition) => {
    unmarkAsAlumni(person);
    setShowAlumniModal(false);
    setSelectedPerson(null);
  }, [unmarkAsAlumni]);

  const clearSearch = useCallback(() => {
    setSearchTerm('');
  }, [setSearchTerm]);

  const stats = useMemo(() => {
    const total = currentData.length;
    const active = currentData.filter(p => !p.isAlumni).length;
    const alumni = currentData.filter(p => p.isAlumni).length;
    const withRoles = currentData.filter(p => getPersonRole(p.id)).length;
    const withPersonas = currentData.filter(p => getPersonPersona(p.id)).length;
    return { total, active, alumni, withRoles, withPersonas };
  }, [currentData, getPersonRole, getPersonPersona]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }



  if (error) {
    return (
      <div className="p-4 text-center text-red-500">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className={`w-full space-y-6 bg-teams shadow-md mb-3`}>
      {/* Header */}
      <div className="flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <div>
            {/* <h1 className="text-3xl font-bold text-foreground">Organization Chart</h1> */}
            {/* <p className="text-muted-foreground mt-1 text-body">
              Explore the organizational hierarchy and assign buyer roles & personas
            </p> */}
          </div>
          <div className="flex items-center space-x-4">
            <ActionButtons onAddPerson={() => setShowAddPersonModal(true)} />
            <ViewModeSelector viewMode={viewMode} onViewModeChange={setViewMode} />
          </div>
        </div>

        {/* Stats */}
        {/* <StatsCards stats={stats} /> */}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 p-4 bg-muted/50 rounded-lg border">
        <SearchBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onClearSearch={clearSearch}
          placeholder="Search by name or job title (e.g., 'Sarah Marketing' for best matches)..."
          className="flex-1"
        />
        
        {/* <FilterControls
          selectedRole={selectedRole}
          selectedPersona={selectedPersona}
          showAlumni={showAlumni}
          onRoleChange={setSelectedRole}
          onPersonaChange={setSelectedPersona}
          onShowAlumniChange={setShowAlumni}
          onClearFilters={clearFilters}
          hasActiveFilters={!!(selectedRole || selectedPersona)}
        /> */}
      </div>

      {/* Search Results Summary */}
      {searchSummary && (
        <SearchResultsSummary
          searchTerm={searchTerm}
          resultCount={filteredPeople.length}
          totalCount={currentData?.length || 0}
        />
      )}

      {/* Active Filters Indicator */}
      <ActiveFiltersIndicator
        selectedRole={selectedRole}
        selectedPersona={selectedPersona}
      />

      {/* Content */}
      <div className="min-h-[600px]">
        {viewMode === 'visual' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground ">Visual Organization Chart</h2>
              <div className="text-sm text-muted-foreground">
                {filteredPeople.length} of {orgData.length} people {activeFilters ? 'match filters' : 'shown'}
              </div>
            </div>
            <div className="border rounded-lg bg-card">
              <VisualOrgChart
                data={displayData}
                onPersonClick={handlePersonClick}
                getPersonRole={(id: string) => (assignments[id]?.role)}
                getPersonPersona={(id: string) => (assignments[id]?.persona)}
                highlightRole={selectedRole}
                highlightPersona={selectedPersona}
                isPersonMatching={isPersonMatching}
                startCollapsed={false} // Start with all nodes collapsed by default
              />
            </div>
          </div>
        ) : viewMode === 'hierarchy' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">Organizational Hierarchy</h2>
              <div className="text-sm text-muted-foreground">
                {filteredPeople.length} of {allPeople.length} people {activeFilters ? 'match filters' : 'shown'}
                {activeFilters && ' • Tree shows matching nodes and their organizational paths'}
              </div>
            </div>
            <HierarchyTree
              data={filteredHierarchyData}
              onPersonClick={handlePersonClick}
              getPersonRole={getPersonRole}
              getPersonPersona={getPersonPersona}
              highlightRole={selectedRole}
              highlightPersona={selectedPersona}
              isPersonMatching={isPersonMatching}
              searchTerm={searchTerm}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">Team Grid View</h2>
              <div className="text-sm text-muted-foreground">
                {filteredPeople.length} of {orgData.length} people {activeFilters ? 'match filters' : 'shown'}
                {searchTerm && ' • Sorted by relevance'}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredPeople.map((person) => (
                <PersonCard
                  key={person.id}
                  person={person}
                  role={getPersonRole(person.id)}
                  persona={getPersonPersona(person.id)}
                  onClick={() => handlePersonClick(person)}
                  isHighlighted={
                    (selectedRole && getPersonRole(person.id) === selectedRole) ||
                    (selectedPersona && getPersonPersona(person.id) === selectedPersona) ||
                    false
                  }
                  isMatching={true}
                />
              ))}
            </div>
          </div>
        )}

        {filteredPeople.length === 0 && activeFilters && (
          <EmptyState
            hasSearchTerm={!!searchTerm}
            searchTerm={searchTerm}
            onClearSearch={searchTerm ? clearSearch : undefined}
            onClearFilters={clearFilters}
          />
        )}
      </div>

      {/* Modals */}
      <AddPersonModal
        isOpen={showAddPersonModal}
        onClose={() => setShowAddPersonModal(false)}
        people={currentData}
        onAddPerson={addPerson}
      />

      <AlumniModal
        isOpen={showAlumniModal}
        onClose={() => setShowAlumniModal(false)}
        person={selectedPerson}
        onMarkAlumni={handleMarkAlumni}
        onUnmarkAlumni={handleUnmarkAlumni}
      />

      <RoleAssignmentModal
        isOpen={showRoleModal}
        onClose={() => setShowRoleModal(false)}
        person={selectedPerson}
        onAssign={handleRoleAssign}
      />

      <PersonaModal
        isOpen={showPersonaModal}
        onClose={() => setShowPersonaModal(false)}
        person={selectedPerson}
        onIdentify={handlePersonaIdentify}
      />

      <PersonDetailsModal
        person={selectedPerson}
        isOpen={!!selectedPerson}
        onClose={() => setSelectedPerson(null)}
        onAssignRole={() => setShowRoleModal(true)}
        onIdentifyPersona={() => setShowPersonaModal(true)}
        onManageAlumni={() => setShowAlumniModal(true)}
        getPersonRole={getPersonRole}
        getPersonPersona={getPersonPersona}
      />
    </div>
  );
}