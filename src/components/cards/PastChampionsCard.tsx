import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import CardActions from "../ui/CardActions";

export default function PastChampionsCard() {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">Past Champions</h2>
      <Alert variant="default" className="bg-teams-hover border-teams-accent/20">
        <AlertCircle className="h-4 w-4 text-teams-accent" />
        <AlertDescription className="text-xs text-teams-foreground">
          Need CRM access to view past champions information.
        </AlertDescription>
      </Alert>
      <CardActions cardName="Past Champions" />
    </div>
  );
}

