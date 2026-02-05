import { Lock } from "lucide-react";

export default function AccessDenied() {
    return (
        <div className="flex flex-col items-center justify-center h-full w-full bg-background text-foreground animate-in fade-in duration-500">
            <div className="bg-muted/30 p-8 rounded-full mb-6 ring-1 ring-border shadow-sm">
                <Lock className="w-16 h-16 text-muted-foreground/50" />
            </div>
            <h2 className="text-2xl font-semibold mb-2 tracking-tight">Access Restricted</h2>
            <p className="text-muted-foreground text-center max-w-sm leading-relaxed">
                You don't have permission to view this page. <br />
                Please contact your administrator to request access.
            </p>
        </div>
    );
}
