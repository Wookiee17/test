import { useState } from "react";
import { Search, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { KnowledgeGroupQuestionModel } from "@/types";
import { SyncLoader } from "react-spinners";
import AddGroupForm from "@/components/groups/AddGroupForm";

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
  selectedMenu: string;
  handleGroupClick: (group: KnowledgeGroupQuestionModel) => void;
  handleEditClick: (group: KnowledgeGroupQuestionModel) => void;
  selectedGroup: string;
  groups?: KnowledgeGroupQuestionModel[];
  isLoading?: boolean;
  className?: string;
  selectedSecondaryItem: string | null;
  onAddGroup?: (groupData: {
    name: string;
    description: string;
    showSequence: number;
  }) => void;
};

export default function KnowledgeList({
  selectedSecondaryItem,
  selectedMenu,
  selectedGroup,
  handleGroupClick,
  handleEditClick,
  groups,
  isLoading = false,
  className,
  onAddGroup,
}: SecondaryNavProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddGroup = (groupData: {
    name: string;
    description: string;
    showSequence: number;
  }) => {
    onAddGroup?.(groupData);
    setShowAddForm(false);
  };

  const filteredGroups = groups?.filter(
    (group) =>
      group.name.toLowerCase().includes(searchValue.toLowerCase()) ||
      group.description.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <h2 className="text-xs font-semibold">Knowledge Base</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
          title="Add new group"
        >
          <Plus className="w-4 h-4 text-muted-foreground" />
        </button>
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
          <div className="flex flex-col items-center justify-center py-8 h-full">
            <SyncLoader
              color="#4F46E5"
              size={10}
              loading={isLoading}
              margin={2}
            />
            <span className="text-xs text-muted-foreground mt-5">
              Loading groups...
            </span>
          </div>
        ) : filteredGroups?.length ? (
          filteredGroups.map((group) => (
            <div
              key={group.groupId}
              className={cn(
                "px-4 py-3 cursor-pointer teams-transition",
                selectedGroup === group.groupId
                  ? "bg-teams-hover"
                  : "hover:bg-teams-hover"
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className="flex-1 min-w-0"
                  onClick={() => handleGroupClick(group)}
                >
                  <div className="flex justify-between items-center">
                    <h3 className={cn("text-sm font-medium truncate")}>
                      {group.name}
                    </h3>
                  </div>
                  <p
                    className={cn(
                      "text-xs text-muted-foreground truncate mt-1"
                    )}
                  >
                    {group.questions.length} Questions
                  </p>
                </div>
                {/* <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditClick(group);
                }}
                className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
              >
                <Pencil className="w-4 h-4 text-muted-foreground" />
              </button> */}
              </div>
            </div>
          ))
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
            No groups found
          </div>
        )}
      </div>

      {showAddForm && (
        <AddGroupForm
          onClose={() => setShowAddForm(false)}
          onSubmit={handleAddGroup}
        />
      )}
    </div>
  );
}

