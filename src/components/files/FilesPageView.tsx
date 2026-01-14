import { useState, useRef, useCallback, useEffect } from "react";
import { Search, Upload, Download, FileText, FileSpreadsheet, FileArchive, FileImage, FileVideo, File as FileIcon, Loader2, CheckCircle, AlertCircle, RefreshCcw, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { getFiles, uploadFile, deleteFile } from "@/api/filesApi";
import { useToast } from "@/hooks/use-toast";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

// File type for internal UI state
interface FileItem {
    id: string;
    name: string;
    size: string;
    createdAt: string;
    status: string; // "Ready", "Failed", "Uploading", etc.
    errorMessage?: string | null;
    progress?: number;
    companyId: string | null;
    userId: string;
    downloadUrl?: string | null;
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
            return <FileIcon {...iconProps} />;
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
                status: f.status,
                errorMessage: f.error_message,
                companyId: isMyFiles ? null : "ABC123",
                userId: isMyFiles ? "user1" : "admin1",
                downloadUrl: f.download_url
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
                status: "Uploading",
                progress: 0,
                companyId: mode === "content-manager" ? "ABC123" : null,
                userId: mode === "my-files" ? "user1" : "admin1"
            };

            setFiles(prev => [tempFile, ...prev]);

            try {
                // Pass myFiles parameter based on mode
                await uploadFile(file, mode === "my-files");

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
        // Reset input value to allow selecting the same file again if needed
        if (e.target) {
            e.target.value = "";
        }
    };

    const handleDownload = async (file: FileItem) => {
        if (!file.downloadUrl) {
            toast({
                title: "Wait",
                description: "Download URL not available yet. Please try again later.",
            });
            return;
        }

        try {
            // Show loading toast or indicator if needed, for small files it's fast.
            // For better UX during download of large files, we might want to show a toast.

            const response = await fetch(file.downloadUrl);
            if (!response.ok) throw new Error("Download failed");

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', file.name); // Force download with filename
            document.body.appendChild(link);
            link.click();

            // Cleanup
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Download failed:", error);
            // Fallback
            window.open(file.downloadUrl, '_blank');
        }
    };

    const handleDelete = async (fileId: string) => {
        if (!confirm("Are you sure you want to delete this file?")) return;

        // Optimistic UI update
        const previousFiles = [...files];
        setFiles(prev => prev.filter(f => f.id !== fileId));

        try {
            await deleteFile(fileId);
            toast({
                title: "Success",
                description: "File deleted successfully.",
            });
            // Refetch to ensure sync
            fetchFilesData();
        } catch (error) {
            console.error("Delete error:", error);
            // Revert changes
            setFiles(previousFiles);
            toast({
                title: "Error",
                description: "Failed to delete file.",
                variant: "destructive",
            });
        }
    };

    const filteredFiles = files.filter(file =>
        file.name.toLowerCase().includes(searchValue.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full w-full bg-teams">
            {/* Header */}
            <div className="px-6 py-4 flex justify-between items-center border-b border-teams-divider">
                <h1 className="text-xl font-semibold text-teams-foreground">{title}</h1>
                <div className="flex items-center gap-3">
                    <span className={cn("px-3 py-1.5 rounded-full text-xs font-semibold", roleBadgeClass)}>
                        {roleBadge}
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">

                {/* Upload Area */}
                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                        "border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-all mb-8",
                        "bg-teams-hover/30 hover:bg-teams-hover",
                        isDragOver
                            ? "border-teams-brand bg-teams-brand/10"
                            : "border-teams-divider hover:border-teams-brand/50"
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
                    <p className="text-base font-medium text-teams-foreground mb-1">{uploadText}</p>
                    <p className="text-sm text-muted-foreground mb-4">{uploadSubtext}</p>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                        }}
                        className="px-5 py-2 bg-teams-icon-hover text-white rounded-md text-sm font-medium hover:bg-teams-icon-hover/90 transition-colors"
                    >
                        Select Files
                    </button>
                </div>

                {/* Search */}
                <div className="mb-4 flex justify-end">
                    <div className="flex gap-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                className="w-64 pl-9 pr-4 py-1.5 bg-teams-hover border border-teams-divider rounded-md text-sm text-teams-foreground focus:outline-none focus:ring-1 focus:ring-teams-brand focus:border-teams-brand transition-all"
                            />
                        </div>
                        <button
                            onClick={fetchFilesData}
                            className="p-1.5 bg-teams-hover border border-teams-divider rounded-md text-muted-foreground hover:text-teams-foreground transition-colors focus:outline-none"
                            title="Refresh List"
                        >
                            <RefreshCcw className={cn("h-4 w-4", isLoading && "animate-spin")} />
                        </button>
                    </div>
                </div>

                {/* Files List */}
                <div className="border border-teams-divider rounded-lg overflow-hidden bg-teams-card">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-teams-divider hover:bg-transparent">
                                <TableHead className="w-[40%] text-muted-foreground">Name</TableHead>
                                <TableHead className="text-muted-foreground">Size</TableHead>
                                <TableHead className="text-muted-foreground">Status</TableHead>
                                <TableHead className="text-muted-foreground">Date</TableHead>
                                <TableHead className="text-right text-muted-foreground">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        <div className="flex justify-center">
                                            <Loader2 className="h-8 w-8 animate-spin text-teams-brand" />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : filteredFiles.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                        <div className="py-6 text-center">
                                            <FileText className="mx-auto h-12 w-12 text-muted-foreground/50 mb-3" />
                                            <p className="text-muted-foreground">
                                                {searchValue ? "No files match your search" : "No files uploaded yet"}
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredFiles.map((file) => (
                                    <TableRow
                                        key={file.id}
                                        className="border-teams-divider hover:bg-teams-hover/50"
                                    >
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                {getFileIcon(file.name)}
                                                <div className="truncate text-teams-foreground" title={file.name}>
                                                    {file.name}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground">{file.size}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <div className={cn(
                                                    "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border w-fit",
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
                                                    <div className="text-[10px] text-red-500 mt-1 truncate max-w-[150px]" title={file.errorMessage}>
                                                        {file.errorMessage}
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm text-muted-foreground">{formatDate(file.createdAt)}</span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-1">
                                                <button
                                                    onClick={() => handleDownload(file)}
                                                    className="p-2 text-muted-foreground hover:text-teams-foreground hover:bg-teams-hover rounded transition-colors"
                                                    title="Download"
                                                >
                                                    <Download className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(file.id)}
                                                    className="p-2 text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
