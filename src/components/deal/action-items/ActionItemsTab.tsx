import React, { useState } from "react";
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle, 
  ChevronDown,
  ChevronRight,
  Filter,
  Search,
  MoreVertical,
  BarChart2,
  ListTodo,
  ExternalLink,
  Flame,
  ChevronUp,
  Quote,
  Play
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import ActionItemsAnalytics from "./ActionItemsAnalytics";

interface ActionItemsTabProps {
  deal: any;
  availablePeople: any[];
}

const SAMPLE_ACTION_ITEMS = [
  {
    id: "a1",
    description: "Send revised pricing proposal incorporating Q3 volume discounts.",
    status: "In Progress",
    priority: "High",
    owner: "You",
    ownerType: "Internal",
    meetingTitle: "Pricing Negotiation",
    meetingDate: "2 days ago",
    meetingExactDate: "Oct 24, 2024",
    meetingTime: "2:00 PM EST",
    contactName: "Sarah Jenkins",
    companyName: "Acme Corp",
    dealStage: "Negotiation",
    createdDate: "Oct 24, 2024",
    dueDate: "Today",
    ageDays: 2,
    isOverdue: false,
    dealAtRisk: false,
    sourceQuote: "If we can bake those volume discounts into the final numbers, we'd be ready to move forward.",
    speaker: "Sarah Jenkins",
    recordingTimestamp: "14:22"
  },
  {
    id: "a2",
    description: "Provide technical architecture review document to the engineering team.",
    status: "Not Started",
    priority: "High",
    owner: "Alex Chen",
    ownerType: "External",
    meetingTitle: "Technical Deep Dive",
    meetingDate: "14 days ago",
    meetingExactDate: "Oct 12, 2024",
    meetingTime: "11:30 AM EST",
    contactName: "Alex Chen",
    companyName: "Acme Corp",
    dealStage: "Discovery",
    createdDate: "Oct 12, 2024",
    dueDate: "Oct 15, 2024",
    ageDays: 14,
    isOverdue: true,
    dealAtRisk: true,
    sourceQuote: "Before I approve anything, my team needs to review your security architecture doc.",
    speaker: "Alex Chen",
    recordingTimestamp: "32:05"
  },
  {
    id: "a3",
    description: "Schedule reference call with similar manufacturing client.",
    status: "Completed",
    priority: "Medium",
    owner: "You",
    ownerType: "Internal",
    meetingTitle: "Initial Discovery",
    meetingDate: "1 month ago",
    meetingExactDate: "Sep 25, 2024",
    meetingTime: "1:00 PM EST",
    contactName: "David Miller",
    companyName: "Acme Corp",
    dealStage: "Discovery",
    createdDate: "Sep 25, 2024",
    dueDate: "Sep 30, 2024",
    ageDays: 31,
    isOverdue: false,
    dealAtRisk: false,
    sourceQuote: "Do you have any references in the manufacturing space we could talk to?",
    speaker: "David Miller",
    recordingTimestamp: "41:10"
  },
  {
    id: "a4",
    description: "Draft internal ROI business case for CFO approval.",
    status: "Blocked",
    priority: "High",
    owner: "Sarah Jenkins",
    ownerType: "External",
    meetingTitle: "Pricing Negotiation",
    meetingDate: "2 days ago",
    meetingExactDate: "Oct 24, 2024",
    meetingTime: "2:00 PM EST",
    contactName: "Sarah Jenkins",
    companyName: "Acme Corp",
    dealStage: "Negotiation",
    createdDate: "Oct 24, 2024",
    dueDate: "Oct 28, 2024",
    ageDays: 2,
    isOverdue: false,
    dealAtRisk: false,
    sourceQuote: "I'll need to build an internal ROI case for the CFO by Friday.",
    speaker: "Sarah Jenkins",
    recordingTimestamp: "18:45"
  }
];

const ActionItemsTab: React.FC<ActionItemsTabProps> = ({ deal, availablePeople }) => {
  const [items, setItems] = useState(SAMPLE_ACTION_ITEMS);
  const [activeView, setActiveView] = useState<"list" | "analytics">("list");
  const [grouping, setGrouping] = useState<"flat" | "meeting">("flat");
  const [searchQuery, setSearchQuery] = useState("");
  const [hideCompleted, setHideCompleted] = useState(true);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<string | null>(null);

  const handleStatusChange = (id: string, newStatus: string) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, status: newStatus } : item));
  };

  const filteredItems = items.filter(item => {
    if (hideCompleted && item.status === "Completed") return false;
    if (priorityFilter && item.priority !== priorityFilter) return false;
    if (searchQuery && !item.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const overdueCount = items.filter(i => i.isOverdue && i.status !== "Completed").length;
  const openCount = items.filter(i => i.status !== "Completed").length;
  const dueSoonCount = items.filter(i => i.dueDate === "Today" && i.status !== "Completed").length;

  const renderStatusBadge = (status: string) => {
    switch(status) {
      case 'Completed': return <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] uppercase">Completed</Badge>;
      case 'In Progress': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] uppercase">In Progress</Badge>;
      case 'Blocked': return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] uppercase">Blocked</Badge>;
      default: return <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200 text-[10px] uppercase">Not Started</Badge>;
    }
  };

  const renderPriorityBadge = (priority: string) => {
    switch(priority) {
      case 'High': return <span className="text-red-500 text-[10px] font-bold uppercase">High</span>;
      case 'Medium': return <span className="text-amber-500 text-[10px] font-bold uppercase">Med</span>;
      default: return <span className="text-slate-500 text-[10px] font-bold uppercase">Low</span>;
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/10">
      
      {/* Header & Summary Banner */}
      <div className="p-4 md:p-6 border-b bg-background">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Action Items</h2>
            <p className="text-sm text-muted-foreground mt-1">Manage, track, and analyze all follow-up commitments.</p>
          </div>
          
          <div className="flex items-center p-1 bg-muted rounded-lg w-fit">
            <Button 
              variant={activeView === 'list' ? 'secondary' : 'ghost'} 
              size="sm" 
              className="h-8"
              onClick={() => setActiveView('list')}
            >
              <ListTodo className="w-4 h-4 mr-2" /> List
            </Button>
            <Button 
              variant={activeView === 'analytics' ? 'secondary' : 'ghost'} 
              size="sm" 
              className="h-8"
              onClick={() => setActiveView('analytics')}
            >
              <BarChart2 className="w-4 h-4 mr-2" /> Analytics
            </Button>
          </div>
        </div>

        {activeView === 'list' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-background shadow-sm border-border/50">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Open Items</p>
                  <p className="text-2xl font-bold">{openCount}</p>
                </div>
                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-full">
                  <ListTodo className="w-5 h-5 text-indigo-500" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-background shadow-sm border-red-200 dark:border-red-900/50">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-600 dark:text-red-400">Overdue</p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">{overdueCount}</p>
                </div>
                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-full">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-background shadow-sm border-amber-200 dark:border-amber-900/50">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-amber-600 dark:text-amber-400">Due Soon</p>
                  <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{dueSoonCount}</p>
                </div>
                <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-full">
                  <Clock className="w-5 h-5 text-amber-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 md:p-6 max-w-7xl mx-auto w-full">
          
          {activeView === 'analytics' ? (
            <ActionItemsAnalytics />
          ) : (
            <div className="space-y-4 animate-in fade-in duration-300">
              
              {/* Toolbar */}
              <div className="flex flex-col md:flex-row gap-3 justify-between">
                <div className="relative w-full md:w-96">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search action items..." 
                    className="pl-9 h-9 bg-background shadow-sm" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-9 bg-background shadow-sm"
                    onClick={() => setHideCompleted(!hideCompleted)}
                  >
                    {hideCompleted ? "Show Completed" : "Hide Completed"}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-9 bg-background shadow-sm"
                    onClick={() => setGrouping(grouping === 'flat' ? 'meeting' : 'flat')}
                  >
                    {grouping === 'flat' ? "Group by Meeting" : "Flat List"}
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="h-9 bg-background shadow-sm relative">
                        <Filter className="w-4 h-4 mr-2" /> Filters
                        {priorityFilter && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-teams-accent rounded-full border-2 border-background" />}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => setPriorityFilter('High')}>High Priority</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setPriorityFilter('Medium')}>Medium Priority</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setPriorityFilter('Low')}>Low Priority</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setPriorityFilter(null)}>Clear Filters</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* Data Grid */}
              <div className="bg-background rounded-xl border shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted/50 text-xs uppercase text-muted-foreground font-semibold border-b">
                      <tr>
                        <th className="px-4 py-3 font-medium">Description</th>
                        <th className="px-4 py-3 font-medium w-32">Status</th>
                        <th className="px-4 py-3 font-medium w-24">Priority</th>
                        <th className="px-4 py-3 font-medium w-40">Owner</th>
                        <th className="px-4 py-3 font-medium w-32">Due Date</th>
                        <th className="px-4 py-3 font-medium w-48">Context</th>
                        <th className="px-4 py-3 font-medium w-12"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {filteredItems.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                            No action items found matching your filters.
                          </td>
                        </tr>
                      ) : (
                        filteredItems.map(item => {
                          const isExpanded = expandedItemId === item.id;
                          return (
                          <React.Fragment key={item.id}>
                            <tr 
                              className={`hover:bg-muted/30 transition-colors cursor-pointer ${item.status === 'Completed' ? 'opacity-60' : ''} ${item.isOverdue && item.status !== 'Completed' ? 'bg-red-50/30' : ''} ${isExpanded ? 'bg-muted/30 border-b-0' : ''}`}
                              onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
                            >
                              <td className="px-4 py-3">
                                <div className="flex items-start gap-3">
                                  <button onClick={(e) => { e.stopPropagation(); handleStatusChange(item.id, item.status === 'Completed' ? 'Not Started' : 'Completed'); }}>
                                    {item.status === 'Completed' ? <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5" /> : <Circle className="w-4 h-4 text-muted-foreground mt-0.5 hover:text-emerald-500 transition-colors" />}
                                  </button>
                                  <div>
                                    <div className="text-[10px] text-muted-foreground font-mono mb-0.5 tracking-wider">AI-00{item.id.replace('a', '')}</div>
                                    <div className="font-medium text-foreground">{item.description}</div>
                                    {item.dealAtRisk && item.status !== 'Completed' && (
                                      <div className="mt-1 flex items-center gap-1 text-[10px] text-amber-600 font-bold uppercase tracking-wider">
                                        <Flame className="w-3 h-3" /> Deal at Risk
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <div className="cursor-pointer hover:opacity-80 transition-opacity" onClick={(e) => e.stopPropagation()}>
                                      {renderStatusBadge(item.status)}
                                    </div>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="start">
                                    <DropdownMenuItem onClick={() => handleStatusChange(item.id, 'Not Started')}>Not Started</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleStatusChange(item.id, 'In Progress')}>In Progress</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleStatusChange(item.id, 'Blocked')}>Blocked</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleStatusChange(item.id, 'Completed')}>Completed</DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </td>
                              <td className="px-4 py-3">
                                {renderPriorityBadge(item.priority)}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <Avatar className="h-6 w-6">
                                    <AvatarImage src={`https://i.pravatar.cc/150?u=${item.owner}`} />
                                    <AvatarFallback className="text-[9px]">{item.owner.charAt(0)}</AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <p className="text-xs font-medium truncate max-w-[100px]">{item.owner}</p>
                                    <p className="text-[9px] text-muted-foreground uppercase">{item.ownerType}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className={`text-xs ${item.isOverdue && item.status !== 'Completed' ? 'text-red-600 font-bold' : ''}`}>
                                  {item.dueDate}
                                </div>
                                <div className="text-[10px] text-muted-foreground">{item.ageDays}d old</div>
                              </td>
                              <td className="px-4 py-3">
                                <p className="text-xs font-medium truncate max-w-[150px]">{item.meetingTitle}</p>
                                <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-0.5">
                                  <Badge variant="secondary" className="px-1 py-0 h-4 text-[8px] bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">{item.dealStage}</Badge>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </Button>
                              </td>
                            </tr>
                            {isExpanded && (
                              <tr className="bg-muted/10 border-b">
                                <td colSpan={7} className="px-4 py-4">
                                  <div className="animate-in slide-in-from-top-2">
                                    <div className="flex items-start gap-4">
                                      <div className="flex-shrink-0 min-w-[140px]">
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Source Context</p>
                                        <p className="text-sm font-semibold">{item.meetingTitle}</p>
                                        <p className="text-[11px] text-muted-foreground mt-0.5">{item.meetingExactDate} • {item.meetingTime}</p>
                                      </div>
                                      <div className="flex-1 bg-white dark:bg-card p-3 rounded-lg border shadow-sm relative">
                                        <Quote className="absolute top-3 left-3 w-4 h-4 text-indigo-300 opacity-50" />
                                        <div className="pl-6">
                                          <p className="text-xs text-indigo-900 dark:text-indigo-200 italic leading-relaxed">"{item.sourceQuote}"</p>
                                          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mt-1">— {item.speaker}</p>
                                        </div>
                                      </div>
                                      <div className="flex-shrink-0 flex gap-2">
                                        <Button variant="outline" className="justify-start text-xs h-9 bg-white dark:bg-card hover:bg-violet-50 hover:text-violet-600 transition-colors whitespace-nowrap">
                                          <Play className="w-3.5 h-3.5 mr-2 text-violet-500" />
                                          Play Audio ({item.recordingTimestamp})
                                        </Button>
                                        <Button variant="outline" className="justify-start text-xs h-9 bg-white dark:bg-card whitespace-nowrap">
                                          <ExternalLink className="w-3.5 h-3.5 mr-2 text-blue-500" />
                                          Full Summary
                                        </Button>
                                      </div>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}
          
        </div>
      </ScrollArea>
    </div>
  );
};

export default ActionItemsTab;
