import { useState, useEffect, useCallback, useRef } from "react";
import { Search, X, Building, Calendar, Loader2, GripHorizontal, Download, FileText } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTagsContext } from "@/contexts/useTagsContext";
import { WebSocketTag } from "@/contexts/TagsTypes";
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/utils/analytics";

// Utility function to format date to show only the date part (YYYY-MM-DD)
const formatDateOnly = (dateString: string | undefined): string => {
  if (!dateString) return "Not specified";
  try {
    // Handle the specific API date format: "DD/MM/YYYY h:mm:ss AM/PM"
    // Example: "20/05/2025 4:28:04 AM"
    if (dateString.includes('/')) {
      // Extract the date parts
      const parts = dateString.split(' ')[0].split('/');
      if (parts.length === 3) {
        const day = parts[0];
        const month = parts[1];
        const year = parts[2];
        
        // Return in YYYY-MM-DD format
        return `${year}-${month}-${day}`;
      }
    }
    
    // Fallback to standard date parsing for other formats
    const date = new Date(dateString);
    
    // Check if the date is valid
    if (isNaN(date.getTime())) {
      console.log('Invalid date from string:', dateString);
      return "Date format not recognized";
    }
    
    // Format date as YYYY-MM-DD using local date methods
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return "Invalid date format";
  }
};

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

interface Document {
  id: string;
  name: string;
  url: string;
  uploadDate: string;
  fileType: string;
}

// Interface for document API response
interface DocumentResponse {
  document_id: string;
  filename: string;
  gcs_path: string;
  is_uploaded: boolean;
  is_processed: boolean;
  created_at: string;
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
  documents?: Document[];
}

interface SuccessStoriesCardProps {
  className?: string;
  companies?: { id: string; name: string; domain?: string }[];
}

export function SuccessStoriesCard({ className, companies = [] }: SuccessStoriesCardProps) {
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
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isDownloading, setIsDownloading] = useState<string | null>(null);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
  
  // Get tags from WebSocket via context
  const { wsTagsReceived } = useTagsContext();

  // Fetch documents related to a success story
  const fetchDocuments = useCallback(async (successId: string) => {
    setIsLoadingDocuments(true);
    try {
      // Get the required IDs
      const orgID = localStorage.getItem('orgId') || '';

      // Use the API endpoint for listing documents
      const response = await fetch(`https://412829ae.1pageplus.com/documents/list/success/${orgID}/${successId}`, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        console.error(`Failed to fetch documents: ${response.status}`);
        return [];
      }

      const data = await response.json();

      // Get documents from the response
      const documentArray = data.documents || [];

      if (documentArray.length > 0) {
        const docs = documentArray.map((doc: DocumentResponse) => ({
          id: doc.document_id || '',
          name: doc.filename || 'Unnamed Document',
          url: doc.gcs_path || '',
          uploadDate: doc.created_at || new Date().toISOString(),
          fileType: doc.filename ? doc.filename.split('.').pop() || 'unknown' : 'unknown'
        }));

        // Track document list fetched
        trackEvent('success_documents_fetched', {
          success_id: successId,
          document_count: documentArray.length
        });

        return docs;
      } else {
        return [];
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
      return [];
    } finally {
      setIsLoadingDocuments(false);
    }
  }, []);

  // Function to download a document
  const handleDownloadDocument = useCallback(async (documentId: string, fileName: string) => {
    if (!documentId) return;

    setIsDownloading(documentId);
    try {
      // Call the download API
      const response = await fetch(`https://412829ae.1pageplus.com/documents/download/document/${documentId}`, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to download document: ${response.status}`);
      }

      // Get the blob from the response
      const blob = await response.blob();

      // Create a URL for the blob
      const url = window.URL.createObjectURL(blob);

      // Create a temporary link element
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName || 'document';
      document.body.appendChild(a);

      // Click the link to trigger the download
      a.click();

      // Clean up
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      // Track successful download
      trackEvent('success_document_downloaded', {
        document_id: documentId,
        file_name: fileName
      });

      // Show success toast
      toast({
        title: "Download successful",
        description: `${fileName} has been downloaded.`,
        duration: 3000
      });
    } catch (error) {
      console.error('Error downloading document:', error);

      // Show error toast
      toast({
        title: "Download failed",
        description: "There was a problem downloading the document. Please try again.",
        variant: "destructive",
        duration: 5000
      });
    } finally {
      setIsDownloading(null);
    }
  }, []);

  // Create a function to call the /DDD97359 API
  const createCompanySuccess = useCallback(async (successTagId: string, isActive: boolean) => {
    try {
      // Get the company IDs from the meeting data
      const companyIds = companies.map(company => company.id);
      
      if (companyIds.length === 0) {
        console.log('No company IDs available for the meeting');
        return;
      }
      
      console.log(`Calling /DDD97359 API with successTagId: ${successTagId}, isActive: ${isActive}, companyIds:`, companyIds);
      
      const response = await fetch(`${API_BASE_URL}/DDD97359`, {
        method: 'POST',
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          SuccessTagId: successTagId,
          IsActive: isActive,
          CompanyIds: companyIds
        })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to create company success: ${response.status} ${response.statusText}`);
      }
      
    } catch (error) {
      console.error("Error creating company success:", error);
    }
  }, [companies]);

  // Fetch the latest success stories (no tags)
  const fetchLatestSuccessStories = useCallback(async () => {
    setIsLoadingStories(true);
    try {
      // Use the same endpoint but with an empty tag array to get all stories
      const response = await fetch(`${API_BASE_URL}/D7231CA6`, {
        method: 'POST',
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          TagNames: []
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch latest success stories: ${response.status} ${response.statusText}`);
      }

      const responseData = await response.json();
      console.log('Latest success stories API response:', responseData);
      
      if (responseData.success && Array.isArray(responseData.data)) {
        // Sort by creation date (newest first) and limit to the latest 3 stories
        const sortedStories = [...responseData.data].sort((a, b) => {
          return new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime();
        });
        setSuccessStories(sortedStories.slice(0, 3));
      } else {
        setSuccessStories([]);
      }
    } catch (error) {
      console.error("Error fetching latest success stories:", error);
      setError("Failed to load latest success stories");
      setSuccessStories([]);
    } finally {
      setIsLoadingStories(false);
    }
  }, [setError, setSuccessStories]);

  // Fetch success stories based on selected tags
  const fetchSuccessStories = useCallback(async (tags: TagType[]) => {
    if (tags.length === 0) {
      // If no tags are selected, fetch the latest stories instead
      return fetchLatestSuccessStories();
    }
    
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
  }, [setError, setSuccessStories, fetchLatestSuccessStories]);

  // Handle adding a tag
  const handleAddTag = useCallback((tag: TagType) => {
    if (!selectedTags.some(t => t.id === tag.id)) {
      const newSelectedTags = [...selectedTags, tag];
      setSelectedTags(newSelectedTags);
      fetchSuccessStories(newSelectedTags);
      
      // Call the API with isActive = true for manually added tags
      createCompanySuccess(tag.id, true);
    }
    setSearchValue("");
  }, [selectedTags, fetchSuccessStories, createCompanySuccess]);
  
  // Fetch documents when a story is selected
  const handleStorySelect = useCallback(async (story: SuccessStory) => {
    setSelectedStory(story);
    setIsDialogOpen(true);
    
    // Fetch documents for the selected story
    if (story.id) {
      const docs = await fetchDocuments(story.id);
      setDocuments(docs);
      
      // Update the story with documents
      const updatedStory = { ...story, documents: docs };
      setSelectedStory(updatedStory);
    }
  }, [fetchDocuments]);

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

  // Fetch tags and latest success stories on component mount
  useEffect(() => {
    fetchTags();
    fetchLatestSuccessStories();
  }, [fetchTags, fetchLatestSuccessStories]);
  
  // This function has been moved up to fix the order of declarations
  
  // This will log new websocket tags and call the API
  useEffect(() => {
    if (wsTagsReceived.length > 0) {
      console.log('Received WebSocket tags:', wsTagsReceived);
      
      // Find the tag in allTags to get the correct ID
      wsTagsReceived.forEach(wsTag => {
        // First check if this tag already exists in allTags
        const existingTag = allTags.find(tag => 
          tag.tag.toLowerCase() === wsTag.name.toLowerCase() && 
          tag.tagType.name.toLowerCase() === wsTag.type_name.toLowerCase()
        );
        
        if (existingTag) {
          // Call the API with isActive = false for WebSocket tags
          createCompanySuccess(existingTag.id, false);
        } else {
          console.log(`Tag "${wsTag.name}" not found in the available tags`);
        }
      });
    }
  }, [wsTagsReceived, allTags, createCompanySuccess]);
  
  // Convert WebSocket tag to the format expected by the component
  const convertWebSocketTagToTagType = (wsTag: WebSocketTag): TagType => {
    return {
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
  };

  // Handle removing a tag
  const handleRemoveTag = useCallback((tagId: string) => {
    const newSelectedTags = selectedTags.filter(tag => tag.id !== tagId);
    setSelectedTags(newSelectedTags);
    // If no tags are selected, fetch the latest stories
    fetchSuccessStories(newSelectedTags);
  }, [selectedTags, fetchSuccessStories]);

  // Filter tags based on search input
  const filteredTags = allTags.filter(tag => 
    tag.tag.toLowerCase().includes(searchValue.toLowerCase()) &&
    !selectedTags.some(t => t.id === tag.id)
  );

  // Format tag display name
  const formatTagName = (tag: string) => {
    return tag.replace(/_/g, ' ')
      .toLowerCase()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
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
      <h2 className="text-sm font-semibold mb-4">Success Stories</h2>
      
      {/* Section 1: Keywords in the call */}
      <div className="bg-[#1e1e1e] rounded-lg p-4 mb-4">
        <h3 className="text-sm font-medium text-white mb-3">Keywords in the call</h3>
        
        <div className="flex flex-wrap gap-2">
          {wsTagsReceived.length > 0 ? (
            wsTagsReceived.map(tag => {
              // Check if this tag is already in selectedTags
              const isAlreadySelected = selectedTags.some(t => 
                t.tag.toLowerCase() === tag.name.toLowerCase() && 
                t.tagType.name.toLowerCase() === tag.type_name.toLowerCase()
              );
              
              return (
                <div 
                  key={tag.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', JSON.stringify(tag));
                    e.currentTarget.classList.add('opacity-50');
                  }}
                  onDragEnd={(e) => {
                    e.currentTarget.classList.remove('opacity-50');
                  }}
                  className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs cursor-grab ${isAlreadySelected ? 'opacity-50' : ''}`}
                  style={{
                    backgroundColor: getTagColor(tag.type_name, tag.name).bg,
                    color: getTagColor(tag.type_name, tag.name).text
                  }}
                >
                  <GripHorizontal className="w-3 h-3 mr-1" />
                  <span>{tag.type_name} : {formatTagName(tag.name)}</span>
                </div>
              );
            })
          ) : (
            <div className="text-center w-full py-2">
              <p className="text-sm text-muted-foreground">No keywords detected yet</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Section 2: Search bar */}
      <div className="bg-[#1e1e1e] rounded-lg p-4 mb-4">
        <h3 className="text-sm font-medium text-white mb-3">Search success stories</h3>
        
        {/* Search input with selected tags */}
        <div className="relative mb-3" id="tag-search-container">
          <div 
            className="flex flex-wrap items-center gap-2 p-2 rounded-md bg-[#2d2d2d] border border-[#444] min-h-[40px]"
            onClick={() => setShowDropdown(true)}
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.classList.add('border-teams-icon-DEFAULT');
            }}
            onDragLeave={(e) => {
              e.currentTarget.classList.remove('border-teams-icon-DEFAULT');
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('border-teams-icon-DEFAULT');
              try {
                const tagData = JSON.parse(e.dataTransfer.getData('text/plain'));
                // Check if this tag is already in selectedTags
                const tagAlreadySelected = selectedTags.some(tag => 
                  tag.tag.toLowerCase() === tagData.name.toLowerCase() && 
                  tag.tagType.name.toLowerCase() === tagData.type_name.toLowerCase()
                );
                
                if (!tagAlreadySelected) {
                  // First check if this tag exists in allTags to get the correct ID
                  const existingTag = allTags.find(tag => 
                    tag.tag.toLowerCase() === tagData.name.toLowerCase() && 
                    tag.tagType.name.toLowerCase() === tagData.type_name.toLowerCase()
                  );
                  
                  if (existingTag) {
                    // Use the existing tag with the correct ID
                    handleAddTag(existingTag);
                    // API call is handled in handleAddTag
                  } else {
                    // Use the data from the drag event
                    const newTag = convertWebSocketTagToTagType(tagData);
                    handleAddTag(newTag);
                  }
                }
              } catch (error) {
                console.error('Error handling dropped tag:', error);
              }
            }}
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
      </div>

      {/* Success Stories List */}
      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent">
        {isLoadingStories ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-teams-icon-DEFAULT" />
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        ) : successStories.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">
              {selectedTags.length > 0 
                ? "No success stories found for the selected tags" 
                : "No success stories available"}
            </p>
          </div>
        ) : (
          successStories.map((story) => (
            <div
              key={story.id}
              className="p-3 rounded-md bg-muted hover:bg-muted/80 transition-colors cursor-pointer"
              onClick={() => handleStorySelect(story)}
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-medium">{story.dealName}</h3>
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
            <DialogTitle className="text-xl font-semibold">
              {selectedStory?.dealName}
            </DialogTitle>
          </DialogHeader>

          {selectedStory && (
            <div className="space-y-4 mt-2">
              {/* Company */}
              {selectedStory.companyName && (
                <div className="flex items-start gap-2">
                  <Building className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Company</p>
                    <p className="text-sm text-muted-foreground">{selectedStory.companyName}</p>
                  </div>
                </div>
              )}

              {/* Won Date */}
              {selectedStory.wonOn && (
                <div className="flex items-start gap-2">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Won On</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDateOnly(selectedStory.wonOn)}
                    </p>
                  </div>
                </div>
              )}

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
                  <p className="text-sm font-medium mb-1">Description</p>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{selectedStory.dealDescription}</p>
                </div>
              )}

              {/* What was built */}
              {selectedStory.whatWasBuilt && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-1">What was built</p>
                  <p className="text-sm text-muted-foreground">{selectedStory.whatWasBuilt}</p>
                </div>
              )}

              {/* What was achieved */}
              {selectedStory.whatWasAchived && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-1">What was achieved</p>
                  <p className="text-sm text-muted-foreground">{selectedStory.whatWasAchived}</p>
                </div>
              )}
              
              {/* Documents Section */}
              <div className="mt-6 border-t pt-4">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <h3 className="text-sm font-medium">Documents</h3>
                </div>
                
                {isLoadingDocuments ? (
                  <div className="flex justify-center items-center py-4">
                    <Loader2 className="w-5 h-5 animate-spin text-teams-icon-DEFAULT" />
                    <span className="ml-2 text-sm text-muted-foreground">Loading documents...</span>
                  </div>
                ) : documents && documents.length > 0 ? (
                  <div className="space-y-2">
                    {documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between bg-muted/50 p-2 rounded-md">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <span className="text-sm truncate">{doc.name}</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex-shrink-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadDocument(doc.id, doc.name);
                          }}
                          disabled={isDownloading === doc.id}
                        >
                          {isDownloading === doc.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Download className="h-4 w-4" />
                          )}
                          <span className="ml-1">Download</span>
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No documents available</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
