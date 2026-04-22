import { useState } from "react";
import { Plus, Pencil, Power, PowerOff, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { ObjectionCategory } from "@/types";

interface ObjectionHandlingListProps {
  categories: ObjectionCategory[];
  selectedCategory: ObjectionCategory | null;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onAddClick: () => void;
  onEditClick: (category: ObjectionCategory) => void;
  onToggleStatus: (categoryId: string, newIsActive: boolean) => void;
  loadingAction: string | null;
}

export default function ObjectionHandlingList({
  categories,
  selectedCategory,
  searchValue,
  onSearchChange,
  onAddClick,
  onEditClick,
  onToggleStatus,
  loadingAction,
}: ObjectionHandlingListProps) {
  const [confirmToggle, setConfirmToggle] = useState<{
    category: ObjectionCategory;
    newIsActive: boolean;
  } | null>(null);

  const filtered = categories.filter((c) =>
    (c.label || "").toLowerCase().includes(searchValue.toLowerCase())
  );

  const handleToggleClick = (category: ObjectionCategory) => {
    setConfirmToggle({ category, newIsActive: !category.isActive });
  };

  const handleConfirmToggle = () => {
    if (!confirmToggle) return;
    onToggleStatus(confirmToggle.category.id, confirmToggle.newIsActive);
    setConfirmToggle(null);
  };

  return (
    <div className="w-[380px] min-w-[380px] border-r border-gray-200 flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <span className="font-semibold text-sm text-gray-800">Objection Handling</span>
        <Button size="sm" variant="ghost" onClick={onAddClick} className="h-7 w-7 p-0">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Search */}
      <div className="px-3 py-2 border-b border-gray-100">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
          <Input
            placeholder="Search objections..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-7 h-7 text-xs"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-gray-400">
            {searchValue ? "No objections match your search." : "No objection categories yet. Click + to add one."}
          </div>
        ) : (
          filtered.map((category) => {
            const isLoading = loadingAction === category.id;
            const isSelected = selectedCategory?.id === category.id;

            return (
              <div
                key={category.id}
                className={cn(
                  "flex items-start justify-between px-4 py-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50 group",
                  isSelected && "bg-blue-50"
                )}
                onClick={() => onEditClick(category)}
              >
                <div className="flex-1 min-w-0 mr-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-gray-800 truncate">
                      {category.label}
                    </span>
                    {!category.isActive && (
                      <Badge variant="secondary" className="text-xs shrink-0">
                        Inactive
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={cn(
                      "text-xs font-medium",
                      category.sensitivity === "Strict" ? "text-blue-600" : "text-amber-600"
                    )}>
                      {category.sensitivity}
                    </span>
                    {category.triggerPhrases?.length > 0 && (
                      <span className="text-xs text-gray-400">
                        {category.triggerPhrases.length} trigger{category.triggerPhrases.length !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                </div>

                {/* Row actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditClick(category);
                    }}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    disabled={isLoading}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleClick(category);
                    }}
                    title={category.isActive ? "Deactivate" : "Reactivate"}
                  >
                    {category.isActive ? (
                      <PowerOff className="h-3 w-3 text-gray-500" />
                    ) : (
                      <Power className="h-3 w-3 text-green-600" />
                    )}
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Deactivate/Reactivate confirmation dialog */}
      <AlertDialog open={!!confirmToggle} onOpenChange={() => setConfirmToggle(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmToggle?.newIsActive ? "Reactivate" : "Deactivate"} objection category?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmToggle?.newIsActive
                ? `"${confirmToggle?.category.label}" will be reactivated and served during live calls again.`
                : `"${confirmToggle?.category.label}" will be deactivated and no longer served during live calls. It will remain in the list and can be reactivated at any time.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmToggle}>
              {confirmToggle?.newIsActive ? "Reactivate" : "Deactivate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
