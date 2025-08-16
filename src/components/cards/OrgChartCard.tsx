import React, { useState, useEffect, useRef } from 'react';
import { X, Users, ExternalLink, ZoomIn, ZoomOut, RotateCw, ChevronDown, ChevronRight, ChevronUp, Loader2 } from 'lucide-react';
import { SyncLoader } from 'react-spinners';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components/ui/use-toast';
import { API_BASE_URL, GoLang_Company_Url, GoLang_Person_Url, GoLang_Stock_Url, Person_enrichment_GoLang_API_BASE_URL } from '@/lib/utils';
import CardActions from "../ui/CardActions";
import { trackEvent } from '@/utils/tracking';

interface OrgChartPosition {
  id: string;
  positionId: number;
  fullName: string;
  title: string;
  linkedInUrl: string;
  managerId: string;
  nodeType: string;
}

interface OrgChartCardProps {
  domain: string | null;
}

const OrgChartCard: React.FC<OrgChartCardProps> = ({ domain }): React.ReactNode => {
  const navigate = useNavigate();
  const [positions, setPositions] = useState<OrgChartPosition[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  const [scale, setScale] = useState(1);
  const chartContainerRef = useRef<HTMLDivElement>(null);
  // Initialize with empty set to ensure all departments are expanded by default
  const [collapsedDepartments, setCollapsedDepartments] = useState<Set<string>>(new Set());
  // Initialize with empty set to ensure all managers are expanded by default
  const [collapsedManagers, setCollapsedManagers] = useState<Set<string>>(new Set());
  const [roleFilters, setRoleFilters] = useState<Map<string, boolean>>(new Map());
  const [showFilters, setShowFilters] = useState(false);
  const filterPanelRef = useRef<HTMLDivElement>(null);
  const [selectAllChecked, setSelectAllChecked] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [navigatingToContact, setNavigatingToContact] = useState(false);
  const orgOpenStartRef = useRef<number | null>(null);

  // Function to extract unique roles from position titles
  const extractUniqueRoles = (positions: OrgChartPosition[]): string[] => {
    const roleSet = new Set<string>();
    
    // Common role keywords to extract
    const roleKeywords = [
      'SVP', 'VP', 'CEO', 'CFO', 'CTO', 'COO', 'CMO', 'CIO', 'CHRO', 'CSO',
      'Chief', 'Director', 'Manager', 'Head', 'Lead', 'Senior', 'Junior',
      'Associate', 'Executive', 'President', 'Founder', 'Principal',
      'Architect', 'Engineer', 'Developer', 'Designer', 'Analyst',
      'Specialist', 'Coordinator', 'Consultant', 'Advisor', 'Officer',
      'Scientist', 'Researcher', 'Technician', 'Administrator'
    ];
    
    positions.forEach(position => {
      // Extract the full title
      const fullTitle = position.title.trim();
      
      // Try to extract role from the title
      let roleFound = false;
      
      // First check for exact matches with role keywords
      for (const keyword of roleKeywords) {
        // Check for the keyword at the beginning of the title or after common separators
        const regex = new RegExp(`(^|\\s|,|&|\\|)${keyword}(\\s|$|,|&|\\|)`, 'i');
        if (regex.test(fullTitle)) {
          roleSet.add(keyword);
          roleFound = true;
          break;
        }
      }
      
      // If no role keyword was found, use the first word of the title
      if (!roleFound) {
        const firstWord = fullTitle.split(/\s+/)[0];
        if (firstWord && firstWord.length > 1) {
          roleSet.add(firstWord);
        }
      }
    });
    
    return Array.from(roleSet).sort();
  };
  
  // Handle click outside filter panel
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterPanelRef.current && !filterPanelRef.current.contains(event.target as Node)) {
        setShowFilters(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Initialize role filters when positions change
  useEffect(() => {
    if (positions.length > 0) {
      const uniqueRoles = extractUniqueRoles(positions);
      const newRoleFilters = new Map<string, boolean>();
      
      // Initialize all roles as visible (not filtered out)
      uniqueRoles.forEach(role => {
        newRoleFilters.set(role, true);
      });
      
      setRoleFilters(newRoleFilters);
      setSelectAllChecked(true); // Initialize Select All as checked
    }
  }, [positions]);

  // Function to toggle a role filter
  const toggleRoleFilter = (role: string) => {
    setRoleFilters(prev => {
      const newFilters = new Map(prev);
      newFilters.set(role, !prev.get(role));
      
      // Update selectAllChecked based on new state
      const allChecked = Array.from(newFilters.values()).every(value => value === true);
      setSelectAllChecked(allChecked);
      
      return newFilters;
    });
  };
  
  // Function to toggle all role filters
  const toggleAllRoles = () => {
    const newValue = !selectAllChecked;
    setSelectAllChecked(newValue);
    
    setRoleFilters(prev => {
      const newFilters = new Map(prev);
      Array.from(newFilters.keys()).forEach(role => {
        newFilters.set(role, newValue);
      });
      return newFilters;
    });
  };
  
  // Function to check if a position should be visible based on role filters
  const isPositionVisible = (position: OrgChartPosition): boolean => {
    // If no filters are active (all are true), show all positions
    if (Array.from(roleFilters.values()).every(value => value === true)) {
      return true;
    }
    
    // Get the full title
    const fullTitle = position.title.trim();
    
    // Check if this position's title matches any of our enabled roles
    for (const [filterRole, isEnabled] of roleFilters.entries()) {
      if (isEnabled && fullTitle.includes(filterRole)) {
        return true;
      }
    }
    
    // If no matching enabled role was found, hide this position
    return false;
  };

  useEffect(() => {
    const fetchOrgChart = async () => {
      if (!domain) return;
      
      setLoading(true);
      setError(null);
      
      // Extract base domain (remove www. if present)
      const clientEnv = typeof window !== 'undefined' ? 
        (window.location.hostname.includes('localhost') || window.location.hostname.includes('develop.') ? 'saleslife-dev' : 
         window.location.hostname.includes('staging.') ? 'saleslife-staging' : 'saleslife') : 'saleslife';
      
      const cleanedDomain = domain.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
      
      try {
        const response = await fetch(`${GoLang_Company_Url}/api/v1/739D87F5?domain=${cleanedDomain}&x-client=${clientEnv}`, {
          headers: {
            authToken: localStorage.getItem('authToken') || ''
          }
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || 'Failed to fetch organization chart');
        }
        
        const data = await response.json();
        setPositions(data.data.data || []);
      } catch (err) {
        console.error('Error fetching org chart:', err);
        const errorMessage = err instanceof Error ? 
          (err.message || 'Unable to load organization data. Please try again later.') : 
          'An unexpected error occurred while fetching organization data.';
        setError(errorMessage);
        setPositions([]); // Clear any existing positions on error
      } finally {
        setLoading(false);
      }
    };
    
    fetchOrgChart();
  }, [domain]);
  
  // Initialize all departments and managers as expanded by default
  useEffect(() => {
    if (positions.length > 0) {
      setCollapsedDepartments(new Set());
      setCollapsedManagers(new Set());
    }
  }, [positions]);

  // Determine if a position matches the current role filters
  const matchesRoleFilter = (position: OrgChartPosition): boolean => {
    // If all filters are active, everything matches
    if (Array.from(roleFilters.values()).every(value => value === true)) {
      return true;
    }
    
    // Get the full title
    const fullTitle = position.title.trim();
    
    // Check if this position's title matches any of our known roles
    for (const [filterRole, isEnabled] of roleFilters.entries()) {
      if (isEnabled && fullTitle.includes(filterRole)) {
        return true;
      }
    }
    
    return false;
  };
  
  // Build the org chart structure while preserving hierarchy
  const buildOrgChart = () => {
    // Create a map of managers to their direct reports
    const managerMap = new Map<string, OrgChartPosition[]>();
    
    // Find all managers and their direct reports
    positions.forEach(position => {
      if (position.managerId) {
        if (!managerMap.has(position.managerId)) {
          managerMap.set(position.managerId, []);
        }
        managerMap.get(position.managerId)?.push(position);
      }
    });
    
    // Find the top-level positions (those without managers or whose managers aren't in our data)
    const topLevelPositions = positions.filter(position => 
      !position.managerId || !positions.some(p => p.id === position.managerId)
    );
    
    return { topLevelPositions, managerMap };
  };

  const { topLevelPositions, managerMap } = buildOrgChart();
  
  // Zoom control functions
  const zoomIn = () => {
    setScale(prevScale => Math.min(prevScale + 0.1, 2.0));
    // Focus on content after zoom
    if (chartContainerRef.current) {
      chartContainerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };
  
  const zoomOut = () => {
    setScale(prevScale => Math.max(prevScale - 0.1, 0.5));
    // Focus on content after zoom
    if (chartContainerRef.current) {
      chartContainerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };
  
  const resetZoom = () => {
    setScale(1);
    // Focus on content after reset
    if (chartContainerRef.current) {
      chartContainerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };
  
  // Collapse/expand functions
  const toggleDepartment = (deptId: string) => {
    setCollapsedDepartments(prev => {
      const newSet = new Set(prev);
      if (newSet.has(deptId)) {
        newSet.delete(deptId);
      } else {
        newSet.add(deptId);
      }
      return newSet;
    });
  };
  
  const toggleManager = (managerId: string) => {
    setCollapsedManagers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(managerId)) {
        newSet.delete(managerId);
      } else {
        newSet.add(managerId);
      }
      return newSet;
    });
  };
  
  const isDepartmentCollapsed = (deptId: string): boolean => {
    return collapsedDepartments.has(deptId);
  };
  
  const isManagerCollapsed = (managerId: string): boolean => {
    return collapsedManagers.has(managerId);
  };

  // Function to navigate to contact page
  const navigateToContact = async (position: OrgChartPosition) => {
    if (navigatingToContact) return;
    
    try {
      setNavigatingToContact(true);
      
      // Extract first and last name from fullName
      const nameParts = position.fullName.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      
      // Generate a company email if not available
      const email = '';
      // if (domain) {
      //   // Create a basic email format: firstname.lastname@domain
      //   const formattedFirstName = firstName.toLowerCase().replace(/[^a-z0-9]/g, '');
      //   const formattedLastName = lastName.toLowerCase().replace(/[^a-z0-9]/g, '');
      //   email = `${formattedFirstName}.${formattedLastName}@${domain}`;
      // }
      
      // Prepare contact payload for initial contact creation/identification
      const contactPayload = {
        FirstName: firstName,
        LastName: lastName,
        Email: email,
        Linkedin: position.linkedInUrl || '',
        Designation: position.title || ''
      };
      
      // Step 1: Create/identify the contact
      const response = await fetch(`${API_BASE_URL}/8D1FD405`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        },
        body: JSON.stringify(contactPayload)
      });
      
      if (!response.ok) {
        throw new Error('Failed to create contact');
      }
      
      const data = await response.json();
      const contactId = data.contactId;
      
      // Create a custom event to trigger contact loading in Dashboard
      // This is the same event that's used when selecting a contact from meeting attendees
      const selectContactEvent = new CustomEvent('selectContact', {
        detail: {
          id: contactId,
          name: `${firstName} ${lastName}`,
          email: email
        }
      });
      
      // Dispatch the event to load contact data
      document.dispatchEvent(selectContactEvent);
      
      // Navigate to the contact page with email as search parameter
      // The search parameter ensures the contact appears in the search results
      navigate(`/c/${contactId}?search=${encodeURIComponent(email)}`);
      
      // Show success toast
      toast({
        title: 'Success',
        description: `Navigating to contact: ${firstName} ${lastName}`,
        variant: 'default'
      });
      try {
        trackEvent({
          page: 'OrgChart',
          element: 'VisitedContactFromOrgChart',
          pageAction: 'VisitContact',
          contactId,
          contactName: `${firstName} ${lastName}`
        });
      } catch (e) {
        console.debug('trackEvent failed (VisitContact)', e);
      }
      
    } catch (error) {
      console.error('Error navigating to contact:', error);
      toast({
        title: 'Error',
        description: 'Failed to navigate to contact page. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setNavigatingToContact(false);
    }
  };

  // Get departments (group by first level managers)
  const getDepartments = () => {
    if (topLevelPositions.length === 0) return { ceo: null, departments: [] };
    
    // Assuming the first top level position is the CEO/head
    const ceo = topLevelPositions[0];
    const departments = managerMap.get(ceo?.id) || [];
    
    return { ceo, departments };
  };
  
  const { ceo, departments } = getDepartments();
  
  // Render the org chart in a visual hierarchy as shown in the screenshot
  const renderOrgChart = () => {
    if (!ceo) return null;
    
    return (
      <div className="bg-white dark:bg-[#1E1E1E] w-full h-full overflow-auto p-6 text-teams-foreground">
        
        <div className="text-center mb-4">
          <h2 className="text-2xl font-bold text-teams-foreground mb-1">ORGANIZATIONAL CHART</h2>
          <p className="text-teams-foreground-muted mb-2">for {domain?.replace(/^(https?:\/\/)?(www\.)?/i, '')}</p>
          
          {/* Active filters display */}
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            <div className="bg-teams-card p-2 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 inline-flex flex-wrap gap-2 justify-center">
              <span className="text-sm text-teams-foreground-muted mr-1 self-center">Filters:</span>
              {!selectAllChecked && Array.from(roleFilters.entries())
                .filter(([_, isChecked]) => isChecked)
                .map(([role]) => (
                  <div 
                    key={`chart-pill-${role}`} 
                    className="flex items-center gap-1 bg-teams-primary/20 text-teams-primary px-3 py-1.5 rounded-full text-sm font-medium shadow-sm border border-teams-primary/30"
                    onClick={() => toggleRoleFilter(role)}
                  >
                    <span>{role}</span>
                    <X className="w-3.5 h-3.5 ml-1 hover:text-teams-primary-dark" />
                  </div>
                ))}
              {selectAllChecked && (
                <div className="bg-teams-primary/20 text-teams-primary px-3 py-1.5 rounded-full text-sm font-medium shadow-sm border border-teams-primary/30">
                  All Roles
                </div>
              )}
              {Array.from(roleFilters.entries()).filter(([_, isChecked]) => isChecked).length === 0 && (
                <div className="bg-red-100 text-red-600 px-3 py-1.5 rounded-full text-sm font-medium shadow-sm border border-red-200">
                  No roles selected
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Main org chart container with horizontal scrolling if needed */}
        <div 
          ref={chartContainerRef}
          className="min-w-max transform-gpu transition-transform duration-200"
          style={{ transform: `scale(${scale})`, transformOrigin: 'top center' }}>

          {/* CEO/Head */}
          <div className="flex justify-center mb-16">
            <div 
              className={`border-2 ${matchesRoleFilter(ceo) ? 'border-teams-primary shadow-[0_0_15px_rgba(79,70,229,0.3)] bg-teams-card' : 'border-teams-divider/50 opacity-50 bg-teams-card/80'} rounded-lg p-5 w-[400px] transition-all duration-300 cursor-pointer hover:bg-teams-primary/10 hover:shadow-md`}
              onClick={() => navigateToContact(ceo)}
            >
              <div className="flex items-center">
                <div className={`min-w-[64px] w-16 h-16 rounded-md ${matchesRoleFilter(ceo) ? 'bg-teams-primary/30 shadow-[0_0_10px_rgba(79,70,229,0.4)]' : 'bg-teams-primary/10'} flex items-center justify-center overflow-hidden border-2 mr-4 ${matchesRoleFilter(ceo) ? 'border-teams-primary' : 'border-teams-primary/30'}`}>
                  <span className="text-2xl font-semibold text-teams-primary">
                    {ceo.fullName.split(' ').map(name => name[0]).join('')}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-1">
                    <p className={`font-medium ${matchesRoleFilter(ceo) ? 'text-teams-foreground' : 'text-teams-foreground/70'}`}>{ceo.fullName}</p>
                    <span className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-xs font-medium ${matchesRoleFilter(ceo) ? 'bg-teams-primary/20 text-teams-primary' : 'bg-teams-primary/10 text-teams-primary/70'}`}>
                      CEO
                    </span>
                  </div>
                  <p className={`text-sm ${matchesRoleFilter(ceo) ? 'text-teams-foreground-muted' : 'text-teams-foreground-muted/70'}`}>{ceo.title}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className={`text-xs ${matchesRoleFilter(ceo) ? 'text-teams-foreground-muted' : 'text-teams-foreground-muted/70'} flex items-center gap-0.5`}>
                      <span>View organization</span>
                      <ChevronDown className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Vertical line from CEO to horizontal line */}
          <div className="relative">
            <div className={`absolute left-1/2 -top-16 w-[3px] h-16 ${matchesRoleFilter(ceo) ? 'bg-teams-primary shadow-[0_0_5px_rgba(79,70,229,0.5)]' : 'bg-black/40 dark:bg-white/40'}`}></div>
          </div>
          
          {/* Horizontal line */}
          <div className="relative border-t-[3px] border-teams-primary/60 mb-6 mx-auto w-[99%] shadow-[0_0_5px_rgba(79,70,229,0.3)]"></div>
          
          {/* SVP/VP Level */}
          <div className="flex justify-around mb-16">
            {departments.map((dept, index) => {
              // Get direct reports for this department
              const directReports = managerMap.get(dept.id) || [];
              const isCollapsed = isDepartmentCollapsed(dept.id);
              const isHighlighted = matchesRoleFilter(dept);
              
              return (
                <div key={dept.id} className="flex flex-col items-center" style={{ minWidth: '200px' }}>
                  {/* Vertical line to department */}
                  <div className={`h-6 w-[3px] ${isHighlighted ? 'bg-black dark:bg-white' : 'bg-black/40 dark:bg-white/40'} -mt-6 mb-2`}></div>
                  
                  {/* Department box with toggle */}
                  <div 
                    className={`${isHighlighted ? 'bg-teams-primary/30 border-teams-primary border-2 shadow-[0_0_15px_rgba(79,70,229,0.3)]' : 'bg-teams-primary/10 border-teams-primary/30 border-2 opacity-50'} rounded-lg py-5 px-6 w-[400px] text-center mb-16 transition-all duration-300 cursor-pointer hover:shadow-md`}
                    onClick={() => toggleDepartment(dept.id)}
                  >
                    <div className="flex items-center justify-center gap-2">
                      {isCollapsed ? 
                        <ChevronRight className={`w-4 h-4 ${isHighlighted ? 'text-teams-primary' : 'text-teams-primary/70'}`} /> : 
                        <ChevronDown className={`w-4 h-4 ${isHighlighted ? 'text-teams-primary' : 'text-teams-primary/70'}`} />
                      }
                      <h4 className={`font-semibold text-sm whitespace-normal ${isHighlighted ? 'text-teams-foreground' : 'text-teams-foreground/70'}`}>{dept.title}</h4>
                    </div>
                  </div>
                  
                  {/* Team members - display in a flex layout with proper spacing */}
                  {!isCollapsed && directReports.length > 0 && (
                    <div className="grid grid-cols-2 gap-x-12 gap-y-16 w-full px-4">
                      {directReports.map(member => {
                        // Get this member's direct reports
                        const memberReports = managerMap.get(member.id) || [];
                        const isMemberCollapsed = isManagerCollapsed(member.id);
                        const isHighlighted = matchesRoleFilter(member);
                        
                        return (
                          <div key={member.id} className="flex flex-col items-center">
                            {/* Vertical line to member */}
                            <div className={`h-6 w-[3px] ${isHighlighted ? 'bg-teams-primary shadow-[0_0_5px_rgba(79,70,229,0.5)]' : 'bg-black/40 dark:bg-white/40'} -mt-6 mb-2`}></div>
                            
                            {/* Member vCard with combined avatar and info */}
                            <div 
                              className={`flex items-center w-[400px] p-4 rounded-md border ${isHighlighted ? 'bg-teams-card border-teams-primary border-2 shadow-[0_0_10px_rgba(79,70,229,0.3)]' : 'bg-teams-card/80 border-teams-divider opacity-50'} cursor-pointer hover:bg-teams-primary/10 transition-colors`}
                              onClick={(e) => {
                                e.stopPropagation();
                                navigateToContact(member);
                              }}
                            >
                              {/* Avatar/Initials section */}
                              <div className={`flex-shrink-0 w-16 h-16 rounded-md ${isHighlighted ? 'bg-teams-primary/30' : 'bg-teams-primary/10'} flex items-center justify-center mr-4 transition-all duration-300 border-2 ${isHighlighted ? 'border-teams-primary' : 'border-teams-primary/30'}`}>
                                <span className={`text-lg font-semibold ${isHighlighted ? 'text-teams-primary' : 'text-teams-primary/70'}`}>
                                  {member.fullName.split(' ').map(name => name[0]).join('')}
                                </span>
                              </div>
                              
                              {/* Info section */}
                              <div className="flex-1 overflow-hidden">
                                <div className="flex items-center gap-1">
                                  <p className={`text-sm font-medium truncate ${isHighlighted ? 'text-teams-foreground' : 'text-teams-foreground/70'}`}>{member.fullName}</p>
                                  {memberReports.length > 0 && (
                                    <span className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[10px] font-medium ${isHighlighted ? 'bg-teams-primary/20 text-teams-primary' : 'bg-teams-primary/10 text-teams-primary/70'}`}>
                                      {memberReports.length} {memberReports.length === 1 ? 'report' : 'reports'}
                                    </span>
                                  )}
                                </div>
                                <p className={`text-sm line-clamp-2 mt-1 ${isHighlighted ? 'text-teams-foreground-muted' : 'text-teams-foreground-muted/70'}`}>{member.title}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <a 
                                    href={member.linkedInUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className={`text-xs hover:underline inline-block ${isHighlighted ? 'text-teams-link hover:text-teams-link-hover' : 'text-teams-link/70 hover:text-teams-link-hover/70'}`}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    LinkedIn
                                  </a>
                                  {memberReports.length > 0 && (
                                    <span className={`text-xs ${isHighlighted ? 'text-teams-foreground-muted' : 'text-teams-foreground-muted/70'} flex items-center gap-0.5`}>
                                      <span>{isMemberCollapsed ? 'Click to expand' : 'Click to collapse'}</span>
                                      {isMemberCollapsed ? 
                                        <ChevronDown className="w-3 h-3" /> : 
                                        <ChevronUp className="w-3 h-3" />
                                      }
                                    </span>
                                  )}
                                </div>
                              </div>
                              
                              {/* Toggle indicator for managers with reports */}
                              {memberReports.length > 0 && (
                                <div 
                                  className="ml-2 p-1 hover:bg-teams-primary/20 rounded-full flex flex-col items-center"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleManager(member.id);
                                  }}
                                >
                                  {isMemberCollapsed ? 
                                    <>
                                      <ChevronRight className={`w-4 h-4 ${isHighlighted ? 'text-teams-primary' : 'text-teams-primary/70'}`} />
                                      <span className={`text-[10px] font-medium ${isHighlighted ? 'text-teams-primary' : 'text-teams-primary/70'}`}>{memberReports.length}</span>
                                    </> : 
                                    <>
                                      <ChevronDown className={`w-4 h-4 ${isHighlighted ? 'text-teams-primary' : 'text-teams-primary/70'}`} />
                                      <span className={`text-[10px] font-medium ${isHighlighted ? 'text-teams-primary' : 'text-teams-primary/70'}`}>Hide</span>
                                    </>
                                  }
                                </div>
                              )}
                            </div>
                            
                            {/* If this member has direct reports, add another level */}
                            {!isMemberCollapsed && memberReports.length > 0 && (
                              <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 w-full">
                                {/* Connecting lines for reports */}
                                <div className="col-span-2 h-6 relative -mb-6">
                                  <div className={`absolute left-1/2 top-0 w-[3px] h-6 ${isHighlighted ? 'bg-teams-primary shadow-[0_0_5px_rgba(79,70,229,0.5)]' : 'bg-black/40 dark:bg-white/40'}`}></div>
                                  <div className={`absolute top-6 left-[10%] right-[10%] h-[3px] ${isHighlighted ? 'bg-teams-primary shadow-[0_0_5px_rgba(79,70,229,0.5)]' : 'bg-black/40 dark:bg-white/40'}`}></div>
                                  <div className={`absolute top-6 left-[10%] w-[3px] h-6 ${isHighlighted ? 'bg-teams-primary shadow-[0_0_5px_rgba(79,70,229,0.5)]' : 'bg-black/40 dark:bg-white/40'}`}></div>
                                  <div className={`absolute top-6 right-[10%] w-[3px] h-6 ${isHighlighted ? 'bg-teams-primary shadow-[0_0_5px_rgba(79,70,229,0.5)]' : 'bg-black/40 dark:bg-white/40'}`}></div>
                                </div>
                                
                                {memberReports.map(report => {
                                  const reportHighlighted = matchesRoleFilter(report);
                                  return (
                                  <div key={report.id} className="flex flex-col items-center">
                                    {/* Report vCard with combined avatar and info */}
                                    <div 
                                      className={`flex items-center w-full p-2 rounded-md border ${reportHighlighted ? 'bg-teams-card border-teams-primary border-2 shadow-[0_0_10px_rgba(79,70,229,0.3)]' : 'bg-teams-card/80 border-teams-divider opacity-50'} cursor-pointer hover:bg-teams-primary/10 transition-colors`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        navigateToContact(report);
                                      }}
                                    >
                                      {/* Avatar/Initials section */}
                                      <div className={`min-w-[40px] w-10 h-10 rounded-md ${reportHighlighted ? 'bg-teams-primary/30' : 'bg-teams-primary/10'} flex items-center justify-center mr-2 transition-all duration-300 border ${reportHighlighted ? 'border-teams-primary' : 'border-teams-primary/30'}`}>
                                        <span className={`text-sm font-semibold ${reportHighlighted ? 'text-teams-primary' : 'text-teams-primary/70'}`}>
                                          {report.fullName.split(' ').map(name => name[0]).join('')}
                                        </span>
                                      </div>
                                      
                                      {/* Info section */}
                                      <div className="flex-1 overflow-hidden">
                                        <p className={`text-xs font-medium truncate ${reportHighlighted ? 'text-teams-foreground' : 'text-teams-foreground/70'}`}>{report.fullName}</p>
                                        <p className={`text-xs line-clamp-2 ${reportHighlighted ? 'text-teams-foreground-muted' : 'text-teams-foreground-muted/70'}`}>{report.title}</p>
                                        <a 
                                          href={report.linkedInUrl} 
                                          target="_blank" 
                                          rel="noopener noreferrer"
                                          className={`text-xs hover:underline inline-block ${reportHighlighted ? 'text-teams-link hover:text-teams-link-hover' : 'text-teams-link/70 hover:text-teams-link-hover/70'}`}
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                          LinkedIn
                                        </a>
                                      </div>
                                    </div>
                                  </div>
                                )})}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-teams rounded-lg shadow-md p-4 border border-teams-divider">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Users className="w-5 h-5 text-teams-primary" />
          Organization Chart
        </h2>
        {!loading && (!error && positions.length > 0) && (
          <button 
            onClick={() => {
              setShowPopup(true);
              orgOpenStartRef.current = Date.now();
              trackEvent({
                page: 'OrgChart',
                element: 'OrgChartOpened',
                pageAction: 'Open'
              });
            }}
            className="text-teams-link hover:text-teams-link-hover flex items-center gap-1 text-sm"
            disabled={navigatingToContact}
          >
            {navigatingToContact ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-1" />
                <span>Navigating...</span>
              </>
            ) : (
              <>
                <span>View Org Chart</span>
                <ExternalLink className="w-4 h-4" />
              </>
            )}
          </button>
        )}
      </div>
      
      <div className="p-4 text-center">
        {loading ? (
          <div className="flex justify-center items-center py-4">
            <SyncLoader color="#4F46E5" size={8} margin={2} />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center p-6 text-center">
            <Users className="w-12 h-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-1">No Organization Data Available</h3>
            <p className="text-gray-500 dark:text-gray-400">
              We couldn't find any organizational data for this company.
            </p>
          </div>
        ) : positions.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-6 text-center">
            <Users className="w-12 h-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-1">No Organization Data Available</h3>
            <p className="text-gray-500 dark:text-gray-400">
              We couldn't find any organizational data for this company.
            </p>
          </div>
        ) : null}
      </div>
      <CardActions cardName="Organization Chart" />
      
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-100 dark:bg-[#121212] p-4">
          <div className="relative w-full h-full bg-white dark:bg-[#1E1E1E] rounded-[32px] overflow-hidden shadow-xl border-2 border-gray-300 dark:border-gray-700">
            <button
              onClick={() => {
                setShowPopup(false);
                const end = Date.now();
                const start = orgOpenStartRef.current;
                if (start) {
                  const durationSec = Math.round((end - start) / 1000);
                  trackEvent({
                    page: 'OrgChart',
                    element: 'OrgChartClosed',
                    pageAction: 'Close',
                    durationSec
                  });
                  trackEvent({
                    page: 'OrgChart',
                    element: 'OrgChartActiveUsage',
                    pageAction: 'Usage',
                    durationSec
                  });
                  orgOpenStartRef.current = null;
                }
              }}
              className="absolute top-4 right-4 z-10 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            
            {/* Floating controls - positioned relative to the popup */}
            {!loading && !error && positions.length > 0 && (
              <div className="absolute bottom-8 right-8 flex flex-col items-end gap-2 z-20">
                {/* Zoom percentage indicator */}
                <div className="px-3 py-1 bg-teams-card text-teams-foreground rounded-md shadow-md border border-teams-divider font-medium">
                  {Math.round(scale * 100)}%
                </div>
                
                {/* Role filters panel */}
                {showFilters && (
                  <div 
                    ref={filterPanelRef}
                    className="mb-2 bg-white dark:bg-[#2D2D2D] rounded-lg shadow-lg border border-gray-300 dark:border-gray-700 w-64 flex flex-col overflow-hidden"
                  >
                    {/* Static header */}
                    <div className="p-3 border-b border-gray-300 dark:border-gray-700 sticky top-0 bg-white dark:bg-[#2D2D2D] z-10 rounded-t-lg">
                      <div className="flex justify-between items-center mb-3">
                        <h3 className="text-sm font-medium text-teams-foreground">Filter by Role</h3>
                        <button
                          onClick={() => setShowFilters(false)}
                          className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"
                          aria-label="Close filters"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      
                      {/* Search input - also static */}
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search roles..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full px-3 py-1.5 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded text-sm text-teams-foreground placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-teams-primary"
                        />
                        {searchTerm && (
                          <button
                            onClick={() => setSearchTerm('')}
                            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-500 dark:hover:text-white"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    {/* Scrollable content area */}
                    <div className="p-3 overflow-y-auto max-h-64">
                      {/* Select All option */}
                      <div className="mb-2 pb-2 border-b border-gray-300 dark:border-gray-700">
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="select-all-roles"
                            checked={selectAllChecked}
                            onChange={toggleAllRoles}
                            className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-teams-primary focus:ring-teams-primary/30 bg-gray-100 dark:bg-gray-800"
                          />
                          <label htmlFor="select-all-roles" className="ml-2 text-sm font-medium text-teams-foreground">
                            Select All
                          </label>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {Array.from(roleFilters.entries())
                          .filter(([role]) => role.toLowerCase().includes(searchTerm.toLowerCase()))
                          .map(([role, isChecked]) => (
                            <div key={role} className="flex items-center">
                              <input
                                type="checkbox"
                                id={`role-${role}`}
                                checked={isChecked}
                                onChange={() => toggleRoleFilter(role)}
                                className="h-4 w-4 rounded border-gray-300 dark:border-gray-600 text-teams-primary focus:ring-teams-primary/30 bg-gray-100 dark:bg-gray-800"
                              />
                              <label htmlFor={`role-${role}`} className="ml-2 text-sm text-teams-foreground">
                                {role}
                              </label>
                            </div>
                          ))}
                      </div>
                      
                      {/* Selected filters pills */}
                      {/* <div className="mt-3 mb-2 flex flex-wrap gap-2">
                        {Array.from(roleFilters.entries())
                          .filter(([_, isChecked]) => isChecked)
                          .map(([role]) => (
                            <div 
                              key={`pill-${role}`} 
                              className="flex items-center gap-1 bg-teams-primary/20 text-teams-primary px-2 py-1 rounded-full text-xs font-medium"
                            >
                              <span>{role}</span>
                              <button 
                                onClick={() => toggleRoleFilter(role)} 
                                className="hover:bg-teams-primary/10 rounded-full p-0.5"
                                aria-label={`Remove ${role} filter`}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        {Array.from(roleFilters.entries()).filter(([_, isChecked]) => isChecked).length === 0 && (
                          <div className="bg-red-100 text-red-600 px-2 py-1 rounded-full text-xs font-medium">
                            No roles selected
                          </div>
                        )}
                      </div> */}
                      
                      {/* No results message */}
                      {searchTerm && Array.from(roleFilters.entries()).filter(([role]) => 
                        role.toLowerCase().includes(searchTerm.toLowerCase())
                      ).length === 0 && (
                        <div className="text-center py-2 text-gray-500 text-sm">
                          No matching roles found
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {/* Control buttons */}
                <div className="flex items-center gap-2 bg-white dark:bg-[#2D2D2D] p-2 rounded-full shadow-lg border border-gray-300 dark:border-gray-700">
                  {/* Filter button */}
                  <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className={`p-2 rounded-full ${showFilters ? 'bg-teams-primary/30' : 'bg-teams-primary/10'} hover:bg-teams-primary/20 transition-colors`}
                    aria-label="Toggle role filters"
                    title="Toggle role filters"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-teams-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                  </button>
                  
                  {/* Zoom controls */}
                  <button 
                    onClick={zoomOut}
                    className="p-2 rounded-full bg-teams-primary/10 hover:bg-teams-primary/20 transition-colors"
                    aria-label="Zoom out"
                    title="Zoom out"
                  >
                    <ZoomOut className="w-5 h-5 text-teams-foreground" />
                  </button>
                  <button 
                    onClick={resetZoom}
                    className="p-2 rounded-full bg-teams-primary/10 hover:bg-teams-primary/20 transition-colors"
                    aria-label="Reset zoom"
                    title="Reset zoom"
                  >
                    <RotateCw className="w-5 h-5 text-teams-foreground" />
                  </button>
                  <button 
                    onClick={zoomIn}
                    className="p-2 rounded-full bg-teams-primary/10 hover:bg-teams-primary/20 transition-colors"
                    aria-label="Zoom in"
                    title="Zoom in"
                  >
                    <ZoomIn className="w-5 h-5 text-teams-foreground" />
                  </button>
                </div>
              </div>
            )}
            
            <div className="overflow-y-auto h-full p-4 bg-white dark:bg-[#1E1E1E]">
              {loading ? (
                <div className="flex justify-center items-center h-64">
                  <SyncLoader color="#4F46E5" size={8} margin={2} />
                </div>
              ) : error ? (
                <div className="text-red-500 p-4 text-center">
                  {error}
                </div>
              ) : positions.length === 0 ? (
                <div className="text-gray-500 p-4 text-center">
                  No organization data available
                </div>
              ) : (
                renderOrgChart()
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrgChartCard;
