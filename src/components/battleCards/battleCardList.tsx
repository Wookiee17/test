import { Search, Filter, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { BattleCardModel } from "@/types";
import { useState, useEffect, useRef } from "react";
import { trackEvent } from "@/utils/analytics";
import { SyncLoader } from "react-spinners";

interface BattleCardListProps {
  selectedMenu: string;
  handleBattleCardClick: (battleCard: BattleCardModel) => void;
  handleEditClick: (battleCard: BattleCardModel) => void;
  selectedBattleCard: BattleCardModel | null;
  battleCards?: BattleCardModel[];
  className?: string;
  selectedSecondaryItem: string | null;
  setSelectedSecondaryItem: (item: string | null) => void;
  isLoading?: boolean;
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
  isLoading = false,
}: BattleCardListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredBattleCards, setFilteredBattleCards] = useState<BattleCardModel[]>(battleCards);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef<number | null>(null);
  
  // Track battle cards page view
  useEffect(() => {
    trackEvent('battle_cards_page_viewed', {
      battle_cards_count: battleCards.length,
      timestamp: new Date().toISOString()
    });
  }, [battleCards.length]);

  // Update filtered battle cards when search term or battle cards change
  useEffect(() => {
    if (searchTimeoutRef.current) {
      window.clearTimeout(searchTimeoutRef.current);
    }

    if (!searchTerm.trim()) {
      setFilteredBattleCards(battleCards);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    
    // Add debounce to search
    searchTimeoutRef.current = window.setTimeout(() => {
      const filtered = battleCards.filter((card) => {
        const searchLower = searchTerm.toLowerCase();
        return (
          (card.compititorName && card.compititorName.toLowerCase().includes(searchLower)) ||
          (card.compititorDomain && card.compititorDomain.toLowerCase().includes(searchLower)) ||
          (card.aka && card.aka.toLowerCase().includes(searchLower))
        );
      });
      
      setFilteredBattleCards(filtered);
      setIsSearching(false);
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        window.clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchTerm, battleCards]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    
    // Track search after a short delay
    if (e.target.value.length > 2) {
      setTimeout(() => {
        trackEvent('battle_card_search', {
          search_term: e.target.value,
          timestamp: new Date().toISOString()
        });
      }, 500);
    }
  };

  const clearSearch = () => {
    // Track search clear
    if (searchTerm) {
      trackEvent('battle_card_search_cleared', {
        previous_search_term: searchTerm,
        timestamp: new Date().toISOString()
      });
    }
    setSearchTerm("");
  };

  return (
    <div className={cn("w-80 flex flex-col h-full border-r border-teams-divider bg-teams", className)}>
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <h2 className="text-xs font-semibold">Battle Cards</h2>
      </div>

      <div className="flex items-center gap-2 px-4 py-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search battle cards"
            className="w-full h-9 pl-9 pr-9 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
            value={searchTerm}
            onChange={handleSearchChange}
          />
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition"
            >
              <X className="w-3 h-3 text-muted-foreground" />
            </button>
          )}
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
            <span className="text-xs text-muted-foreground mt-5">Loading battle cards...</span>
          </div>
        ) : isSearching ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            <span className="ml-2 text-sm text-muted-foreground">Searching...</span>
          </div>
        ) : filteredBattleCards.length > 0 ? (
          filteredBattleCards.map((battleCard) => (
            <div
              key={battleCard.id}
              className={cn(
                "px-4 py-3 cursor-pointer teams-transition",
                selectedBattleCard?.id === battleCard.id
                  ? "bg-teams-selected"
                  : "hover:bg-teams-hover"
              )}
              onClick={() => {
                // Track battle card selection
                trackEvent('battle_card_selected', {
                  battle_card_id: battleCard.id,
                  competitor_name: battleCard.compititorName,
                  competitor_domain: battleCard.compititorDomain,
                  templates_count: battleCard.templateContentReturnModels?.length || 0,
                  timestamp: new Date().toISOString()
                });
                handleBattleCardClick(battleCard);
              }}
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
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <p className="text-xs text-muted-foreground">
              {searchTerm ? "No battle cards found matching your search" : "No battle cards found"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

