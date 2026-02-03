import { UserRound } from "lucide-react";

export default function ContactEmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8">
      <div className="max-w-md text-center">
        <div className="w-16 h-16 bg-teams-hover rounded-full flex items-center justify-center mx-auto mb-6">
          <UserRound className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-xs font-semibold mb-2">No Contact Selected</h2>
        <p className="text-muted-foreground mb-6">
          Select a contact from the list to view their details or click the + button to add a new contact.
        </p>
      </div>
    </div>
  );
}

