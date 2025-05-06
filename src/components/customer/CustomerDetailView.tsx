import { GetCustomerModel } from "@/types";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Pencil, Mail, Check, Loader2 } from "lucide-react";
import { useState } from "react";
import ChatHeader from "../ChatHeader";
import { API_BASE_URL } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";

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
  const [sendingEmailTo, setSendingEmailTo] = useState<string | null>(null);
  
  // Sort users by access status and last access time
  const users = [...customer.customerUserList].sort((a, b) => {
    // First sort by access status
    if (a.canAccess !== b.canAccess) {
      return a.canAccess ? -1 : 1; // Users with access come first
    }
    // Then sort by last access time (most recent first)
    return new Date(b.lastAccessTime).getTime() - new Date(a.lastAccessTime).getTime();
  });
  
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

  const handleSendWelcomeEmail = async (userId: string, userEmail: string) => {
    setSendingEmailTo(userId);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`${API_BASE_URL}/BF39B5EB?userId=${userId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "authToken": token || "",
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to send welcome email: ${response.statusText}`);
      }

      // Update the local state to show the email has been sent
      const updatedUsers = customer.customerUserList.map(user => 
        user.userId === userId ? { ...user, isWelcomeEmailSent: true } : user
      );
      
      // Here we're just updating the local state, in a real app you might want to
      // update the customer object in the parent component or refetch data
      customer.customerUserList = updatedUsers;
      
      toast({
        title: "Welcome email sent",
        description: `Welcome email has been sent to ${userEmail}`,
        duration: 3000,
      });
    } catch (error) {
      console.error("Error sending welcome email:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to send welcome email. Please try again.",
        duration: 3000,
      });
    } finally {
      setSendingEmailTo(null);
    }
  };

  return (
    <div
      className={cn(
        "flex-1 flex flex-col h-screen bg-teams overflow-hidden",
        className
      )}
    >
      <ChatHeader chatName={customer.name} onToggleDetails={onToggleDetails} />
      <div className="flex-1 overflow-y-auto min-h-0">
        <div className="max-w-5xl mx-auto space-y-8 p-6 pb-20">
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
              <div className="bg-teams rounded-lg overflow-hidden w-full">
                <table className="w-full table-fixed">
                  <colgroup>
                    <col style={{ width: "15%" }} />
                    <col style={{ width: "20%" }} />
                    <col style={{ width: "10%" }} />
                    <col style={{ width: "12%" }} />
                    <col style={{ width: "15%" }} />
                    <col style={{ width: "13%" }} />
                    <col style={{ width: "15%" }} />
                  </colgroup>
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
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Welcome Email
                      </th>
                      <th className="text-left py-2 px-4 text-sm font-medium text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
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
                        <td className="py-2 px-4 text-sm">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                              user.isWelcomeEmailSent
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {user.isWelcomeEmailSent ? "Sent" : "Not Sent"}
                          </span>
                        </td>
                        <td className="py-2 px-4 text-sm">
                          {!user.isWelcomeEmailSent && (
                            <button
                              onClick={() => handleSendWelcomeEmail(user.userId, user.email)}
                              disabled={sendingEmailTo === user.userId}
                              className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-teams-icon-hover text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {sendingEmailTo === user.userId ? (
                                <>
                                  <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                                  Sending...
                                </>
                              ) : (
                                <>
                                  <Mail className="w-3 h-3 mr-1" />
                                  Send Welcome Email
                                </>
                              )}
                            </button>
                          )}
                          {user.isWelcomeEmailSent && (
                            <span className="inline-flex items-center text-green-600 text-xs">
                              <Check className="w-3 h-3 mr-1" />
                              Email Sent
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
