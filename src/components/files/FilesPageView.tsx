import { useState, useRef, useCallback, useEffect } from "react";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useLocation } from "react-router-dom";
import {
    Search,
    Upload,
    Download,
    Loader2,
    CheckCircle,
    AlertCircle,
    RefreshCcw,
    Trash2,
    ChevronLeft,
    ChevronRight,
    RotateCcw,
    Eye,
    Maximize2,
    Minimize2,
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
import { cn } from "@/lib/utils";
import { getFiles, uploadFile, deleteFile, getFileStatuses, retryFileProcessing, getFileDownloadUrl } from "@/api/filesApi";
import { useToast } from "@/hooks/use-toast";
import { useFileProgressPolling } from "@/hooks/useFileProgressPolling";
import { useDownload } from "@/hooks/useDownload";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { parseFilesDeepLink, FilesDeepLinkQuery } from "@/utils/filesNavigation";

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
    const iconProps = { style: { fontSize: 24 }, className: "text-muted-foreground" };

    switch (ext) {
        case 'pdf':
            return <DocumentPdfRegular {...iconProps} className="text-red-500" />;
        case 'doc':
        case 'docx':
            return <DocumentTextRegular {...iconProps} className="text-blue-500" />;
        case 'xls':
        case 'xlsx':
            return <DocumentDataRegular {...iconProps} className="text-green-500" />;
        case 'zip':
        case 'rar':
            return <FolderZipRegular {...iconProps} className="text-yellow-500" />;
        case 'jpg':
        case 'png':
        case 'gif':
        case 'svg':
            return <ImageRegular {...iconProps} className="text-purple-500" />;
        case 'mp4':
        case 'mov':
        case 'avi':
            return <VideoRegular {...iconProps} className="text-pink-500" />;
        default:
            return <DocumentRegular {...iconProps} />;
    }
};

const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

const formatDate = (dateString: string): { date: string; time: string } => {
    if (!dateString) return { date: "-", time: "" };
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return { date: "-", time: "" };
    const date = new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(d);
    const time = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    }).format(d);
    return { date, time };
};

function MarkdownPreview({ url }: { url: string }) {
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        // Pre-signed blob URLs must be fetched without custom headers (causes CORS preflight failure)
        fetch(url, { credentials: 'omit' })
            .then(r => {
                if (!r.ok) throw new Error(`${r.status}`);
                return r.text();
            })
            .then(text => { setContent(text); setLoading(false); })
            .catch(() => { setContent('Failed to load file.'); setLoading(false); });
    }, [url]);
    if (loading) return <div className="flex items-center justify-center h-full"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>;
    return (
        <div className="w-full h-full overflow-y-auto p-6">
            <div className="markdown-content prose prose-sm max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            </div>
        </div>
    );
}

export default function FilesPageView({ mode }: FilesPageViewProps) {
    const { toast } = useToast();
    const { download, state: downloadState } = useDownload();
    const location = useLocation();
    const [files, setFiles] = useState<FileItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [retryingFileId, setRetryingFileId] = useState<string | null>(null);
    const [downloadingFileId, setDownloadingFileId] = useState<string | null>(null);
    const [previewFile, setPreviewFile] = useState<{ url: string; name: string; type: string } | null>(null);
    const [isPreviewFullscreen, setIsPreviewFullscreen] = useState(false);
    const [highlightedFileId, setHighlightedFileId] = useState<string | null>(null);
    const highlightTimerRef = useRef<number | null>(null);
    const fileRowRefs = useRef<Record<string, HTMLTableRowElement | null>>({});
    const [deepLinkContext, setDeepLinkContext] = useState<FilesDeepLinkQuery | null>(null);

    // Search and Filter State
    const [searchValue, setSearchValue] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [availableStatuses, setAvailableStatuses] = useState<string[]>([]);

    // Pagination State
    const [page, setPage] = useState(1);
    const [limit] = useState(20);
    const [totalCount, setTotalCount] = useState(0);

    // Delete Modal State
    const [fileToDelete, setFileToDelete] = useState<FileItem | null>(null);

    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    // Only enable polling if there are files with "processing" status
    const hasProcessingFiles = files.some(f => f.status?.toLowerCase() === "processing");
    useFileProgressPolling(
        files,
        setFiles,
        { pollingInterval: 15000, enabled: hasProcessingFiles }
    );

    const title = mode === "my-files" ? "My Files" : "Content Manager";
    const uploadText = mode === "my-files" ? "Upload Your Files" : "Upload Company Files";
    const uploadSubtext = "Drag and drop files here or click to select (MD, TXT, PDF, DOC, DOCX)";
    const roleBadge = mode === "my-files" ? "User" : "Content Admin";
    const roleBadgeClass = mode === "my-files"
        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
        : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";

    // Fetch available statuses on mount (cached in sessionStorage)
    useEffect(() => {
        const cacheKey = `fileStatuses_${mode}`;
        const cached = sessionStorage.getItem(cacheKey);

        if (cached) {
            setAvailableStatuses(JSON.parse(cached));
        } else {
            const fetchStatuses = async () => {
                const statuses = await getFileStatuses();
                const statusList = ["All", ...statuses];
                sessionStorage.setItem(cacheKey, JSON.stringify(statusList));
                setAvailableStatuses(statusList);
            };
            fetchStatuses();
        }
    }, [mode]);

    // Reset state when mode changes to prevent showing stale data from different mode
    useEffect(() => {
        // Clear files immediately to prevent showing wrong data
        setFiles([]);
        setTotalCount(0);
        setPage(1);
        setSearchValue("");
        setStatusFilter("All");
    }, [mode]);

    // Reset pagination when search or filter changes
    useEffect(() => {
        setPage(1);
    }, [searchValue, statusFilter]);

    const fetchFilesData = useCallback(async (searchVal?: string, statusVal?: string, pageNum?: number) => {
        setIsLoading(true);

        // Cancel previous request if still pending
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();

        try {
            const isMyFiles = mode === "my-files";
            const offset = ((pageNum ?? page) - 1) * limit;
            const userId = localStorage.getItem("userId") || "";
            const companyId = localStorage.getItem("companyId") || null;

            const { items: apiFiles, count } = await getFiles(
                isMyFiles,
                searchVal ?? searchValue,
                statusVal ?? statusFilter,
                limit,
                offset
            );

            const mappedFiles: FileItem[] = apiFiles.map(f => ({
                id: f.id,
                name: f.original_filename,
                size: formatFileSize(f.size_bytes),
                createdAt: f.created_at,
                status: f.status,
                errorMessage: f.error_message,
                companyId: isMyFiles ? null : companyId,
                userId: userId,
                downloadUrl: f.download_url
            }));

            setFiles(mappedFiles);
            setTotalCount(count);
        } catch (error) {
            if (error instanceof Error && error.name !== 'AbortError') {
                console.error("Error fetching files:", error);
                toast({
                    title: "Error",
                    description: "Failed to fetch files.",
                    variant: "destructive",
                });
            }
        } finally {
            setIsLoading(false);
        }
    }, [mode, page, limit, searchValue, statusFilter, toast]);

    useEffect(() => {
        // Debounce with shorter interval for better UX
        const timeoutId = setTimeout(() => {
            fetchFilesData();
        }, 150);
        return () => clearTimeout(timeoutId);
    }, [searchValue, statusFilter, page, mode]);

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

    const ALLOWED_EXTENSIONS = ['.md', '.txt', '.pdf', '.doc', '.docx'];

    const handleFileSelect = async (selectedFiles: File[]) => {
        // Get user ID and company ID from localStorage
        const userId = localStorage.getItem("userId") || "";
        const companyId = localStorage.getItem("companyId") || null;

        for (const file of selectedFiles) {
            const ext = '.' + file.name.split('.').pop()?.toLowerCase();
            if (!ALLOWED_EXTENSIONS.includes(ext)) {
                toast({
                    title: "Unsupported file type",
                    description: `"${file.name}" is not allowed. Please upload MD, TXT, PDF, DOC, or DOCX files only.`,
                    variant: "destructive",
                });
                continue;
            }
            // Optimistic UI update
            const tempId = `temp-${Date.now()}-${Math.random()}`;
            const tempFile: FileItem = {
                id: tempId,
                name: file.name,
                size: formatFileSize(file.size),
                createdAt: new Date().toISOString(),
                status: "Uploading",
                progress: 0,
                companyId: mode === "content-manager" ? companyId : null,
                userId: userId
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

    const handleRetryFile = useCallback(async (fileId: string) => {
        setRetryingFileId(fileId);
        try {
            await retryFileProcessing(fileId);
            setFiles(prev => prev.map(f =>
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

    const handleDownload = useCallback(async (file: FileItem) => {
        setDownloadingFileId(file.id);
        try {
            const downloadUrl = await getFileDownloadUrl(file.id);
            if (!downloadUrl) {
                toast({
                    title: "Wait",
                    description: "Download URL not available yet. Please try again later.",
                });
                return;
            }
            await download(downloadUrl, file.name);
            toast({
                title: "Success",
                description: `File "${file.name}" downloaded successfully.`,
            });
        } catch (error) {
            console.error("Download failed:", error);
            toast({
                title: "Download Failed",
                description: error instanceof Error ? error.message : "Failed to download file. Please try again.",
                variant: "destructive",
            });
        } finally {
            setDownloadingFileId(null);
        }
    }, [download, toast]);

    const handlePreview = useCallback(async (file: FileItem) => {
        try {
            const downloadUrl = await getFileDownloadUrl(file.id);
            if (!downloadUrl) {
                toast({
                    title: "Preview unavailable",
                    description: "File preview is still processing. Try again later.",
                    variant: "destructive",
                });
                return;
            }

            const ext = file.name.split(".").pop()?.toLowerCase() || "";
            setPreviewFile({
                url: downloadUrl,
                name: file.name,
                type: ext,
            });
            setIsPreviewFullscreen(false);
        } catch (error) {
            console.error("Preview failed:", error);
            toast({
                title: "Preview unavailable",
                description: error instanceof Error ? error.message : "Failed to load preview. Please try again.",
                variant: "destructive",
            });
        }
    }, [toast]);

    const scrollToFile = useCallback((fileId: string, shouldHighlight = true) => {
        if (shouldHighlight) {
            setHighlightedFileId(fileId);
            if (highlightTimerRef.current) {
                window.clearTimeout(highlightTimerRef.current);
            }
            highlightTimerRef.current = window.setTimeout(() => setHighlightedFileId(null), 6000);
        }

        const row = fileRowRefs.current[fileId];
        if (row) {
            row.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }, []);

    useEffect(() => {
        return () => {
            if (highlightTimerRef.current) {
                window.clearTimeout(highlightTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (!location.search) {
            setDeepLinkContext(null);
            return;
        }

        const parsed = parseFilesDeepLink(location.search);
        if (!parsed.fileId && !parsed.search && !parsed.status) {
            setDeepLinkContext(null);
            return;
        }

        setDeepLinkContext(parsed);

        if (parsed.search !== undefined) {
            setSearchValue(parsed.search);
        }

        if (parsed.status !== undefined) {
            setStatusFilter(parsed.status || "All");
        }
    }, [location.search]);

    useEffect(() => {
        if (!deepLinkContext?.fileId) return;

        const target = files.find((f) => f.id === deepLinkContext.fileId);
        if (target) {
            scrollToFile(target.id, deepLinkContext.highlight);
            setDeepLinkContext(null);
        } else if (!isLoading) {
            toast({
                title: "File not found",
                description: "We couldn't locate the referenced file in this view.",
                variant: "destructive",
            });
            setDeepLinkContext(null);
        }
    }, [deepLinkContext, files, isLoading, scrollToFile, toast]);

    const initiateDelete = (file: FileItem) => {
        setFileToDelete(file);
    };

    const confirmDelete = async () => {
        if (!fileToDelete) return;

        const fileId = fileToDelete.id;

        // Optimistic UI update
        const previousFiles = [...files];
        setFiles(prev => prev.filter(f => f.id !== fileId));
        setFileToDelete(null); // Close modal immediately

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

    const totalPages = Math.ceil(totalCount / limit);

    return (
        <>
        <div className="flex flex-col h-full w-full bg-teams">
            {/* Header */}
            <div className="px-6 py-4 flex justify-between items-center border-b border-teams-divider">
                <h2 className="text-[20px] font-semibold text-teams-foreground">{title}</h2>
                <div className="flex items-center gap-3">
                    <span className={cn("px-3 py-1.5 rounded-full text-xs font-semibold", roleBadgeClass)}>
                        {roleBadge}
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col">

                {/* Upload Area */}
                <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                        "border-2 border-dashed rounded-lg px-3 py-2 sm:p-4 text-center cursor-pointer transition-all mb-4 sm:mb-6 flex-shrink-0",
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
                        accept=".md,.txt,.pdf,.doc,.docx"
                        onChange={handleFileInputChange}
                    />
                    <Upload className="mx-auto h-8 sm:h-10 w-8 sm:w-10 text-muted-foreground mb-1 sm:mb-2" />
                    <p className="text-xs sm:text-base font-medium text-teams-foreground mb-0.5 sm:mb-1">{uploadText}</p>
                    <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3">{uploadSubtext}</p>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                        }}
                        className="px-4 py-1.5 sm:px-5 sm:py-2 bg-teams-icon-hover text-white rounded-md text-xs sm:text-sm font-medium hover:bg-teams-icon-hover/90 transition-colors"
                    >
                        Select Files
                    </button>
                </div>

                {/* Search and Filters */}
                <div className="mb-3 sm:mb-4 flex flex-col sm:flex-row justify-end items-stretch sm:items-center gap-2 sm:gap-3 flex-shrink-0">
                    {/* Status Filter */}
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full sm:w-[180px] bg-teams-hover border-teams-divider h-8 sm:h-9 text-xs sm:text-sm">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            {availableStatuses.map((status) => (
                                <SelectItem key={status} value={status}>
                                    {status === "All" ? "All Statuses" : status}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <div className="flex gap-2 w-full sm:w-auto">
                        <div className="relative flex-1 sm:flex-none">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                className="w-full sm:w-64 pl-8 sm:pl-9 pr-3 sm:pr-4 py-1 sm:py-1.5 bg-teams-hover border border-teams-divider rounded-md text-xs sm:text-sm text-teams-foreground focus:outline-none focus:ring-1 focus:ring-teams-brand focus:border-teams-brand transition-all"
                            />
                        </div>
                        <button
                            onClick={() => fetchFilesData()}
                            className="p-1 sm:p-1.5 bg-teams-hover border border-teams-divider rounded-md text-muted-foreground hover:text-teams-foreground transition-colors focus:outline-none flex-shrink-0"
                            title="Refresh List"
                        >
                            <RefreshCcw className={cn("h-3.5 w-3.5 sm:h-4 sm:w-4", isLoading && "animate-spin")} />
                        </button>
                    </div>
                </div>

                {/* Files List */}
                <div className="border border-teams-divider rounded-lg overflow-hidden bg-teams-card flex-1 flex flex-col">
                    <div className="flex-1 overflow-x-auto">
                        <Table className="min-w-full">
                            <TableHeader>
                                <TableRow className="border-teams-divider hover:bg-transparent sticky top-0 bg-teams-card z-10">
                                    <TableHead className="min-w-[200px] text-muted-foreground">Name</TableHead>
                                    <TableHead className="hidden sm:table-cell text-muted-foreground">Size</TableHead>
                                    <TableHead className="min-w-[100px] text-muted-foreground">Status</TableHead>
                                    <TableHead className="hidden md:table-cell text-muted-foreground">Date</TableHead>
                                    <TableHead className="text-right text-muted-foreground">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    // Skeleton loading rows - 5 rows to match page size
                                    Array.from({ length: 5 }).map((_, index) => (
                                        <TableRow key={`skeleton-${index}`} className="border-teams-divider">
                                            <TableCell className="min-w-[200px]">
                                                <div className="flex items-center gap-2">
                                                    <Skeleton className="h-6 w-6 rounded" />
                                                    <Skeleton className="h-4 w-32" />
                                                </div>
                                            </TableCell>
                                            <TableCell className="hidden sm:table-cell">
                                                <Skeleton className="h-4 w-16" />
                                            </TableCell>
                                            <TableCell className="min-w-[100px]">
                                                <Skeleton className="h-5 w-20 rounded-full" />
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell">
                                                <Skeleton className="h-4 w-24" />
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-1">
                                                    <Skeleton className="h-8 w-8 rounded" />
                                                    <Skeleton className="h-8 w-8 rounded" />
                                                    <Skeleton className="h-8 w-8 rounded" />
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : files.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">
                                            <div className="py-6 text-center">
                                                <DocumentRegular className="mx-auto h-12 w-12 text-muted-foreground/50 mb-3" style={{ fontSize: 48 }} />
                                                <p className="text-muted-foreground">
                                                    {searchValue || statusFilter !== "All" ? "No files find matching your filters" : "No files uploaded yet"}
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    files.map((file) => (
                                        <TableRow
                                            key={file.id}
                                            ref={(el) => {
                                                if (!el) {
                                                    delete fileRowRefs.current[file.id];
                                                } else {
                                                    fileRowRefs.current[file.id] = el;
                                                }
                                            }}
                                            className={cn(
                                                "border-teams-divider hover:bg-teams-hover/50",
                                                highlightedFileId === file.id &&
                                                "ring-2 ring-offset-2 ring-teams-primary/60 bg-teams-primary/5"
                                            )}
                                        >
                                            <TableCell className="font-medium min-w-[200px]">
                                                <div className="flex items-center gap-2 overflow-hidden">
                                                    {getFileIcon(file.name)}
                                                    <div className="truncate text-teams-foreground text-sm" title={file.name}>
                                                        {file.name}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="hidden sm:table-cell text-muted-foreground text-sm">{file.size}</TableCell>
                                            <TableCell className="min-w-[150px]">
                                                <div className="flex flex-col gap-1">
                                                    <div className={cn(
                                                        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border w-fit",
                                                        file.status === "Ready" && "bg-blue-100 text-white border-blue-300 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-700",
                                                        file.status === "Failed" && "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800",
                                                        file.status === "Uploading" && "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800",
                                                        file.status?.toLowerCase() === "processing" && "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800",
                                                        !["Ready", "Failed", "Uploading", "Processing"].includes(file.status) && "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700"
                                                    )}
                                                        style={file.status === "Ready" ? { backgroundColor: "#5558b6", borderColor: "#5558b6" } : undefined}>
                                                        {file.status === "Uploading" && <Loader2 className="h-3 w-3 animate-spin" />}
                                                        {file.status === "Ready" && <CheckCircle className="h-3 w-3" />}
                                                        {file.status === "Failed" && <AlertCircle className="h-3 w-3" />}
                                                        {file.status?.toLowerCase() === "processing" && <Loader2 className="h-3 w-3 animate-spin" />}
                                                        <span className="hidden sm:inline">{file.status}</span>
                                                        <span className="sm:hidden">{file.status.slice(0, 3)}</span>
                                                    </div>
                                                    {file.status?.toLowerCase() === "processing" && typeof file.progress === "number" && (
                                                        <div className="w-full">
                                                            <div className="flex items-center justify-between mb-0.5">
                                                                <div className="text-xs text-muted-foreground">Progress</div>
                                                                <div className="text-xs font-medium text-foreground">{Math.round(file.progress)}%</div>
                                                            </div>
                                                            <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                                                                <div
                                                                    className="h-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-300"
                                                                    style={{ width: `${Math.min(100, Math.max(0, file.progress))}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    )}
                                                    {file.status === "Failed" && file.errorMessage && (
                                                        <div className="text-[10px] text-red-500 mt-1 truncate max-w-[150px]" title={file.errorMessage}>
                                                            {file.errorMessage}
                                                        </div>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell text-sm">
                                                <div className="flex flex-col">
                                                    <span className="text-muted-foreground">{formatDate(file.createdAt).date}</span>
                                                    {formatDate(file.createdAt).time && (
                                                        <span className="text-muted-foreground/70 text-xs">{formatDate(file.createdAt).time}</span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-1">
                                                    {file.status?.toLowerCase() === "processing" && (
                                                        <button
                                                            onClick={() => handleRetryFile(file.id)}
                                                            disabled={retryingFileId === file.id}
                                                            className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-teams-hover rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                            title="Retry processing"
                                                        >
                                                            {retryingFileId === file.id ? (
                                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                            ) : (
                                                                <RotateCcw className="h-4 w-4" />
                                                            )}
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handlePreview(file)}
                                                        className="p-1.5 text-muted-foreground hover:text-teams-foreground hover:bg-teams-hover rounded transition-colors"
                                                        title="Preview"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDownload(file)}
                                                        className="p-1.5 text-muted-foreground hover:text-teams-foreground hover:bg-teams-hover rounded transition-colors"
                                                        title="Download"
                                                    >
                                                        <Download className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => initiateDelete(file)}
                                                        className="p-1.5 text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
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

                        {/* Pagination - Inside scrollable area */}
                        <div className="border-t border-teams-divider p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-teams-card">
                            <div className="text-xs sm:text-sm text-muted-foreground">
                                {totalCount > 0 ? (
                                    <>
                                        Showing <span className="font-medium">{Math.min((page - 1) * limit + 1, totalCount)}</span> to{" "}
                                        <span className="font-medium">{Math.min(page * limit, totalCount)}</span> of{" "}
                                        <span className="font-medium">{totalCount}</span> results
                                    </>
                                ) : (
                                    "No results"
                                )}
                            </div>
                            <div className="flex items-center gap-1 sm:gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1 || isLoading}
                                    className="h-7 sm:h-8 px-1.5 sm:px-2 lg:px-3 bg-teams-hover border-teams-divider text-xs sm:text-sm"
                                >
                                    <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4 lg:mr-2" />
                                    <span className="hidden lg:inline">Previous</span>
                                </Button>
                                <span className="text-xs sm:text-sm font-medium mx-1 sm:mx-2 dark:text-gray-300 whitespace-nowrap">
                                    Page {page} of {Math.max(1, totalPages)}
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page >= totalPages || isLoading}
                                    className="h-7 sm:h-8 px-1.5 sm:px-2 lg:px-3 bg-teams-hover border-teams-divider text-xs sm:text-sm"
                                >
                                    <span className="hidden lg:inline">Next</span>
                                    <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 lg:ml-2" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Delete Confirmation Dialog */}
                <AlertDialog open={!!fileToDelete} onOpenChange={(open) => !open && setFileToDelete(null)}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the file
                                <span className="font-medium text-foreground mx-1">
                                    {fileToDelete?.name}
                                </span>
                                and remove it from our servers.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={confirmDelete}
                                className="bg-red-600 hover:bg-red-700 text-white"
                            >
                                Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                {/* Download Progress Indicator */}
                {
                    downloadState.isLoading && (
                        <div className="fixed bottom-6 right-6 z-50 bg-popover text-popover-foreground border border-border shadow-lg rounded-lg p-4 w-80 animate-in slide-in-from-bottom-5">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-foreground">Downloading file...</span>
                                <span className="text-xs text-muted-foreground">{Math.round(downloadState.progress)}%</span>
                            </div>
                            <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-primary transition-all duration-300 ease-out"
                                    style={{ width: `${downloadState.progress}%` }}
                                />
                            </div>
                        </div>
                    )
                }
            </div>
        </div>

        <Dialog
                open={!!previewFile}
                onOpenChange={(open) => {
                    if (!open) {
                        setPreviewFile(null);
                        setIsPreviewFullscreen(false);
                    }
                }}
            >
                <DialogContent
                    className={cn(
                        "flex flex-col p-0 gap-0 bg-background transition-all duration-200",
                        isPreviewFullscreen
                            ? "w-screen h-screen max-w-none rounded-none border-0"
                            : "max-w-5xl w-[90vw] h-[85vh]"
                    )}
                >
                    <DialogHeader className="px-4 py-3 border-b flex-shrink-0 flex-row items-center justify-between space-y-0">
                        <DialogTitle className="truncate pr-4 text-base font-semibold flex-1">{previewFile?.name}</DialogTitle>
                        <button
                            onClick={() => setIsPreviewFullscreen((prev) => !prev)}
                            className="p-1 rounded-md hover:bg-muted transition-colors mr-6"
                            title={isPreviewFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                        >
                            {isPreviewFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                        </button>
                    </DialogHeader>
                    <div className="flex-1 w-full h-full bg-muted/10 relative overflow-hidden">
                        {previewFile && (() => {
                            const { type, url } = previewFile;
                            const cleanType = type.toLowerCase();

                            if (["pdf", "txt", "md"].includes(cleanType)) {
                                return <iframe src={url} className="w-full h-full border-none" title="Preview" />;
                            }
                            if (["jpg", "jpeg", "png", "gif", "svg", "webp"].includes(cleanType)) {
                                return <img src={url} alt="Preview" className="w-full h-full object-contain" />;
                            }
                            if (["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(cleanType)) {
                                const viewerUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(url)}`;
                                return <iframe src={viewerUrl} className="w-full h-full border-none" title="Preview" />;
                            }
                            if (cleanType === "md") {
                                return <MarkdownPreview url={url} />;
                            }

                            return (
                                <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4">
                                    <FileText className="w-16 h-16 mb-4 opacity-20" />
                                    <p className="mb-2">Preview not available for this file type.</p>
                                    <button
                                        onClick={() => {
                                            if (previewFile) {
                                                handleDownload(previewFile);
                                                setPreviewFile(null);
                                            }
                                        }}
                                        className="px-4 py-2 text-white rounded-md hover:opacity-90 transition-colors"
                                        style={{ backgroundColor: '#444791' }}
                                    >
                                        Download File
                                    </button>
                                </div>
                            );
                        })()}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

