import { useState, useEffect } from "react";
import { Search, Filter, Plus, MoreHorizontal, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { BattleCardModel } from "@/types";
import { AddManageBattleCardForm } from "./AddManageBattleCardForm";

interface ManageBattleCardListProps {
  selectedMenu: string;
  handleManageBattleCardClick: (battleCard: BattleCardModel) => void;
  handleEditClick: (battleCard: BattleCardModel) => void;
  selectedManageBattleCard: BattleCardModel | null;
  manageBattleCards?: BattleCardModel[]; 
  className?: string;
  selectedSecondaryItem: string | null; 
  onAddBattleCard?: (battleCardData: { name: string; description: string; showSequence: number }) => void;
}

export function ManageBattleCardList({
  selectedSecondaryItem,
  selectedMenu,
  selectedManageBattleCard,
  handleManageBattleCardClick,
  handleEditClick,
  manageBattleCards = [],
  className,
  onAddBattleCard,
}: ManageBattleCardListProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  const handleAddBattleCard = (battleCardData: { name: string; description: string; showSequence: number }) => {
    onAddBattleCard?.(battleCardData);
    setShowAddForm(false);
  };

  const filteredBattleCards = manageBattleCards.filter(battleCard => 
    (battleCard.name || "").toLowerCase().includes(searchValue.toLowerCase()) || 
    (battleCard.description || "").toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className={cn("w-80 h-full bg-teams border-r border-teams-divider flex flex-col", className)}>
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <h2 className="text-xl font-semibold">Battle Cards</h2>
        <div className="flex gap-2">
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

      <div className="px-4 py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search battle cards..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredBattleCards.map((battleCard) => (
          <div
            key={battleCard.id}
            className={cn(
              "px-4 py-3 cursor-pointer teams-transition border-b border-teams-divider last:border-b-0",
              selectedManageBattleCard?.id === battleCard.id
                ? "bg-teams-hover"
                : "hover:bg-teams-hover"
            )}
          >
            <div className="flex items-start gap-3">
              <div 
                className="flex-1 min-w-0" 
                onClick={() => handleManageBattleCardClick(battleCard)}
              >
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-medium truncate">
                    {battleCard.name}
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-1">
                  {battleCard.description}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditClick(battleCard);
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
        <AddManageBattleCardForm
          onClose={() => setShowAddForm(false)}
          onSubmit={handleAddBattleCard}
        />
      )}
    </div>
  );
}
