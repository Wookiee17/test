import { useState } from "react";
import {
  ShieldCheck,
  LayoutDashboard,
  TrendingUp,
  Briefcase,
  BarChart2,
  Zap,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CROCommandCenter from "./CROCommandCenter";
import RepCommandCenter from "./RepCommandCenter";
import ForecastCommitTab from "./ForecastCommitTab";
import TeamPerformanceTab from "./TeamPerformanceTab";
import PipelineForecastTab from "./PipelineForecastTab";
import AllDealsDashboard from "@/components/deal/AllDealsDashboard";
import DealWorkspaceView from "@/components/deal/DealWorkspaceView";
import DealCoachingTab from "@/components/deal/DealCoachingTab";
import PerformanceDebriefTab from "@/components/deal/coaching-v2/PerformanceDebriefTab";
import { NewDealModal } from "@/components/deal/NewDealModal";
import type { Deal, User } from "@/types";

const DASHBOARD_LIST = [
  // { id: "cro-command-center",  label: "CRO Command Center",  icon: <ShieldCheck className="w-4 h-4" /> },
  // { id: "rep-command-center",  label: "Rep Command Center",  icon: <ShieldCheck className="w-4 h-4" /> },
  // { id: "all-deals",           label: "All Deals",           icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: "pipeline-forecast",   label: "Pipeline & Forecast", icon: <TrendingUp className="w-4 h-4" /> },
  // { id: "deal-workspace",      label: "Deal Workspace",      icon: <Briefcase className="w-4 h-4" /> },
  // { id: "forecast-commit",     label: "Forecast & Commit",   icon: <TrendingUp className="w-4 h-4" /> },
  // { id: "team-performance",    label: "Team Performance",    icon: <BarChart2 className="w-4 h-4" /> },
  // { id: "dojo",                label: "Dojo",                icon: <Zap className="w-4 h-4" /> },
  // { id: "growth-journey",      label: "Growth Journey",      icon: <Activity className="w-4 h-4" /> },
];

interface DashboardsSectionProps {
  dashboardsSubTab: string;
  setDashboardsSubTab: (tab: string) => void;
  deals: Deal[];
  users: User[];
  selectedDeal: Deal | null;
  setSelectedDeal: (deal: Deal | null) => void;
  selectedDealId: string | null;
  setSelectedDealId: (id: string | null) => void;
  setSelectedMenu: (menu: string) => void;
  setSelectedCompanyId: (id: string | null) => void;
  setSelectedCompany: (name: string | null) => void;
  setSelectedCompanyDomain: (domain: string | null) => void;
  isTeamManager?: boolean;
}

export default function DashboardsSection({
  dashboardsSubTab,
  setDashboardsSubTab,
  deals,
  users,
  selectedDeal,
  setSelectedDeal,
  selectedDealId,
  setSelectedDealId,
  setSelectedMenu,
  setSelectedCompanyId,
  setSelectedCompany,
  setSelectedCompanyDomain,
  isTeamManager,
}: DashboardsSectionProps) {
  const [newDealOpen, setNewDealOpen] = useState(false);

  const getAvailablePeople = (deal: Deal | null) => {
    if (!deal) return [];
    const contacts = (deal as any).Contacts || (deal as any).contacts || [];
    const companyName = (deal as any).Companies?.[0]?.CompanyName || (deal as any).companies?.[0]?.companyName || "Client";
    if (contacts.length > 0) {
      return contacts.map((c: any) => ({
        id: "ContactId" in c ? c.ContactId : c.contactId,
        name: "ContactName" in c ? c.ContactName : c.contactName,
        email: "ContactEmail" in c ? c.ContactEmail : c.contactEmail,
        title: "Stakeholder",
        avatar: `https://i.pravatar.cc/150?u=${("ContactEmail" in c ? c.ContactEmail : c.contactEmail) || "x"}`,
      }));
    }
    return [
      { id: "syn1", name: `Sarah (CFO @ ${companyName})`, email: `sarah@example.com`, title: "CFO", avatar: "https://i.pravatar.cc/150?u=sarah" },
      { id: "syn2", name: `Alex (VP Eng @ ${companyName})`, email: `alex@example.com`, title: "VP Engineering", avatar: "https://i.pravatar.cc/150?u=alex" },
      { id: "syn3", name: `Marcus (Sponsor @ ${companyName})`, email: `marcus@example.com`, title: "Economic Buyer", avatar: "https://i.pravatar.cc/150?u=marcus" },
    ];
  };

  return (
    <div className="flex flex-1 min-w-0 h-full">
      {/* Left nav panel — only shown when multiple dashboards are active */}
      {DASHBOARD_LIST.length > 1 && (
        <div className="w-[300px] min-w-[300px] h-full bg-teams border-r border-teams-divider flex flex-col flex-shrink-0">
          <div className="p-4 flex justify-between items-center">
            <h2 className="text-[20px] font-semibold">Dashboards</h2>
          </div>
          <div className="px-2 mb-4 overflow-y-auto no-scrollbar">
            <div className="space-y-0.5">
              {DASHBOARD_LIST.map((db) => (
                <button
                  key={db.id}
                  onClick={() => setDashboardsSubTab(db.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-200",
                    dashboardsSubTab === db.id
                      ? "bg-teams-hover text-white font-medium"
                      : "text-muted-foreground hover:bg-teams-hover/50 hover:text-foreground"
                  )}
                >
                  <span className={cn(
                    "p-1.5 rounded-md",
                    dashboardsSubTab === db.id ? "bg-teams-accent text-white" : "bg-teams-hover/50 text-muted-foreground"
                  )}>
                    {db.icon}
                  </span>
                  {db.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Right content panel */}
      <div className="flex-1 flex flex-col overflow-hidden bg-background">
        {dashboardsSubTab === "cro-command-center" ? (
          <CROCommandCenter />
        ) : dashboardsSubTab === "rep-command-center" ? (
          <RepCommandCenter />
        ) : dashboardsSubTab === "dojo" ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-teams-divider flex justify-between items-center bg-teams-hover/20">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-teams-accent" />
                <h2 className="text-lg font-bold">Dojo — Live Simulation</h2>
              </div>
              <div className="w-[300px]">
                <Select
                  value={selectedDealId || ""}
                  onValueChange={(val) => {
                    const deal = deals.find((d) => d.id === val);
                    if (deal) { setSelectedDeal(deal); setSelectedDealId(deal.id); }
                  }}
                >
                  <SelectTrigger className="w-full bg-teams-hover border-teams-divider text-xs h-9">
                    <SelectValue placeholder="Select a deal to simulate..." />
                  </SelectTrigger>
                  <SelectContent>
                    {deals.map((deal) => (
                      <SelectItem key={deal.id} value={deal.id}>{deal.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex-1 overflow-hidden p-0">
              {selectedDeal ? (
                <div className="h-full p-4 overflow-auto">
                  <DealCoachingTab
                    dealId={selectedDeal.id}
                    availablePeople={getAvailablePeople(selectedDeal)}
                    simulationConfig={null}
                  />
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-10">
                  <div className="w-20 h-20 rounded-2xl bg-teams-accent/10 flex items-center justify-center mb-6">
                    <Zap className="w-10 h-10 text-teams-accent animate-pulse" />
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-white">Choose Your Deal</h3>
                  <p className="text-muted-foreground max-w-sm">
                    Select a deal from the dropdown above to begin a live coaching simulation.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : dashboardsSubTab === "growth-journey" ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-teams-divider flex justify-between items-center bg-teams-hover/20">
              <div className="flex items-center gap-3">
                <Activity className="w-5 h-5 text-indigo-400" />
                <h2 className="text-lg font-bold">Growth Journey</h2>
              </div>
              <div className="w-[300px]">
                <Select
                  value={selectedDealId || ""}
                  onValueChange={(val) => {
                    const deal = deals.find((d) => d.id === val);
                    if (deal) { setSelectedDeal(deal); setSelectedDealId(deal.id); }
                  }}
                >
                  <SelectTrigger className="w-full bg-teams-hover border-teams-divider text-xs h-9">
                    <SelectValue placeholder="Select a deal to review..." />
                  </SelectTrigger>
                  <SelectContent>
                    {deals.map((deal) => (
                      <SelectItem key={deal.id} value={deal.id}>{deal.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex-1 overflow-hidden">
              {selectedDeal ? (
                <PerformanceDebriefTab
                  onTryAgain={() => setDashboardsSubTab("dojo")}
                  onBackToHub={() => setDashboardsSubTab("all-deals")}
                  availablePeople={getAvailablePeople(selectedDeal)}
                />
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-10">
                  <div className="w-20 h-20 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-6">
                    <Activity className="w-10 h-10 text-indigo-400" />
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-white">Review Performance</h3>
                  <p className="text-muted-foreground max-w-sm">
                    Select a deal to view your growth journey and performance debriefs.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : dashboardsSubTab === "all-deals" ? (
          <AllDealsDashboard deals={deals} />
        ) : dashboardsSubTab === "pipeline-forecast" ? (
          <>
            <PipelineForecastTab onAddDeal={() => setNewDealOpen(true)} isTeamManager={isTeamManager} />
            <NewDealModal
              open={newDealOpen}
              onClose={() => setNewDealOpen(false)}
              onSuccess={() => setNewDealOpen(false)}
            />
          </>
        ) : dashboardsSubTab === "forecast-commit" ? (
          <ForecastCommitTab />
        ) : dashboardsSubTab === "team-performance" ? (
          <TeamPerformanceTab />
        ) : dashboardsSubTab === "deal-workspace" ? (
          <DealWorkspaceView
            deals={deals}
            selectedDeal={selectedDeal}
            users={users}
            onDealSelect={(deal) => { setSelectedDeal(deal); setSelectedDealId(deal.id); }}
            onCompanyClick={(id, name, website) => {
              setSelectedMenu("companies");
              setSelectedCompanyId(id);
              setSelectedCompany(name);
              setSelectedCompanyDomain(website || null);
            }}
            onOrgChartClick={(id, name, website) => {
              setSelectedMenu("companies");
              setSelectedCompanyId(id);
              setSelectedCompany(name);
              setSelectedCompanyDomain(website || null);
            }}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
            <div className="w-20 h-20 rounded-2xl bg-teams-accent/10 flex items-center justify-center mb-6">
              <Zap className="w-10 h-10 text-teams-accent" />
            </div>
            <h1 className="text-2xl font-bold mb-2">
              {(dashboardsSubTab || "Dashboard").split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")} Dashboard
            </h1>
            <p className="text-muted-foreground max-w-md">
              This dashboard is currently under development.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
