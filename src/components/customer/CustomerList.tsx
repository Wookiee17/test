import { useState } from "react";
import { Search, Filter, Plus, MoreHorizontal, Pencil, Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { GetCustomerModel } from "@/types";
import AddCustomerForm from "./AddCustomerForm";

type SecondaryItem = { id: string; name: string };
type SecondaryGroup = { name: string; items: SecondaryItem[] };

type SecondaryContentWithItems = {
  title: string;
  items: SecondaryItem[];
  addButton?: string;
};
type SecondaryContentWithGroups = { title: string; groups: SecondaryGroup[] };
type SecondaryContentEmpty = { title: string; items: never[] };
type SecondaryContent =
  | SecondaryContentWithItems
  | SecondaryContentWithGroups
  | SecondaryContentEmpty;

type SecondaryNavProps = {
  handleCustomerClick: (customer: GetCustomerModel) => void;
  handleEditClick: (customer: GetCustomerModel) => void;
  customers?: GetCustomerModel[]; 
  className?: string;
  selectedSecondaryItem: string | null;
  selectedCustomer?: GetCustomerModel | null;
  onAddCustomer?: (customerData: { name: string; email: string; phone: string; isTrial: boolean }) => Promise<void>;
  onDeleteCustomer?: (customerId: string) => Promise<void>;
  isLoading?: boolean;
};

export default function CustomerList({
  selectedSecondaryItem,
  selectedCustomer,
  handleCustomerClick,
  handleEditClick,
  customers,
  className,
  onAddCustomer,
  onDeleteCustomer,
  isLoading = false,
}: SecondaryNavProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(null);

  const handleAddCustomer = async (customerData: { name: string; email: string; phone: string; isTrial: boolean }) => {
    await onAddCustomer?.(customerData);
    setShowAddForm(false);
  };
  
  const handleDeleteClick = (e: React.MouseEvent, customerId: string) => {
    e.stopPropagation();
    setDeleteConfirmation(customerId);
  };
  
  const handleConfirmDelete = async () => {
    if (deleteConfirmation && onDeleteCustomer) {
      await onDeleteCustomer(deleteConfirmation);
      setDeleteConfirmation(null);
    }
  };

  const filteredCustomers = customers?.filter(customer => 
    customer.name.toLowerCase().includes(searchValue.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchValue.toLowerCase()) ||
    customer.phone.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <h2 className="text-[20px] font-semibold">Customers</h2>
        <div className="flex gap-2">
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Filter className="w-5 h-5 text-muted-foreground" />
          </button>
          <button 
            onClick={() => setShowAddForm(true)}
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
          >
            <Plus className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Filter by name"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full">
            <Loader2 className="w-8 h-8 text-primary animate-spin mb-2" />
            <p className="text-xs text-muted-foreground">Loading customers...</p>
          </div>
        ) : filteredCustomers && filteredCustomers.length > 0 ? (
          filteredCustomers.map((customer) => (
            <div
              key={customer.id}
              className={cn(
                "px-4 py-3 cursor-pointer teams-transition",
                selectedCustomer?.id === customer.id
                  ? "bg-teams-hover"
                  : "hover:bg-teams-hover"
              )}
            >
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0" onClick={() => handleCustomerClick(customer)}>
                  <div className="flex justify-between items-center">
                    <h3 className={cn("text-sm font-medium truncate")}>
                      {customer.name}
                    </h3>
                  </div>
                  <p className={cn("text-xs text-muted-foreground truncate mt-1")}>
                    {customer.email}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditClick(customer);
                    }}
                    className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
                    title="Edit customer"
                  >
                    <Pencil className="w-4 h-4 text-muted-foreground" />
                  </button>
                  <button
                    onClick={(e) => handleDeleteClick(e, customer.id)}
                    className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-destructive hover:text-destructive-foreground teams-transition"
                    title="Delete customer"
                  >
                    <Trash2 className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm p-4 text-center">
            {searchValue ? (
              <p>No customers found matching "{searchValue}"</p>
            ) : (
              <p>No customers found. Add your first customer using the + button above.</p>
            )}
          </div>
        )}
      </div>

      {showAddForm && (
        <AddCustomerForm
          onClose={() => setShowAddForm(false)}
          onSubmit={handleAddCustomer}
        />
      )}
      
      {/* Delete Confirmation Dialog */}
      {deleteConfirmation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-teams p-6 rounded-lg max-w-md w-full">
            <h2 className="text-[20px] font-semibold mb-4">Confirm Delete</h2>
            <p className="text-xs text-muted-foreground mb-6">
              Are you sure you want to delete this customer? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirmation(null)}
                className="px-4 py-2 rounded-md text-sm font-medium hover:bg-teams-hover teams-transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-md bg-destructive text-destructive-foreground text-sm font-medium teams-transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

