import { useState, useEffect, useCallback } from "react";
import { Search, Loader2, Tag as TagIcon, X, Building, Calendar, CheckCircle, FileText, ExternalLink, Download } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { SuccessModel, Tag } from "../success/SuccessList";
import { useToast } from "@/hooks/use-toast";
import { COLORS } from "@/lib/colors";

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

interface SuccessCardProps {
  className?: string;
}

export function SuccessCard({ className }: SuccessCardProps) {
  const { toast } = useToast();
  const [successEntries, setSuccessEntries] = useState<SuccessModel[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<SuccessModel[]>([]);
  const [searchValue, setSearchValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSuccess, setSelectedSuccess] = useState<SuccessModel | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
  const [isDownloading, setIsDownloading] = useState<string | null>(null);

  // Function to fetch success entries
  const fetchSuccessEntries = useCallback(async (searchTerm: string) => {
    setIsLoading(true);
    setError(null);
    try {
      // Create the payload for the new search API
      const payload = {
        SearchTerm: searchTerm,
        TagTypeIds: [] as string[],  // Empty array for tag type IDs
        IndustryId: null as string | null,  // No industry filter by default
        Page: 1,  // Start with page 1
        PageSize: 10  // Default page size
      };

      console.log('Search payload:', payload);

      // Call the new Search API endpoint
      const response = await fetch(`${API_BASE_URL}/Search`, {
        method: 'POST',
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch success entries: ${response.status} ${response.statusText}`);
      }

      const responseData = await response.json();
      console.log('Search API response:', responseData);
      
      if (!responseData.success) {
        throw new Error('API returned unsuccessful response');
      }
      
      // Extract success entries from the API response format
      // The data property is directly an array of success entries
      const successEntriesData = Array.isArray(responseData.data) ? responseData.data : [];
      
      // Get pagination information if available
      const pagination = responseData.pagination || {
        currentPage: 1,
        pageSize: 10,
        totalCount: successEntriesData.length,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false
      };
      
      console.log('Success entries data:', successEntriesData);
      console.log('Pagination:', pagination);
      
      if (!successEntriesData || successEntriesData.length === 0) {
        console.log('No success entries found in the response');
        setSuccessEntries([]);
        setFilteredEntries([]);
        return;
      }

      // Transform the API response into SuccessModel format
      const successModels: SuccessModel[] = successEntriesData.map((entry: SuccessEntry) => {
        // Process tags if they exist
        const tags = entry.successTags?.map(tag => {
          // Generate random colors if not provided
          const defaultFColor = tag.tagType?.fColor || '#ffffff';
          const defaultBColor = tag.tagType?.bColor || COLORS.STATUS.INFO;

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
          name: entry.dealName || 'Unnamed Success',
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

      console.log('Transformed success models:', successModels);
      setSuccessEntries(successModels);
      setFilteredEntries(successModels);
    } catch (error) {
      console.error("Error fetching success entries:", error);
      setError("Failed to load success stories");
      setSuccessEntries([]);
      setFilteredEntries([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch success entries on component mount
  useEffect(() => {
    fetchSuccessEntries("");
  }, [fetchSuccessEntries]);

  // Fetch documents when a success is selected
  useEffect(() => {
    if (selectedSuccess && isDialogOpen) {
      fetchSuccessDocuments(selectedSuccess.id);
    } else {
      // Clear documents when dialog is closed
      setDocuments([]);
    }
  }, [selectedSuccess, isDialogOpen]);

  // Debounce search input
  const debounce = <T extends (...args: unknown[]) => void>(func: T, delay: number) => {
    let timer: NodeJS.Timeout;
    return (...args: Parameters<T>) => {
      clearTimeout(timer);
      timer = setTimeout(() => func(...args), delay);
    };
  };

  // Debounced search function
  const debouncedSearch = useCallback((searchTerm: string) => {
    const timer = setTimeout(() => {
      fetchSuccessEntries(searchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [fetchSuccessEntries]);

  // Handle search input changes
  useEffect(() => {
    if (searchValue.trim() === "") {
      fetchSuccessEntries("");
    } else {
      debouncedSearch(searchValue);
    }
  }, [searchValue, debouncedSearch, fetchSuccessEntries]);

  // Function to download a document
  const handleDownloadDocument = async (documentId: string, fileName: string) => {
    if (!documentId) return;

    setIsDownloading(documentId);
    try {
      // Call the download API
      const response = await fetch(`https://saleslife-documents-api-811039469089.europe-north1.run.app/documents/download/document/${documentId}`, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || 'bef101cd-4eeb-4418-ae6f-660a51f6407d'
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

      // Show success toast
      toast({
        title: "Download successful",
        description: `${fileName} has been downloaded.`,
        variant: "default",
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
  };

  // Fetch documents for a specific success story
  const fetchSuccessDocuments = async (successId: string) => {
    if (!successId) return;

    setIsLoadingDocuments(true);
    try {
      // Get the required IDs
      const orgID = localStorage.getItem('orgId') || '';

      // Use the API endpoint for listing documents
      const response = await fetch(`https://saleslife-documents-api-811039469089.europe-north1.run.app/documents/list/success/${orgID}/${successId}`, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || 'bef101cd-4eeb-4418-ae6f-660a51f6407d'
        }
      });

      if (!response.ok) {
        console.error(`Failed to fetch documents: ${response.status}`);
        return;
      }

      const data = await response.json();

      // Get documents from the response
      const documentArray = data.documents || [];

      if (documentArray.length > 0) {
        setDocuments(documentArray.map((doc: DocumentResponse) => ({
          id: doc.document_id || '',
          name: doc.filename || 'Unnamed Document',
          url: doc.gcs_path || '',
          uploadDate: doc.created_at || new Date().toISOString(),
          fileType: doc.filename ? doc.filename.split('.').pop() || 'unknown' : 'unknown'
        })));
      } else {
        setDocuments([]);
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
      setDocuments([]);
    } finally {
      setIsLoadingDocuments(false);
    }
  };



  return (
    <div className={`bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <TagIcon className="w-4 h-4 text-teams-icon-DEFAULT" />
          <h2 className="text-sm font-semibold">Success Stories</h2>
          {/* <span className="text-xs text-muted-foreground ml-1">
            ({filteredEntries.length})
          </span> */}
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
        {isLoading && searchValue && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
          </div>
        )}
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
          // Show only the first 3 items when not searching, otherwise show all filtered items
          (searchValue ? filteredEntries : filteredEntries.slice(0, 3)).map((success) => (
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
                          backgroundColor: tag.bColor || COLORS.STATUS.INFO,
                          color: tag.fColor || '#ffffff'
                        }}
                      >
                        <span className="truncate max-w-[80px]">
                          {/* Display clean tag name without any ID */}
                          {tag.name.includes('tag-') ? tag.name.split('-')[1] : tag.name}
                        </span>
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

              {/* Won Date - showing date only, no time */}
              <div className="flex items-start gap-2">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Won On</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedSuccess.wonOn
                      ? new Date(selectedSuccess.wonOn).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
                      : 'Not specified'}
                  </p>
                </div>
              </div>

              {/* Tags */}
              {selectedSuccess.tags && selectedSuccess.tags.length > 0 && (
                <div className="mt-4">
                  {/* <p className="text-sm font-medium mb-2">Tags</p> */}
                  <div className="flex flex-wrap gap-2">
                    {selectedSuccess.tags.map(tag => (
                      <span
                        key={tag.id}
                        className="inline-flex items-center px-2 py-1 rounded-sm text-xs"
                        style={{
                          backgroundColor: tag.bColor || COLORS.STATUS.INFO,
                          color: tag.fColor || '#ffffff'
                        }}
                      >
                        <span className="truncate max-w-[120px]">{tag.name}</span>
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

              {/* Documents section */}
              {isLoadingDocuments ? (
                <div className="mt-4 flex justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-teams-icon-DEFAULT" />
                </div>
              ) : documents.length > 0 ? (
                <div className="mt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4 text-teams-icon-DEFAULT" />
                    <p className="text-sm font-medium">Documents</p>
                  </div>
                  <div className="space-y-2">
                    {documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-teams-icon-DEFAULT" />
                          <span className="text-sm truncate max-w-[300px]">{doc.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  onClick={() => handleDownloadDocument(doc.id, doc.name)}
                                  className="p-1 rounded-md hover:bg-teams-input teams-transition"
                                  disabled={isDownloading === doc.id}
                                >
                                  {isDownloading === doc.id ? (
                                    <Loader2 className="w-4 h-4 text-teams-accent animate-spin" />
                                  ) : (
                                    <Download className="w-4 h-4 text-teams-accent" />
                                  )}
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Download</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <a
                                  href={doc.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1 rounded-md hover:bg-teams-input teams-transition"
                                >
                                  <ExternalLink className="w-4 h-4 text-teams-accent" />
                                </a>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Open in new tab</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
