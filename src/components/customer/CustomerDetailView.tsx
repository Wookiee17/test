import { GetCustomerModel } from "@/types";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Pencil } from "lucide-react";

interface CustomerDetailViewProps {
  customer: GetCustomerModel;
  onEdit: () => void;
  className?: string;
}

export default function CustomerDetailView({
  customer,
  onEdit,
  className,
}: CustomerDetailViewProps) {
  if (!customer) {
    return (
      <div className={cn("flex-1 p-8 flex items-center justify-center", className)}>
        <p className="text-muted-foreground">Select a customer to view details</p>
      </div>
    );
  }

  return (
    <div className={cn("flex-1 p-8 overflow-y-auto", className)}>
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header with Edit Button */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{customer.name}</h1>
            <p className="text-sm text-muted-foreground mt-1">Customer Details</p>
          </div>
          <button
            onClick={onEdit}
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
          >
            <Pencil className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* Customer Information */}
        <div className="bg-teams-secondary rounded-lg p-6 space-y-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Contact Information</h3>
              <div className="mt-2 space-y-2">
                <p className="text-sm">
                  <span className="text-muted-foreground">Email:</span>{" "}
                  <span className="text-foreground">{customer.email}</span>
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Phone:</span>{" "}
                  <span className="text-foreground">{customer.phone}</span>
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Domain:</span>{" "}
                  <span className="text-foreground">{customer.domain || "Not specified"}</span>
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Account Status</h3>
              <div className="mt-2 space-y-2">
                <p className="text-sm">
                  <span className="text-muted-foreground">Status:</span>{" "}
                  <span className={cn(
                    "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
                    customer.isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  )}>
                    {customer.isActive ? "Active" : "Inactive"}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Subscription:</span>{" "}
                  <span className={cn(
                    "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
                    customer.isPaid
                      ? "bg-blue-100 text-blue-800"
                      : "bg-yellow-100 text-yellow-800"
                  )}>
                    {customer.isPaid ? "Paid" : "Free"}
                  </span>
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Timestamps</h3>
              <div className="mt-2 space-y-2">
                <p className="text-sm">
                  <span className="text-muted-foreground">Created:</span>{" "}
                  <span className="text-foreground">
                    {format(new Date(customer.createdDate), "PPp")}
                  </span>
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Last Modified:</span>{" "}
                  <span className="text-foreground">
                    {format(new Date(customer.modifiedDate), "PPp")}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}