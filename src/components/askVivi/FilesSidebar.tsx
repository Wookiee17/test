import { useState, useEffect, useCallback } from "react";
import {
    Search,
    FileText,
    FileSpreadsheet,
    FileArchive,
    FileImage,
    FileVideo,
    File as FileIcon,
    Loader2,
    ChevronDown,
    ChevronRight,
    RefreshCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getFiles, FileItem as ApiFileItem } from "@/api/filesApi";

interface FilesSidebarProps {
    selectedFileIds: string[];
    onSelectionChange: (fileIds: string[]) => void;
}

const getFileIcon = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase() || "";
    const iconProps = { size: 16, className: "flex-shrink-0" };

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

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};

interface FileItemDisplay {
    id: string;
    name: string;
    size: string;
    sizeBytes: number;
    status: string;
}

export function FilesSidebar({
    selectedFileIds,
    onSelectionChange,
}: FilesSidebarProps) {
    const [myFiles, setMyFiles] = useState<FileItemDisplay[]>([]);
    const [managerFiles, setManagerFiles] = useState<FileItemDisplay[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [error, setError] = useState<string | null>(null);

    // Expansion state
    const [isMyFilesExpanded, setIsMyFilesExpanded] = useState(true);
    const [isManagerFilesExpanded, setIsManagerFilesExpanded] = useState(true);

    const fetchFilesData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Fetch both lists in parallel
            const [myRes, managerRes] = await Promise.all([
                getFiles(true, searchQuery, "Ready", 50, 0),
                getFiles(false, searchQuery, "Ready", 50, 0)
            ]);

            const mapFiles = (items: ApiFileItem[]): FileItemDisplay[] => items.map(f => ({
                id: f.id,
                name: f.original_filename,
                size: formatFileSize(f.size_bytes),
                sizeBytes: f.size_bytes,
                status: f.status,
            }));

            setMyFiles(mapFiles(myRes.items));
            setManagerFiles(mapFiles(managerRes.items));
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
        const sectionIds = sectionFiles.map(f => f.id);
        const allSelected = sectionIds.every(id => selectedFileIds.includes(id));

        if (allSelected) {
            // Deselect all from this section
            onSelectionChange(selectedFileIds.filter(id => !sectionIds.includes(id)));
        } else {
            // Select all from this section (add missing ones)
            const newIds = [...selectedFileIds];
            sectionIds.forEach(id => {
                if (!newIds.includes(id)) newIds.push(id);
            });
            onSelectionChange(newIds);
        }
    };

    return (
        <div className="flex flex-col h-full w-[300px] border-l border-border bg-muted/30">
            {/* Header */}
            <div className="p-3 border-b border-border flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">All Files</h3>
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
                <div className="px-3 py-2 border-b border-border flex items-center justify-between bg-primary/5">
                    <span className="text-xs font-medium text-primary">
                        {selectedFileIds.length} files selected
                    </span>
                    <button
                        onClick={() => onSelectionChange([])}
                        className="text-xs text-primary hover:underline"
                    >
                        Clear All
                    </button>
                </div>
            )}

            {/* File Lists */}
            <div className="flex-1 overflow-y-auto scrollbar-thin">
                {isLoading ? (
                    <div className="flex items-center justify-center h-32">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                ) : error ? (
                    <div className="p-4 text-center text-sm text-destructive">{error}</div>
                ) : (
                    <>
                        {/* My Files Section */}
                        <div className="border-b border-border">
                            <div className="flex items-center justify-between px-3 py-2 bg-muted/20 sticky top-0 z-10 backdrop-blur-sm">
                                <button
                                    onClick={() => setIsMyFilesExpanded(!isMyFilesExpanded)}
                                    className="flex items-center gap-2 text-sm font-semibold text-foreground hover:text-primary transition-colors flex-1 text-left"
                                >
                                    {isMyFilesExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                                    My Files ({myFiles.length})
                                </button>
                                {myFiles.length > 0 && isMyFilesExpanded && (
                                    <button
                                        onClick={() => handleSelectAll(myFiles)}
                                        className="text-xs text-blue-500 hover:underline ml-2"
                                    >
                                        {myFiles.every(f => selectedFileIds.includes(f.id)) ? "Deselect All" : "Select All"}
                                    </button>
                                )}
                            </div>

                            {isMyFilesExpanded && (
                                <div className="py-1">
                                    {myFiles.length === 0 ? (
                                        <div className="p-3 text-center text-xs text-muted-foreground">
                                            No files found
                                        </div>
                                    ) : (
                                        myFiles.map((file) => (
                                            <label
                                                key={file.id}
                                                className={cn(
                                                    "flex items-center gap-3 px-3 py-2 cursor-pointer",
                                                    "hover:bg-muted transition-colors",
                                                    selectedFileIds.includes(file.id) && "bg-primary/10"
                                                )}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedFileIds.includes(file.id)}
                                                    onChange={() => handleToggleFile(file.id)}
                                                    className="h-4 w-4 rounded border-input text-primary focus:ring-primary"
                                                />
                                                {getFileIcon(file.name)}
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-sm truncate text-foreground" title={file.name}>
                                                        {file.name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">{file.size}</div>
                                                </div>
                                            </label>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Content Manager Section */}
                        <div className="border-b border-border">
                            <div className="flex items-center justify-between px-3 py-2 bg-muted/20 sticky top-0 z-10 backdrop-blur-sm">
                                <button
                                    onClick={() => setIsManagerFilesExpanded(!isManagerFilesExpanded)}
                                    className="flex items-center gap-2 text-sm font-semibold text-foreground hover:text-primary transition-colors flex-1 text-left"
                                >
                                    {isManagerFilesExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                                    Content Manager ({managerFiles.length})
                                </button>
                                {managerFiles.length > 0 && isManagerFilesExpanded && (
                                    <button
                                        onClick={() => handleSelectAll(managerFiles)}
                                        className="text-xs text-blue-500 hover:underline ml-2"
                                    >
                                        {managerFiles.every(f => selectedFileIds.includes(f.id)) ? "Deselect All" : "Select All"}
                                    </button>
                                )}
                            </div>

                            {isManagerFilesExpanded && (
                                <div className="py-1">
                                    {managerFiles.length === 0 ? (
                                        <div className="p-3 text-center text-xs text-muted-foreground">
                                            No files found
                                        </div>
                                    ) : (
                                        managerFiles.map((file) => (
                                            <label
                                                key={file.id}
                                                className={cn(
                                                    "flex items-center gap-3 px-3 py-2 cursor-pointer",
                                                    "hover:bg-muted transition-colors",
                                                    selectedFileIds.includes(file.id) && "bg-primary/10"
                                                )}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedFileIds.includes(file.id)}
                                                    onChange={() => handleToggleFile(file.id)}
                                                    className="h-4 w-4 rounded border-input text-primary focus:ring-primary"
                                                />
                                                {getFileIcon(file.name)}
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-sm truncate text-foreground" title={file.name}>
                                                        {file.name}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground">{file.size}</div>
                                                </div>
                                            </label>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>

                        {myFiles.length === 0 && managerFiles.length === 0 && (
                            <div className="p-8 text-center text-sm text-muted-foreground">
                                {searchQuery ? "No files found matching your search." : "No files available."}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
