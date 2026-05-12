import { useState, useEffect, useCallback } from "react";
import {
    Search,
    ChevronDown,
    ChevronRight,
    RefreshCcw,
    X,
    RotateCcw,
    FileText,
} from "lucide-react";
import {
    DocumentPdfRegular,
    DocumentTextRegular,
    DocumentDataRegular,
    FolderZipRegular,
    ImageRegular,
    VideoRegular,
    DocumentRegular,
} from "@fluentui/react-icons";
import { Skeleton } from "../ui/skeleton";
import { useToast } from "../ui/use-toast";
import { getFiles, retryFileProcessing, getFileProgress } from "../../api/filesApi";
import type { FileItem as ApiFileItem } from "../../api/filesApi";
import { cn } from "../../lib/utils";
import { COLORS, getStatusBadgeClasses } from "../../lib/colors";

// Custom hook for polling file progress
const useFileProgressPolling = (
    files: FileItemDisplay[],
    setFiles: React.Dispatch<React.SetStateAction<FileItemDisplay[]>>,
    options: { pollingInterval: number; enabled: boolean }
) => {
    useEffect(() => {
        if (!options.enabled || !files.length) return;

        // Get IDs of files in processing state
        const processingFiles = files.filter(f =>
            f.status?.toLowerCase() === "processing" ||
            f.status?.toLowerCase() === "uploading"
        );

        if (!processingFiles.length) return;

        const processingIds = processingFiles.map(f => f.id);

        const intervalId = setInterval(async () => {
            try {
                const progress = await getFileProgress(processingIds);

                if (progress.length) {
                    setFiles(prevFiles => prevFiles.map(file => {
                        const fileProgress = progress.find((p: { id: string; progress?: number; status?: string }) => p.id === file.id);
                        if (fileProgress) {
                            return {
                                ...file,
                                progress: fileProgress.progress,
                                status: fileProgress.status || file.status
                            };
                        }
                        return file;
                    }));
                }
            } catch (error) {
                console.error("Error polling file progress:", error);
            }
        }, options.pollingInterval);

        return () => clearInterval(intervalId);
    }, [files, setFiles, options.enabled, options.pollingInterval]);
};

interface FilesSidebarProps {
    selectedFileIds: string[];
    onSelectionChange: (fileIds: string[]) => void;
}

const getFileIcon = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase() || "";
    const iconProps = { style: { fontSize: 16 }, className: "flex-shrink-0" };

    switch (ext) {
        case "pdf":
            return <DocumentPdfRegular {...iconProps} className="text-red-500 flex-shrink-0" />;
        case "doc":
        case "docx":
            return <DocumentTextRegular {...iconProps} className="text-blue-500 flex-shrink-0" />;
        case "xls":
        case "xlsx":
            return <DocumentDataRegular {...iconProps} className="text-green-500 flex-shrink-0" />;
        case "zip":
        case "rar":
            return <FolderZipRegular {...iconProps} className="text-yellow-500 flex-shrink-0" />;
        case "jpg":
        case "png":
        case "gif":
        case "svg":
            return <ImageRegular {...iconProps} className="text-purple-500 flex-shrink-0" />;
        case "mp4":
        case "mov":
        case "avi":
            return <VideoRegular {...iconProps} className="text-pink-500 flex-shrink-0" />;
        default:
            return <DocumentRegular {...iconProps} className="text-muted-foreground flex-shrink-0" />;
    }
};

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};

// Helper function to get status badge styling using centralized colors
const getStatusBadgeStyle = (status: string): { bgColor: string; textColor: string; label: string; itemBgColor: string } => {
    const statusLower = status?.toLowerCase() || "unknown";

    switch (statusLower) {
        case "ready":
            return {
                bgColor: "",
                textColor: "text-white",
                itemBgColor: "",
                label: "Ready"
            };
        case "processing":
            return {
                bgColor: getStatusBadgeClasses('info'),
                textColor: "",
                itemBgColor: "",
                label: "Processing"
            };
        case "uploading":
            return {
                bgColor: getStatusBadgeClasses('warning'),
                textColor: "",
                itemBgColor: "",
                label: "Uploading"
            };
        case "failed":
            return {
                bgColor: getStatusBadgeClasses('error'),
                textColor: "",
                itemBgColor: "",
                label: "Failed"
            };
        case "pending":
            return {
                bgColor: getStatusBadgeClasses('warning'),
                textColor: "",
                itemBgColor: "",
                label: "Pending"
            };
        default:
            return {
                bgColor: "bg-gray-100 dark:bg-gray-900/30",
                textColor: "text-gray-800 dark:text-gray-300",
                itemBgColor: "",
                label: statusLower.charAt(0).toUpperCase() + statusLower.slice(1)
            };
    }
};

// Helper function to get disable reason
const getDisableReason = (status: string): string => {
    const statusLower = status?.toLowerCase() || "unknown";

    switch (statusLower) {
        case "uploading":
            return "File is still uploading";
        case "processing":
            return "File is being processed";
        case "pending":
            return "File is pending";
        case "failed":
            return "File upload failed";
        default:
            return "File is not ready";
    }
};

interface FileItemDisplay {
    id: string;
    name: string;
    size: string;
    sizeBytes: number;
    status: string;
    progress?: number;
}

export function FilesSidebar({
    selectedFileIds,
    onSelectionChange,
}: FilesSidebarProps) {
    const [myFiles, setMyFiles] = useState<FileItemDisplay[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [retryingFileId, setRetryingFileId] = useState<string | null>(null);

    // Expansion state
    const [isMyFilesExpanded, setIsMyFilesExpanded] = useState(true);

    const { toast } = useToast();

    // Use progress polling hook (30 second interval)
    useFileProgressPolling(
        myFiles,
        setMyFiles,
        { pollingInterval: 30000, enabled: true }
    );

    const fetchFilesData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Fetch all my files (no status filter)
            const myRes = await getFiles(true, searchQuery, "", 50, 0);

            const mapFiles = (items: ApiFileItem[]): FileItemDisplay[] => items.map(f => ({
                id: f.id,
                name: f.original_filename,
                size: formatFileSize(f.size_bytes),
                sizeBytes: f.size_bytes,
                status: f.status,
            }));

            setMyFiles(mapFiles(myRes.items));
        } catch (err) {
            console.error("Error fetching files:", err);
            setError("Failed to load files");
        } finally {
            setIsLoading(false);
        }
    }, [searchQuery]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchFilesData();
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [fetchFilesData]);

    const handleToggleFile = (fileId: string) => {
        if (selectedFileIds.includes(fileId)) {
            onSelectionChange(selectedFileIds.filter((id) => id !== fileId));
        } else {
            onSelectionChange([...selectedFileIds, fileId]);
        }
    };

    const handleSelectAll = (sectionFiles: FileItemDisplay[]) => {
        // Only select Ready files
        const readyFiles = sectionFiles.filter(f => f.status?.toLowerCase() === "ready");
        const readyIds = readyFiles.map(f => f.id);
        const allReadySelected = readyIds.every(id => selectedFileIds.includes(id));

        if (allReadySelected) {
            // Deselect all ready files from this section
            onSelectionChange(selectedFileIds.filter(id => !readyIds.includes(id)));
        } else {
            // Select all ready files from this section (add missing ones)
            const newIds = [...selectedFileIds];
            readyIds.forEach(id => {
                if (!newIds.includes(id)) newIds.push(id);
            });
            onSelectionChange(newIds);
        }
    };

    const handleRetryFile = useCallback(async (fileId: string) => {
        setRetryingFileId(fileId);
        try {
            await retryFileProcessing(fileId);
            setMyFiles(prev => prev.map(f =>
                f.id === fileId ? { ...f, status: "processing" } : f
            ));
            toast({
                title: "Success",
                description: "File processing restarted. It might take some time.",
            });
        } catch (error) {
            console.error("Error retrying file:", error);
            toast({
                title: "Error",
                description: "Failed to retry file processing",
                variant: "destructive",
            });
        } finally {
            setRetryingFileId(null);
        }
    }, [toast]);

    return (
        <div className="flex flex-col h-full w-[300px] border-l border-border bg-muted/30">
            {/* Header */}
            <div className="p-3 border-b border-border flex items-center justify-between">
                <h3 className="text-xs font-semibold text-foreground">All Files</h3>
                <button
                    onClick={fetchFilesData}
                    className="p-1.5 rounded hover:bg-muted transition-colors"
                    title="Refresh"
                >
                    <RefreshCcw
                        className={cn("h-4 w-4 text-muted-foreground", isLoading && "animate-spin")}
                    />
                </button>
            </div>

            {/* Search */}
            <div className="p-3 border-b border-border">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search files..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={cn(
                            "w-full pl-9 pr-3 py-2 rounded-lg",
                            "bg-background border border-input",
                            "text-sm text-foreground placeholder:text-muted-foreground",
                            "focus:outline-none focus:ring-1 focus:ring-ring"
                        )}
                    />
                </div>
            </div>

            {/* Selection Summary */}
            {/* Selection Summary - Total Selected */}
            {selectedFileIds.length > 0 && (
                <div className="px-3 py-2 border-b border-border flex items-center justify-between" style={{ backgroundColor: "rgba(68, 71, 145, 0.05)" }}>
                    <span className="text-xs font-medium" style={{ color: "#444791" }}>
                        {selectedFileIds.length} files selected
                    </span>
                    <button
                        onClick={() => onSelectionChange([])}
                        className="text-xs hover:underline transition-colors"
                        style={{ color: "#444791" }}
                    >
                        Clear All
                    </button>
                </div>
            )}

            {/* File Lists */}
            <div className="flex-1 overflow-y-auto scrollbar-thin">
                {isLoading ? (
                    // Skeleton loading items - 6 items to match typical view
                    Array.from({ length: 6 }).map((_, index) => (
                        <div key={`skeleton-${index}`} className="px-3 py-2 m-1">
                            <div className="flex items-center gap-3">
                                <Skeleton className="h-4 w-4 rounded" />
                                <Skeleton className="h-4 w-4 rounded" />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Skeleton className="h-3 w-24" />
                                        <Skeleton className="h-3 w-10 rounded-full" />
                                    </div>
                                    <Skeleton className="h-3 w-12" />
                                </div>
                            </div>
                        </div>
                    ))
                ) : error ? (
                    <div data-testid="files-error-state" className="p-4 text-center text-sm text-destructive">{error}</div>
                ) : (
                    <>
                        {/* My Files Section */}
                        <div className="border-b border-border">
                            <div className="flex items-center justify-between px-3 py-2 bg-muted/20 sticky top-0 z-10 backdrop-blur-sm">
                                <button
                                    onClick={() => setIsMyFilesExpanded(!isMyFilesExpanded)}
                                    className="flex items-center gap-2 text-sm font-semibold text-foreground transition-colors flex-1 text-left"
                                    style={{ color: isMyFilesExpanded ? "#444791" : "inherit" }}
                                    onMouseEnter={(e) => e.currentTarget.style.color = "#444791"}
                                    onMouseLeave={(e) => e.currentTarget.style.color = isMyFilesExpanded ? "#444791" : "inherit"}
                                >
                                    {isMyFilesExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                                    My Files ({myFiles.length})
                                </button>
                                {myFiles.length > 0 && isMyFilesExpanded && (
                                    <button
                                        onClick={() => handleSelectAll(myFiles)}
                                        className="text-xs hover:underline ml-2 transition-colors"
                                        style={{ color: "#444791" }}
                                    >
                                        {myFiles.every(f => selectedFileIds.includes(f.id)) ? "Deselect All" : "Select All"}
                                    </button>
                                )}
                            </div>

                            {isMyFilesExpanded && (
                                <div className="py-1">
                                    {myFiles.length === 0 ? (
                                        <div data-testid="files-error-state" className="flex flex-col items-center justify-center py-8 px-4 text-center">
                                            <FileText className="h-12 w-12 text-muted-foreground/40 mb-3" />
                                            <p className="text-xs font-medium text-foreground mb-1">
                                                {searchQuery ? "No files found" : "No files uploaded yet"}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {searchQuery ? "Try adjusting your search" : "Upload files to get started"}
                                            </p>
                                        </div>
                                    ) : (
                                        myFiles.map((file) => {
                                            const statusStyle = getStatusBadgeStyle(file.status);
                                            const isReady = file.status?.toLowerCase() === "ready";
                                            return (
                                                <label
                                                    key={file.id}
                                                    className={cn(
                                                        "flex items-center gap-3 px-3 py-2 rounded-md m-1",
                                                        "transition-colors",
                                                        statusStyle.itemBgColor,
                                                        isReady && "cursor-pointer",
                                                        !isReady && "cursor-default opacity-70"
                                                    )}
                                                    style={selectedFileIds.includes(file.id) ? { border: "2px solid #444791" } : {}}
                                                >
                                                    {isReady ? (
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedFileIds.includes(file.id)}
                                                            onChange={() => handleToggleFile(file.id)}
                                                            className="h-4 w-4 rounded border-input text-primary focus:ring-primary"
                                                        />
                                                    ) : (
                                                        <div
                                                            className="h-4 w-4 rounded border-2 border-destructive bg-destructive/10 flex items-center justify-center group relative"
                                                        >
                                                            <X className="w-3 h-3 text-destructive" />
                                                            <div className="absolute left-full ml-2 px-2 py-1 bg-foreground text-background text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                                                                {getDisableReason(file.status)}
                                                            </div>
                                                        </div>
                                                    )}
                                                    {getFileIcon(file.name)}
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <div className="text-xs truncate text-foreground" title={file.name}>
                                                                {file.name}
                                                            </div>
                                                            <span className={cn(
                                                                "px-2 py-0.5 rounded text-xs font-medium flex-shrink-0",
                                                                statusStyle.bgColor,
                                                                statusStyle.textColor
                                                            )}
                                                                style={file.status?.toLowerCase() === "ready" ? { backgroundColor: "#5558b6" } : {}}
                                                            >
                                                                {statusStyle.label}
                                                            </span>
                                                        </div>
                                                        {file.status?.toLowerCase() === "processing" && typeof file.progress === "number" ? (
                                                            <div className="w-full">
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <div className="text-xs text-muted-foreground">{file.size}</div>
                                                                    <div className="text-xs font-medium text-foreground">{Math.round(file.progress)}%</div>
                                                                </div>
                                                                <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                                                                    <div
                                                                        className="h-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-300"
                                                                        style={{ width: `${Math.min(100, Math.max(0, file.progress))}%` }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="text-xs text-muted-foreground">{file.size}</div>
                                                        )}
                                                    </div>
                                                    {file.status?.toLowerCase() === "processing" && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                handleRetryFile(file.id);
                                                            }}
                                                            disabled={retryingFileId === file.id}
                                                            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
                                                            title="Retry processing"
                                                        >
                                                            {retryingFileId === file.id ? (
                                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                            ) : (
                                                                <RotateCcw className="w-4 h-4" />
                                                            )}
                                                        </button>
                                                    )}
                                                </label>
                                            );
                                        })
                                    )}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

