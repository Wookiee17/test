import { useState, useEffect, useRef, DragEvent, useCallback } from "react";
import { ChevronLeft, Pencil, Loader2, Save, Users, X, Plus, Tag as TagIcon, Upload, FileText, Download, Check, ChevronsUpDown } from "lucide-react";
import { trackEvent } from "@/utils/analytics";
import { cn, API_ENDPOINTS, GoLang_API_BASE_URL, API_BASE_URL } from "@/lib/utils";
import { SuccessModel, Tag } from "./SuccessList";
// import { AddSuccessForm } from "./AddSuccessForm";
import { RichTextEditor } from "../common/RichTextEditor";
import { Button } from "@/components/ui/button";
import { useDropzone } from "react-dropzone";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";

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

interface Industry {
  code: string;
  title: string;
}

interface Project {
  id: string;
  project: string;
  isActive: boolean;
}

interface TagType {
  id: string;
  name: string;
}

interface SuccessDetailViewProps {
  success: SuccessModel | null;
  onBack: () => void;
  onEdit: (success: SuccessModel) => void;
  onUpdate: (updatedSuccess: SuccessModel) => void;
  isEditing: boolean;
  isLoading?: boolean;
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

export function SuccessDetailView({
  success,
  onBack,
  onEdit,
  onUpdate,
  isEditing,
  isLoading = false,
}: SuccessDetailViewProps) {
  const { toast } = useToast();
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [industrySearch, setIndustrySearch] = useState('');
  const [industryPopoverOpen, setIndustryPopoverOpen] = useState(false);
  const [filteredIndustries, setFilteredIndustries] = useState<Industry[]>([]);
  
  // Projects state
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectSearch, setProjectSearch] = useState('');
  const [projectPopoverOpen, setProjectPopoverOpen] = useState(false);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [tagTypes, setTagTypes] = useState<TagType[]>([]);
  const [editedSuccess, setEditedSuccess] = useState<Partial<SuccessModel>>({});
  const [isLoadingIndustries, setIsLoadingIndustries] = useState(false);
  const [isLoadingTagTypes, setIsLoadingTagTypes] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newTag, setNewTag] = useState({ name: '', type: '' });
  const [tags, setTags] = useState<Tag[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isDownloading, setIsDownloading] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [documentUrl, setDocumentUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch documents related to this success story
  const fetchDocuments = useCallback(async () => {
    if (!success) return;

    try {
      // Get the required IDs
      const orgID = localStorage.getItem('orgId') || '';
      const successID = success.id || '';

      // Use the new API endpoint for listing documents
      const response = await fetch(`https://saleslife-documents-api-811039469089.europe-north1.run.app/documents/list/success/${orgID}/${successID}`, {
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

        // Track document list fetched
        trackEvent('success_documents_fetched', {
          success_id: successID,
          document_count: documentArray.length
        });
      } else {
        setDocuments([]);
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
      setDocuments([]);
    }
  }, [success]);

  // Fetch tag types from API
  const fetchTagTypes = useCallback(async () => {
    setIsLoadingTagTypes(true);
    try {
      const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.GET_TAG_TYPES}`, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch tag types: ${response.status}`);
      }

      const data = await response.json();
      console.log('Tag types API response:', data);

      // Check different possible response structures
      if (data && Array.isArray(data)) {
        // Direct array response
        setTagTypes(data.map((item: { id?: string; name: string }) => ({
          id: item.id || item.name,
          name: item.name
        })));
      } else if (data && data.data && Array.isArray(data.data)) {
        // Response with data property containing array
        setTagTypes(data.data.map((item: { id?: string; name: string }) => ({
          id: item.id || item.name,
          name: item.name
        })));
      } else if (data && typeof data === 'object') {
        // Response with object structure
        const extractedTypes = [];
        for (const key in data) {
          if (Object.prototype.hasOwnProperty.call(data, key)) {
            extractedTypes.push({
              id: key,
              name: data[key]
            });
          }
        }
        setTagTypes(extractedTypes);
      } else {
        // Fallback to default tag types if API fails
        console.warn('Using fallback tag types due to unexpected API response format');
        setTagTypes([
          { id: 'product', name: 'Product' },
          { id: 'feature', name: 'Feature' },
          { id: 'industry', name: 'Industry' },
          { id: 'use_case', name: 'Use Case' },
          { id: 'outcome', name: 'Outcome' },
          { id: 'other', name: 'Other' }
        ]);
      }
    } catch (error) {
      console.error('Error fetching tag types:', error);
      // Fallback to default tag types if API fails
      setTagTypes([
        { id: 'product', name: 'Product' },
        { id: 'feature', name: 'Feature' },
        { id: 'industry', name: 'Industry' },
        { id: 'use_case', name: 'Use Case' },
        { id: 'outcome', name: 'Outcome' },
        { id: 'other', name: 'Other' }
      ]);
    } finally {
      setIsLoadingTagTypes(false);
    }
  }, []);

  // Handle adding a new tag
  const handleAddTag = () => {
    if (newTag.name.trim() && newTag.type) {
      // Find the selected tag type to get its name
      const selectedTagType = tagTypes.find(tagType => tagType.id === newTag.type);

      const newTagItem: Tag = {
        id: `tag-${Date.now()}`,
        name: newTag.name.trim(),
        type: selectedTagType?.name || newTag.type,
        tagTypeId: newTag.type // Store the tagTypeId for the API call
      };

      const updatedTags = [...tags, newTagItem];
      setTags(updatedTags);

      // Update editedSuccess with the new tags
      setEditedSuccess(prev => ({
        ...prev,
        tags: updatedTags
      }));

      // Reset the new tag form
      setNewTag({ name: '', type: '' });
    }
  };

  // Handle removing a tag
  const handleRemoveTag = (tagId: string) => {
    const updatedTags = tags.filter(tag => tag.id !== tagId);
    setTags(updatedTags);

    // Update editedSuccess with the updated tags
    setEditedSuccess(prev => ({
      ...prev,
      tags: updatedTags
    }));
  };

  // Fetch projects from API
  const fetchProjects = useCallback(async () => {
    setIsLoadingProjects(true);
    try {
      const response = await fetch(`${API_BASE_URL}/B2AB0361`, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || 'bef101cd-4eeb-4418-ae6f-660a51f6407d'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch projects: ${response.status}`);
      }

      const data = await response.json();
      
      // Handle the specific response format
      if (data && data.success && data.data && Array.isArray(data.data)) {
        // Filter only active projects
        const activeProjects = data.data.filter((project: Project) => project.isActive);
        setProjects(activeProjects);
        setFilteredProjects(activeProjects);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setIsLoadingProjects(false);
    }
  }, []);

  // Handle project search
  const handleProjectSearch = useCallback((searchTerm: string) => {
    setProjectSearch(searchTerm);
    if (!searchTerm.trim()) {
      setFilteredProjects(projects);
      return;
    }
    
    const filtered = projects.filter(project => 
      project.project.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProjects(filtered);
  }, [projects]);

  // Handle selecting a project from search results
  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    setProjectSearch(project.project);
    
    // Add project as a tag with the specific tagTypeId
    addProjectAsTag(project);
    
    setProjectPopoverOpen(false); // Close the popover after selection
  };

  // Add project as a tag
  const addProjectAsTag = (project: Project) => {
    const PROJECT_TAG_TYPE_ID = '6969F377-9EE4-4634-A95D-7C03F9108C5A';
    
    // First, remove any existing project tags
    let updatedTags = tags.filter(tag => tag.tagTypeId !== PROJECT_TAG_TYPE_ID);
    
    // Create a new tag for the project
    const newProjectTag: Tag = {
      id: `tag-project-${Date.now()}`,
      name: project.project,
      type: 'Project', // Display name
      tagTypeId: PROJECT_TAG_TYPE_ID // Specific tagTypeId for projects
    };

    // Add the new project tag
    updatedTags = [...updatedTags, newProjectTag];
    console.log('Project tag updated:', newProjectTag);
    
    // Update the tags state with the new array
    setTags(updatedTags);

    // Update editedSuccess with the new tags
    setEditedSuccess(prev => {
      const updatedSuccess = {
        ...prev,
        tags: updatedTags
      };
      console.log('Updated success with tags:', updatedSuccess);
      return updatedSuccess;
    });
    
    // Track project added as tag
    trackEvent('project_added_as_tag', {
      project_id: project.id,
      project_name: project.project,
      is_replacement: true
    });
  };

  const fetchIndustries = useCallback(async () => {
    setIsLoadingIndustries(true);
    try {
      const response = await fetch(`${GoLang_API_BASE_URL}/${API_ENDPOINTS.GET_INDUSTRY_LIST}`, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || 'bef101cd-4eeb-4418-ae6f-660a51f6407d'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch industries: ${response.status}`);
      }

      const data = await response.json();
      if (data.data && Array.isArray(data.data)) {
        setIndustries(data.data);
        setFilteredIndustries(data.data);
      }
    } catch (error) {
      console.error('Error fetching industries:', error);
    } finally {
      setIsLoadingIndustries(false);
    }
  }, []);

  // Handle industry search
  const handleIndustrySearch = useCallback((searchTerm: string) => {
    setIndustrySearch(searchTerm);
    if (!searchTerm.trim()) {
      setFilteredIndustries(industries);
      return;
    }
    
    const filtered = industries.filter(industry => 
      industry.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredIndustries(filtered);
  }, [industries]);

  // Handle selecting an industry from search results
  const handleSelectIndustry = (industry: Industry) => {
    handleInputChange('IndustryId', industry.title);
    setIndustrySearch(industry.title);
    setIndustryPopoverOpen(false); // Close the popover after selection
  };

  // Handle adding a custom industry
  const handleAddCustomIndustry = () => {
    if (industrySearch.trim()) {
      // Create a custom industry object
      const customIndustry: Industry = {
        code: `custom-${Date.now()}`,
        title: industrySearch.trim()
      };
      
      // Add to industries list
      setIndustries(prev => [...prev, customIndustry]);
      
      // Select this industry
      handleInputChange('IndustryId', customIndustry.title);
      
      // Track custom industry added
      trackEvent('custom_industry_added', {
        industry_name: customIndustry.title
      });
    }
  };

  const handleInputChange = (field: keyof SuccessModel, value: string) => {
    setEditedSuccess(prev => ({
      ...prev,
      [field]: value
    }));

    // If the industry is being changed, also add it as a tag
    if (field === 'IndustryId' && value) {
      // Find the industry tag type
      const industryTagType = tagTypes.find(t => t.name.toLowerCase() === 'industry');
      
      if (industryTagType) {
        // Find if there's already an industry tag by checking the tagTypeId
        const existingIndustryTagIndex = tags.findIndex(tag => 
          tag.tagTypeId === industryTagType.id
        );

        // Create a new tag for the industry
        const newIndustryTag: Tag = {
          id: existingIndustryTagIndex >= 0 ? tags[existingIndustryTagIndex].id : `tag-industry-${Date.now()}`,
          name: value,
          type: industryTagType.name,
          tagTypeId: industryTagType.id
        };

        let updatedTags: Tag[];
        
        if (existingIndustryTagIndex >= 0) {
          // Replace the existing industry tag
          updatedTags = [...tags];
          updatedTags[existingIndustryTagIndex] = newIndustryTag;
        } else {
          // Add the new industry tag
          updatedTags = [...tags, newIndustryTag];
        }
        
        setTags(updatedTags);

        // Update editedSuccess with the new tags
        setEditedSuccess(prev => ({
          ...prev,
          [field]: value,
          tags: updatedTags
        }));
        
        // Track industry tag added or replaced
        trackEvent('industry_tag_updated', {
          industry_name: value,
          is_replacement: existingIndustryTagIndex >= 0
        });
      }
    }
  };

  const onCancel = () => {
    // Reset edited values and go back
    setEditedSuccess({});
    setTags(success?.tags || []);
    onBack();
  };

  const handleSave = async () => {
    if (success && editedSuccess) {
      setIsSaving(true);
      try {
        // Prepare the tags in the format required by the API
        const formattedTags = tags.map(tag => {
          // Ensure we have a valid TagTypeId
          if (!tag.tagTypeId && tag.type) {
            // Try to find the tag type ID from the tagTypes list
            const matchingTagType = tagTypes.find(tt => tt.name === tag.type);
            if (matchingTagType) {
              tag.tagTypeId = matchingTagType.id;
            }
          }

          return {
            Tag: tag.id,
            TagTypeId: tag.tagTypeId, // Use the tagTypeId from the API response
            Name: tag.name,
            FColor: tag.fColor || "",
            BColor: tag.bColor || ""
          };
        });

        // Prepare the update payload
        const updatePayload = {
          SuccessId: success.id,
          IndustryId: editedSuccess.IndustryId || success.IndustryId || "",
          WhatWasBuilt: editedSuccess.whatWasBuilt || success.whatWasBuilt || "",
          WhatWasAchived: editedSuccess.whatWasAchieved || success.whatWasAchieved || "",
          TagIds: formattedTags,
          DocumentUrl: documentUrl || ""
        };

        // Make the API call
        const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.UPDATE_SUCCESS}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'authToken': localStorage.getItem('authToken') || ''
          },
          body: JSON.stringify(updatePayload)
        });

        if (!response.ok) {
          throw new Error(`Failed to update success: ${response.status}`);
        }

        // Create the updated success model to pass back to the parent component
        const updatedSuccess: SuccessModel = {
          ...success,
          ...editedSuccess,
          IndustryId: editedSuccess.IndustryId || success.IndustryId,
          whatWasBuilt: editedSuccess.whatWasBuilt || success.whatWasBuilt,
          whatWasAchieved: editedSuccess.whatWasAchieved || success.whatWasAchieved,
          tags: tags,
          documentUrl: documentUrl || success.documentUrl,
          updatedAt: new Date().toISOString()
        };

        // Call the onUpdate callback with the updated success
        onUpdate(updatedSuccess);

        console.log('Success updated successfully');
      } catch (error) {
        console.error('Error updating success:', error);
        // You could add a toast notification here for error feedback
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  const handleFileUpload = (files: FileList) => {
    if (files.length > 0 && success) {
      setIsUploading(true);
      const file = files[0];
      const formData = new FormData();
      formData.append('file', file);

      // Get the required IDs
      const orgID = localStorage.getItem('orgId') || '';
      const successID = success.id || '';

      // Use the new API endpoint
      fetch(`https://saleslife-documents-api-811039469089.europe-north1.run.app/documents/upload/success/${orgID}/${successID}`, {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        },
        body: formData
      })
      .then(response => response.json())
      .then(data => {
        // Check if the response has the expected structure
        if (data && data.document_id) {
          const newDocument: Document = {
            id: data.document_id,
            name: data.filename || file.name,
            url: data.gcs_path || '',
            uploadDate: data.created_at || new Date().toISOString(),
            fileType: data.filename ? data.filename.split('.').pop() : file.type
          };
          setDocuments(prev => [...prev, newDocument]);
          setDocumentUrl(data.gcs_path || '');

          // Refresh the document list to ensure we have the latest data
          fetchDocuments();

          // Show success toast
          toast({
            title: "Upload successful",
            description: `${file.name} has been uploaded.`,
            variant: "default",
            duration: 3000
          });
        }

        // Track successful upload
        trackEvent('success_document_uploaded', {
          success_id: successID,
          file_name: file.name,
          file_type: file.type,
          file_size: file.size
        });
      })
      .catch(error => {
        console.error('Error uploading document:', error);

        // Show error toast
        toast({
          title: "Upload failed",
          description: "There was a problem uploading the document. Please try again.",
          variant: "destructive",
          duration: 5000
        });
      })
      .finally(() => setIsUploading(false));
    }
  };


  // Function to download a document
  const handleDownloadDocument = useCallback(async (documentId: string, fileName: string) => {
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

      // Track successful download
      trackEvent('success_document_downloaded', {
        document_id: documentId,
        file_name: fileName
      });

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
  }, [toast]);

  const handleRemoveDocument = useCallback(async (documentId: string) => {
    if (!success) return;

    // Show loading state
    setIsUploading(true);

    try {
      // Get the success ID
      const successID = success.id;

      // Call the delete document API with document ID in the URL
      const response = await fetch(`https://saleslife-documents-api-811039469089.europe-north1.run.app/documents/delete/document/${documentId}`, {
        method: 'DELETE',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || 'bef101cd-4eeb-4418-ae6f-660a51f6407d'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to delete document: ${response.status}`);
      }

      // Update the UI by removing the document from the list
      const updatedDocuments = documents.filter(doc => doc.id !== documentId);
      setDocuments(updatedDocuments);

      // Clear the document URL if it was the selected document
      const deletedDoc = documents.find(doc => doc.id === documentId);
      if (deletedDoc && deletedDoc.url === documentUrl) {
        setDocumentUrl('');
      }

      // Track successful deletion
      trackEvent('success_document_deleted', {
        success_id: successID,
        document_id: documentId
      });

      // Refresh the document list to ensure we have the latest data
      fetchDocuments();

      // Show success toast
      toast({
        title: "Document deleted",
        description: "The document has been successfully deleted.",
        variant: "default",
        duration: 3000
      });
    } catch (error) {
      console.error('Error deleting document:', error);

      // Show error toast
      toast({
        title: "Deletion failed",
        description: "There was a problem deleting the document. Please try again.",
        variant: "destructive",
        duration: 5000
      });
    } finally {
      setIsUploading(false);
    }
  }, [success, documents, documentUrl, fetchDocuments, toast]);

  // Fetch data when component loads or edit mode changes
  useEffect(() => {
    // Always fetch documents regardless of edit mode
    if (success) {
      fetchDocuments();
    }

    // Fetch additional data only in edit mode
    if (isEditing && success) {
      fetchIndustries();
      fetchProjects();
      fetchTagTypes();

      // Initialize edited success with current values
      setEditedSuccess({
        ...success,
      });

      // Initialize tags
      setTags(success.tags || []);

      // Initialize document URL if available
      if (success.documentUrl) {
        setDocumentUrl(success.documentUrl);
      }
      
      // Initialize industry search if industry is already selected
      if (success.IndustryId) {
        setIndustrySearch(success.IndustryId);
      }
      
      // Check if there's already a project tag
      const projectTag = success.tags?.find(tag => 
        tag.tagTypeId === '6969F377-9EE4-4634-A95D-7C03F9108C5A'
      );
      
      if (projectTag) {
        setProjectSearch(projectTag.name);
      }
    }
  }, [isEditing, success, fetchDocuments, fetchIndustries, fetchProjects, fetchTagTypes]);
  
  // Update tags and tag types when success changes (especially after editing)
  useEffect(() => {
    if (success && !isEditing) {
      // Update tags when success changes and we're in view mode
      setTags(success.tags || []);
      
      // Fetch tag types to ensure proper tag type display
      fetchTagTypes();
    }
  }, [success, isEditing, fetchTagTypes]);

  if (!success) {
    return (
      <div className="flex-1 bg-teams-secondary p-6 flex flex-col items-center justify-center">
        {isLoading ? (
          <div className="flex flex-col items-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Loading success story...</p>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center mb-6">
              <FileText className="w-16 h-16 text-muted-foreground opacity-50 mb-4" />
              <h3 className="text-xl font-medium mb-2">No Success Story Selected</h3>
              <p className="text-muted-foreground text-center max-w-md">
                Please select a success story from the list to view its details and make edits.
              </p>
            </div>
          </>
        )}
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="flex-1 bg-teams-secondary overflow-hidden flex flex-col">
        <div className="p-4 flex justify-between items-center border-b border-teams-divider">
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
              disabled={isSaving}
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
            <h2 className="text-xl font-semibold truncate">Edit {success.name}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={onCancel} disabled={isSaving}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>
                  <span className="mr-2">Saving...</span>
                  <div className="h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                </>
              ) : 'Save'}
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {/* Deal info */}
          <div className="bg-teams p-4 rounded-md mb-6">
            <h3 className="text-lg font-medium mb-3">Deal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Deal Name</p>
                <p className="text-sm font-medium">{success.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Won On</p>
                <p className="text-sm font-medium">{formatDateOnly(success.wonOn)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Amount</p>
                <p className="text-sm font-medium">
                  {success.amount !== undefined 
                    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(success.amount))
                    : "Not specified"}
                </p>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Description</p>
              <p className="text-sm">{success.description || 'No description provided.'}</p>
            </div>
          </div>

           {/* What was built and achieved */}
           <div className="bg-teams p-4 rounded-md mb-6">
            <h3 className="text-lg font-medium mb-4">Success Details</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium">What was built?</label>
                <RichTextEditor
                  value={editedSuccess.whatWasBuilt || ''}
                  onChange={(value) => handleInputChange('whatWasBuilt', value)}
                  placeholder="Describe what was built..."
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium">What was achieved?</label>
                <RichTextEditor
                  value={editedSuccess.whatWasAchieved || ''}
                  onChange={(value) => handleInputChange('whatWasAchieved', value)}
                  placeholder="Describe what was achieved..."
                  disabled={isLoading}
                />
              </div>
            </div>
          </div>

          {/* Company info */}
          <div className="bg-teams p-4 rounded-md mb-6">
            <h3 className="text-lg font-medium mb-3">Company Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Company Name</label>
                <input
                  type="text"
                  className="w-full p-2 rounded-md border border-teams-divider bg-teams-secondary"
                  placeholder="Enter company name"
                  value={editedSuccess.companyName || ''}
                  onChange={(e) => handleInputChange('companyName', e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Industry</label>
                <Popover open={industryPopoverOpen} onOpenChange={(open) => {
                  setIndustryPopoverOpen(open);
                  // Clear search when opening the popover
                  if (open) {
                    setIndustrySearch('');
                    // Reset filtered industries to show all options
                    setFilteredIndustries(industries);
                  }
                }}>
                  <PopoverTrigger asChild>
                    <div className="flex min-h-10 w-full rounded-md border border-teams-divider bg-teams-secondary px-3 py-2 text-sm cursor-pointer">
                      <div className="flex-1 flex items-center">
                        {editedSuccess.IndustryId ? (
                          <span>{editedSuccess.IndustryId}</span>
                        ) : (
                          <span className="text-muted-foreground">Search for an industry or add new</span>
                        )}
                      </div>
                      <div className="flex self-center">
                        {isLoadingIndustries ? (
                          <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        ) : (
                          <ChevronsUpDown className="h-4 w-4 opacity-50" />
                        )}
                      </div>
                    </div>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command className="w-full">
                      <CommandInput 
                        placeholder="Search industries..." 
                        className="h-9"
                        value={industrySearch}
                        onValueChange={handleIndustrySearch}
                      />
                      <CommandList>
                        <CommandEmpty>
                          {isLoadingIndustries ? (
                            <div className="flex items-center justify-center p-4">
                              <Loader2 className="h-5 w-5 animate-spin text-primary" />
                            </div>
                          ) : (
                            <div className="py-2 px-4 text-sm text-muted-foreground">
                              No matching industries found
                            </div>
                          )}
                        </CommandEmpty>
                        <CommandGroup>
                          {filteredIndustries.map((industry) => (
                            <CommandItem
                              key={industry.code}
                              value={industry.title}
                              onSelect={() => handleSelectIndustry(industry)}
                              className="cursor-pointer"
                            >
                              <div className="flex items-center gap-2 w-full">
                                <Check
                                  className={cn(
                                    "h-4 w-4",
                                    editedSuccess.IndustryId === industry.title ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                <span>{industry.title}</span>
                              </div>
                            </CommandItem>
                          ))}
                          
                          {/* Industry selection options only - no custom industry option */}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            
            {/* Projects row */}
            <div className="mt-4">
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Project</label>
                <Popover open={projectPopoverOpen} onOpenChange={(open) => {
                  setProjectPopoverOpen(open);
                  // Clear search when opening the popover
                  if (open) {
                    // Only clear search field, not the selected project
                    // Store selected project name if it exists
                    const selectedProjectName = selectedProject?.project || '';
                    setProjectSearch('');
                    // Reset filtered projects to show all options
                    setFilteredProjects(projects);
                  }
                }}>
                  <PopoverTrigger asChild>
                    <div className="flex min-h-10 w-full rounded-md border border-teams-divider bg-teams-secondary px-3 py-2 text-sm cursor-pointer">
                      <div className="flex-1 flex items-center">
                        {selectedProject ? (
                          <span>{selectedProject.project}</span>
                        ) : (
                          <span className="text-muted-foreground">Search for a project</span>
                        )}
                      </div>
                      <div className="flex self-center">
                        {isLoadingProjects ? (
                          <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        ) : (
                          <ChevronsUpDown className="h-4 w-4 opacity-50" />
                        )}
                      </div>
                    </div>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command className="w-full">
                      <CommandInput 
                        placeholder="Search projects..." 
                        className="h-9"
                        value={projectSearch}
                        onValueChange={handleProjectSearch}
                      />
                      <CommandList>
                        <CommandEmpty>
                          {isLoadingProjects ? (
                            <div className="flex items-center justify-center p-4">
                              <Loader2 className="h-5 w-5 animate-spin text-primary" />
                            </div>
                          ) : (
                            <div className="py-2 px-4 text-sm text-muted-foreground">
                              No matching projects found
                            </div>
                          )}
                        </CommandEmpty>
                        <CommandGroup>
                          {filteredProjects.map((project) => (
                            <CommandItem
                              key={project.id}
                              value={project.project}
                              onSelect={() => handleSelectProject(project)}
                              className="cursor-pointer"
                            >
                              <div className="flex items-center gap-2 w-full">
                                <Check
                                  className={cn(
                                    "h-4 w-4",
                                    projectSearch === project.project ? "opacity-100" : "opacity-0"
                                  )}
                                />
                                <span>{project.project}</span>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>

          {/* People list */}
          {success.contactNames && (
            <div className="bg-teams p-4 rounded-md mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-medium">People Involved</h3>
              </div>
              <div className="space-y-2">
                {success.contactNames.split(',').map((name, index) => (
                  name.trim() && (
                    <div key={index} className="flex items-center gap-2 p-2 bg-teams-secondary rounded-md">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                        {name.trim()[0]}
                      </div>
                      <span className="text-sm">{name.trim()}</span>
                    </div>
                  )
                ))}
              </div>
            </div>
          )}

          {/* Tags section */}
          <div className="bg-teams p-4 rounded-md mb-6">
            <div className="flex items-center gap-2 mb-3">
              <TagIcon className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-medium">Tags</h3>
            </div>

            {/* Tag list */}
            <div className="flex flex-wrap gap-2 mb-4">
              {tags.length > 0 ? (
                tags.map(tag => (
                  <div
                    key={tag.id}
                    className="flex items-center gap-1 px-2 py-1 bg-teams-secondary rounded-md"
                  >
                    <span className="text-xs font-medium">{tag.name}</span>
                    <span className="text-xs text-muted-foreground">({tagTypes.find(t => t.id === tag.type)?.name || tag.type})</span>
                    <button
                      onClick={() => handleRemoveTag(tag.id)}
                      className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition"
                      disabled={isLoading}
                    >
                      <X className="w-3 h-3 text-muted-foreground" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No tags added yet</p>
              )}
            </div>

            {/* Add new tag form */}
            <div className="flex flex-col sm:flex-row gap-2 items-end">
              <div className="flex-1">
                <label className="block text-xs text-muted-foreground mb-1">Tag Name</label>
                <input
                  type="text"
                  className="w-full p-2 rounded-md border border-teams-divider bg-teams-secondary"
                  placeholder="Enter tag name"
                  value={newTag.name}
                  onChange={(e) => setNewTag(prev => ({ ...prev, name: e.target.value }))}
                  disabled={isLoading}
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs text-muted-foreground mb-1">Tag Type</label>
                <div className="relative">
                  <select
                    className="w-full p-2 rounded-md border border-teams-divider bg-teams-secondary"
                    value={newTag.type}
                    onChange={(e) => setNewTag(prev => ({ ...prev, type: e.target.value }))}
                    disabled={isLoading || isLoadingTagTypes}
                  >
                    <option value="">Select tag type</option>
                    {tagTypes.length > 0 ? (
                      tagTypes.map(type => (
                        <option key={type.id} value={type.id}>{type.name}</option>
                      ))
                    ) : (
                      <option value="" disabled>No tag types available</option>
                    )}
                  </select>
                  {isLoadingTagTypes && (
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    </div>
                  )}
                </div>
                {isLoadingTagTypes && (
                  <p className="text-xs text-muted-foreground mt-1">Loading tag types...</p>
                )}
              </div>
              <button
                onClick={handleAddTag}
                className="px-3 py-2 rounded-md flex items-center gap-1 bg-teams-hover teams-transition"
                disabled={isLoading || !newTag.name.trim() || !newTag.type}
              >
                <Plus className="w-4 h-4" />
                Add Tag
              </button>
            </div>
          </div>

          {/* Document upload section */}
          {/* <div className="bg-teams p-4 rounded-md mb-6">
            <h3 className="text-lg font-medium mb-4">Attachments</h3>
            <div className="space-y-4">
              <div
                className={cn(
                  "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer teams-transition",
                  dragActive ? "border-primary bg-primary/5" : "border-teams-border hover:border-primary"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.json"
                />
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-base text-muted-foreground">
                  {dragActive ? "Drop the file here" : "Drag and drop a file here, or click to select"}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Supported formats: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, CSV, JSON
                </p>
                {isUploading && (
                  <div className="mt-4 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    <span className="text-sm">Uploading...</span>
                  </div>
                )}
              </div>

              {documents.length > 0 && (
                <div className="mt-4 space-y-2">
                  <h4 className="text-sm font-medium">Uploaded Attachments</h4>
                  {documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 bg-teams-secondary rounded-md">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary" />
                        <span className="text-sm truncate max-w-[200px]">{doc.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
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
                              <button
                                onClick={() => {
                                  if (window.confirm(`Are you sure you want to delete the document "${doc.name}"?`)) {
                                    handleRemoveDocument(doc.id);
                                  }
                                }}
                                className="p-1 rounded-md hover:bg-teams-input teams-transition"
                              >
                                <X className="w-4 h-4 text-destructive" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Delete</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {success?.documentUrl && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium mb-2">Current Document</h4>
                  <div className="flex items-center justify-between p-3 bg-teams-secondary rounded-md">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-primary" />
                      <span className="text-sm truncate max-w-[300px]">{success.documentUrl}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <a
                              href={success.documentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1 rounded-md hover:bg-teams-input teams-transition"
                              onClick={(e) => {
                                e.preventDefault();
                                window.open(success.documentUrl, '_blank');
                              }}
                            >
                              <Download className="w-4 h-4 text-teams-accent" />
                            </a>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Download</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div> */}

        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-teams-secondary overflow-hidden flex flex-col">
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
          <h2 className="text-xl font-semibold truncate">{success.name}</h2>
        </div>
        <button
          onClick={() => {
            // Track edit click
            trackEvent('success_detail_edit_clicked', {
              success_id: success.id,
              success_name: success.name,
              timestamp: new Date().toISOString()
            });
            onEdit(success);
          }}
          className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
          disabled={isLoading}
        >
          <Pencil className="w-4 h-4 text-foreground" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {/* Deal info */}
        <div className="bg-teams p-4 rounded-md mb-6">
          <h3 className="text-lg font-medium mb-3">Deal Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Deal Name</p>
              <p className="text-sm font-medium">{success.name || "Not specified"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Won On</p>
              <p className="text-sm font-medium">{formatDateOnly(success.wonOn)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Amount</p>
              <p className="text-sm font-medium">
                {success.amount !== undefined 
                  ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(success.amount))
                  : "Not specified"}
              </p>
            </div>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Description</p>
            <p className="text-sm">{success.description || "No description provided."}</p>
          </div>
        </div>

         {/* What was built and achieved */}
         <div className="bg-teams p-4 rounded-md mb-6">
          <h3 className="text-lg font-medium mb-4">Success Details</h3>
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-medium">What was built?</p>
              <div className="bg-teams-secondary p-3 rounded-md">
                <div className="text-sm text-muted-foreground"
                  dangerouslySetInnerHTML={{ __html: success.whatWasBuilt || "Not specified" }} />
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">What was achieved?</p>
              <div className="bg-teams-secondary p-3 rounded-md">
                <div className="text-sm text-muted-foreground"
                  dangerouslySetInnerHTML={{ __html: success.whatWasAchieved || "Not specified" }} />
              </div>
            </div>
          </div>
        </div>

        {/* Company info */}
        <div className="bg-teams p-4 rounded-md mb-6">
          <h3 className="text-lg font-medium mb-3">Company Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Company Name</p>
              <p className="text-sm">{success.companyName || "Not specified"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Industry</p>
              <p className="text-sm">{success.IndustryId || "Not specified"}</p>
            </div>
          </div>
        </div>

        {/* People list */}
        {success.contactNames && (
          <div className="bg-teams p-4 rounded-md mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-medium">People Involved</h3>
            </div>
            <div className="space-y-2">
              {success.contactNames.split(',').map((name, index) => (
                name.trim() && (
                  <div key={index} className="flex items-center gap-2 p-2 bg-teams-secondary rounded-md">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                      {name.trim()[0]}
                    </div>
                    <span className="text-sm">{name.trim()}</span>
                  </div>
                )
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        {success.tags && success.tags.length > 0 && (
          <div className="bg-teams p-4 rounded-md mb-6">
            <div className="flex items-center gap-2 mb-3">
              <TagIcon className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-medium">Tags</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {Array.from(
                // Create a map to track unique tags by name and type
                success.tags.reduce((uniqueTags, tag) => {
                  // For company tags, use a consistent key to ensure only one is shown
                  const isCompanyTag = tag.type === 'company' || tag.tagTypeId === 'company';
                  const key = isCompanyTag 
                    ? 'company' 
                    : `${tag.name}-${tag.type || tag.tagTypeId}`;
                  
                  if (!uniqueTags.has(key)) {
                    uniqueTags.set(key, tag);
                  }
                  return uniqueTags;
                }, new Map())
                .values()
              ).map(tag => (
                <div
                  key={tag.id}
                  className="flex items-center gap-1 px-2 py-1 bg-teams-secondary rounded-md"
                >
                  <span className="text-xs font-medium">{tag.name}</span>
                  {tag.type && (
                    <span className="text-xs text-muted-foreground">
                      ({tagTypes.find(t => t.id === tag.type)?.name || tag.type})
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Documents section */}
        {(documents.length > 0 || success.documentUrl) && (
          <div className="bg-teams p-4 rounded-md mb-6">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-medium">Attachments</h3>
            </div>
            <div className="space-y-3">
              {documents.length > 0 && (
                <div className="space-y-2">
                  {documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 bg-teams-secondary rounded-md">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary" />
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

{/* Share button removed as requested */}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {success.documentUrl && (
                <div className="flex items-center justify-between p-3 bg-teams-secondary rounded-md">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    <span className="text-sm truncate max-w-[300px]">{success.documentUrl}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <a
                            href={success.documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 rounded-md hover:bg-teams-input teams-transition"
                            onClick={(e) => {
                              e.preventDefault();
                              window.open(success.documentUrl, '_blank');
                            }}
                          >
                            <Download className="w-4 h-4 text-teams-accent" />
                          </a>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Download</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>

{/* Share button removed as requested */}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
