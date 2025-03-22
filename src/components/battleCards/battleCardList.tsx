import { Search, Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import { BattleCardModel } from "@/types";

interface BattleCardListProps {
  selectedMenu: string;
  handleBattleCardClick: (battleCard: BattleCardModel) => void;
  handleEditClick: (battleCard: BattleCardModel) => void;
  selectedBattleCard: BattleCardModel | null;
  battleCards?: BattleCardModel[];
  className?: string;
  selectedSecondaryItem: string | null;
  setSelectedSecondaryItem: (item: string | null) => void;
}

export default function BattleCardList({
  selectedSecondaryItem,
  selectedMenu,
  selectedBattleCard,
  handleBattleCardClick,
  handleEditClick,
  battleCards = [],
  className,
  setSelectedSecondaryItem,
}: BattleCardListProps) {
  return (
    <div className={cn("w-80 flex flex-col h-full border-r border-teams-divider bg-teams", className)}>
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <h2 className="text-xl font-semibold">Battle Cards</h2>
      </div>

      <div className="flex items-center gap-2 px-4 py-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search battle cards"
            className="w-full h-9 pl-9 pr-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <button className="w-9 h-9 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
          <Filter className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {battleCards.map((battleCard) => (
          <div
            key={battleCard.id}
            className={cn(
              "px-4 py-3 cursor-pointer teams-transition",
              selectedBattleCard?.id === battleCard.id
                ? "bg-teams-selected"
                : "hover:bg-teams-hover"
            )}
            onClick={() => handleBattleCardClick(battleCard)}
          >
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-medium truncate">
                {battleCard.competitorName}
              </h3>
            </div>
            <p className="text-xs text-muted-foreground truncate mt-1">
              {battleCard.competitorDomain}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
