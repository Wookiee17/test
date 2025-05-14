import { useState, useEffect } from "react";
import { Search, Loader2, Tag as TagIcon, X, Building, Calendar, CheckCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";
import { SuccessModel, Tag } from "../success/SuccessList";

interface SuccessTag {
  id: string;
  tag: string;
  tagTypeId?: string;
  tagType?: {
    name: string;
    fColor?: string;
    bColor?: string;
  };
}

interface SuccessEntry {
  id: string;
  companyId: string;
  dealId: string;
  companyName: string | null;
  contactNames: string;
  createdDate: string;
  modifiedDate: string;
  wonOn: string;
  dealStatus: string;
  whatWasBuilt: string;
  whatWasAchived: string;
  dealName: string;
  industryId: string | null;
  dealDescription: string;
  successTags: SuccessTag[];
}

interface SuccessCardProps {
  className?: string;
}

export function SuccessCard({ className }: SuccessCardProps) {
  const [successEntries, setSuccessEntries] = useState<SuccessModel[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<SuccessModel[]>([]);
  const [searchValue, setSearchValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSuccess, setSelectedSuccess] = useState<SuccessModel | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Fetch success entries
  useEffect(() => {
    fetchSuccessEntries();
  }, []);

  // Filter entries when search value changes
  useEffect(() => {
    if (searchValue.trim() === "") {
      setFilteredEntries(successEntries);
    } else {
      const lowerCaseSearch = searchValue.toLowerCase();
      const filtered = successEntries.filter((entry) => {
        return (
          (entry.name || "").toLowerCase().includes(lowerCaseSearch) ||
          (entry.companyName || "").toLowerCase().includes(lowerCaseSearch) ||
          (entry.description || "").toLowerCase().includes(lowerCaseSearch) ||
          (entry.whatWasBuilt || "").toLowerCase().includes(lowerCaseSearch) ||
          (entry.whatWasAchieved || "").toLowerCase().includes(lowerCaseSearch) ||
          (entry.IndustryId || "").toLowerCase().includes(lowerCaseSearch) ||
          // Search in tags
          entry.tags?.some(tag => 
            tag.name.toLowerCase().includes(lowerCaseSearch) || 
            tag.type.toLowerCase().includes(lowerCaseSearch)
          )
        );
      });
      setFilteredEntries(filtered);
    }
  }, [searchValue, successEntries]);

  const fetchSuccessEntries = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Call the API to get success entries
      const response = await fetch(`${API_BASE_URL}/api/${API_ENDPOINTS.GET_SUCCESS_ENTRIES}`, {
        method: 'GET',
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch success entries: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch success entries');
      }

      // Transform the API response into SuccessModel format
      const successModels: SuccessModel[] = data.successEntries.map((entry: SuccessEntry) => {
        // Process tags if they exist
        const tags = entry.successTags?.map(tag => {
          // Generate random colors if not provided
          const defaultFColor = tag.tagType?.fColor || '#ffffff';
          const defaultBColor = tag.tagType?.bColor || '#6264A7';
          
          return {
            id: tag.tag || tag.id,
            name: tag.tag || tag.id,
            type: tag.tagType?.name || 'Tag',
            tagTypeId: tag.tagTypeId,
            fColor: defaultFColor,
            bColor: defaultBColor
          };
        }) || [];
        
        // Create the success model
        return {
          id: entry.id,
          name: entry.dealName,
          description: entry.dealDescription || '',
          isActive: true,
          headings: [], // Empty array for headings
          createdAt: entry.createdDate || new Date().toISOString(),
          updatedAt: entry.modifiedDate || new Date().toISOString(),
          companyName: entry.companyName || 'Unknown Company',
          IndustryId: entry.industryId || 'Not specified',
          whatWasBuilt: entry.whatWasBuilt || '',
          whatWasAchieved: entry.whatWasAchived || '',
          wonOn: entry.wonOn || '',
          dealStatus: entry.dealStatus || '',
          contactNames: entry.contactNames || '',
          tags: tags,
        };
      });

      setSuccessEntries(successModels);
      setFilteredEntries(successModels);
    } catch (error) {
      console.error("Error fetching success entries:", error);
      setError("Failed to load success stories");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TagIcon className="w-4 h-4 text-teams-icon-DEFAULT" />
          <h2 className="text-sm font-semibold">Success Stories</h2>
          <span className="text-xs text-muted-foreground ml-1">
            ({filteredEntries.length})
          </span>
        </div>
      </div>

      {/* Search input */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search success stories..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="w-full pl-10 pr-4 py-2 rounded-md border border-input bg-muted text-sm focus:outline-none focus:ring-1 focus:ring-ring"
        />
      </div>

      {/* Success entries list */}
      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent">
        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-teams-icon-DEFAULT" />
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">
              {searchValue ? "No success stories found matching your search" : "No success stories found"}
            </p>
          </div>
        ) : (
          filteredEntries.map((success) => (
            <div
              key={success.id}
              className="p-3 rounded-md bg-muted hover:bg-muted/80 transition-colors cursor-pointer"
              onClick={() => {
                setSelectedSuccess(success);
                setIsDialogOpen(true);
              }}
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium">{success.name}</h3>
                {success.companyName && (
                  <p className="text-xs text-muted-foreground">
                    {success.companyName}
                  </p>
                )}
                {success.description && (
                  <p className="text-xs line-clamp-2 mt-1">
                    {success.description}
                  </p>
                )}
                
                {/* Display tags */}
                {success.tags && success.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {success.tags.slice(0, 3).map(tag => (
                      <span 
                        key={tag.id} 
                        className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-xs"
                        style={{
                          backgroundColor: tag.bColor || '#6264A7',
                          color: tag.fColor || '#ffffff'
                        }}
                      >
                        <span className="truncate max-w-[80px]">
                          {/* Display clean tag name without any ID */}
                          {tag.name.includes('tag-') ? tag.name.split('-')[1] : tag.name}
                        </span>
                        {tag.type && (
                          <span className="ml-1 opacity-80 text-[10px]">{tag.type}</span>
                        )}
                      </span>
                    ))}
                    {success.tags.length > 3 && (
                      <span className="text-xs text-muted-foreground">+{success.tags.length - 3} more</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Success Detail Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              {selectedSuccess?.name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedSuccess && (
            <div className="space-y-4 mt-2">
              {/* Company and Industry */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-2">
                  <Building className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Company</p>
                    <p className="text-sm text-muted-foreground">{selectedSuccess.companyName || 'Not specified'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <TagIcon className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Industry</p>
                    <p className="text-sm text-muted-foreground">{selectedSuccess.IndustryId || 'Not specified'}</p>
                  </div>
                </div>
              </div>
              
              {/* Deal Status and Won Date */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Deal Status</p>
                    <p className="text-sm text-muted-foreground capitalize">
                      {selectedSuccess.dealStatus ? selectedSuccess.dealStatus.replace(/([A-Z])/g, ' $1').toLowerCase() : 'Not specified'}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Won On</p>
                    <p className="text-sm text-muted-foreground">{selectedSuccess.wonOn || 'Not specified'}</p>
                  </div>
                </div>
              </div>
              
              {/* Tags */}
              {selectedSuccess.tags && selectedSuccess.tags.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedSuccess.tags.map(tag => (
                      <span 
                        key={tag.id} 
                        className="inline-flex items-center px-2 py-1 rounded-sm text-xs"
                        style={{
                          backgroundColor: tag.bColor || '#6264A7',
                          color: tag.fColor || '#ffffff'
                        }}
                      >
                        <span className="truncate max-w-[120px]">{tag.name}</span>
                        {tag.type && (
                          <span className="ml-1 opacity-80">({tag.type})</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Description */}
              {selectedSuccess.description && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-1">Description</p>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{selectedSuccess.description}</p>
                </div>
              )}
              
              {/* What was built */}
              {selectedSuccess.whatWasBuilt && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-1">What was built</p>
                  <div className="text-sm text-muted-foreground">
                    {selectedSuccess.whatWasBuilt.includes('<') ? (
                      <div dangerouslySetInnerHTML={{ __html: selectedSuccess.whatWasBuilt }} />
                    ) : (
                      <p>{selectedSuccess.whatWasBuilt}</p>
                    )}
                  </div>
                </div>
              )}
              
              {/* What was achieved */}
              {selectedSuccess.whatWasAchieved && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-1">What was achieved</p>
                  <div className="text-sm text-muted-foreground">
                    {selectedSuccess.whatWasAchieved.includes('<') ? (
                      <div dangerouslySetInnerHTML={{ __html: selectedSuccess.whatWasAchieved }} />
                    ) : (
                      <p>{selectedSuccess.whatWasAchieved}</p>
                    )}
                  </div>
                </div>
              )}
              
              {/* Contact Names */}
              {selectedSuccess.contactNames && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-1">Contacts</p>
                  <p className="text-sm text-muted-foreground">{selectedSuccess.contactNames}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
