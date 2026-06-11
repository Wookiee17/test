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
  Play,
  PlayCircle,
  AlertTriangle,
  Info,
  RefreshCcw
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import ActionItemsAnalytics from "./ActionItemsAnalytics";

import { ActionItem, AuditLogEntry } from "./types";
import { SEED_ACTION_ITEMS } from "./seedData";
import { AuditLog } from "./AuditLog";
import { MissingInfoForm } from "./MissingInfoForm";
import { ExecutionDialog } from "./ExecutionDialog";

interface ActionItemsTabProps {
  deal?: any;
  availablePeople?: any[];
}

const ActionItemsTab: React.FC<ActionItemsTabProps> = ({ deal, availablePeople }) => {
  const [items, setItems] = useState<ActionItem[]>(SEED_ACTION_ITEMS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [activeView, setActiveView] = useState<"list" | "analytics">("list");
  const [grouping, setGrouping] = useState<"flat" | "meeting">("flat");
  const [searchQuery, setSearchQuery] = useState("");
  const [hideCompleted, setHideCompleted] = useState(false);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<string | null>(null);

  // Execution & Missing Info States
  const [executingItem, setExecutingItem] = useState<ActionItem | null>(null);
  const [missingInfoItemId, setMissingInfoItemId] = useState<string | null>(null);

  const handleStatusChange = (id: string, newStatus: ActionItem['status']) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, status: newStatus } : item));
    
    // Log manual completion
    if (newStatus === 'Completed') {
      const item = items.find(i => i.id === id);
      if (item) {
        addAuditLog(item, 'Manual', `Manually marked as completed.`);
      }
    }
  };

  const addAuditLog = (item: ActionItem, result: AuditLogEntry['result'], outputMessage: string) => {
    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      actionItemId: item.id,
      actionDescription: item.description,
      type: item.type,
      user: 'You',
      timestamp: new Date().toLocaleString(),
      result,
      outputMessage
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const handleExecuteClick = (item: ActionItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setExecutingItem(item);
  };

  const handleExecuteConfirm = (item: ActionItem, updatedMetadata: any) => {
    // Update item status to completed
    setItems(prev => prev.map(i => i.id === item.id ? { 
      ...i, 
      status: 'Completed',
      metadata: updatedMetadata
    } : i));
    
    // Add audit log
    let outputMessage = 'Successfully executed action.';
    if (item.type === 'send_email') outputMessage = `Email sent to ${updatedMetadata.recipient_email || item.contactName}.`;
    if (item.type === 'schedule_meeting') outputMessage = `Meeting scheduled for ${updatedMetadata.proposed_time || 'selected time'}.`;
    if (item.type === 'update_deal_stage') outputMessage = `Deal stage updated to ${updatedMetadata.proposed_value}.`;
    if (item.type === 'create_document') outputMessage = `Document generated successfully.`;
    if (item.type === 'link_battle_card') outputMessage = `Battle card linked for ${updatedMetadata.competitor_name}.`;
    if (item.type === 'advance_playbook') outputMessage = `Playbook questions advanced based on meeting context.`;
    if (item.type === 'recalculate_deal_health') outputMessage = `Deal health recalculated successfully. Score improved by +12.`;
    
    addAuditLog(item, 'Success', outputMessage);
  };

  const handleMissingInfoClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setMissingInfoItemId(id === missingInfoItemId ? null : id);
  };

  const handleMissingInfoSave = (id: string, updatedMetadata: any) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        // If no missing fields left, move to Ready to Execute
        const newStatus = updatedMetadata.missing_fields && updatedMetadata.missing_fields.length > 0 
          ? 'Awaiting Info' 
          : 'Ready to Execute';
        return { ...item, metadata: updatedMetadata, status: newStatus };
      }
      return item;
    }));
    setMissingInfoItemId(null);
  };

  // Sort: Failed -> Awaiting Info -> Pending -> Completed
  const sortOrder: Record<ActionItem['status'], number> = {
    'Failed': 0,
    'Awaiting Info': 1,
    'Ready to Execute': 2,
    'Pending': 3,
    'Completed': 4
  };

  const filteredItems = items
    .filter(item => {
      if (hideCompleted && item.status === "Completed") return false;
      if (priorityFilter && item.priority !== priorityFilter) return false;
      if (searchQuery && !item.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => sortOrder[a.status] - sortOrder[b.status]);

  const overdueCount = items.filter(i => i.isOverdue && i.status !== "Completed").length;
  const openCount = items.filter(i => i.status !== "Completed").length;
  const dueSoonCount = items.filter(i => i.dueDate === "Today" && i.status !== "Completed").length;

  const renderStatusBadge = (status: ActionItem['status']) => {
    switch(status) {
      case 'Completed': return <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] uppercase">Completed</Badge>;
      case 'Ready to Execute': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] uppercase">Ready to Execute</Badge>;
      case 'Awaiting Info': return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 text-[10px] uppercase">Awaiting Info</Badge>;
      case 'Failed': return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-[10px] uppercase">Failed</Badge>;
      default: return <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200 text-[10px] uppercase">Pending</Badge>;
    }
  };

  const renderPriorityBadge = (priority: string) => {
    switch(priority) {
      case 'High': return <span className="text-red-500 text-[10px] font-bold uppercase">High</span>;
      case 'Medium': return <span className="text-amber-500 text-[10px] font-bold uppercase">Med</span>;
      default: return <span className="text-slate-500 text-[10px] font-bold uppercase">Low</span>;
    }
  };

  const renderActionButtons = (item: ActionItem) => {
    if (item.status === 'Completed') return null;

    if (item.status === 'Failed') {
      return (
        <Button size="sm" variant="outline" className="h-7 text-xs border-red-200 text-red-600 hover:bg-red-50" onClick={(e) => handleExecuteClick(item, e)}>
          <RefreshCcw className="w-3 h-3 mr-1" /> Retry
        </Button>
      );
    }

    if (item.status === 'Awaiting Info') {
      return (
        <Button size="sm" variant="outline" className="h-7 text-xs border-orange-200 text-orange-600 hover:bg-orange-50" onClick={(e) => handleMissingInfoClick(item.id, e)}>
          <Info className="w-3 h-3 mr-1" /> Add Missing Info
        </Button>
      );
    }

    if (item.type === 'manual') {
      return (
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={(e) => { e.stopPropagation(); handleStatusChange(item.id, 'Completed'); }}>
          <CheckCircle2 className="w-3 h-3 mr-1" /> Mark Complete
        </Button>
      );
    }

    if (item.status === 'Ready to Execute' || item.status === 'Pending') {
      return (
        <Button size="sm" className="h-7 text-xs bg-teams-accent hover:bg-teams-accent-hover text-white" onClick={(e) => handleExecuteClick(item, e)}>
          <PlayCircle className="w-3 h-3 mr-1" /> Execute
        </Button>
      );
    }

    return null;
  };

  const completedCount = items.filter(i => i.status === 'Completed').length;

  return (
    <div className="flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/10">
      
      {/* Simulation Mode Banner */}
      <div className="bg-indigo-50/80 dark:bg-indigo-900/30 border-b border-indigo-100 dark:border-indigo-800 p-2 flex justify-center items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-indigo-500" />
        <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
          Simulation Mode Active — Execution actions will mock API responses and log locally. No real external actions will be taken.
        </span>
      </div>

      {/* Header & Summary Banner */}
      <div className="p-3 border-b bg-background flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight">Action Items</h2>
          </div>
          {activeView === 'list' && (
            <div className="flex items-center gap-4 pl-4 border-l">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-full">
                  <ListTodo className="w-3.5 h-3.5 text-indigo-500" />
                </div>
                <div>
                  <p className="text-[10px] font-medium text-muted-foreground leading-tight">Open</p>
                  <p className="text-sm font-bold leading-tight">{openCount}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-red-50 dark:bg-red-900/20 rounded-full">
                  <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                </div>
                <div>
                  <p className="text-[10px] font-medium text-red-600 dark:text-red-400 leading-tight">Overdue</p>
                  <p className="text-sm font-bold text-red-600 dark:text-red-400 leading-tight">{overdueCount}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-amber-50 dark:bg-amber-900/20 rounded-full">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                </div>
                <div>
                  <p className="text-[10px] font-medium text-amber-600 dark:text-amber-400 leading-tight">Due Soon</p>
                  <p className="text-sm font-bold text-amber-600 dark:text-amber-400 leading-tight">{dueSoonCount}</p>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center p-0.5 bg-muted rounded-lg w-fit">
          <Button 
            variant={activeView === 'list' ? 'secondary' : 'ghost'} 
            size="sm" 
            className="h-7 text-xs px-3"
            onClick={() => setActiveView('list')}
          >
            <ListTodo className="w-3.5 h-3.5 mr-1.5" /> Engine
          </Button>
          <Button 
            variant={activeView === 'analytics' ? 'secondary' : 'ghost'} 
            size="sm" 
            className="h-7 text-xs px-3"
            onClick={() => setActiveView('analytics')}
          >
            <BarChart2 className="w-3.5 h-3.5 mr-1.5" /> Analytics
          </Button>
        </div>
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
                    {hideCompleted ? `Show Completed (${completedCount})` : `Hide Completed`}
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
              <div className="bg-background rounded-xl border shadow-sm overflow-hidden pb-8">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted/50 text-xs uppercase text-muted-foreground font-semibold border-b">
                      <tr>
                        <th className="px-4 py-3 font-medium">Action</th>
                        <th className="px-4 py-3 font-medium w-32">Status</th>
                        <th className="px-4 py-3 font-medium w-24">Priority</th>
                        <th className="px-4 py-3 font-medium w-32">Due Date</th>
                        <th className="px-4 py-3 font-medium w-48">Context</th>
                        <th className="px-4 py-3 font-medium w-36 text-right">Execution</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {filteredItems.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                            No action items found matching your filters.
                          </td>
                        </tr>
                      ) : (
                        filteredItems.map(item => {
                          const isExpanded = expandedItemId === item.id;
                          return (
                          <React.Fragment key={item.id}>
                            <tr 
                              className={`hover:bg-muted/30 transition-colors cursor-pointer ${item.status === 'Completed' ? 'opacity-60 bg-slate-50/50' : ''} ${item.isOverdue && item.status !== 'Completed' ? 'bg-red-50/30' : ''} ${isExpanded ? 'bg-muted/30 border-b-0' : ''}`}
                              onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
                            >
                              <td className="px-4 py-3">
                                <div className="flex items-start gap-3">
                                  <div>
                                    <div className="text-[10px] text-muted-foreground font-mono mb-0.5 tracking-wider">AI-00{item.id.replace('a', '')} • {item.type.replace(/_/g, ' ').toUpperCase()}</div>
                                    <div className={`font-medium text-foreground ${item.status === 'Completed' ? 'line-through text-muted-foreground' : ''}`}>{item.description}</div>
                                    {item.dealAtRisk && item.status !== 'Completed' && (
                                      <div className="mt-1 flex items-center gap-1 text-[10px] text-amber-600 font-bold uppercase tracking-wider">
                                        <Flame className="w-3 h-3" /> Deal at Risk
                                      </div>
                                    )}
                                    {missingInfoItemId === item.id && (
                                      <div onClick={(e) => e.stopPropagation()}>
                                        <MissingInfoForm 
                                          item={item} 
                                          onSave={handleMissingInfoSave} 
                                          onCancel={() => setMissingInfoItemId(null)} 
                                        />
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
                                    <DropdownMenuItem onClick={() => handleStatusChange(item.id, 'Pending')}>Pending</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleStatusChange(item.id, 'Ready to Execute')}>Ready to Execute</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleStatusChange(item.id, 'Awaiting Info')}>Awaiting Info</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleStatusChange(item.id, 'Completed')}>Completed</DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </td>
                              <td className="px-4 py-3">
                                {renderPriorityBadge(item.priority)}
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
                                {renderActionButtons(item)}
                              </td>
                            </tr>
                            {isExpanded && (
                              <tr className="bg-muted/10 border-b">
                                <td colSpan={6} className="px-4 py-4">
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
                                          <p className="text-xs text-indigo-900 dark:text-indigo-200 italic leading-relaxed">"{item.sourceQuote || 'No source quote recorded.'}"</p>
                                          {item.speaker && <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mt-1">— {item.speaker}</p>}
                                        </div>
                                      </div>
                                      <div className="flex-shrink-0 flex gap-2">
                                        <Button variant="outline" className="justify-start text-xs h-9 bg-white dark:bg-card hover:bg-violet-50 hover:text-violet-600 transition-colors whitespace-nowrap">
                                          <Play className="w-3.5 h-3.5 mr-2 text-violet-500" />
                                          Play Audio ({item.recordingTimestamp || '00:00'})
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
                
                {/* Audit Log */}
                <div className="px-6 border-t mt-4">
                  <AuditLog logs={auditLogs} />
                </div>
              </div>

            </div>
          )}
          
        </div>
      </ScrollArea>

      <ExecutionDialog 
        item={executingItem} 
        isOpen={!!executingItem} 
        onClose={() => setExecutingItem(null)} 
        onConfirm={handleExecuteConfirm} 
      />
    </div>
  );
};

export default ActionItemsTab;
