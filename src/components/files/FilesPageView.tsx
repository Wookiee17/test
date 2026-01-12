import { useState, useRef, useCallback } from "react";
import { Search, Upload, Download, Trash2, FileText, FileSpreadsheet, FileArchive, FileImage, FileVideo, File, Loader2, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// File type for mock data
interface FileItem {
    id: string;
    name: string;
    size: string;
    uploadedAt: string;
    status: "processing" | "completed" | "error";
    progress?: number;
    companyId: string | null;
    userId: string;
}

interface FilesPageViewProps {
    mode: "my-files" | "content-manager";
}

// Mock data storage
const initialUserFiles: FileItem[] = [
    { id: "1", name: "Project Proposal.pdf", size: "2.4 MB", uploadedAt: "2 hours ago", status: "completed", companyId: null, userId: "user1" },
    { id: "2", name: "Budget Plan.xlsx", size: "1.8 MB", uploadedAt: "1 day ago", status: "completed", companyId: null, userId: "user1" },
    { id: "3", name: "Design Assets.zip", size: "45 MB", uploadedAt: "3 days ago", status: "processing", progress: 75, companyId: null, userId: "user1" }
];

const initialAdminFiles: FileItem[] = [
    { id: "10", name: "Company Guidelines.pdf", size: "3.2 MB", uploadedAt: "1 hour ago", status: "completed", companyId: "ABC123", userId: "admin1" },
    { id: "11", name: "Policies Document.docx", size: "2.1 MB", uploadedAt: "5 hours ago", status: "completed", companyId: "ABC123", userId: "admin1" },
    { id: "12", name: "Training Materials.zip", size: "125 MB", uploadedAt: "1 day ago", status: "processing", progress: 45, companyId: "ABC123", userId: "admin1" },
    { id: "13", name: "Employee Handbook.pdf", size: "5.6 MB", uploadedAt: "2 days ago", status: "processing", progress: 30, companyId: "ABC123", userId: "admin1" }
];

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

export default function FilesPageView({ mode }: FilesPageViewProps) {
    const [userFiles, setUserFiles] = useState<FileItem[]>(initialUserFiles);
    const [adminFiles, setAdminFiles] = useState<FileItem[]>(initialAdminFiles);
    const [searchValue, setSearchValue] = useState("");
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const files = mode === "my-files" ? userFiles : adminFiles;
    const setFiles = mode === "my-files" ? setUserFiles : setAdminFiles;
    const title = mode === "my-files" ? "My Files" : "Content Manager";
    const uploadText = mode === "my-files" ? "Upload Your Files" : "Upload Company Files";
    const uploadSubtext = mode === "my-files"
        ? "Drag and drop files here or click to select"
        : "Drag and drop files for company (Company ID: ABC123) or click to select";
    const roleBadge = mode === "my-files" ? "User" : "Content Admin";
    const roleBadgeClass = mode === "my-files"
        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
        : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";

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
    }, []);

    const handleFileSelect = (selectedFiles: File[]) => {
        const newFiles: FileItem[] = selectedFiles.map((file) => ({
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            name: file.name,
            size: formatFileSize(file.size),
            uploadedAt: "just now",
            status: "processing" as const,
            progress: 0,
            companyId: mode === "content-manager" ? "ABC123" : null,
            userId: mode === "my-files" ? "user1" : "admin1"
        }));

        setFiles(prev => [...newFiles, ...prev]);

        // Simulate upload progress
        newFiles.forEach((file) => {
            simulateUpload(file.id);
        });
    };

    const simulateUpload = (fileId: string) => {
        const interval = setInterval(() => {
            setFiles(prev => prev.map(f => {
                if (f.id === fileId) {
                    const newProgress = (f.progress || 0) + Math.random() * 30;
                    if (newProgress >= 100) {
                        clearInterval(interval);
                        return { ...f, status: "completed" as const, progress: 100 };
                    }
                    return { ...f, progress: Math.min(newProgress, 99) };
                }
                return f;
            }));
        }, 1000);
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            handleFileSelect(Array.from(e.target.files));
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
                    {filteredFiles.length === 0 ? (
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
                                    "flex items-center justify-between p-4 hover:bg-accent/50 transition-colors",
                                    index !== filteredFiles.length - 1 && "border-b border-border"
                                )}
                            >
                                {/* File Info */}
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                    {getFileIcon(file.name)}
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-foreground truncate">{file.name}</p>
                                        <p className="text-xs text-muted-foreground">{file.size} • {file.uploadedAt}</p>
                                        {file.status === "processing" && (
                                            <div className="mt-2 h-1 bg-border rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-primary transition-all duration-300"
                                                    style={{ width: `${file.progress || 0}%` }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Status */}
                                <div className={cn(
                                    "flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap mx-4",
                                    file.status === "processing" && "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
                                    file.status === "completed" && "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                                    file.status === "error" && "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                )}>
                                    {file.status === "processing" && (
                                        <>
                                            <Loader2 className="h-3 w-3 animate-spin" />
                                            Processing ({Math.round(file.progress || 0)}%)
                                        </>
                                    )}
                                    {file.status === "completed" && (
                                        <>
                                            <CheckCircle className="h-3 w-3" />
                                            Completed
                                        </>
                                    )}
                                    {file.status === "error" && "Error"}
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-1">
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
