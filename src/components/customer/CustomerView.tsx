import { useState, useEffect } from "react";
import { GetCustomerModel } from "@/types";
import { cn } from "@/lib/utils";
import { X, Check } from "lucide-react";
import ChatHeader from "@/components/ChatHeader";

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
    <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
      <ChatHeader
        chatName="Edit Customer"
        rightContent={
          <div className="flex items-center gap-2">
            <button
              onClick={() => onEdit(editedData)}
              className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 transition-colors whitespace-nowrap"
            >
              Save
            </button>
            <button
              onClick={onClose}
              className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-hover hover:bg-teams-hover/80 transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
          </div>
        }
      />
      <div className="flex-1 overflow-y-auto bg-background p-8">
        <div className="max-w-3xl mx-auto space-y-8">

        {/* Customer Information */}
        <div className="bg-teams rounded-lg p-6 space-y-6">
          <div className="space-y-4">
            {/* Basic Information */}
            <div>
              <h3 className="text-xs font-medium text-muted-foreground">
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
              </div>
            </div>

            {/* Status */}
            <div>
              <h3 className="text-xs font-medium text-muted-foreground">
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
    </div>
  );
}
