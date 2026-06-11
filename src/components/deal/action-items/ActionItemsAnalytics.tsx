import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowUpRight, ArrowDownRight, Clock, CheckCircle2, AlertTriangle, TrendingUp } from "lucide-react";

const ActionItemsAnalytics: React.FC = () => {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">68%</div>
            <p className="text-xs text-emerald-600 flex items-center mt-1">
              <ArrowUpRight className="w-3 h-3 mr-1" /> +4% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Days to Complete</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.2d</div>
            <p className="text-xs text-emerald-600 flex items-center mt-1">
              <ArrowDownRight className="w-3 h-3 mr-1" /> -1.1d from last month
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Currently Overdue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-red-500 flex items-center mt-1">
              <ArrowUpRight className="w-3 h-3 mr-1" /> +3 from last week
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Items Created (30d)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">145</div>
            <p className="text-xs text-muted-foreground mt-1">Across 32 meetings</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Leaderboard */}
        <Card className="shadow-sm border-border/50">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teams-accent" /> Team Follow-Through
            </CardTitle>
            <CardDescription>Completion rates by owner (last 30 days)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Sarah Jenkins</span>
                <span className="text-muted-foreground">92%</span>
              </div>
              <Progress value={92} className="h-2 bg-slate-100 dark:bg-slate-800" indicatorClassName="bg-emerald-500" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Alex Chen</span>
                <span className="text-muted-foreground">78%</span>
              </div>
              <Progress value={78} className="h-2 bg-slate-100 dark:bg-slate-800" indicatorClassName="bg-emerald-400" />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">You</span>
                <span className="text-muted-foreground">64%</span>
              </div>
              <Progress value={64} className="h-2 bg-slate-100 dark:bg-slate-800" indicatorClassName="bg-amber-400" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">David Miller</span>
                <span className="text-muted-foreground">42%</span>
              </div>
              <Progress value={42} className="h-2 bg-slate-100 dark:bg-slate-800" indicatorClassName="bg-red-400" />
            </div>
          </CardContent>
        </Card>

        {/* Drop-off Analysis */}
        <Card className="shadow-sm border-border/50">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Execution Risk Areas
            </CardTitle>
            <CardDescription>Where action items are falling behind</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 border rounded-lg bg-muted/30">
              <h4 className="text-sm font-semibold mb-1">Late Stage Deals</h4>
              <p className="text-xs text-muted-foreground mb-3">Action items on deals in "Negotiation" stage are averaging 6.5 days to complete, compared to 3.1 days in "Discovery".</p>
              <div className="flex gap-2">
                <span className="text-[10px] uppercase font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded">High Risk</span>
              </div>
            </div>

            <div className="p-4 border rounded-lg bg-muted/30">
              <h4 className="text-sm font-semibold mb-1">External Owners</h4>
              <p className="text-xs text-muted-foreground mb-3">Items assigned to prospects (External) have a 22% completion rate. You may need stronger follow-up cadences.</p>
              <div className="flex gap-2">
                <span className="text-[10px] uppercase font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">Coaching Opportunity</span>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default ActionItemsAnalytics;
