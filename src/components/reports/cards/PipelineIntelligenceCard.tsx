import React, { useState } from "react";
import { TrendingDown, AlertTriangle, MessageSquare, ChevronRight, Filter, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MOCK_PIPELINE_DEALS = [
  { id: "1", name: "Acme Corp - Global Expansion", owner: "Sarah Jenkins", stage: "Discovery", amount: "$120,000", probability: 32, risk: "No economic buyer identified", prompt: "Ask: Have you confirmed who controls the budget?" },
  { id: "2", name: "Vertex Solutions Ltd", owner: "Mike Ross", stage: "Proposal", amount: "$85,000", probability: 47, risk: "Close date pushed 3 times", prompt: "Ask: What is the specific blocker for the signature?" },
  { id: "3", name: "Starlight Systems", owner: "Sarah Jenkins", stage: "Negotiation", amount: "$250,000", probability: 78, risk: "Competitive pressure increasing", prompt: "Ask: How are we positioning against the incumbent?" },
  { id: "4", name: "Nexus Industrial", owner: "David Chen", stage: "Discovery", amount: "$45,000", probability: 15, risk: "Zero activity in 14 days", prompt: "Ask: Is this deal still alive or should we ghost it?" },
  { id: "5", name: "Omni Consumer Products", owner: "Mike Ross", stage: "Qualified", amount: "$500,000", probability: 55, risk: "Single point of contact", prompt: "Ask: Can we get an intro to the technical lead?" },
];

export default function PipelineIntelligenceCard() {
  const [showNeedsAttention, setShowNeedsAttention] = useState(false);

  const filteredDeals = showNeedsAttention 
    ? MOCK_PIPELINE_DEALS.filter(d => d.probability < 40)
    : MOCK_PIPELINE_DEALS;

  const sortedDeals = [...filteredDeals].sort((a, b) => a.probability - b.probability);

  return (
    <Card className="col-span-full bg-white/5 border-white/10 backdrop-blur-md shadow-2xl overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between border-b border-white/10 pb-4">
        <div>
          <CardTitle className="text-xl font-black tracking-tight bg-gradient-to-r from-teams-accent to-purple-400 bg-clip-text text-transparent">
            Pipeline Intelligence
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">Real-time risk assessment across your team's deals.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10">
            <Filter className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-medium">Needs Attention</span>
            <button 
              onClick={() => setShowNeedsAttention(!showNeedsAttention)}
              className={cn(
                "w-8 h-4 rounded-full transition-all relative",
                showNeedsAttention ? "bg-red-500" : "bg-white/20"
              )}
            >
              <div className={cn(
                "absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all",
                showNeedsAttention ? "left-4.5" : "left-0.5"
              )} />
            </button>
          </div>
          <Button variant="outline" size="sm" className="h-8 text-xs gap-2 border-white/10 hover:bg-white/5">
            <Search className="w-3.5 h-3.5" />
            Search Pipeline
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 text-[10px] uppercase tracking-widest font-bold text-muted-foreground">
                <th className="px-6 py-4">Deal Name</th>
                <th className="px-6 py-4">Owner</th>
                <th className="px-6 py-4">Stage</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4 text-center">Win Prob</th>
                <th className="px-6 py-4">Top Risk & Coaching Prompt</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sortedDeals.map((deal) => (
                <tr key={deal.id} className="group hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold group-hover:text-teams-accent transition-colors">{deal.name}</span>
                      <span className="text-[10px] text-muted-foreground">ID: DEAL-{deal.id}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-teams-accent/20 flex items-center justify-center text-[10px] font-bold text-teams-accent">
                        {deal.owner.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="text-xs font-medium">{deal.owner}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs font-medium">{deal.stage}</td>
                  <td className="px-6 py-4 text-xs font-mono">{deal.amount}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <div className={cn(
                        "px-2 py-1 rounded text-xs font-black border",
                        deal.probability >= 70 ? "bg-green-500/10 text-green-500 border-green-500/20" : 
                        deal.probability >= 40 ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : 
                        "bg-red-500/10 text-red-500 border-red-500/20"
                      )}>
                        {deal.probability}%
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1 max-w-md">
                      <div className="flex items-center gap-1.5">
                        <AlertTriangle className={cn("w-3.5 h-3.5", deal.probability < 40 ? "text-red-500" : "text-amber-500")} />
                        <span className="text-xs font-bold">{deal.risk}</span>
                      </div>
                      <div className="flex items-start gap-1.5 mt-1">
                        <MessageSquare className="w-3.5 h-3.5 text-teams-accent mt-0.5" />
                        <span className="text-xs italic text-muted-foreground">{deal.prompt}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-teams-accent/20">
                      <ChevronRight className="w-4 h-4 text-teams-accent" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
