import { Users } from "lucide-react";

export default function CustomerEmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8">
      <div className="max-w-md text-center">
        <div className="w-16 h-16 bg-teams-hover rounded-full flex items-center justify-center mx-auto mb-6">
          <Users className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-xs font-semibold mb-2">No Customer Selected</h2>
        <p className="text-muted-foreground mb-6">
          Select a customer from the list to view their details or click the + button to add a new customer.
        </p>
      </div>
    </div>
  );
}

