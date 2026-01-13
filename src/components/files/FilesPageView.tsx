import { useState, useRef, useCallback, useEffect } from "react";
import { Search, Upload, Download, Trash2, FileText, FileSpreadsheet, FileArchive, FileImage, FileVideo, File, Loader2, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { getFiles, uploadFile } from "@/api/filesApi";
import { useToast } from "@/hooks/use-toast";

// File type for internal UI state
interface FileItem {
    id: string;
    name: string;
    size: string;
    createdAt: string;
    updatedAt: string;
    status: string; // "Ready", "Failed", "Uploading", etc.
    errorMessage?: string | null;
    progress?: number;
    companyId: string | null;
    userId: string;
}

interface FilesPageViewProps {
    mode: "my-files" | "content-manager";
}

const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    const iconProps = { size: 24, className: "text-muted-foreground" };

    switch (ext) {
        case 'pdf':
            return <FileText {...iconProps} className="text-red-500" />;
        case 'doc':
        case 'docx':
            return <FileText {...iconProps} className="text-blue-500" />;
        case 'xls':
        case 'xlsx':
            return <FileSpreadsheet {...iconProps} className="text-green-500" />;
        case 'zip':
        case 'rar':
            return <FileArchive {...iconProps} className="text-yellow-500" />;
        case 'jpg':
        case 'png':
        case 'gif':
        case 'svg':
            return <FileImage {...iconProps} className="text-purple-500" />;
        case 'mp4':
        case 'mov':
        case 'avi':
            return <FileVideo {...iconProps} className="text-pink-500" />;
        default:
            return <File {...iconProps} />;
    }
};

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

const formatDate = (dateString: string): string => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "-";
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
};

export default function FilesPageView({ mode }: FilesPageViewProps) {
    const { toast } = useToast();
    const [files, setFiles] = useState<FileItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const [searchValue, setSearchValue] = useState("");
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const title = mode === "my-files" ? "My Files" : "Content Manager";
    const uploadText = mode === "my-files" ? "Upload Your Files" : "Upload Company Files";
    const uploadSubtext = mode === "my-files"
        ? "Drag and drop files here or click to select"
        : "Drag and drop files for company (Company ID: ABC123) or click to select";
    const roleBadge = mode === "my-files" ? "User" : "Content Admin";
    const roleBadgeClass = mode === "my-files"
        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
        : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";

    const fetchFilesData = useCallback(async () => {
        setIsLoading(true);
        try {
            // mode === "my-files" -> myFiles=true
            // mode === "content-manager" -> myFiles=false
            const isMyFiles = mode === "my-files";
            const apiFiles = await getFiles(isMyFiles);

            const mappedFiles: FileItem[] = apiFiles.map(f => ({
                id: f.id,
                name: f.original_filename,
                size: formatFileSize(f.size_bytes),
                createdAt: f.created_at,
                updatedAt: f.updated_at,
                status: f.status,
                errorMessage: f.error_message,
                companyId: isMyFiles ? null : "ABC123",
                userId: isMyFiles ? "user1" : "admin1"
            }));
            setFiles(mappedFiles);
        } catch (error) {
            console.error("Error fetching files:", error);
            toast({
                title: "Error",
                description: "Failed to fetch files.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    }, [mode, toast]);

    useEffect(() => {
        fetchFilesData();
    }, [fetchFilesData]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        const droppedFiles = e.dataTransfer.files;
        handleFileSelect(Array.from(droppedFiles));
    }, [mode]);

    const handleFileSelect = async (selectedFiles: File[]) => {
        for (const file of selectedFiles) {
            // Optimistic UI update
            const tempId = `temp-${Date.now()}-${Math.random()}`;
            const tempFile: FileItem = {
                id: tempId,
                name: file.name,
                size: formatFileSize(file.size),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                status: "Uploading",
                progress: 0,
                companyId: mode === "content-manager" ? "ABC123" : null,
                userId: mode === "my-files" ? "user1" : "admin1"
            };

            setFiles(prev => [tempFile, ...prev]);

            try {
                await uploadFile(file);

                toast({
                    title: "Success",
                    description: `File "${file.name}" uploaded successfully.`,
                });
                // Refresh the list to get the real file ID and data
                fetchFilesData();
            } catch (error) {
                console.error("Upload error:", error);
                setFiles(prev => prev.map(f => f.id === tempId ? { ...f, status: "Failed", errorMessage: "Upload failed" } : f));
                toast({
                    title: "Error",
                    description: `Failed to upload "${file.name}".`,
                    variant: "destructive",
                });
            }
        }
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            handleFileSelect(Array.from(e.target.files));
        }
        if (e.target) {
            e.target.value = "";
        }
    };

    const filteredFiles = files.filter(file =>
        file.name.toLowerCase().includes(searchValue.toLowerCase())
    );

    const handleDelete = (fileId: string) => {
        setFiles(prev => prev.filter(f => f.id !== fileId));
    };

    return (
        <div className="flex flex-col h-full w-full bg-background">
            {/* Header */}
            <div className="bg-card border-b border-border px-6 py-4 flex justify-between items-center">
                <h1 className="text-xl font-semibold text-foreground">{title}</h1>
                <div className="flex items-center gap-3">
                    <span className={cn("px-3 py-1.5 rounded-full text-xs font-semibold", roleBadgeClass)}>
                        {roleBadge}
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
                {/* Feature Note */}
                <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-400 dark:border-amber-500 px-4 py-3 mb-6 rounded-r text-sm text-amber-800 dark:text-amber-200">
                    <span className="font-medium">⚙️ Feature Note:</span> Upload percentage and processing percentage indicators to be implemented in next phase.
                </div>

                {/* Search */}
                <div className="mb-6">
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder={mode === "my-files" ? "Search your files..." : "Search company files..."}
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                            />
                        </div>
                        <button className="px-4 py-2.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
                            Search
                        </button>
                    </div>
                </div>

                {/* Upload Area */}
                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                        "border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-all mb-8",
                        "bg-card hover:bg-accent/50",
                        isDragOver
                            ? "border-primary bg-primary/5 dark:bg-primary/10"
                            : "border-border hover:border-primary/50"
                    )}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        className="hidden"
                        onChange={handleFileInputChange}
                    />
                    <Upload className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
                    <p className="text-base font-medium text-foreground mb-1">{uploadText}</p>
                    <p className="text-sm text-muted-foreground mb-4">{uploadSubtext}</p>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                        }}
                        className="px-5 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                        Select Files
                    </button>
                </div>

                {/* Files List */}
                <div className="bg-card border border-border rounded-lg overflow-hidden">
                    {/* Header Row */}
                    <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-muted/50 border-b border-border text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        <div className="col-span-4">Name</div>
                        <div className="col-span-2">Size</div>
                        <div className="col-span-2">Status</div>
                        <div className="col-span-2">Updated</div>
                        <div className="col-span-2 text-right">Actions</div>
                    </div>

                    {isLoading ? (
                        <div className="py-12 flex justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : filteredFiles.length === 0 ? (
                        <div className="py-12 text-center">
                            <FileText className="mx-auto h-12 w-12 text-muted-foreground/50 mb-3" />
                            <p className="text-muted-foreground">
                                {searchValue ? "No files match your search" : "No files uploaded yet"}
                            </p>
                        </div>
                    ) : (
                        filteredFiles.map((file, index) => (
                            <div
                                key={file.id}
                                className={cn(
                                    "grid grid-cols-12 gap-4 items-center px-4 py-3 hover:bg-accent/50 transition-colors text-sm",
                                    index !== filteredFiles.length - 1 && "border-b border-border"
                                )}
                            >
                                {/* Name */}
                                <div className="col-span-4 flex items-center gap-3 overflow-hidden">
                                    {getFileIcon(file.name)}
                                    <div className="truncate font-medium text-foreground" title={file.name}>
                                        {file.name}
                                    </div>
                                </div>

                                {/* Size */}
                                <div className="col-span-2 text-muted-foreground">
                                    {file.size}
                                </div>

                                {/* Status */}
                                <div className="col-span-2">
                                    <div className={cn(
                                        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border",
                                        file.status === "Ready" && "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800",
                                        file.status === "Failed" && "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800",
                                        file.status === "Uploading" && "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800",
                                        !["Ready", "Failed", "Uploading"].includes(file.status) && "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700"
                                    )}>
                                        {file.status === "Uploading" && <Loader2 className="h-3 w-3 animate-spin" />}
                                        {file.status === "Ready" && <CheckCircle className="h-3 w-3" />}
                                        {file.status === "Failed" && <AlertCircle className="h-3 w-3" />}
                                        {file.status}
                                    </div>
                                    {file.status === "Failed" && file.errorMessage && (
                                        <div className="text-[10px] text-red-500 mt-1 truncate" title={file.errorMessage}>
                                            {file.errorMessage}
                                        </div>
                                    )}
                                </div>

                                {/* Dates */}
                                <div className="col-span-2 flex flex-col text-xs text-muted-foreground">
                                    <span title={`Updated: ${formatDate(file.updatedAt)}`}>{formatDate(file.updatedAt)}</span>
                                    {/* Optional: Show Created date as well if there's space, or just updated is fine for list view. User asked for both, so maybe tooltip or second line? */}
                                    {/* User asked to show BOTH dates. */}
                                    <span className="text-[10px] opacity-70" title={`Created: ${formatDate(file.createdAt)}`}>
                                        Cr: {formatDate(file.createdAt)}
                                    </span>
                                </div>

                                {/* Actions */}
                                <div className="col-span-2 flex items-center justify-end gap-1">
                                    <button
                                        className="p-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded transition-colors"
                                        title="Download"
                                    >
                                        <Download className="h-4 w-4" />
                                    </button>
                                    {/* Delete button commented out for now
                                    <button
                                        className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"
                                        title="Delete"
                                        onClick={() => handleDelete(file.id)}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                    */}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
