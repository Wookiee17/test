import { useState, useEffect, useCallback, useRef } from "react";
import {
  Search,
  X,
  Building,
  Calendar,
  Loader2,
  GripHorizontal,
  Download,
  FileText,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTagsContext } from "@/contexts/useTagsContext";
import { WebSocketTag } from "@/contexts/TagsTypes";
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/utils/tracking";
import CardActions from "../ui/CardActions";
import { useDownload } from "@/hooks/useDownload";

// Utility function to format date to show only the date part (YYYY-MM-DD)
const formatDateOnly = (dateString: string | undefined): string => {
  if (!dateString) return "Not specified";
  try {
    // Handle the specific API date format: "DD/MM/YYYY h:mm:ss AM/PM"
    // Example: "20/05/2025 4:28:04 AM"
    if (dateString.includes("/")) {
      // Extract the date parts
      const parts = dateString.split(" ")[0].split("/");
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
      console.log("Invalid date from string:", dateString);
      return "Date format not recognized";
    }

    // Format date as YYYY-MM-DD using local date methods
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error("Error formatting date:", error);
    return "Invalid date format";
  }
};

// Filter out tags with the specified tagTypeId
const filterTags = (tags: TagType[]) => {
  if (!tags || !Array.isArray(tags)) return [];
  return tags.filter(
    (tag) =>
      tag.tagTypeId !== "fd9f0391-6b44-4ec2-b00e-73e9e6cec540" &&
      tag.tagTypeId !== "c07e8734-cdbb-44cc-b46e-68d7cf95855b"
  );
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
  };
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

// Interface for company success API response
interface CompanySuccess {
  id: string;
  customerId: string;
  orgId: string;
  cCompanyId: string;
  successTagId: string;
  isActive: boolean;
  createdDate: string;
  modifiedDate: string;
}

export function SuccessStoriesCard({
  className,
  companies = [],
}: SuccessStoriesCardProps) {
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
  // Whether to display all stories or just one
  const [showAll, setShowAll] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isDownloading, setIsDownloading] = useState<string | null>(null);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
  const [activeSuccessTags, setActiveSuccessTags] = useState<TagType[]>([]);
  const [inactiveSuccessTags, setInactiveSuccessTags] = useState<TagType[]>([]);
  const [isLoadingCompanySuccess, setIsLoadingCompanySuccess] = useState(false);

  // Use ref to avoid circular dependencies
  const processCompanySuccessStoriesRef =
    useRef<(data: CompanySuccess[]) => void>();

  // Get tags from WebSocket via context
  const { wsTagsReceived } = useTagsContext();

  // Fetch documents related to a success story
  const fetchDocuments = useCallback(async (successId: string) => {
    setIsLoadingDocuments(true);
    try {
      // Get the required IDs
      const orgID = localStorage.getItem("orgId") || "";

      // Use the API endpoint for listing documents
      const response = await fetch(
        `https://saleslife-documents-api-811039469089.europe-north1.run.app/documents/list/success/${orgID}/${successId}`,
        {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
        }
      );

      if (!response.ok) {
        console.error(`Failed to fetch documents: ${response.status}`);
        return [];
      }

      const data = await response.json();

      // Get documents from the response
      const documentArray = data.documents || [];

      if (documentArray.length > 0) {
        const docs = documentArray.map((doc: DocumentResponse) => ({
          id: doc.document_id || "",
          name: doc.filename || "Unnamed Document",
          url: doc.gcs_path || "",
          uploadDate: doc.created_at || new Date().toISOString(),
          fileType: doc.filename
            ? doc.filename.split(".").pop() || "unknown"
            : "unknown",
        }));

        // Track document list fetched
        // trackEvent('success_documents_fetched', {
        //   success_id: successId,
        //   document_count: documentArray.length
        // });

        return docs;
      } else {
        return [];
      }
    } catch (error) {
      console.error("Error fetching documents:", error);
      return [];
    } finally {
      setIsLoadingDocuments(false);
    }
  }, []);

  // Function to download a document
  const handleDownloadDocument = useCallback(
    async (documentId: string, fileName: string) => {
      if (!documentId) return;

      setIsDownloading(documentId);
      try {
        // Call the download API
        const response = await fetch(
          `https://saleslife-documents-api-811039469089.europe-north1.run.app/documents/download/document/${documentId}`,
          {
            method: "GET",
            headers: {
              accept: "application/json",
              authToken: localStorage.getItem("authToken") || "",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to download document: ${response.status}`);
        }

        // Get the blob from the response
        const blob = await response.blob();

        // Create a URL for the blob
        const url = window.URL.createObjectURL(blob);

        // Create a temporary link element
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName || "document";
        document.body.appendChild(a);

        // Click the link to trigger the download
        a.click();

        // Clean up
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        // Track successful download
        // trackEvent('success_document_downloaded', {
        //   document_id: documentId,
        //   file_name: fileName
        // });

        // Show success toast
        toast({
          title: "Download successful",
          description: `${fileName} has been downloaded.`,
          duration: 3000,
        });
      } catch (error) {
        console.error("Error downloading document:", error);

        // Show error toast
        toast({
          title: "Download failed",
          description:
            "There was a problem downloading the document. Please try again.",
          variant: "destructive",
          duration: 5000,
        });
      } finally {
        setIsDownloading(null);
      }
    },
    []
  );

  // Create a function to call the /DDD97359 API
  const createCompanySuccess = useCallback(
    async (successTagId: string, isActive: boolean) => {
      try {
        // Get the company IDs from the meeting data
        const companyIds = companies.map((company) => company.id);

        if (companyIds.length === 0) {
          console.log("No company IDs available for the meeting");
          return;
        }

        console.log(
          `Calling /DDD97359 API with successTagId: ${successTagId}, isActive: ${isActive}, companyIds:`,
          companyIds
        );

        const response = await fetch(`${API_BASE_URL}/DDD97359`, {
          method: "POST",
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            SuccessTagId: successTagId,
            IsActive: isActive,
            CompanyIds: companyIds,
          }),
        });

        if (!response.ok) {
          throw new Error(
            `Failed to create company success: ${response.status} ${response.statusText}`
          );
        } else {
          console.log("Successfully updated company success status");
        }
      } catch (error) {
        console.error("Error creating company success:", error);
      }
    },
    [companies]
  );

  // Fetch the latest success stories (no tags)
  const fetchLatestSuccessStories = useCallback(async () => {
    setIsLoadingStories(true);
    const companyIds = companies.map((c) => c.id);
    console.log("company ids: ", companyIds);
    try {
      // Use the same endpoint but with an empty tag array to get all stories
      const response = await fetch(`${API_BASE_URL}/D7231CA6`, {
        method: "POST",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          TagNames: [],
          CompanyIds: companyIds,
        }),
      });

      if (!response.ok) {
        throw new Error(
          `Failed to fetch latest success stories: ${response.status} ${response.statusText}`
        );
      }

      const responseData = await response.json();
      console.log("Latest success stories API response:", responseData);

      if (responseData.success && Array.isArray(responseData.data)) {
        // Sort by creation date (newest first) and limit to the latest 3 stories
        const sortedStories = [...responseData.data].sort((a, b) => {
          return (
            new Date(b.createdDate).getTime() -
            new Date(a.createdDate).getTime()
          );
        });
        console.log("Setting success stories:", sortedStories.slice(0, 3));
        setSuccessStories(sortedStories.slice(0, 3));
      } else {
        console.log("No success stories found in response");
        setSuccessStories([]);
      }
    } catch (error) {
      console.error("Error fetching latest success stories:", error);
      setError("Failed to load latest success stories");
      setSuccessStories([]);
    } finally {
      setIsLoadingStories(false);
    }
  }, [setError, setSuccessStories, companies]);

  // Fetch success stories based on selected tags
  const fetchSuccessStories = useCallback(
    async (tags: TagType[]) => {
      if (tags.length === 0) {
        // If no tags are selected, fetch the latest stories instead
        return fetchLatestSuccessStories();
      }

      setIsLoadingStories(true);
      const companyIds = companies.map((c) => c.id);
      try {
        // Extract tag names for the API request
        const tagNames = tags.map((tag) => tag.tag);
        console.log("Fetching success stories with tags:", tagNames);

        // Call the API with the selected tag names
        const response = await fetch(`${API_BASE_URL}/D7231CA6`, {
          method: "POST",
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            TagNames: tagNames,
            CompanyIds: companyIds,
          }),
        });

        if (!response.ok) {
          throw new Error(
            `Failed to fetch success stories: ${response.status} ${response.statusText}`
          );
        }

        const responseData = await response.json();
        console.log("Success stories API response:", responseData);

        if (responseData.success && Array.isArray(responseData.data)) {
          console.log(
            "Setting success stories from tags:",
            responseData.data.length
          );
          setSuccessStories(responseData.data);
        } else {
          console.log("No success stories found for selected tags");
          setSuccessStories([]);
        }
      } catch (error) {
        console.error("Error fetching success stories:", error);
        setError("Failed to load success stories");
        setSuccessStories([]);
      } finally {
        setIsLoadingStories(false);
      }
    },
    [setError, setSuccessStories, fetchLatestSuccessStories, companies]
  );

  // Handle adding a tag
  const handleAddTag = useCallback(
    (tag: TagType) => {
      if (!activeSuccessTags.some((t) => t.id === tag.id)) {
        console.log("Adding tag to active tags:", tag.tag);

        // Add to active tags
        const newActiveTags = [...activeSuccessTags, tag];
        setActiveSuccessTags(newActiveTags);

        // Update selected tags for fetching stories
        setSelectedTags(newActiveTags);
        fetchSuccessStories(newActiveTags);

        // Remove from inactive tags if it exists there
        setInactiveSuccessTags((prev) => prev.filter((t) => t.id !== tag.id));
      } else {
        console.log("Tag already in active tags, not adding again");
      }
      setSearchValue("");
    },
    [activeSuccessTags, fetchSuccessStories]
  );

  // Fetch documents when a story is selected
  const handleStorySelect = useCallback(
    async (story: SuccessStory) => {
      setSelectedStory(story);
      setIsDialogOpen(true);
      trackEvent({
        page: "Meeting",
        element: "success story",
        pageAction: "dialogOpened",
      });

      // Fetch documents for the selected story
      if (story.id) {
        const docs = await fetchDocuments(story.id);
        setDocuments(docs);

        // Update the story with documents
        const updatedStory = { ...story, documents: docs };
        setSelectedStory(updatedStory);
      }
    },
    [fetchDocuments]
  );

  // Function to fetch all available tags
  const fetchTags = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/197899AB`, {
        method: "GET",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(
          `Failed to fetch tags: ${response.status} ${response.statusText}`
        );
      }

      const tagsData = await response.json();
      console.log("Tags API response:", tagsData);

      // Make sure all tag IDs are strings
      const formattedTags = tagsData.map((tag: TagType) => ({
        ...tag,
        id: tag.id.toString(),
      }));

      console.log("Formatted tags:", formattedTags.length);
      setAllTags(formattedTags);
    } catch (error) {
      console.error("Error fetching tags:", error);
      setError("Failed to load tags");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Process company success stories and categorize them as active or inactive
  const processCompanySuccessStories = useCallback(
    (companySuccessData: CompanySuccess[]) => {
      const active: TagType[] = [];
      const inactive: TagType[] = [];

      console.log(
        "Processing company success data:",
        JSON.stringify(companySuccessData)
      );
      console.log("Available tags:", allTags.length);
      console.log(
        "All tag IDs:",
        allTags.map((tag) => tag.id)
      );

      companySuccessData.forEach((companySuccess) => {
        // Find the matching tag in allTags - try both with and without toString
        let matchingTag = allTags.find(
          (tag) => tag.id === companySuccess.successTagId
        );

        // If no match found, try alternative approaches
        if (!matchingTag) {
          // Try case-insensitive comparison
          matchingTag = allTags.find(
            (tag) =>
              tag.id.toLowerCase() === companySuccess.successTagId.toLowerCase()
          );
        }

        // If still no match, try trimming whitespace
        if (!matchingTag) {
          matchingTag = allTags.find(
            (tag) => tag.id.trim() === companySuccess.successTagId.trim()
          );
        }

        if (matchingTag) {
          console.log(
            `Found matching tag for successTagId ${companySuccess.successTagId}:`,
            matchingTag.tag
          );
          if (companySuccess.isActive) {
            // Check if this tag is already in active tags
            if (!active.some((t) => t.id === matchingTag!.id)) {
              active.push(matchingTag);
              console.log(`Added to active: ${matchingTag.tag}`);
            }
          } else {
            // Check if this tag is already in inactive tags
            if (!inactive.some((t) => t.id === matchingTag!.id)) {
              inactive.push(matchingTag);
              console.log(`Added to inactive: ${matchingTag.tag}`);
            }
          }
        } else {
          console.log(
            `No matching tag found for successTagId: ${companySuccess.successTagId}`
          );
          console.log("Available tag IDs for comparison:");
          allTags.forEach((tag) => {
            console.log(`Tag ID: ${tag.id}, Tag: ${tag.tag}`);
          });
        }
      });

      console.log(
        "Active success tags:",
        active.length,
        active.map((t) => t.tag)
      );
      console.log(
        "Inactive success tags:",
        inactive.length,
        inactive.map((t) => t.tag)
      );

      setActiveSuccessTags(active);
      setInactiveSuccessTags(inactive);

      // Update selected tags with active tags
      setSelectedTags(active);

      // Fetch success stories based on active tags
      if (active.length > 0) {
        fetchSuccessStories(active);
      }
    },
    [allTags, fetchSuccessStories]
  );

  // Set the ref to the current processCompanySuccessStories function
  useEffect(() => {
    processCompanySuccessStoriesRef.current = processCompanySuccessStories;
  }, [processCompanySuccessStories]);

  // Function to fetch company success stories
  const fetchCompanySuccessStories = useCallback(async () => {
    if (companies.length === 0) {
      console.log("No companies available to fetch success stories");
      return;
    }

    setIsLoadingCompanySuccess(true);
    try {
      const companyIds = companies.map((company) => company.id);
      console.log(
        "Fetching company success stories for companies:",
        companyIds
      );

      const response = await fetch(`${API_BASE_URL}/9A64A8C8`, {
        method: "POST",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          CompanyIds: companyIds,
        }),
      });

      if (!response.ok) {
        throw new Error(
          `Failed to fetch company success stories: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      console.log("Company success stories API response:", data);

      if (data && Array.isArray(data)) {
        // Convert string IDs to proper format if needed
        const formattedData = data.map((item: CompanySuccess) => ({
          ...item,
          id: item.id.toString(),
          customerId: item.customerId.toString(),
          orgId: item.orgId.toString(),
          cCompanyId: item.cCompanyId.toString(),
          successTagId: item.successTagId.toString(),
        }));

        console.log("Formatted company success data:", formattedData);
        if (processCompanySuccessStoriesRef.current) {
          processCompanySuccessStoriesRef.current(formattedData);
        } else {
          console.error("processCompanySuccessStoriesRef is not set");
        }
      } else {
        console.log(
          "No company success stories found or invalid response format"
        );
      }
    } catch (error) {
      console.error("Error fetching company success stories:", error);
    } finally {
      setIsLoadingCompanySuccess(false);
    }
  }, [companies]);

  // Fetch tags and latest success stories on component mount
  useEffect(() => {
    // First fetch all tags
    const loadInitialData = async () => {
      await fetchTags();
      await fetchLatestSuccessStories();

      // Wait a bit to ensure tags are loaded before fetching company success stories
      setTimeout(() => {
        if (companies.length > 0) {
          fetchCompanySuccessStories();
        }
      }, 1000);
    };

    loadInitialData();
  }, [
    fetchTags,
    fetchLatestSuccessStories,
    companies,
    fetchCompanySuccessStories,
  ]);

  // Fetch company success stories when allTags is loaded
  useEffect(() => {
    if (allTags.length > 0 && companies.length > 0) {
      console.log("AllTags loaded, fetching company success stories...");
      console.log(
        "Available tags:",
        allTags.map((tag) => ({ id: tag.id, tag: tag.tag }))
      );
      fetchCompanySuccessStories();
    }
  }, [allTags, companies, fetchCompanySuccessStories]);

  // This function has been moved up to fix the order of declarations

  // This will log new websocket tags and call the API
  useEffect(() => {
    if (wsTagsReceived.length > 0) {
      console.log("Received WebSocket tags:", wsTagsReceived);

      // Find the tag in allTags to get the correct ID
      wsTagsReceived.forEach((wsTag) => {
        // First check if this tag already exists in allTags
        const existingTag = allTags.find(
          (tag) => tag.tag.toLowerCase() === wsTag.name.toLowerCase()
        );

        if (existingTag) {
          // Check if this tag is already in active or inactive tags to avoid duplicates
          const isInActive = activeSuccessTags.some(
            (tag) => tag.id === existingTag.id
          );
          const isInInactive = inactiveSuccessTags.some(
            (tag) => tag.id === existingTag.id
          );

          if (!isInActive && !isInInactive) {
            // Call the API with isActive = false for WebSocket tags
            createCompanySuccess(existingTag.id, false);

            // Add to inactive tags
            setInactiveSuccessTags((prev) => [...prev, existingTag]);
          } else {
            console.log(
              `Tag "${wsTag.name}" already exists in active or inactive tags`
            );
          }
        } else {
          console.log(`Tag "${wsTag.name}" not found in the available tags`);
        }
      });
    }
  }, [
    wsTagsReceived,
    allTags,
    createCompanySuccess,
    activeSuccessTags,
    inactiveSuccessTags,
  ]);

  // Convert WebSocket tag to the format expected by the component
  const convertWebSocketTagToTagType = (wsTag: WebSocketTag): TagType => {
    return {
      id: wsTag.id,
      tag: wsTag.name.toUpperCase(),
      tagTypeId: wsTag.type_id,
      createdDate: new Date().toISOString(),
      tagType: {
        name: wsTag.type_name,
        fColor: "ffffff",
        bColor: "6532a8",
      },
    };
  };

  // Handle removing a tag
  const handleRemoveTag = useCallback(
    (tagId: string) => {
      console.log("Removing tag from active tags:", tagId);

      // Get the tag being removed
      const tagToRemove = activeSuccessTags.find((tag) => tag.id === tagId);

      // Remove from active tags
      const newActiveTags = activeSuccessTags.filter((tag) => tag.id !== tagId);
      setActiveSuccessTags(newActiveTags);

      // Update selected tags for fetching stories
      setSelectedTags(newActiveTags);

      // If no tags are selected, fetch the latest stories
      fetchSuccessStories(newActiveTags);

      // Add to inactive tags if it's not already there
      if (tagToRemove && !inactiveSuccessTags.some((tag) => tag.id === tagId)) {
        console.log("Adding removed tag to inactive tags");
        setInactiveSuccessTags((prev) => [...prev, tagToRemove]);
      }
    },
    [activeSuccessTags, inactiveSuccessTags, fetchSuccessStories]
  );

  // Filter tags based on search input
  const filteredTags = allTags.filter(
    (tag) =>
      tag.tag.toLowerCase().includes(searchValue.toLowerCase()) &&
      !activeSuccessTags.some((t) => t.id === tag.id)
  );

  // Format tag display name
  const formatTagName = (tag: string) => {
    return tag
      .replace(/_/g, " ")
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Generate a random color for tags
  const getTagColor = (tagType: string, tagName: string) => {
    // Predefined color pairs (background, text)
    const colorPairs = [
      { bg: "#6532a8", text: "#ffffff" }, // Purple
      { bg: "#2563eb", text: "#ffffff" }, // Blue
      { bg: "#16a34a", text: "#ffffff" }, // Green
      { bg: "#dc2626", text: "#ffffff" }, // Red
      { bg: "#ea580c", text: "#ffffff" }, // Orange
      { bg: "#0891b2", text: "#ffffff" }, // Cyan
      { bg: "#4f46e5", text: "#ffffff" }, // Indigo
      { bg: "#be185d", text: "#ffffff" }, // Pink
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
      const searchContainer = document.getElementById("tag-search-container");
      if (searchContainer && !searchContainer.contains(target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div
      className={`bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors ${className}`}
    >
      <h2 className="text-xs font-semibold mb-4">Success Stories</h2>

      {/* Section 1: Keywords in the call */}
      <div className="bg-teams-card rounded-lg p-4 mb-4 border border-teams-divider dark:border-opacity-100 shadow-md dark:shadow-lg">
        <h3 className="text-xs font-medium text-teams-foreground mb-3">
        Associated Tags
        </h3>

        <div className="flex flex-wrap gap-2">
          {inactiveSuccessTags.length > 0 ? (
            inactiveSuccessTags.map((tag) => {
              // Check if this tag is already in selectedTags (active tags)
              const isAlreadySelected = activeSuccessTags.some(
                (t) => t.id === tag.id
              );

              return (
                <div
                  key={tag.id}
                  draggable
                  onDragStart={(e) => {
                    console.log("Drag started with tag:", tag);
                    e.dataTransfer.setData("text/plain", JSON.stringify(tag));
                    e.currentTarget.classList.add("opacity-50");
                  }}
                  onDragEnd={(e) => {
                    e.currentTarget.classList.remove("opacity-50");
                  }}
                  className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs cursor-grab ${
                    isAlreadySelected ? "opacity-50" : ""
                  }`}
                  style={{
                    backgroundColor: getTagColor(tag.tagType.name, tag.tag).bg,
                    color: getTagColor(tag.tagType.name, tag.tag).text,
                  }}
                >
                  <GripHorizontal className="w-3 h-3 mr-1" />
                  <span>
                    {tag.tagType.name} : {formatTagName(tag.tag)}
                  </span>
                </div>
              );
            })
          ) : (
            <div className="text-center w-full py-2">
              <p className="text-xs text-teams-foreground/70">
                No keywords detected yet
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Search bar with active success stories */}
      <div className="bg-teams-card rounded-lg p-4 mb-4 border border-teams-divider dark:border-opacity-100 shadow-md dark:shadow-lg">
        <h3 className="text-xs font-medium text-teams-foreground mb-3">
          Search success stories
        </h3>

        {/* Search input with selected tags */}
        <div className="relative mb-3" id="tag-search-container">
          <div
            className="flex flex-wrap items-center gap-2 p-2 rounded-md bg-teams-input border border-teams-divider min-h-[40px]"
            onClick={() => setShowDropdown(true)}
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.classList.add("border-teams-icon-DEFAULT");
            }}
            onDragLeave={(e) => {
              e.currentTarget.classList.remove("border-teams-icon-DEFAULT");
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove("border-teams-icon-DEFAULT");
              try {
                const dataString = e.dataTransfer.getData("text/plain");
                console.log("Drop event received with data:", dataString);

                const tagData = JSON.parse(dataString);
                console.log("Parsed tag data:", tagData);

                // Check if we're dealing with a tag from our inactive list
                if (tagData.id && tagData.tag) {
                  console.log("Processing tag drop with ID:", tagData.id);

                  // Check if this tag is already in activeSuccessTags
                  const tagAlreadySelected = activeSuccessTags.some(
                    (tag) => tag.id === tagData.id
                  );

                  if (!tagAlreadySelected) {
                    // This is a direct tag object from our inactive list
                    handleAddTag(tagData);

                    // Call the API to update the tag status
                    createCompanySuccess(tagData.id, true);
                  } else {
                    console.log("Tag already in active list, ignoring drop");
                  }
                } else {
                  // This might be a WebSocket tag format
                  console.log("Processing WebSocket format tag");

                  // Check if this tag is already in selectedTags
                  const tagAlreadySelected = selectedTags.some(
                    (tag) =>
                      tag.tag.toLowerCase() === tagData.name?.toLowerCase() &&
                      tag.tagType.name.toLowerCase() ===
                        tagData.type_name?.toLowerCase()
                  );

                  if (!tagAlreadySelected) {
                    // First check if this tag exists in allTags to get the correct ID
                    const existingTag = allTags.find(
                      (tag) =>
                        tag.tag.toLowerCase() === tagData.name?.toLowerCase() &&
                        tag.tagType.name.toLowerCase() ===
                          tagData.type_name?.toLowerCase()
                    );

                    if (existingTag) {
                      // Use the existing tag with the correct ID
                      handleAddTag(existingTag);
                      // Make the API call
                      createCompanySuccess(existingTag.id, true);
                    } else {
                      // Use the data from the drag event
                      const newTag = convertWebSocketTagToTagType(tagData);
                      handleAddTag(newTag);
                      // Make the API call
                      createCompanySuccess(newTag.id, true);
                    }
                  }
                }
              } catch (error) {
                console.error("Error handling dropped tag:", error);
              }
            }}
          >
            {activeSuccessTags.map((tag) => (
              <div
                key={tag.id}
                className="flex items-center gap-1 px-2 py-1 rounded-md text-xs"
                style={{
                  backgroundColor: getTagColor(tag.tagType.name, tag.tag).bg,
                  color: getTagColor(tag.tagType.name, tag.tag).text,
                }}
              >
                <span>
                  {tag.tagType.name} : {formatTagName(tag.tag)}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveTag(tag.id);
                    // Call the API to update the tag status
                    createCompanySuccess(tag.id, false);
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
              placeholder={
                activeSuccessTags.length === 0 ? "Search tags..." : ""
              }
              className="flex-1 bg-transparent border-none outline-none text-sm text-teams-foreground min-w-[80px]"
            />
          </div>

          {/* Dropdown for search results */}
          {showDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-teams-input border border-teams-divider rounded-md max-h-[200px] overflow-y-auto z-10">
              {isLoading ? (
                <div className="p-2 text-center text-sm text-teams-foreground">
                  Loading...
                </div>
              ) : filteredTags.length > 0 ? (
                filteredTags.map((tag) => (
                  <div
                    key={tag.id}
                    className="p-2 hover:bg-teams-hover cursor-pointer text-sm text-teams-foreground"
                    onClick={() => {
                      handleAddTag(tag);
                      setShowDropdown(false);
                    }}
                  >
                    <span className="font-medium">{tag.tagType.name}:</span>{" "}
                    {formatTagName(tag.tag)}
                  </div>
                ))
              ) : (
                <div className="p-2 text-center text-sm text-teams-foreground">
                  No matching tags found
                </div>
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
            <p className="text-xs text-destructive">{error}</p>
          </div>
        ) : successStories.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-xs text-muted-foreground">
              {activeSuccessTags.length > 0
                ? "No success stories found for the selected tags"
                : "No success stories available"}
            </p>
          </div>
        ) : (
          (() => {
            console.log(
              "Rendering success stories, count:",
              successStories.length
            );
            // If there are active success tags, show only stories with context
            let storiesToDisplay: SuccessStory[] = [];

            if (activeSuccessTags.length > 0) {
              // Filter stories to only show those with description (context)
              storiesToDisplay = successStories.filter(
                (story) =>
                  story.dealDescription && story.dealDescription.trim() !== ""
              );
              console.log(
                "Displaying success stories with context:",
                storiesToDisplay.length
              );

              // If no stories with context, show all stories
              if (storiesToDisplay.length === 0) {
                storiesToDisplay = successStories;
                console.log(
                  "No stories with context, showing all:",
                  storiesToDisplay.length
                );
              }
            } else {
              // If no active tags, show any 3 stories
              storiesToDisplay = successStories.slice(0, 3);
              console.log("Displaying default 3 success stories");
            }

            const visibleStories = showAll
              ? storiesToDisplay
              : storiesToDisplay.slice(0, 1);
            return visibleStories.map((story) => (
              <div
                key={story.id}
                className="p-3 rounded-md bg-teams-hover hover:bg-teams-selected transition-colors cursor-pointer"
                onClick={() => handleStorySelect(story)}
              >
                <div className="flex flex-col gap-1">
                  <h3 className="text-xs font-medium">{story.dealName}</h3>
                  {story.companyName && (
                    <p className="text-xs text-muted-foreground">
                      {story.companyName}
                    </p>
                  )}
                  {story.dealDescription &&
                    story.dealDescription.trim() !== "" && (
                      <p className="text-xs line-clamp-2 mt-1">
                        {story.dealDescription}
                      </p>
                    )}

                  {/* Display tags */}
                  {story.successTags &&
                    filterTags(story.successTags).length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {filterTags(story.successTags)
                          .slice(0, 3)
                          .map((tag) => (
                            <span
                              key={tag.id}
                              className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-xs"
                              style={{
                                backgroundColor: getTagColor(
                                  tag.tagType?.name || "Tag",
                                  tag.tag
                                ).bg,
                                color: getTagColor(
                                  tag.tagType?.name || "Tag",
                                  tag.tag
                                ).text,
                              }}
                            >
                              <span className="truncate max-w-[80px]">
                                {formatTagName(tag.tag)}
                              </span>
                            </span>
                          ))}
                        {filterTags(story.successTags).length > 3 && (
                          <span className="text-xs text-muted-foreground">
                            +{filterTags(story.successTags).length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                </div>
              </div>
            ));
          })()
        )}
      </div>

      {successStories.length > 1 && (
        <button
          onClick={() => setShowAll((prev) => !prev)}
          className="text-xs text-teams-primary hover:underline mb-2"
        >
          {showAll ? "Show Less" : "Show All"}
        </button>
      )}
      <CardActions cardName="Success Stories" />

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
              {selectedStory.companyName && (
                <div className="flex items-start gap-2">
                  <Building className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs font-medium">Company</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedStory.companyName}
                    </p>
                  </div>
                </div>
              )}

              {/* Won Date */}
              {selectedStory.wonOn && (
                <div className="flex items-start gap-2">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs font-medium">Won On</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateOnly(selectedStory.wonOn)}
                    </p>
                  </div>
                </div>
              )}

              {/* Tags */}
              {selectedStory.successTags &&
                selectedStory.successTags.length > 0 && (
                  <div className="mt-4">
                    <div className="flex flex-wrap gap-2">
                      {filterTags(selectedStory.successTags).map((tag) => (
                        <span
                          key={tag.id}
                          className="inline-flex items-center px-2 py-1 rounded-sm text-xs"
                          style={{
                            backgroundColor: getTagColor(
                              tag.tagType?.name || "Tag",
                              tag.tag
                            ).bg,
                            color: getTagColor(
                              tag.tagType?.name || "Tag",
                              tag.tag
                            ).text,
                          }}
                        >
                          <span className="truncate max-w-[120px]">
                            {formatTagName(tag.tag)}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

              {/* Description */}
              {selectedStory.dealDescription && (
                <div className="mt-4">
                  <p className="text-xs font-medium mb-1">Description</p>
                  <p className="text-xs text-teams-foreground/70 line-clamp-2 mt-1 ml-8">
                    {selectedStory.dealDescription}
                  </p>
                </div>
              )}

              {/* What was built */}
              {selectedStory.whatWasBuilt && (
                <div className="mt-4">
                  <p className="text-xs font-medium mb-1">What was built</p>
                  <p className="text-xs text-teams-foreground/70">
                    {selectedStory.whatWasBuilt}
                  </p>
                </div>
              )}

              {/* What was achieved */}
              {selectedStory.whatWasAchived && (
                <div className="mt-4">
                  <p className="text-xs font-medium mb-1">What was achieved</p>
                  <p className="text-xs text-teams-foreground/70">
                    {selectedStory.whatWasAchived}
                  </p>
                </div>
              )}

              {/* Documents Section */}
              {/* <div className="mt-6 border-t pt-4">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <h3 className="text-xs font-medium">Documents</h3>
                </div>

                {isLoadingDocuments ? (
                  <div className="flex justify-center items-center py-4">
                    <Loader2 className="w-5 h-5 animate-spin text-teams-icon-DEFAULT" />
                    <span className="ml-2 text-sm text-muted-foreground">
                      Loading documents...
                    </span>
                  </div>
                ) : documents && documents.length > 0 ? (
                  <div className="space-y-2">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between bg-muted/50 p-2 rounded-md"
                      >
                        <div className="flex items-center gap-2 overflow-hidden">
                          <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <span className="text-xs truncate">{doc.name}</span>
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
                  <p className="text-xs text-muted-foreground">
                    No documents available
                  </p>
                )}
              </div> */}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

