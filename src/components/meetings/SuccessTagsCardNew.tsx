import { useState, useEffect, useCallback } from "react";
import { Search, X, Building, Calendar, Loader2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTagsContext } from "@/contexts/useTagsContext";
import { WebSocketTag } from "@/contexts/TagsTypes";

interface TagType {
  id: string;
  tag: string;
  tagTypeId: string;
  createdDate: string;
  tagType: {
    name: string;
    fColor: string;
    bColor: string;
  }
}

interface SuccessStory {
  id: string;
  companyId: string;
  companyName: string | null;
  dealId: string;
  dealName: string;
  dealDescription: string;
  contactNames: string;
  createdDate: string;
  modifiedDate: string;
  wonOn: string;
  dealStatus: string;
  whatWasBuilt: string;
  whatWasAchived: string;
  industryId: string | null;
  successTags: TagType[];
}

interface SuccessTagsCardProps {
  className?: string;
}

export function SuccessTagsCard({ className }: SuccessTagsCardProps) {
  const [allTags, setAllTags] = useState<TagType[]>([]);
  const [selectedTags, setSelectedTags] = useState<TagType[]>([]);
  const [searchValue, setSearchValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [successStories, setSuccessStories] = useState<SuccessStory[]>([]);
  const [isLoadingStories, setIsLoadingStories] = useState(false);
  const [selectedStory, setSelectedStory] = useState<SuccessStory | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Get tags from WebSocket via context
  const { wsTagsReceived } = useTagsContext();

  // Function to fetch all available tags
  const fetchTags = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/197899AB`, {
        method: 'GET',
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch tags: ${response.status} ${response.statusText}`);
      }

      const tagsData = await response.json();
      console.log('Tags API response:', tagsData);
      
      setAllTags(tagsData);
    } catch (error) {
      console.error("Error fetching tags:", error);
      setError("Failed to load tags");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch success stories based on selected tags
  const fetchSuccessStories = useCallback(async (tags: TagType[]) => {
    if (tags.length === 0) return;
    
    setIsLoadingStories(true);
    try {
      // Extract tag names for the API request
      const tagNames = tags.map(tag => tag.tag);
      
      // Call the API with the selected tag names
      const response = await fetch(`${API_BASE_URL}/D7231CA6`, {
        method: 'POST',
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          TagNames: tagNames
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch success stories: ${response.status} ${response.statusText}`);
      }

      const responseData = await response.json();
      console.log('Success stories API response:', responseData);
      
      if (responseData.success && Array.isArray(responseData.data)) {
        setSuccessStories(responseData.data);
      } else {
        setSuccessStories([]);
      }
    } catch (error) {
      console.error("Error fetching success stories:", error);
      setError("Failed to load success stories");
      setSuccessStories([]);
    } finally {
      setIsLoadingStories(false);
    }
  }, []);

  // Handle adding a tag
  const handleAddTag = useCallback((tag: TagType) => {
    if (!selectedTags.some(t => t.id === tag.id)) {
      const newSelectedTags = [...selectedTags, tag];
      setSelectedTags(newSelectedTags);
      fetchSuccessStories(newSelectedTags);
    }
    setSearchValue("");
  }, [selectedTags, fetchSuccessStories]);

  // Fetch tags on component mount
  useEffect(() => {
    fetchTags();
  }, [fetchTags]);
  
  // Convert WebSocket tags to the format expected by the component and add them to selectedTags
  useEffect(() => {
    if (wsTagsReceived.length > 0) {
      console.log('Received WebSocket tags:', wsTagsReceived);
      
      // Convert WebSocket tags to the format expected by the component
      wsTagsReceived.forEach(wsTag => {
        // Check if this tag is already in selectedTags
        const tagAlreadySelected = selectedTags.some(tag => 
          tag.tag.toLowerCase() === wsTag.name.toLowerCase() && 
          tag.tagType.name.toLowerCase() === wsTag.type_name.toLowerCase()
        );
        
        if (!tagAlreadySelected) {
          // Create a tag object in the format expected by the component
          const newTag: TagType = {
            id: wsTag.id,
            tag: wsTag.name.toUpperCase(),
            tagTypeId: wsTag.type_id,
            createdDate: new Date().toISOString(),
            tagType: {
              name: wsTag.type_name,
              fColor: 'ffffff',
              bColor: '6532a8'
            }
          };
          
          // Add the tag to selectedTags
          handleAddTag(newTag);
        }
      });
    }
  }, [wsTagsReceived, handleAddTag, selectedTags]);

  // Handle removing a tag
  const handleRemoveTag = (tagId: string) => {
    const newSelectedTags = selectedTags.filter(tag => tag.id !== tagId);
    setSelectedTags(newSelectedTags);
    if (newSelectedTags.length > 0) {
      fetchSuccessStories(newSelectedTags);
    } else {
      setSuccessStories([]);
    }
  };

  // Filter tags based on search input
  const filteredTags = allTags.filter(tag => 
    tag.tag.toLowerCase().includes(searchValue.toLowerCase()) &&
    !selectedTags.some(t => t.id === tag.id)
  );

  // Format tag display name
  const formatTagName = (tag: string) => {
    return tag.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  // Generate a random color for tags
  const getTagColor = (tagType: string, tagName: string) => {
    // Predefined color pairs (background, text)
    const colorPairs = [
      { bg: '#6532a8', text: '#ffffff' }, // Purple
      { bg: '#2563eb', text: '#ffffff' }, // Blue
      { bg: '#16a34a', text: '#ffffff' }, // Green
      { bg: '#dc2626', text: '#ffffff' }, // Red
      { bg: '#ea580c', text: '#ffffff' }, // Orange
      { bg: '#0891b2', text: '#ffffff' }, // Cyan
      { bg: '#4f46e5', text: '#ffffff' }, // Indigo
      { bg: '#be185d', text: '#ffffff' }, // Pink
    ];
    
    // Use a hash of the tag name to consistently get the same color for the same tag
    let hash = 0;
    const str = tagType + tagName;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Get a consistent index based on the hash
    const index = Math.abs(hash) % colorPairs.length;
    return colorPairs[index];
  };



  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const searchContainer = document.getElementById('tag-search-container');
      if (searchContainer && !searchContainer.contains(target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className={`bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors ${className}`}>
      <h2 className="text-xs font-semibold mb-4">Success Stories</h2>
      
      {/* Keywords in the call section */}
      <div className="bg-[#1e1e1e] rounded-lg p-4 mb-4">
        <h3 className="text-xs font-medium text-white mb-3">Keywords in the call</h3>
        
        {/* Search input with selected tags */}
        <div className="relative mb-3" id="tag-search-container">
          <div 
            className="flex flex-wrap items-center gap-2 p-2 rounded-md bg-[#2d2d2d] border border-[#444] min-h-[40px]"
            onClick={() => setShowDropdown(true)}
          >
            {selectedTags.map(tag => (
              <div 
                key={tag.id}
                className="flex items-center gap-1 px-2 py-1 rounded-md text-xs"
                style={{
                  backgroundColor: getTagColor(tag.tagType.name, tag.tag).bg,
                  color: getTagColor(tag.tagType.name, tag.tag).text
                }}
              >
                <span>{tag.tagType.name} : {formatTagName(tag.tag)}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveTag(tag.id);
                  }}
                  className="hover:opacity-80 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <input
              type="text"
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              placeholder={selectedTags.length === 0 ? "Search tags..." : ""}
              className="flex-1 bg-transparent border-none outline-none text-sm text-white min-w-[80px]"
            />
          </div>
          
          {/* Dropdown for search results */}
          {showDropdown && (
            <div 
              className="absolute top-full left-0 right-0 mt-1 bg-[#2d2d2d] border border-[#444] rounded-md max-h-[200px] overflow-y-auto z-10"
            >
              {isLoading ? (
                <div className="p-2 text-center text-sm text-white">Loading...</div>
              ) : filteredTags.length > 0 ? (
                filteredTags.map(tag => (
                  <div
                    key={tag.id}
                    className="p-2 hover:bg-[#3d3d3d] cursor-pointer text-sm text-white"
                    onClick={() => {
                      handleAddTag(tag);
                      setShowDropdown(false);
                    }}
                  >
                    <span className="font-medium">{tag.tagType.name}:</span> {formatTagName(tag.tag)}
                  </div>
                ))
              ) : (
                <div className="p-2 text-center text-sm text-white">No matching tags found</div>
              )}
            </div>
          )}
        </div>
        
        {/* Display example tags */}
        <div className="flex flex-wrap gap-2">
          {allTags.slice(0, 4).map(tag => (
            <div 
              key={tag.id}
              className="flex items-center gap-1 px-2 py-1 rounded-md text-xs cursor-pointer"
              style={{
                backgroundColor: getTagColor(tag.tagType.name, tag.tag).bg,
                color: getTagColor(tag.tagType.name, tag.tag).text
              }}
              onClick={() => {
                if (!selectedTags.some(t => t.id === tag.id)) {
                  handleAddTag(tag);
                }
              }}
            >
              <span>{tag.tagType.name} : {formatTagName(tag.tag)}</span>
              <X className="w-3 h-3" />
            </div>
          ))}
        </div>
      </div>

      {/* Success Stories List */}
      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent">
        {isLoadingStories ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-teams-icon-DEFAULT" />
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <p className="text-xs text-destructive">{error}</p>
          </div>
        ) : successStories.length === 0 ? (
          selectedTags.length > 0 ? (
            <div className="text-center py-4">
              <p className="text-xs text-muted-foreground">No success stories found for the selected tags</p>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-xs text-muted-foreground">Select tags to see relevant success stories</p>
            </div>
          )
        ) : (
          successStories.map((story) => (
            <div
              key={story.id}
              className="p-3 rounded-md bg-muted hover:bg-muted/80 transition-colors cursor-pointer"
              onClick={() => {
                setSelectedStory(story);
                setIsDialogOpen(true);
              }}
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-xs font-medium">{story.dealName}</h3>
                {story.companyName && (
                  <p className="text-xs text-muted-foreground">
                    {story.companyName}
                  </p>
                )}
                {story.dealDescription && (
                  <p className="text-xs line-clamp-2 mt-1">
                    {story.dealDescription}
                  </p>
                )}

                {/* Display tags */}
                {story.successTags && story.successTags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {story.successTags.slice(0, 3).map(tag => (
                      <span
                        key={tag.id}
                        className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-xs"
                        style={{
                          backgroundColor: getTagColor(tag.tagType?.name || 'Tag', tag.tag).bg,
                          color: getTagColor(tag.tagType?.name || 'Tag', tag.tag).text
                        }}
                      >
                        <span className="truncate max-w-[80px]">
                          {formatTagName(tag.tag)}
                        </span>
                      </span>
                    ))}
                    {story.successTags.length > 3 && (
                      <span className="text-xs text-muted-foreground">+{story.successTags.length - 3} more</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Success Story Detail Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xs font-semibold">
              {selectedStory?.dealName}
            </DialogTitle>
          </DialogHeader>

          {selectedStory && (
            <div className="space-y-4 mt-2">
              {/* Company */}
              <div className="flex items-start gap-2">
                <Building className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs font-medium">Company</p>
                  <p className="text-xs text-muted-foreground">{selectedStory.companyName || 'Not specified'}</p>
                </div>
              </div>

              {/* Won Date */}
              <div className="flex items-start gap-2">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-xs font-medium">Won On</p>
                  <p className="text-xs text-muted-foreground">
                    {selectedStory.wonOn || 'Not specified'}
                  </p>
                </div>
              </div>

              {/* Tags */}
              {selectedStory.successTags && selectedStory.successTags.length > 0 && (
                <div className="mt-4">
                  <div className="flex flex-wrap gap-2">
                    {selectedStory.successTags.map(tag => (
                      <span
                        key={tag.id}
                        className="inline-flex items-center px-2 py-1 rounded-sm text-xs"
                        style={{
                          backgroundColor: getTagColor(tag.tagType?.name || 'Tag', tag.tag).bg,
                          color: getTagColor(tag.tagType?.name || 'Tag', tag.tag).text
                        }}
                      >
                        <span className="truncate max-w-[120px]">{formatTagName(tag.tag)}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              {selectedStory.dealDescription && (
                <div className="mt-4">
                  <p className="text-xs font-medium mb-1">Description</p>
                  <p className="text-xs text-muted-foreground whitespace-pre-wrap">{selectedStory.dealDescription}</p>
                </div>
              )}

              {/* What was built */}
              {selectedStory.whatWasBuilt && (
                <div className="mt-4">
                  <p className="text-xs font-medium mb-1">What was built</p>
                  <p className="text-xs text-muted-foreground">{selectedStory.whatWasBuilt}</p>
                </div>
              )}

              {/* What was achieved */}
              {selectedStory.whatWasAchived && (
                <div className="mt-4">
                  <p className="text-xs font-medium mb-1">What was achieved</p>
                  <p className="text-xs text-muted-foreground">{selectedStory.whatWasAchived}</p>
                </div>
              )}

              {/* Contact Names */}
              {selectedStory.contactNames && (
                <div className="mt-4">
                  <p className="text-xs font-medium mb-1">Contacts</p>
                  <p className="text-xs text-muted-foreground">{selectedStory.contactNames}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

