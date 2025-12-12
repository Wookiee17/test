import { useState } from "react";
import { X, Save } from "lucide-react";

interface SaveModalProps {
    onSave: (note: string) => void;
    onCancel: () => void;
}

export function SaveModal({ onSave, onCancel }: SaveModalProps) {
    const [note, setNote] = useState("");

    const handleSave = () => {
        onSave(note);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onCancel}
            />

            {/* Modal */}
            <div className="relative z-10 w-full max-w-md mx-4 rounded-2xl border border-teams-divider bg-teams shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-teams-divider bg-gradient-to-r from-primary/10 to-transparent">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Save className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-foreground">Save Changes</h2>
                            <p className="text-xs text-muted-foreground mt-0.5">
                                Add a note describing your changes
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onCancel}
                        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-teams-hover teams-transition"
                    >
                        <X className="w-5 h-5 text-foreground" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-5">
                    <label className="block text-sm font-medium text-foreground mb-2">
                        Change Note (optional)
                    </label>
                    <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="e.g., Updated greeting, fixed formatting, added new section..."
                        className="w-full h-32 resize-none rounded-xl border border-teams-divider bg-teams-hover/50 p-4 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all placeholder:text-muted-foreground/60"
                    />
                </div>

                {/* Footer */}
                <div className="p-5 border-t border-teams-divider bg-teams-hover/30">
                    <div className="flex justify-end gap-3">
                        <button
                            onClick={onCancel}
                            className="px-5 py-2.5 text-sm font-medium rounded-xl border border-teams-divider bg-teams hover:bg-teams-hover teams-transition"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl bg-gradient-to-r from-primary to-primary/80 text-white hover:from-primary/90 hover:to-primary/70 teams-transition shadow-md hover:shadow-lg"
                        >
                            <Save className="w-4 h-4" />
                            Save Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SaveModal;
