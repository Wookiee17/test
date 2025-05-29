import React, { useState, useEffect, useRef } from 'react';
import { X, Users, ExternalLink, ZoomIn, ZoomOut, RotateCw, ChevronDown, ChevronRight } from 'lucide-react';
import { SyncLoader } from 'react-spinners';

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
  const [positions, setPositions] = useState<OrgChartPosition[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPopup, setShowPopup] = useState(false);
  const [scale, setScale] = useState(1);
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [collapsedDepartments, setCollapsedDepartments] = useState<Set<string>>(new Set());
  const [collapsedManagers, setCollapsedManagers] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchOrgChart = async () => {
      if (!domain) return;
      
      setLoading(true);
      setError(null);
      
      // Extract base domain (remove www. if present)
      const baseDomain = domain.replace(/^(https?:\/\/)?(www\.)?/i, '');
      
      try {
        const response = await fetch(`https://bc4e9f1e.1pageplus.com/api/v2/orgchart/v2?domain=${baseDomain}`, {
          headers: {
            authToken: localStorage.getItem('authToken') || ''
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch organization chart');
        }
        
        const data = await response.json();
        setPositions(data.data || []);
      } catch (err) {
        console.error('Error fetching org chart:', err);
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };
    
    fetchOrgChart();
  }, [domain]);
  
  // Initialize all departments and managers as collapsed by default
  useEffect(() => {
    if (positions.length > 0) {
      // Find all department and manager IDs
      const deptIds = new Set<string>();
      const managerIds = new Set<string>();
      
      positions.forEach(pos => {
        // Add all departments
        if (positions.some(p => p.managerId === pos.id)) {
          deptIds.add(pos.id);
        }
        
        // Add all managers (anyone with reports)
        if (positions.some(p => p.managerId === pos.id)) {
          managerIds.add(pos.id);
        }
      });
      
      // Set all as collapsed by default
      setCollapsedDepartments(deptIds);
      setCollapsedManagers(managerIds);
    }
  }, [positions]);

  // Build a simple org chart structure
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
      <div className="bg-teams w-full h-full overflow-auto p-6 text-teams-foreground">
        
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-teams-foreground mb-1">ORGANIZATIONAL CHART</h2>
          <p className="text-teams-foreground-muted">for {domain?.replace(/^(https?:\/\/)?(www\.)?/i, '')}</p>
        </div>
        
        {/* Main org chart container with horizontal scrolling if needed */}
        <div 
          ref={chartContainerRef}
          className="min-w-max transform-gpu transition-transform duration-200"
          style={{ transform: `scale(${scale})`, transformOrigin: 'top center' }}>

          {/* CEO/Head */}
          <div className="flex justify-center mb-16">
            <div className="border border-teams-divider rounded-lg p-6 w-64 text-center bg-teams-card shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="flex justify-center mb-4">
                <div className="w-24 h-24 rounded-full bg-teams-primary/10 flex items-center justify-center overflow-hidden shadow-inner border-2 border-teams-primary/30">
                  <span className="text-3xl font-semibold text-teams-primary">
                    {ceo.fullName.split(' ').map(name => name[0]).join('')}
                  </span>
                </div>
              </div>
              <p className="text-teams-foreground font-medium mb-1">{ceo.fullName}</p>
              <p className="text-sm text-teams-foreground-muted">CEO</p>
            </div>
          </div>
          
          {/* Vertical line from CEO to horizontal line */}
          <div className="relative">
            <div className="absolute left-1/2 -top-16 w-[3px] h-16 bg-black dark:bg-white"></div>
          </div>
          
          {/* Horizontal line */}
          <div className="relative border-t-[3px] border-black dark:border-white mb-6 mx-auto w-[80%]"></div>
          
          {/* SVP/VP Level */}
          <div className="flex justify-around mb-16">
            {departments.map((dept, index) => {
              // Get direct reports for this department
              const directReports = managerMap.get(dept.id) || [];
              const isCollapsed = isDepartmentCollapsed(dept.id);
              
              return (
                <div key={dept.id} className="flex flex-col items-center" style={{ minWidth: '200px' }}>
                  {/* Vertical line to department */}
                  <div className="h-6 w-[3px] bg-black dark:bg-white -mt-6 mb-2"></div>
                  
                  {/* Department box with toggle */}
                  <div 
                    className="bg-teams-primary/20 rounded-lg py-4 px-6 w-full text-center mb-16 shadow-md hover:shadow-lg transition-shadow duration-300 cursor-pointer border border-teams-primary/30"
                    onClick={() => toggleDepartment(dept.id)}
                  >
                    <div className="flex items-center justify-center gap-2">
                      {isCollapsed ? 
                        <ChevronRight className="w-4 h-4 text-teams-primary" /> : 
                        <ChevronDown className="w-4 h-4 text-teams-primary" />
                      }
                      <h4 className="font-semibold text-sm whitespace-normal text-teams-foreground">{dept.title}</h4>
                    </div>
                  </div>
                  
                  {/* Team members - display in a flex layout with proper spacing */}
                  {!isCollapsed && directReports.length > 0 && (
                    <div className="grid grid-cols-2 gap-x-8 gap-y-12 w-full">
                      {directReports.map(member => {
                        // Get this member's direct reports
                        const memberReports = managerMap.get(member.id) || [];
                        const isMemberCollapsed = isManagerCollapsed(member.id);
                        
                        return (
                          <div key={member.id} className="flex flex-col items-center">
                            {/* Vertical line to member */}
                            <div className="h-6 w-[3px] bg-black dark:bg-white -mt-6 mb-2"></div>
                            
                            {/* Member circle with shadow */}
                            <div 
                              className={`w-20 h-20 rounded-full bg-teams-primary/10 flex flex-col items-center justify-center mb-2 shadow-md hover:shadow-lg transition-shadow duration-300 border border-teams-primary/30 ${memberReports.length > 0 ? 'cursor-pointer' : ''}`}
                              onClick={memberReports.length > 0 ? () => toggleManager(member.id) : undefined}
                            >
                              <span className="text-xl font-semibold text-teams-primary">
                                {member.fullName.split(' ').map(name => name[0]).join('')}
                              </span>
                              {memberReports.length > 0 && (
                                <span className="text-xs mt-1">
                                  {isMemberCollapsed ? 
                                    <ChevronRight className="w-3 h-3 text-teams-primary/70" /> : 
                                    <ChevronDown className="w-3 h-3 text-teams-primary/70" />
                                  }
                                </span>
                              )}
                            </div>
                            
                            {/* Member info with shadow */}
                            <div className="text-center max-w-full bg-teams-card p-2 rounded-md shadow-sm border border-teams-divider">
                              <p className="text-sm font-medium text-teams-foreground">{member.fullName}</p>
                              <p className="text-xs text-teams-foreground-muted mt-1 line-clamp-2">{member.title}</p>
                              <a 
                                href={member.linkedInUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-xs text-teams-link hover:text-teams-link-hover hover:underline mt-1 inline-block"
                                onClick={(e) => e.stopPropagation()}
                              >
                                LinkedIn
                              </a>
                            </div>
                            
                            {/* If this member has direct reports, add another level */}
                            {!isMemberCollapsed && memberReports.length > 0 && (
                              <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 w-full">
                                {/* Connecting lines for reports */}
                                <div className="col-span-2 h-6 relative -mb-6">
                                  <div className="absolute left-1/2 top-0 w-[3px] h-6 bg-black dark:bg-white"></div>
                                  <div className="absolute top-6 left-[10%] right-[10%] h-[3px] bg-black dark:bg-white"></div>
                                  <div className="absolute top-6 left-[10%] w-[3px] h-6 bg-black dark:bg-white"></div>
                                  <div className="absolute top-6 right-[10%] w-[3px] h-6 bg-black dark:bg-white"></div>
                                </div>
                                
                                {memberReports.map(report => (
                                  <div key={report.id} className="flex flex-col items-center">
                                    {/* Report circle with shadow */}
                                    <div className="w-16 h-16 rounded-full bg-teams-primary/10 flex items-center justify-center mb-2 shadow-md hover:shadow-lg transition-shadow duration-300 border border-teams-primary/30">
                                      <span className="text-lg font-semibold text-teams-primary">
                                        {report.fullName.split(' ').map(name => name[0]).join('')}
                                      </span>
                                    </div>
                                    
                                    {/* Report info with shadow */}
                                    <div className="text-center max-w-full bg-teams-card p-2 rounded-md shadow-sm border border-teams-divider">
                                      <p className="text-xs font-medium text-teams-foreground">{report.fullName}</p>
                                      <p className="text-xs text-teams-foreground-muted mt-1 line-clamp-2">{report.title}</p>
                                      <a 
                                        href={report.linkedInUrl} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="text-xs text-teams-link hover:text-teams-link-hover hover:underline mt-1 inline-block"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        LinkedIn
                                      </a>
                                    </div>
                                  </div>
                                ))}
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
        <button 
          onClick={() => setShowPopup(true)}
          className="text-teams-link hover:text-teams-link-hover flex items-center gap-1 text-sm"
        >
          <span>View Org Chart</span>
          <ExternalLink className="w-4 h-4" />
        </button>
      </div>
      
      <div className="p-4 text-center">
        <p className="text-teams-foreground-muted mb-4">
          Click "View Org Chart" to see the organizational structure
        </p>
        {loading && (
          <div className="flex justify-center items-center py-4">
            <SyncLoader color="#4F46E5" size={8} margin={2} />
          </div>
        )}
        {error && (
          <div className="text-red-500 p-4 text-center">
            {error}
          </div>
        )}
      </div>
      
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="relative w-full max-w-[90vw] h-[90vh] bg-teams-background rounded-lg shadow-xl border-0 overflow-hidden">
            <button
              onClick={() => setShowPopup(false)}
              className="absolute top-4 right-4 z-10 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            
            {/* Floating zoom controls - positioned relative to the popup */}
            {!loading && !error && positions.length > 0 && (
              <div className="absolute bottom-8 right-8 flex flex-col items-end gap-2 z-20">
                <div className="px-3 py-1 bg-teams-card text-teams-foreground rounded-md shadow-md border border-teams-divider font-medium">
                  {Math.round(scale * 100)}%
                </div>
                <div className="flex items-center gap-2 bg-teams-background/80 backdrop-blur-sm p-2 rounded-full shadow-lg border border-teams-divider">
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
            
            <div className="overflow-y-auto h-full p-4">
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
