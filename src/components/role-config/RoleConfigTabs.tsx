import { useState } from "react";
import { cn } from "@/lib/utils";

type ActiveTab = "filters" | "handoff";

interface RoleConfigTabsProps {
  filtersContent: React.ReactNode;
  handoffContent: React.ReactNode;
  dataScopeContent?: React.ReactNode;
  summaryContent?: React.ReactNode;
  onHandoffTabLeave?: () => void;
}

const TABS: { id: ActiveTab; label: string }[] = [
  { id: "filters", label: "Filters" },
  { id: "handoff", label: "Handover Rules" },
];

export default function RoleConfigTabs({
  filtersContent,
  handoffContent,
  onHandoffTabLeave,
}: RoleConfigTabsProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("filters");

  const handleTabClick = (tab: ActiveTab) => {
    if (activeTab === "handoff" && tab !== "handoff") {
      onHandoffTabLeave?.();
    }
    setActiveTab(tab);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-teams flex flex-col">
      {/* Tab switcher — connected segmented control */}
      <div className="flex items-center px-6 pt-5 pb-0">
        <div className="flex items-center rounded-full border border-teams-divider bg-teams-hover p-0.5 gap-0.5">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={cn(
                  "text-sm font-medium transition-all rounded-full px-5 py-1.5",
                  isActive
                    ? "text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
                style={isActive ? { backgroundColor: "#5B5FCF" } : undefined}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 p-6">
        {activeTab === "filters" && filtersContent}
        {activeTab === "handoff" && handoffContent}
      </div>
    </div>
  );
}
