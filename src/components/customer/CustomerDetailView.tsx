import { GetCustomerModel } from "@/types";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Pencil, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import ChatHeader from "../ChatHeader";

interface CustomerDetailViewProps {
  customer: GetCustomerModel;
  onEdit: () => void;
  onToggleDetails: () => void;
  className?: string;
}

export default function CustomerDetailView({
  customer,
  onEdit,
  onToggleDetails,
  className,
}: CustomerDetailViewProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Calculate pagination indices
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentUsers = customer.customerUserList.slice(startIndex, endIndex);
  if (!customer) {
    return (
      <div
        className={cn("flex-1 p-8 flex items-center justify-center", className)}
      >
        <p className="text-muted-foreground">
          Select a customer to view details
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex-1 flex flex-col h-screen bg-teams overflow-hidden",
        className
      )}
    >
      <ChatHeader chatName={customer.name} onToggleDetails={onToggleDetails} />
      <div className="flex-1 overflow-y-auto min-h-0">
        <div className="max-w-3xl mx-auto space-y-8 p-6 pb-20">
          <div className="bg-teams-secondary rounded-lg p-6 space-y-6">
            <div className="space-y-4">
              <div>
                <div className="mt-2 space-y-2">
                  <p className="text-sm">
                    <span className="text-muted-foreground">Email:</span>{" "}
                    <span className="text-foreground">{customer.email}</span>
                  </p>
                  <p className="text-sm">
                    <span className="text-muted-foreground">Phone:</span>{" "}
                    <span className="text-foreground">{customer.phone}</span>
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-medium text-muted-foreground">
                  Account Status
                </h3>
                <div className="mt-2 space-y-2">
                  <p className="text-sm">
                    <span className="text-muted-foreground">Status:</span>{" "}
                    <span
                      className={cn(
                        "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
                        customer.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      )}
                    >
                      {customer.isActive ? "Active" : "Inactive"}
                    </span>
                  </p>
                  <p className="text-sm">
                    <span className="text-muted-foreground">Subscription:</span>{" "}
                    <span
                      className={cn(
                        "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
                        customer.isPaid
                          ? "bg-blue-100 text-blue-800"
                          : "bg-yellow-100 text-yellow-800"
                      )}
                    >
                      {customer.isPaid ? "Paid" : "Free"}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* User List */}
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-4">
                Users
              </h3>
              <div className="bg-teams rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-teams-border">
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Name
                      </th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Email
                      </th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Role
                      </th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Has Access
                      </th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Last Access
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentUsers.map((user) => (
                      <tr
                        key={user.userId}
                        className="border-b border-teams-border hover:bg-teams-hover teams-transition"
                      >
                        <td className="py-2 px-4 text-sm">{user.name}</td>
                        <td className="py-2 px-4 text-sm text-muted-foreground">
                          {user.email}
                        </td>
                        <td className="py-2 px-4 text-sm text-muted-foreground">
                          {user.role}
                        </td>
                        <td className="py-2 px-4 text-sm">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                              user.canAccess
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {user.canAccess ? "Has Access" : "No Access"}
                          </span>
                        </td>
                        <td className="py-2 px-4 text-sm text-muted-foreground">
                          {format(new Date(user.lastAccessTime), "PPp")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Pagination */}
                <div className="flex items-center justify-between px-4 py-3 border-t border-teams-border">
                  <div className="text-sm text-muted-foreground">
                    Showing {startIndex + 1}-
                    {Math.min(endIndex, customer.customerUserList.length)} of{" "}
                    {customer.customerUserList.length}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="p-1 rounded-md hover:bg-teams-hover teams-transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={endIndex >= customer.customerUserList.length}
                      className="p-1 rounded-md hover:bg-teams-hover teams-transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
