import React, { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Users, Zap, CheckCircle2 } from "lucide-react";
import { Deal } from "@/types";
import DealHeader from "./DealHeader";
import ActionItemsTab from "./action-items/ActionItemsTab";
import { StakeholderMapTab } from "./stakeholders/StakeholderMapTab";
import DealJourneyTab from "./DealJourneyTab";
import EngagementIntelligenceTab from "./EngagementIntelligenceTab";
import { useDealCache } from "./hooks/useDealCache";
import { useDiDealData } from "@/components/deal-health/hooks/useDiDealData";
import {
  Globe,
  Network,
  Rocket,
  Shield,
  TrendingUp,
  BrainCircuit,
  MessageSquare,
  History,
  FileSearch,
  CheckCircle,
  AlertTriangle as AlertTriangleIcon,
  Timer,
  Info
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";

interface DealWorkspaceViewProps {
  deals: Deal[];
  selectedDeal: Deal | null;
  users?: any[];
  onDealSelect: (deal: Deal) => void;
  onCompanyClick?: (companyId: string, companyName: string, companyWebsite?: string) => void;
  onOrgChartClick?: (companyId: string, companyName: string, companyWebsite?: string) => void;
}

interface CustomTask {
  id: string;
  text: string;
  completed: boolean;
  priority: "High" | "Medium" | "Low";
  dueDate: string;
  owner: string;
}

const TEAM_MEMBERS = [
  "Amit Aggarwal",
  "Riddhi Aggarwal",
  "Sarah Jenkins",
  "Alex Mercer",
  "Priya Shah"
];

export default function DealWorkspaceView({ 
  deals, 
  selectedDeal, 
  users,
  onDealSelect,
  onCompanyClick,
  onOrgChartClick
}: DealWorkspaceViewProps) {
  const [activeTab, setActiveTab] = useState("overview");

  const { suggestedPeopleFromOrg, peopleYouKnow } = useDealCache(selectedDeal?.id || "", selectedDeal || undefined);
  const { data: diData, isLoading: isDiLoading } = useDiDealData(selectedDeal?.id || "");
  const orgPeople = suggestedPeopleFromOrg.data || peopleYouKnow.data || [];

  // Build the dynamic list of available owners
  const availableOwners = React.useMemo(() => {
    const names = new Set<string>();

    // 1. Current logged-in user or fallback
    const localUser = localStorage.getItem("userName") || "Amit Aggarwal";
    if (localUser) names.add(localUser);

    // 2. Organization users from the database
    if (users && users.length > 0) {
      users.forEach(u => {
        const name = u.displayName || `${u.firstName || u.FirstName || ""} ${u.lastName || u.LastName || ""}`.trim() || u.email || u.Email;
        if (name) names.add(name);
      });
    }

    // 3. Contacts / Stakeholders for this specific deal
    if (selectedDeal) {
      const dealContacts = selectedDeal.Contacts || selectedDeal.contacts || [];
      dealContacts.forEach((c: any) => {
        const name = c.ContactName || c.contactName || `${c.first_name || ""} ${c.last_name || ""}`.trim() || c.email;
        if (name) names.add(name);
      });
    }

    // 4. Cache org people
    if (orgPeople && orgPeople.length > 0) {
      orgPeople.forEach((p: any) => {
        const name = p.name || p.ContactName || p.contactName || `${p.first_name || ""} ${p.last_name || ""}`.trim();
        if (name) names.add(name);
      });
    }

    // Default fallbacks if the set is empty
    if (names.size === 0) {
      TEAM_MEMBERS.forEach(m => names.add(m));
    }

    return Array.from(names);
  }, [users, selectedDeal, orgPeople]);

  const [dealTasks, setDealTasks] = useState<Record<string, CustomTask[]>>({
    titan: [
      { id: "t1", text: "Push for CFO introduction", completed: false, priority: "High", dueDate: "2026-06-15", owner: "Amit Aggarwal" },
      { id: "t2", text: "Prepare security architecture deck", completed: false, priority: "Medium", dueDate: "2026-06-20", owner: "Alex Mercer" },
      { id: "t3", text: "Send updated pricing proposal", completed: true, priority: "Low", dueDate: "2026-06-10", owner: "Amit Aggarwal" }
    ],
    meridian: [
      { id: "m1", text: "Confirm final contract redlines", completed: false, priority: "High", dueDate: "2026-07-02", owner: "Amit Aggarwal" },
      { id: "m2", text: "Schedule technical walkthrough", completed: true, priority: "Medium", dueDate: "2026-06-25", owner: "Sarah Jenkins" }
    ],
    apex: [
      { id: "a1", text: "Re-engage IT Lead on budget", completed: false, priority: "High", dueDate: "2026-06-22", owner: "Riddhi Aggarwal" },
      { id: "a2", text: "Send business case study", completed: false, priority: "Low", dueDate: "2026-06-28", owner: "Amit Aggarwal" }
    ]
  });

  // Form state for adding new task
  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<"High" | "Medium" | "Low">("Medium");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [newTaskOwner, setNewTaskOwner] = useState(availableOwners[0]);

  // Keep newTaskOwner in sync with changes in availableOwners
  React.useEffect(() => {
    if (availableOwners.length > 0 && !availableOwners.includes(newTaskOwner)) {
      setNewTaskOwner(availableOwners[0]);
    }
  }, [availableOwners]);

  const activeDealId = selectedDeal?.id || "";

  // Get tasks for the current deal, initializing if not present
  const currentTasks = React.useMemo(() => {
    if (!activeDealId) return [];
    if (dealTasks[activeDealId]) return dealTasks[activeDealId];
    
    // Default fallback tasks
    return [
      { id: "d1", text: "Schedule introductory discovery session", completed: false, priority: "High", dueDate: "2026-06-05", owner: "Amit Aggarwal" },
      { id: "d2", text: "Request NDAs and mutual agreement forms", completed: false, priority: "Medium", dueDate: "2026-06-12", owner: "Riddhi Aggarwal" }
    ];
  }, [dealTasks, activeDealId]);

  const updateTasksState = (updated: CustomTask[]) => {
    setDealTasks(prev => ({
      ...prev,
      [activeDealId]: updated
    }));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    const newTask: CustomTask = {
      id: Math.random().toString(36).substring(2, 9),
      text: newTaskText.trim(),
      completed: false,
      priority: newTaskPriority,
      dueDate: newTaskDueDate || new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0], // Default 7 days from now
      owner: newTaskOwner
    };

    updateTasksState([...currentTasks, newTask]);
    setNewTaskText("");
    setNewTaskDueDate("");
  };

  const handleToggleTask = (taskId: string) => {
    const updated = currentTasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
    updateTasksState(updated);
  };

  const handleUpdateTaskPriority = (taskId: string, priority: "High" | "Medium" | "Low") => {
    const updated = currentTasks.map(t => t.id === taskId ? { ...t, priority } : t);
    updateTasksState(updated);
  };

  const handleUpdateTaskDueDate = (taskId: string, dueDate: string) => {
    const updated = currentTasks.map(t => t.id === taskId ? { ...t, dueDate } : t);
    updateTasksState(updated);
  };

  const handleUpdateTaskOwner = (taskId: string, owner: string) => {
    const updated = currentTasks.map(t => t.id === taskId ? { ...t, owner } : t);
    updateTasksState(updated);
  };

  const handleDeleteTask = (taskId: string) => {
    const updated = currentTasks.filter(t => t.id !== taskId);
    updateTasksState(updated);
  };


  return (
    <div className="flex flex-col h-full bg-teams-bg">
      {/* Top Header Section (Selection + Deal Header) */}
      <div className="flex-shrink-0 bg-[#121212] border-b border-teams-divider">
        <div className="px-5 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-teams-accent/10 flex items-center justify-center">
              <Zap className="w-4 h-4 text-teams-accent" />
            </div>
            <h1 className="text-sm font-bold text-white uppercase tracking-wider">Deal Workspace</h1>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.05em]">Active Deal:</span>
            <Select 
              value={selectedDeal?.id} 
              onValueChange={(id) => {
                const deal = deals.find(d => d.id === id);
                if (deal) onDealSelect(deal);
              }}
            >
              <SelectTrigger className="w-[240px] h-8 bg-white/5 border-white/10 text-white text-xs hover:bg-white/10 transition-all">
                <SelectValue placeholder="Select a deal" />
              </SelectTrigger>
              <SelectContent>
                {deals.map((deal) => (
                  <SelectItem key={deal.id} value={deal.id} className="text-xs">
                    {deal.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Real Deal Header */}
        {selectedDeal && (
          <DealHeader
            title={selectedDeal.name}
            amount={selectedDeal.amount}
            stage={selectedDeal.stage}
            companyName={selectedDeal.companies?.[0]?.companyName || selectedDeal.Companies?.[0]?.CompanyName || selectedDeal.name.split(' ')[0]}
            companyDomain={selectedDeal.companies?.[0]?.companyDomain || selectedDeal.Companies?.[0]?.CompanyDomain || `${selectedDeal.name.split(' ')[0].toLowerCase()}.com`}
            companyId={selectedDeal.companies?.[0]?.companyId || selectedDeal.Companies?.[0]?.CompanyId || selectedDeal.id}
            onCompanyClick={onCompanyClick}
            onOrgChartClick={
              onOrgChartClick 
                ? () => {
                    const company = selectedDeal.companies?.[0] || selectedDeal.Companies?.[0];
                    if (company) {
                      const id = "companyId" in company ? company.companyId : company.CompanyId;
                      const name = "companyName" in company ? company.companyName : company.CompanyName;
                      const domain = "companyDomain" in company ? company.companyDomain : company.CompanyDomain;
                      onOrgChartClick(id, name, domain);
                    }
                  }
                : undefined
            }
            createDate={selectedDeal.createdate}
            closeDate={selectedDeal.closeddate}
            crmRedirectUrl={selectedDeal.crmRedirectUrl}
            providerId={selectedDeal.providerid}
            // New fields
            ownerName={selectedDeal.ownerName || "Amit Aggarwal"}
            healthScore={84}
            daysOpen={Math.floor((new Date().getTime() - new Date(selectedDeal.createdate || Date.now()).getTime()) / (1000 * 60 * 60 * 24))}
            lastActivityDate={new Date(Date.now() - 86400000 * 2).toISOString()}
            riskLevel="Low"
          />
        )}
      </div>

      {/* Workspace Content */}
      <div className="flex-1 overflow-hidden min-h-0 bg-[#0A0A0A]">
        {!selectedDeal ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
            <div className="w-20 h-20 rounded-2xl bg-teams-accent/5 flex items-center justify-center mb-6">
              <Zap className="w-10 h-10 text-teams-accent/40" />
            </div>
            <h2 className="text-xl font-semibold mb-2 text-white">No Deal Context Selected</h2>
            <p className="text-muted-foreground max-w-sm mx-auto">
              Please select a deal from the dropdown above to view its workspace, stakeholder map, and engagement intelligence.
            </p>
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <div className="px-5 border-b border-teams-divider bg-[#121212]">
              <TabsList className="h-10 bg-transparent p-0 gap-8 justify-start">
                <TabsTrigger value="overview" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-[11px] font-bold uppercase tracking-wider text-white/50 data-[state=active]:text-white">
                  Overview
                </TabsTrigger>
                <TabsTrigger value="stakeholders" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-[11px] font-bold uppercase tracking-wider text-white/50 data-[state=active]:text-white">
                  Stakeholder Mgmt
                </TabsTrigger>
                <TabsTrigger value="intelligence" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-[11px] font-bold uppercase tracking-wider text-white/50 data-[state=active]:text-white">
                  Engagement Intelligence
                </TabsTrigger>
                <TabsTrigger value="actions" className="h-10 rounded-none border-b-2 border-transparent data-[state=active]:border-teams-accent data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 text-[11px] font-bold uppercase tracking-wider text-white/50 data-[state=active]:text-white">
                  Action Items
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="overview" className="mt-0 h-full outline-none">
              <div className="h-full flex flex-col">
              {/* AI Deal Narrative Section */}
              <div className="px-6 py-4 bg-gradient-to-r from-teams-accent/5 to-transparent border-b border-teams-divider shrink-0">
                <div className="flex items-start gap-3 max-w-5xl">
                  <div className="mt-1 w-8 h-8 rounded-full bg-teams-accent/10 flex items-center justify-center shrink-0">
                    <BrainCircuit className="w-4 h-4 text-teams-accent" />
                  </div>
                  <div>
                    <h3 className="text-[10px] font-bold text-teams-accent uppercase tracking-[0.1em] mb-1">AI Executive Briefing</h3>
                    <p className="text-[13px] text-white/90 leading-relaxed font-medium">
                      The <strong>{selectedDeal.name}</strong> expansion deal continues to show strong engagement across operations and IT leadership, 
                      with proposal activity increasing over the last seven days. Procurement entered the process earlier than expected, 
                      introducing moderate timeline risk, though champion engagement remains strong. AI analysis suggests elevated 
                      win probability if executive alignment is established before security review completion.
                    </p>
                  </div>
                </div>
              </div>

              {/* Main Content Area */}
              <div className="flex-1 flex overflow-hidden">
                {/* Left Column: Journey + Cards */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <Rocket className="w-3.5 h-3.5 text-teams-accent" />
                        Deal Journey
                      </h3>
                      <Badge variant="outline" className="text-[10px] border-white/10 text-white/50">
                        {selectedDeal.stage} Stage
                      </Badge>
                    </div>
                    <div className="bg-[#121212] border border-white/5 rounded-xl overflow-hidden shadow-2xl">
                      <DealJourneyTab deal={selectedDeal} isCompact={true} />
                    </div>
                  </div>

                  {/* Lower Center Optional Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Recent Activity */}
                    <Card className="bg-[#121212] border-white/5 shadow-xl">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-[10px] font-bold text-white/40 uppercase tracking-wider flex items-center gap-2">
                          <History className="w-3 h-3" />
                          Recent Activity
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                            <MessageSquare className="w-3 h-3 text-blue-500" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] text-white/80 font-medium truncate">Meeting: Proposal Walkthrough</p>
                            <p className="text-[10px] text-white/30">Yesterday at 2:00 PM</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                            <FileSearch className="w-3 h-3 text-emerald-500" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] text-white/80 font-medium truncate">Document viewed: Security Addendum</p>
                            <p className="text-[10px] text-white/30">4 hours ago by Marcus Lee</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Interactive Tasks & Milestones Card */}
                    <Card className="bg-[#121212] border-white/5 shadow-xl md:col-span-2">
                      <CardHeader className="pb-2 flex flex-row items-center justify-between">
                        <CardTitle className="text-[10px] font-bold text-white/40 uppercase tracking-wider flex items-center gap-2">
                          <CheckCircle className="w-3 h-3 text-teams-accent" />
                          Deal Tasks & Action Items
                        </CardTitle>
                        <span className="text-[9px] font-bold text-muted-foreground uppercase">{currentTasks.filter(t => !t.completed).length} pending</span>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <form onSubmit={handleAddTask} className="grid grid-cols-1 md:grid-cols-4 gap-2 pb-3 border-b border-white/5">
                          <input
                            type="text"
                            placeholder="Add new task description..."
                            value={newTaskText}
                            onChange={(e) => setNewTaskText(e.target.value)}
                            className="md:col-span-2 bg-white/5 border border-white/10 rounded px-2.5 py-1 text-xs text-white placeholder-white/30 outline-none focus:border-teams-accent/50 transition-colors"
                          />
                          <div className="grid grid-cols-3 gap-1">
                            <select
                              value={newTaskPriority}
                              onChange={(e) => setNewTaskPriority(e.target.value as any)}
                              className="bg-white/5 border border-white/10 rounded px-1.5 py-1 text-xs text-white outline-none cursor-pointer"
                            >
                              <option value="High" className="bg-[#121212]">High</option>
                              <option value="Medium" className="bg-[#121212]">Medium</option>
                              <option value="Low" className="bg-[#121212]">Low</option>
                            </select>
                            <select
                              value={newTaskOwner}
                              onChange={(e) => setNewTaskOwner(e.target.value)}
                              className="bg-white/5 border border-white/10 rounded px-1.5 py-1 text-xs text-white outline-none cursor-pointer max-w-[120px]"
                            >
                              {availableOwners.map(owner => (
                                <option key={owner} value={owner} className="bg-[#121212]">{owner.split('@')[0].split(' ')[0]}</option>
                              ))}
                            </select>
                            <input
                              type="date"
                              value={newTaskDueDate}
                              onChange={(e) => setNewTaskDueDate(e.target.value)}
                              className="bg-white/5 border border-white/10 rounded px-1.5 py-1 text-xs text-white outline-none"
                            />
                          </div>
                          <button
                            type="submit"
                            className="bg-teams-accent hover:bg-teams-accent/90 text-white font-medium text-xs rounded py-1 transition-colors"
                          >
                            Add Task
                          </button>
                        </form>

                        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                          {currentTasks.length === 0 ? (
                            <div className="text-center text-xs text-white/30 py-4">No tasks found. Add one above.</div>
                          ) : (
                            currentTasks.map((task) => (
                              <div key={task.id} className="flex items-center justify-between gap-3 p-2 rounded bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
                                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                  <input
                                    type="checkbox"
                                    checked={task.completed}
                                    onChange={() => handleToggleTask(task.id)}
                                    className="w-3.5 h-3.5 accent-teams-accent cursor-pointer"
                                  />
                                  <span className={`text-xs truncate font-medium ${task.completed ? "line-through text-white/30" : "text-white"}`}>
                                    {task.text}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  {/* Priority Dropdown */}
                                  <select
                                    value={task.priority}
                                    onChange={(e) => handleUpdateTaskPriority(task.id, e.target.value as any)}
                                    className={`text-[10px] font-bold uppercase rounded border-0 px-1 py-0.5 outline-none cursor-pointer bg-transparent ${
                                      task.priority === "High" ? "text-rose-400" :
                                      task.priority === "Medium" ? "text-amber-400" : "text-emerald-400"
                                    }`}
                                  >
                                    <option value="High" className="bg-[#121212] text-rose-400">High</option>
                                    <option value="Medium" className="bg-[#121212] text-amber-400">Med</option>
                                    <option value="Low" className="bg-[#121212] text-emerald-400">Low</option>
                                  </select>

                                  {/* Owner Select */}
                                  <select
                                    value={task.owner}
                                    onChange={(e) => handleUpdateTaskOwner(task.id, e.target.value)}
                                    className="bg-transparent text-[10px] text-white/60 border-0 outline-none cursor-pointer px-1 py-0.5 hover:text-white max-w-[80px]"
                                  >
                                    {availableOwners.map(owner => (
                                      <option key={owner} value={owner} className="bg-[#121212] text-white">{owner.split('@')[0].split(' ')[0]}</option>
                                    ))}
                                  </select>

                                  {/* Due Date picker */}
                                  <input
                                    type="date"
                                    value={task.dueDate}
                                    onChange={(e) => handleUpdateTaskDueDate(task.id, e.target.value)}
                                    className="bg-transparent text-[10px] text-white/50 border-0 outline-none cursor-pointer w-24 hover:text-white"
                                  />

                                  {/* Delete Button */}
                                  <button
                                    onClick={() => handleDeleteTask(task.id)}
                                    className="text-white/20 hover:text-red-400 text-xs px-1.5 transition-colors"
                                  >
                                    ✕
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </CardContent>
                    </Card>

                      {/* Top Stakeholders */}
                    <Card className="bg-[#121212] border-white/5 shadow-xl">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-[10px] font-bold text-white/40 uppercase tracking-wider flex items-center gap-2">
                          <Users className="w-3 h-3" />
                          Top Stakeholders
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-teams-accent/10 flex items-center justify-center text-[10px] font-bold text-teams-accent">ML</div>
                            <span className="text-[11px] text-white/80">Marcus Lee (VP Ops)</span>
                          </div>
                          <Badge className="bg-emerald-500/10 text-emerald-500 text-[9px] border-none">Champion</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center text-[10px] font-bold text-blue-500">PS</div>
                            <span className="text-[11px] text-white/80">Priya Shah (CFO)</span>
                          </div>
                          <Badge className="bg-blue-500/10 text-blue-500 text-[9px] border-none">EB</Badge>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Open Risks */}
                    <Card className="bg-[#121212] border-white/5 shadow-xl">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-[10px] font-bold text-white/40 uppercase tracking-wider flex items-center gap-2">
                          <AlertTriangleIcon className="w-3 h-3" />
                          Open Risks
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                          <span className="text-[11px] text-white/80">Procurement timeline slip</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                          <span className="text-[11px] text-white/80">Single champion dependency</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Right Column: Deal Intelligence Panel */}
                <div className="w-[340px] border-l border-teams-divider bg-[#0F0F0F] flex flex-col overflow-hidden">
                  <div className="px-5 py-4 border-b border-teams-divider">
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-teams-accent" />
                      Deal Intelligence
                    </h3>
                  </div>
                  <ScrollArea className="flex-1">
                    <div className="p-4 space-y-3 pb-8">
                      {/* A. Next Critical Action */}
                      <div className="p-3 rounded-lg bg-teams-accent/10 border border-teams-accent/20">
                        <div className="flex items-center gap-2 mb-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-teams-accent" />
                          <span className="text-[9px] font-bold text-teams-accent uppercase tracking-wider">Next Critical Action</span>
                        </div>
                        <p className="text-[11px] text-white font-medium leading-relaxed">
                          Schedule executive alignment meeting with CFO before security review completion.
                        </p>
                      </div>

                      {/* B. Stakeholder Engagement */}
                      <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                        <div className="flex items-center gap-2 mb-1.5">
                          <Users className="w-3.5 h-3.5 text-blue-400" />
                          <span className="text-[9px] font-bold text-blue-400 uppercase tracking-wider">Stakeholder Engagement</span>
                        </div>
                        <p className="text-[11px] text-white/80 leading-relaxed">
                          Champion remains active, but CFO has not engaged in 14 days.
                        </p>
                      </div>

                      {/* C. Deal Risk Alert */}
                      <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/20">
                        <div className="flex items-center gap-2 mb-1.5">
                          <AlertTriangleIcon className="w-3.5 h-3.5 text-red-400" />
                          <span className="text-[9px] font-bold text-red-400 uppercase tracking-wider">Deal Risk Alert</span>
                        </div>
                        <p className="text-[11px] text-white/80 leading-relaxed">
                          Procurement entered earlier than expected, increasing timeline slip risk.
                        </p>
                      </div>

                      {/* D. Momentum Signal */}
                      <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                        <div className="flex items-center gap-2 mb-1.5">
                          <Activity className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider">Momentum Signal</span>
                        </div>
                        <p className="text-[11px] text-white/80 leading-relaxed">
                          Proposal viewed 11 times by 3 stakeholders in the last 48 hours.
                        </p>
                      </div>

                      {/* E. Forecast Confidence */}
                      <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                        <div className="flex items-center gap-2 mb-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                          <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">Forecast Confidence</span>
                        </div>
                        <p className="text-[11px] text-white/80 leading-relaxed">
                          AI close probability increased from 64% to 72% after operations VP joined the last meeting.
                        </p>
                      </div>

                      {/* F. Missing Information */}
                      <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                        <div className="flex items-center gap-2 mb-1.5">
                          <Info className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Missing Information</span>
                        </div>
                        <p className="text-[11px] text-white/80 leading-relaxed">
                          Economic buyer not confirmed. Budget approval process still unknown.
                        </p>
                      </div>

                      {/* G. AI Strategic Guidance */}
                      <div className="p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/20">
                        <div className="flex items-center gap-2 mb-1.5">
                          <BrainCircuit className="w-3.5 h-3.5 text-indigo-400" />
                          <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">AI Strategic Guidance</span>
                        </div>
                        <p className="text-[11px] text-white/80 leading-relaxed">
                          Multi-thread into finance and implementation leadership to reduce single-champion dependency.
                        </p>
                      </div>

                      {/* H. Timeline / Slippage Watch */}
                      <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                        <div className="flex items-center gap-2 mb-1.5">
                          <Timer className="w-3.5 h-3.5 text-orange-400" />
                          <span className="text-[9px] font-bold text-orange-400 uppercase tracking-wider">Timeline / Slippage Watch</span>
                        </div>
                        <p className="text-[11px] text-white/80 leading-relaxed">
                          Legal review not yet started. Average legal review for similar deals is 21 days.
                        </p>
                      </div>

                      {/* I. Competitive Threat */}
                      <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                        <div className="flex items-center gap-2 mb-1.5">
                          <Shield className="w-3.5 h-3.5 text-red-300" />
                          <span className="text-[9px] font-bold text-red-300 uppercase tracking-wider">Competitive Threat</span>
                        </div>
                        <p className="text-[11px] text-white/80 leading-relaxed">
                          Competitor mentioned twice in latest call transcript. Pricing comparison likely.
                        </p>
                      </div>

                      {/* J. Relationship Strength */}
                      <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                        <div className="flex items-center gap-2 mb-1.5">
                          <Users className="w-3.5 h-3.5 text-emerald-300" />
                          <span className="text-[9px] font-bold text-emerald-300 uppercase tracking-wider">Relationship Strength</span>
                        </div>
                        <p className="text-[11px] text-white/80 leading-relaxed">
                          Strong operational engagement, moderate executive engagement, weak procurement relationship.
                        </p>
                      </div>
                    </div>
                  </ScrollArea>
                </div>
              </div>
              </div>
            </TabsContent>

            <TabsContent value="stakeholders" className="mt-0 h-full outline-none">
              <StakeholderMapTab 
                orgPeople={orgPeople} 
                companyName={selectedDeal.companies?.[0]?.companyName || selectedDeal.Companies?.[0]?.CompanyName || selectedDeal.name}
                dealId={selectedDeal.id}
              />
            </TabsContent>

            <TabsContent value="intelligence" className="mt-0 h-full outline-none">
              <EngagementIntelligenceTab deal={selectedDeal} />
            </TabsContent>

            <TabsContent value="actions" className="mt-0 h-full outline-none">
              <div className="h-full">
                <ActionItemsTab deal={selectedDeal} />
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
