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
  onDealSelect: (deal: Deal) => void;
  onCompanyClick?: (companyId: string, companyName: string, companyWebsite?: string) => void;
  onOrgChartClick?: (companyId: string, companyName: string, companyWebsite?: string) => void;
}

export default function DealWorkspaceView({ 
  deals, 
  selectedDeal, 
  onDealSelect,
  onCompanyClick,
  onOrgChartClick
}: DealWorkspaceViewProps) {
  const [activeTab, setActiveTab] = useState("overview");

  const { suggestedPeopleFromOrg, peopleYouKnow } = useDealCache(selectedDeal?.id || "", selectedDeal || undefined);
  const { data: diData, isLoading: isDiLoading } = useDiDealData(selectedDeal?.id || "");
  const orgPeople = suggestedPeopleFromOrg.data || peopleYouKnow.data || [];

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

            <TabsContent value="overview" className="mt-0 h-full flex flex-col outline-none">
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

                    {/* Upcoming Milestones */}
                    <Card className="bg-[#121212] border-white/5 shadow-xl">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-[10px] font-bold text-white/40 uppercase tracking-wider flex items-center gap-2">
                          <CheckCircle className="w-3 h-3" />
                          Upcoming Milestones
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] text-white/80">Security Review Completion</span>
                          <Badge className="bg-teams-accent/20 text-teams-accent text-[9px] h-4">May 18</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] text-white/80">Legal Draft Approval</span>
                          <Badge className="bg-white/5 text-white/40 text-[9px] h-4">May 24</Badge>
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
            </TabsContent>

            <TabsContent value="stakeholders" className="mt-0 h-full outline-none">
              <div className="h-full">
                <StakeholderMapTab 
                  orgPeople={orgPeople} 
                  companyName={selectedDeal.companies?.[0]?.companyName || selectedDeal.Companies?.[0]?.CompanyName || selectedDeal.name}
                  dealId={selectedDeal.id}
                />
              </div>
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
