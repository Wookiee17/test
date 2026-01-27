import { useState } from "react";
import { X, Trash2, Loader2, AlertTriangle } from "lucide-react";

interface DeleteConfirmModalProps {
    promptName: string;
    onConfirm: () => void;
    onCancel: () => void;
    isDeleting?: boolean;
}

export function DeleteConfirmModal({
    promptName,
    onConfirm,
    onCancel,
    isDeleting = false,
}: DeleteConfirmModalProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={!isDeleting ? onCancel : undefined}
            />

            {/* Modal */}
            <div className="relative z-10 w-full max-w-md mx-4 rounded-2xl border border-teams-divider bg-teams shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-teams-divider bg-gradient-to-r from-red-500/10 to-transparent">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                            <AlertTriangle className="w-5 h-5 text-red-500" />
                        </div>
                        <div>
                            <h2 className="text-xs font-bold text-foreground">Delete Prompt</h2>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                This action cannot be undone
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onCancel}
                        disabled={isDeleting}
                        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-teams-hover teams-transition disabled:opacity-50"
                    >
                        <X className="w-5 h-5 text-foreground" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-5">
                    <p className="text-xs text-foreground">
                        Are you sure you want to delete <span className="font-semibold">"{promptName}"</span>?
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                        This will permanently remove the prompt and all its history.
                    </p>
                </div>

                {/* Footer */}
                <div className="p-5 border-t border-teams-divider bg-teams-hover/30">
                    <div className="flex justify-end gap-3">
                        <button
                            onClick={onCancel}
                            disabled={isDeleting}
                            className="px-5 py-2.5 text-sm font-medium rounded-xl border border-teams-divider bg-teams hover:bg-teams-hover teams-transition disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onConfirm}
                            disabled={isDeleting}
                            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl bg-red-500 text-white hover:bg-red-600 teams-transition shadow-md hover:shadow-lg disabled:opacity-50"
                        >
                            {isDeleting ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Deleting...
                                </>
                            ) : (
                                <>
                                    <Trash2 className="w-4 h-4" />
                                    Delete Prompt
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DeleteConfirmModal;

