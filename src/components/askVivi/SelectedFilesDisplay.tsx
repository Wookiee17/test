import { useState, useEffect, useRef } from "react";
import { X, FileText, FileSpreadsheet, FileArchive, FileImage, FileVideo, File as FileIcon, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { getFiles, FileItem as ApiFileItem } from "@/api/filesApi";

// Remove unused isLoading variable warning

interface SelectedFilesDisplayProps {
  selectedFileIds: string[];
  onRemoveFile: (fileId: string) => void;
  onSelectionChange: (fileIds: string[]) => void;
}

const getFileIcon = (filename: string) => {
  const ext = filename.split(".").pop()?.toLowerCase() || "";
  const iconProps = { size: 14, className: "flex-shrink-0" };

  switch (ext) {
    case "pdf":
      return <FileText {...iconProps} className="text-red-500 flex-shrink-0" />;
    case "doc":
    case "docx":
      return <FileText {...iconProps} className="text-blue-500 flex-shrink-0" />;
    case "xls":
    case "xlsx":
      return <FileSpreadsheet {...iconProps} className="text-green-500 flex-shrink-0" />;
    case "zip":
    case "rar":
      return <FileArchive {...iconProps} className="text-yellow-500 flex-shrink-0" />;
    case "jpg":
    case "png":
    case "gif":
    case "svg":
      return <FileImage {...iconProps} className="text-purple-500 flex-shrink-0" />;
    case "mp4":
    case "mov":
    case "avi":
      return <FileVideo {...iconProps} className="text-pink-500 flex-shrink-0" />;
    default:
      return <FileIcon {...iconProps} className="text-muted-foreground flex-shrink-0" />;
  }
};

export function SelectedFilesDisplay({
  selectedFileIds,
  onRemoveFile,
  onSelectionChange,
}: SelectedFilesDisplayProps) {
  const [fileMap, setFileMap] = useState<Map<string, string>>(new Map());
  const [showAll, setShowAll] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedFileIds.length === 0) {
      setFileMap(new Map());
      return;
    }

    const fetchFileNames = async () => {
      try {
        const newMap = new Map<string, string>();
        
        // First, try to fetch from "My Files"
        try {
          const myFilesResponse = await getFiles(true, "", "", 100, 0);
          myFilesResponse.items.forEach((file: ApiFileItem) => {
            if (selectedFileIds.includes(file.id)) {
              newMap.set(file.id, file.original_filename);
            }
          });
        } catch (error) {
          console.error("Error fetching my files:", error);
        }

        // Then, fetch from "Content Manager" files for any remaining IDs
        const remainingIds = selectedFileIds.filter(id => !newMap.has(id));
        if (remainingIds.length > 0) {
          try {
            const contentResponse = await getFiles(false, "", "", 100, 0);
            contentResponse.items.forEach((file: ApiFileItem) => {
              if (remainingIds.includes(file.id)) {
                newMap.set(file.id, file.original_filename);
              }
            });
          } catch (error) {
            console.error("Error fetching content manager files:", error);
          }
        }
        
        setFileMap(newMap);
      } catch (error) {
        console.error("Error fetching file names:", error);
      }
    };

    fetchFileNames();
  }, [selectedFileIds]);

  if (!selectedFileIds || selectedFileIds.length === 0) {
    return null;
  }

  // Only show the section if we have at least one file name loaded
  const filesWithNames = selectedFileIds.filter(id => fileMap.has(id));
  if (filesWithNames.length === 0) {
    return null;
  }

  const visibleCount = showAll ? filesWithNames.length : 2;
  const hasMore = filesWithNames.length > 2;
  const visibleFiles = filesWithNames.slice(0, visibleCount);

  return (
    <div className="px-4 py-3 bg-muted/50 dark:bg-muted/30 border-b border-border rounded-t-lg">
      <div className="flex items-center gap-2 mb-3 justify-between">
        <span className="text-xs font-semibold" style={{ color: "#444791" }}>
          Files selected for this chat ({selectedFileIds.length})
        </span>
        <button
          onClick={() => onSelectionChange?.([])}
          className="text-xs font-medium transition-colors hover:opacity-80"
          style={{ color: "#444791" }}
        >
          Clear All
        </button>
      </div>
      
      {/* Horizontal scrollable container */}
      <div className="flex items-center gap-2">
        <div 
          ref={scrollContainerRef}
          className="flex-1 flex gap-2 overflow-x-auto scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent pb-1"
        >
          {visibleFiles.map((fileId) => {
            const fileName = fileMap.get(fileId);
            // Skip rendering if file name hasn't loaded yet
            if (!fileName) return null;
            return (
              <div
                key={fileId}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 bg-background dark:bg-muted/40 border border-border dark:border-border/60 rounded-full text-xs flex-shrink-0",
                  "hover:bg-muted/50 dark:hover:bg-muted/60 transition-colors group"
                )}
              >
                {getFileIcon(fileName)}
                <span className="truncate max-w-[120px]" title={fileName}>
                  {fileName}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onRemoveFile(fileId);
                  }}
                  className="ml-1 p-0.5 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors"
                  title="Remove file"
                >
                  <X size={14} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Show more button */}
        {hasMore && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium flex-shrink-0 transition-colors hover:opacity-80"
            style={{ 
              color: "#444791",
              backgroundColor: "rgba(68, 71, 145, 0.1)",
              border: "1px solid rgba(68, 71, 145, 0.3)"
            }}
            title={showAll ? "Show less" : `Show ${selectedFileIds.length - 2} more`}
          >
            {showAll ? (
              <>
                <span>Show less</span>
                <ChevronRight className="w-3 h-3 rotate-180" />
              </>
            ) : (
              <>
                <span>+{selectedFileIds.length - 2}</span>
                <ChevronRight className="w-3 h-3" />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
