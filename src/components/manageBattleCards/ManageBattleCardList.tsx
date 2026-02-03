import { useState } from "react";
import { Search, Filter, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { BattleCardModel, TemplateContentReturnModel } from "@/types";

interface ManageBattleCardListProps {
  selectedMenu: string;
  handleManageBattleCardClick: (battleCard: BattleCardModel) => void;
  handleEditClick: (battleCard: BattleCardModel) => void;
  selectedManageBattleCard: BattleCardModel | null;
  manageBattleCards?: BattleCardModel[];
  className?: string;
  selectedSecondaryItem: string | null;
  onAddBattleCard?: (battleCardData: { competitorName: string; competitorDomain: string; aka: string; showSequence: number; templateContentReturnModels: TemplateContentReturnModel[] }) => void;
  templates: TemplateContentReturnModel[];
  setSelectedSecondaryItem: (item: string | null) => void;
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
  templates,
  setSelectedSecondaryItem,
}: ManageBattleCardListProps) {
  const [searchValue, setSearchValue] = useState("");

  const filteredBattleCards = manageBattleCards.filter(battleCard =>
    (battleCard.compititorName || "").toLowerCase().includes(searchValue.toLowerCase()) ||
    (battleCard.compititorDomain || "").toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className={cn("w-80 h-full bg-teams border-r border-teams-divider flex flex-col", className)}>
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <h2 className="text-xs font-semibold">Battle Cards</h2>
        <div className="flex gap-2">
          {/* <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Filter className="w-5 h-5 text-muted-foreground" />
          </button> */}
          <button
            onClick={() => setSelectedSecondaryItem("add")}
            title="Add new battle card"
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
                  <h3 className="text-xs font-medium truncate">
                    {battleCard.compititorName}
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-1">
                  {battleCard.compititorDomain}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditClick(battleCard);
                }}
                className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
              >
                <svg
                  className="w-4 h-4 text-muted-foreground"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                  <path d="m15 5 4 4" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

