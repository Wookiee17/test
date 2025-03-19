import { useState, useEffect } from "react";
import { GetCustomerModel } from "@/types";
import { cn } from "@/lib/utils";
import { X, Check } from "lucide-react";

interface CustomerViewProps {
  customer: GetCustomerModel;
  onEdit: (customer: GetCustomerModel) => void;
  onClose: () => void;
}

export default function CustomerView({
  customer,
  onEdit,
  onClose,
}: CustomerViewProps) {
  const [editedData, setEditedData] = useState<GetCustomerModel>(customer);

  useEffect(() => {
    setEditedData(customer);
  }, [customer]);

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header with Actions */}
        <div className="flex justify-between items-start">
          <h1 className="text-2xl font-semibold">Edit Customer</h1>
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(editedData)}
              className="px-4 py-2 rounded-md bg-teams-icon-hover text-white text-sm font-medium teams-transition flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              Save
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-md text-sm font-medium hover:bg-teams-hover teams-transition flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        </div>

        {/* Customer Information */}
        <div className="bg-teams rounded-lg p-6 space-y-6">
          <div className="space-y-4">
            {/* Basic Information */}
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">
                Basic Information
              </h3>
              <div className="mt-2 space-y-2">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm text-muted-foreground"
                  >
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={editedData.name}
                    onChange={(e) =>
                      setEditedData({ ...editedData, name: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm text-muted-foreground"
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={editedData.email}
                    onChange={(e) =>
                      setEditedData({ ...editedData, email: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm text-muted-foreground"
                  >
                    Phone
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    value={editedData.phone}
                    onChange={(e) =>
                      setEditedData({ ...editedData, phone: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
                <div>
                  <label
                    htmlFor="domain"
                    className="block text-sm text-muted-foreground"
                  >
                    Domain
                  </label>
                  <input
                    type="text"
                    id="domain"
                    value={editedData.domain || ""}
                    onChange={(e) =>
                      setEditedData({ ...editedData, domain: e.target.value })
                    }
                    className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
              </div>
            </div>

            {/* Status */}
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">
                Status
              </h3>
              <div className="mt-2 space-y-2">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={editedData.isActive}
                    onChange={(e) =>
                      setEditedData({
                        ...editedData,
                        isActive: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-teams-input text-primary focus:ring-primary focus:ring-offset-0"
                  />
                  <label
                    htmlFor="isActive"
                    className="ml-2 block text-sm text-muted-foreground"
                  >
                    Active
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isPaid"
                    checked={editedData.isPaid}
                    onChange={(e) =>
                      setEditedData({
                        ...editedData,
                        isPaid: e.target.checked,
                      })
                    }
                    className="h-4 w-4 rounded border-teams-input text-primary focus:ring-primary focus:ring-offset-0"
                  />
                  <label
                    htmlFor="isPaid"
                    className="ml-2 block text-sm text-muted-foreground"
                  >
                    Paid Subscription
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}