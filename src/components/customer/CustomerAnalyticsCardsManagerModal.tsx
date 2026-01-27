import React, { useEffect, useMemo, useState } from "react";
import { X, Loader2, BarChart } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";

export type AnalyticsCard = {
  id: string;
  name?: string;
  title?: string;
  description?: string;
  IsVisible?: boolean; // API may send PascalCase
  isVisible?: boolean; // API may send camelCase
  isActive?: boolean;
  enabled?: boolean;
  showSequence?: number;
  customerId?: string;
  featureId?: string;
  // Some backends may return CardType in different casings
  CardType?: string;
  cardType?: string;
};

type Props = {
  customerId: string;
  customerName: string;
  userId: string;
  onClose: () => void;
};

export default function CustomerAnalyticsCardsManagerModal({ customerId, customerName, userId, onClose }: Props) {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [cards, setCards] = useState<AnalyticsCard[]>([]);
  const [edited, setEdited] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchCards = async () => {
      setIsLoading(true);
      try {
        const token = localStorage.getItem("authToken") || "";
        const res = await fetch(`${API_BASE_URL}/AF846519?uId=${encodeURIComponent(userId)}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            authToken: token,
          },
        });
        if (!res.ok) throw new Error(`Failed to fetch cards: ${res.status}`);
        const data = await res.json();
        // API might return an array or object with cards property (as in reportsApi.ts)
        const list: AnalyticsCard[] = Array.isArray(data) ? data : (data?.cards ?? data?.Cards ?? []);
        setCards(list);
        setEdited({});
      } catch (e) {
        console.error("Error fetching cards", e);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load analytics cards. Please try again.",
          duration: 3000,
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchCards();
  }, [customerId, userId]);

  const analyticsCards = useMemo(() => {
    const filtered = cards.filter((c: AnalyticsCard) => {
      const type = (c.CardType ?? c.cardType ?? "").toString().toLowerCase();
      return type === "analytics";
    });
    return filtered.sort((a, b) => (a.showSequence ?? 0) - (b.showSequence ?? 0));
  }, [cards]);

  const getChecked = (c: AnalyticsCard) => {
    const base =
      typeof c.IsVisible === "boolean"
        ? c.IsVisible
        : typeof c.isVisible === "boolean"
          ? c.isVisible
          : typeof c.enabled === "boolean"
            ? c.enabled
            : c.isActive ?? false;
    if (edited[c.id] === undefined) return base;
    return edited[c.id];
  };

  const toggleCard = (c: AnalyticsCard) => {
    setEdited((prev) => ({ ...prev, [c.id]: !getChecked(c) }));
  };

  const hasChanges = useMemo(() => {
    return analyticsCards.some((c) => {
      const base =
        typeof c.IsVisible === "boolean"
          ? c.IsVisible
          : typeof c.isVisible === "boolean"
            ? c.isVisible
            : typeof c.enabled === "boolean"
              ? c.enabled
              : c.isActive ?? false;
      const cur = edited[c.id] === undefined ? base : edited[c.id];
      return cur !== base;
    });
  }, [analyticsCards, edited]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Determine changes
      const changes = analyticsCards
        .map((c) => ({ id: c.id, visible: getChecked(c) }))
        .filter((ch) => {
          const original = analyticsCards.find((x) => x.id === ch.id);
          const base =
            typeof original?.IsVisible === "boolean"
              ? original?.IsVisible
              : typeof original?.isVisible === "boolean"
                ? original?.isVisible
                : typeof original?.enabled === "boolean"
                  ? original?.enabled
                  : original?.isActive ?? false;
          return ch.visible !== base;
        });

      if (changes.length === 0) {
        toast({ title: "No changes to save", duration: 2000 });
        return;
      }

      const payload = {
        UserId: userId,
        Cards: changes.map((ch) => {
          const card = analyticsCards.find((c) => c.id === ch.id)!;
          return {
            CardId: ch.id,
            IsVisible: ch.visible,
            ShowSequence: typeof card.showSequence === "number" ? card.showSequence : 0,
          };
        }),
      } as const;

      const token = localStorage.getItem("authToken") || "";
      const res = await fetch(`${API_BASE_URL}/8E0C1F4B`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: token,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Failed to save analytics cards: ${res.status}`);

      toast({ title: "Changes saved", description: "Analytics cards updated successfully." });
      onClose();
    } catch (e) {
      console.error("Error saving analytics cards", e);
      toast({ variant: "destructive", title: "Error", description: "Failed to save changes." });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 dark:bg-black/80 flex items-center justify-center z-50">
      <div className="bg-teams text-teams-foreground rounded-lg shadow-lg w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col border border-teams-border">
        <div className="flex items-center justify-between p-4 border-b border-teams-border text-teams-foreground">
          <h2 className="text-xs font-medium flex items-center">
            <BarChart className="w-5 h-5 mr-2" /> Analytics Cards for {customerName}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-teams-hover teams-transition text-teams-foreground"
            disabled={isSaving}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="w-8 h-8 animate-spin text-teams-icon-hover" />
              <span className="ml-3 text-muted-foreground">Loading analytics cards...</span>
            </div>
          ) : analyticsCards.length === 0 ? (
            <div className="text-center text-muted-foreground py-10">No Analytics cards found</div>
          ) : (
            <div className="space-y-2">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-teams-border">
                    <th className="text-left py-2 text-sm font-medium text-muted-foreground">Card Name</th>
                    <th className="text-left py-2 text-sm font-medium text-muted-foreground">Description</th>
                    <th className="text-center py-2 text-sm font-medium text-muted-foreground">Enabled</th>
                  </tr>
                </thead>
                <tbody>
                  {analyticsCards.map((c) => (
                    <tr key={c.id} className="border-b border-teams-border hover:bg-teams-hover/50 teams-transition">
                      <td className="py-2">{c.name || c.title || c.id}</td>
                      <td className="py-2 text-sm text-muted-foreground">{c.description || ""}</td>
                      <td className="text-center py-2">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={getChecked(c)}
                            onChange={() => toggleCard(c)}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="border-t border-teams-border p-4 flex justify-end space-x-3">
          <button onClick={onClose} className="px-4 py-2 rounded-md border border-teams-border hover:bg-teams-hover teams-transition" disabled={isSaving}>
            Close
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || !hasChanges}
            className="flex items-center justify-center px-4 py-2 rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 disabled:opacity-50 disabled:cursor-not-allowed teams-transition"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
              </>
            ) : (
              <>Save Changes</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

