import { useEffect, useRef, useCallback } from "react";
import { getFileProgress, type FileProgress } from "@/api/filesApi";

export interface FileWithProgress {
    id: string;
    name: string;
    size: string;
    sizeBytes: number;
    status: string;
    progress?: number;
    errorMessage?: string | null;
}

interface UseFileProgressPollingOptions {
    pollingInterval?: number;
    enabled?: boolean;
}

/**
 * Hook for polling file processing progress
 * Automatically polls files with "processing" status and updates their progress
 */
export const useFileProgressPolling = (
    files: FileWithProgress[],
    onFilesUpdate: (files: FileWithProgress[]) => void,
    options: UseFileProgressPollingOptions = {}
) => {
    const { pollingInterval = 10000, enabled = true } = options;
    const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const isPollingRef = useRef(false);

    const pollProgress = useCallback(async () => {
        if (isPollingRef.current) return;

        const processingFiles = files.filter(
            (f) => f.status?.toLowerCase() === "processing"
        );

        if (processingFiles.length === 0) {
            if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
                pollingIntervalRef.current = null;
            }
            return;
        }

        isPollingRef.current = true;

        try {
            const fileIds = processingFiles.map((f) => f.id);
            const progressData = await getFileProgress(fileIds);

            console.log("Progress data received:", progressData);

            if (progressData && progressData.length > 0) {
                const progressMap = new Map<string, any>();
                progressData.forEach((p: any) => {
                    // Handle both 'id' and 'file_id' field names
                    const fileId = p.id || p.file_id;
                    console.log(`Mapping file ${fileId} with progress:`, p.progress_percentage);
                    progressMap.set(fileId, p);
                });

                const updatedFiles = files.map((file) => {
                    const progress = progressMap.get(file.id);
                    if (progress) {
                        const progressValue = progress.progress_percentage !== undefined ? progress.progress_percentage : progress.progress;
                        console.log(`Updating file ${file.id} with progress:`, progressValue);
                        return {
                            ...file,
                            // Handle both 'progress' and 'progress_percentage' field names
                            progress: progressValue,
                            status: progress.status || file.status,
                            errorMessage: progress.error || file.errorMessage,
                        };
                    }
                    return file;
                });

                console.log("Updated files:", updatedFiles);
                onFilesUpdate(updatedFiles);
            }
        } catch (error) {
            console.error("Error polling file progress:", error);
        } finally {
            isPollingRef.current = false;
        }
    }, [files, onFilesUpdate]);

    useEffect(() => {
        if (!enabled) {
            if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
                pollingIntervalRef.current = null;
            }
            return;
        }

        const processingFiles = files.filter(
            (f) => f.status?.toLowerCase() === "processing"
        );

        if (processingFiles.length > 0) {
            if (!pollingIntervalRef.current) {
                console.log("Starting polling with interval:", pollingInterval);
                pollProgress();
                pollingIntervalRef.current = setInterval(() => {
                    console.log("Polling files...");
                    pollProgress();
                }, pollingInterval);
            }
        } else {
            if (pollingIntervalRef.current) {
                console.log("Stopping polling - no processing files");
                clearInterval(pollingIntervalRef.current);
                pollingIntervalRef.current = null;
            }
        }

        return () => {
            // Don't clear the interval here - let it persist across renders
            // Only clear it when component unmounts or processing files are gone
        };
    }, [files, pollingInterval, enabled]);

    return {
        isPolling: isPollingRef.current,
        stopPolling: () => {
            if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
                pollingIntervalRef.current = null;
            }
        },
    };
};
