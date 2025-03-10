import { useState, useEffect } from "react";
import { Search, Filter, Plus, MoreHorizontal, Pencil } from "lucide-react";
import { format } from "date-fns";
import { API_BASE_URL, cn } from "@/lib/utils";
import { BattleCardTemplateModel } from "@/types";
import AddBattleCardTemplateForm from "./AddBattleCardTemplateForm";

type SecondaryNavProps = {
  selectedMenu: string;
  handleBattleCardTemplateClick: (battleCardTemplate: BattleCardTemplateModel) => void;
  handleEditClick: (battleCardTemplate: BattleCardTemplateModel) => void;
  selectedBattleCardTemplate: BattleCardTemplateModel | null;
  battleCardTemplates?: BattleCardTemplateModel[]; 
  className?: string;
  selectedSecondaryItem: string | null; 
  onAddBattleCardTemplate?: (battleCardTemplateData: { name: string; description: string; showSequence: number }) => void;
};

export default function BattleCardTemplateList({
  selectedSecondaryItem,
  selectedMenu,
  selectedBattleCardTemplate,
  handleBattleCardTemplateClick,
  handleEditClick,
  battleCardTemplates = [],
  className,
  onAddBattleCardTemplate,
}: SecondaryNavProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddBattleCardTemplate = (battleCardTemplateData: { name: string; description: string; showSequence: number }) => {
    onAddBattleCardTemplate?.(battleCardTemplateData);
    setShowAddForm(false);
  };

  const filteredBattleCardTemplates = battleCardTemplates.filter(battleCardTemplate => 
    (battleCardTemplate.templateName || "").toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
      <div className="p-4 flex justify-between items-center">
        <h2 className="text-xl font-semibold">Templates</h2>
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
        {filteredBattleCardTemplates.map((battleCardTemplate) => (
          <div
            key={battleCardTemplate.id}
            className={cn(
              "px-4 py-3 cursor-pointer teams-transition",
              selectedBattleCardTemplate?.id === battleCardTemplate.id
                ? "bg-teams-hover"
                : "hover:bg-teams-hover"
            )}
          >
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0" onClick={() => handleBattleCardTemplateClick(battleCardTemplate)}>
                <div className="flex justify-between items-center">
                  <h3 className={cn("text-sm font-medium truncate")}>
                    {battleCardTemplate.templateName}
                  </h3>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditClick(battleCardTemplate);
                }}
                className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
              >
                <Pencil className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showAddForm && (
        <AddBattleCardTemplateForm
          onClose={() => setShowAddForm(false)}
          onSubmit={handleAddBattleCardTemplate}
        />
      )}
    </div>
  );
}
