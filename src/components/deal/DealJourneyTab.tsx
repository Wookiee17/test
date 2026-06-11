import React, { useState } from "react";
import { 
  ChevronDown, 
  ChevronRight, 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle, 
  PlayCircle, 
  Info, 
  RefreshCcw,
  Flag,
  ArrowRight,
  User,
  Plus,
  Calendar
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { JOURNEY_STAGES } from "./journey/seedData";
import { DealJourneyStage, JourneyActivity } from "./journey/types";
import { ExecutionDialog } from "./action-items/ExecutionDialog";
import { ActionItem, ActionItemStatus, ActionItemPriority } from "./action-items/types";

interface DealJourneyTabProps {
  deal?: any;
  availablePeople?: any[];
  isCompact?: boolean;
}

const DealJourneyTab: React.FC<DealJourneyTabProps> = ({ deal, availablePeople = [], isCompact = false }) => {
  const [stages, setStages] = useState<DealJourneyStage[]>(JOURNEY_STAGES);
  const [executingActivity, setExecutingActivity] = useState<JourneyActivity | null>(null);
  const [isCustomOwnerDialogOpen, setIsCustomOwnerDialogOpen] = useState(false);
  const [customOwnerName, setCustomOwnerName] = useState("");
  const [pendingOwnerChange, setPendingOwnerChange] = useState<{ stageId: string, activityId: string } | null>(null);

  const handleStatusChange = (stageId: string, activityId: string, newStatus: ActionItemStatus) => {
    setStages(prev => prev.map(stage => {
      if (stage.id === stageId) {
        return {
          ...stage,
          activities: stage.activities.map(act => 
            act.id === activityId ? { ...act, status: newStatus } : act
          )
        };
      }
      return stage;
    }));
  };

  const handlePriorityChange = (stageId: string, activityId: string, newPriority: ActionItemPriority) => {
    setStages(prev => prev.map(stage => {
      if (stage.id === stageId) {
        return {
          ...stage,
          activities: stage.activities.map(act => 
            act.id === activityId ? { ...act, priority: newPriority } : act
          )
        };
      }
      return stage;
    }));
  };

  const handleDueDateChange = (stageId: string, activityId: string, newDate: string) => {
    setStages(prev => prev.map(stage => {
      if (stage.id === stageId) {
        return {
          ...stage,
          activities: stage.activities.map(act => 
            act.id === activityId ? { ...act, dueDate: newDate } : act
          )
        };
      }
      return stage;
    }));
  };

  const handleOwnerChange = (stageId: string, activityId: string, newOwner: string) => {
    if (newOwner === "CUSTOM_OWNER") {
      setPendingOwnerChange({ stageId, activityId });
      setIsCustomOwnerDialogOpen(true);
      return;
    }

    setStages(prev => prev.map(stage => {
      if (stage.id === stageId) {
        return {
          ...stage,
          activities: stage.activities.map(act => 
            act.id === activityId ? { ...act, owner: newOwner } : act
          )
        };
      }
      return stage;
    }));
  };

  const handleCustomOwnerConfirm = () => {
    if (pendingOwnerChange && customOwnerName) {
      handleOwnerChange(pendingOwnerChange.stageId, pendingOwnerChange.activityId, customOwnerName);
    }
    setIsCustomOwnerDialogOpen(false);
    setCustomOwnerName("");
    setPendingOwnerChange(null);
  };

  const handleExecuteClick = (activity: JourneyActivity, e: React.MouseEvent) => {
    e.stopPropagation();
    setExecutingActivity(activity);
  };

  const handleExecuteConfirm = (item: ActionItem, updatedMetadata: any) => {
    setStages(prev => prev.map(stage => ({
      ...stage,
      activities: stage.activities.map(act => 
        act.id === item.id ? { ...act, status: 'Completed', metadata: updatedMetadata } : act
      )
    })));
    setExecutingActivity(null);
  };

  const renderStatusBadge = (stageId: string, activity: JourneyActivity) => {
    const status = activity.status;
    const badge = (() => {
      switch(status) {
        case 'Completed': return <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] uppercase">Completed</Badge>;
        case 'Ready to Execute': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] uppercase">Ready to Execute</Badge>;
        case 'Awaiting Info': return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 text-[10px] uppercase">Awaiting Info</Badge>;
        case 'Failed': return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-[10px] uppercase">Failed</Badge>;
        default: return <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200 text-[10px] uppercase">Pending</Badge>;
      }
    })();

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div className="cursor-pointer hover:opacity-80 transition-opacity">
            {badge}
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center">
          <DropdownMenuItem onClick={() => handleStatusChange(stageId, activity.id, 'Pending')}>Pending</DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleStatusChange(stageId, activity.id, 'Ready to Execute')}>Ready to Execute</DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleStatusChange(stageId, activity.id, 'Awaiting Info')}>Awaiting Info</DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleStatusChange(stageId, activity.id, 'Completed')}>Completed</DropdownMenuItem>
          <DropdownMenuItem onClick={() => handleStatusChange(stageId, activity.id, 'Failed')}>Failed</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const renderPriorityBadge = (stageId: string, activity: JourneyActivity) => {
    const priority = activity.priority;
    const badge = (() => {
      switch(priority) {
        case 'High': return <span className="text-red-500 text-[10px] font-bold uppercase tracking-wider">High</span>;
        case 'Medium': return <span className="text-amber-500 text-[10px] font-bold uppercase tracking-wider">Med</span>;
        default: return <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Low</span>;
      }
    })();

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div className="cursor-pointer hover:opacity-80 transition-opacity">
            {badge}
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center">
          <DropdownMenuItem onClick={() => handlePriorityChange(stageId, activity.id, 'High')}>High</DropdownMenuItem>
          <DropdownMenuItem onClick={() => handlePriorityChange(stageId, activity.id, 'Medium')}>Medium</DropdownMenuItem>
          <DropdownMenuItem onClick={() => handlePriorityChange(stageId, activity.id, 'Low')}>Low</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const renderOwnerBadge = (stageId: string, activity: JourneyActivity) => {
    const owner = activity.owner || "Unassigned";
    
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div className="flex items-center justify-center gap-1.5 cursor-pointer hover:bg-muted/50 px-2 py-1 rounded transition-colors">
            <User className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs font-medium truncate max-w-[80px]">{owner}</span>
          </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="w-48">
          <DropdownMenuItem onClick={() => handleOwnerChange(stageId, activity.id, 'Me')}>
            <span className="font-semibold">Me</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {availablePeople.length > 0 && (
            <>
              <p className="px-2 py-1.5 text-[10px] font-bold uppercase text-muted-foreground">Company Contacts</p>
              {availablePeople.slice(0, 5).map((person, idx) => (
                <DropdownMenuItem key={idx} onClick={() => handleOwnerChange(stageId, activity.id, person.name || person.email)}>
                  {person.name || person.email}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem onClick={() => handleOwnerChange(stageId, activity.id, 'CUSTOM_OWNER')}>
            <Plus className="w-3 h-3 mr-2" /> Add Custom Name
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const renderActionButtons = (stageId: string, activity: JourneyActivity) => {
    if (activity.status === 'Completed') return <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />;

    if (activity.status === 'Failed') {
      return (
        <Button size="sm" variant="outline" className="h-7 text-xs border-red-200 text-red-600 hover:bg-red-50" onClick={(e) => handleExecuteClick(activity, e)}>
          <RefreshCcw className="w-3 h-3 mr-1" /> Retry
        </Button>
      );
    }

    if (activity.status === 'Awaiting Info') {
      return (
        <Button size="sm" variant="outline" className="h-7 text-xs border-orange-200 text-orange-600 hover:bg-orange-50">
          <Info className="w-3 h-3 mr-1" /> Add Info
        </Button>
      );
    }

    if (activity.type === 'manual') {
      return (
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={(e) => { e.stopPropagation(); handleStatusChange(stageId, activity.id, 'Completed'); }}>
          <CheckCircle2 className="w-3 h-3 mr-1" /> Complete
        </Button>
      );
    }

    return (
      <Button size="sm" className="h-7 text-xs bg-teams-accent hover:bg-teams-accent-hover text-white" onClick={(e) => handleExecuteClick(activity, e)}>
        <PlayCircle className="w-3 h-3 mr-1" /> Execute
      </Button>
    );
  };

  return (
    <div className={`flex flex-col h-full ${isCompact ? 'bg-transparent' : 'bg-slate-50/50 dark:bg-slate-900/10'}`}>
      {!isCompact && (
        <div className="bg-indigo-50/80 dark:bg-indigo-900/30 border-b border-indigo-100 dark:border-indigo-800 p-2 flex justify-center items-center gap-2">
          <Flag className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
            Deal Journey Tracker — Track stages, activities, and owners to drive the deal forward.
          </span>
        </div>
      )}

      <ScrollArea className={`flex-1 ${isCompact ? 'p-0' : 'p-4 md:p-6'}`}>
        <div className={`${isCompact ? 'max-w-none' : 'max-w-6xl mx-auto'} space-y-6`}>
          {!isCompact && (
            <div className="flex justify-between items-end mb-2">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Deal Journey</h2>
                <p className="text-sm text-muted-foreground mt-1">Manage activities and assign owners across each stage of the deal.</p>
              </div>
              <div className="flex gap-2">
                 <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                   {stages.filter(s => s.status === 'completed').length} Stages Done
                 </Badge>
                 <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                   Current: {stages.find(s => s.status === 'current')?.name}
                 </Badge>
              </div>
            </div>
          )}

          <Accordion type="multiple" defaultValue={["stage-3"]} className={isCompact ? "space-y-2" : "space-y-4"}>
            {stages.map((stage) => (
              <AccordionItem key={stage.id} value={stage.id} className={`border rounded-xl bg-background shadow-sm overflow-hidden border-slate-200 dark:border-slate-800 ${isCompact ? 'rounded-lg' : ''}`}>
                <AccordionTrigger className={`${isCompact ? 'px-3 py-2' : 'px-4 py-3'} hover:no-underline hover:bg-muted/30 transition-colors`}>
                  <div className="flex items-center gap-4 w-full text-left">
                    <div className={`${isCompact ? 'w-6 h-6' : 'w-8 h-8'} rounded-full flex items-center justify-center shrink-0 ${
                      stage.status === 'completed' ? 'bg-emerald-100 text-emerald-600' :
                      stage.status === 'current' ? 'bg-blue-100 text-blue-600 animate-pulse' :
                      'bg-slate-100 text-slate-400'
                    }`}>
                      {stage.status === 'completed' ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className={`font-bold ${isCompact ? 'text-sm' : 'text-base'}`}>{stage.name}</h3>
                        {stage.status === 'current' && <Badge className={`bg-blue-600 text-white ${isCompact ? 'text-[8px] h-3 px-1' : 'text-[10px] h-4'}`}>Active</Badge>}
                      </div>
                      <p className={`${isCompact ? 'text-[10px]' : 'text-xs'} text-muted-foreground font-normal mt-0.5`}>{stage.description}</p>
                    </div>
                    <div className={`mr-4 ${isCompact ? 'text-[10px]' : 'text-xs'} font-medium text-muted-foreground`}>
                      {stage.activities.filter(a => a.status === 'Completed').length}/{stage.activities.length} Tasks
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-0 pb-0 border-t">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className={`bg-muted/30 ${isCompact ? 'text-[9px]' : 'text-[10px]'} uppercase text-muted-foreground font-semibold border-b`}>
                        <tr>
                          <th className={`${isCompact ? 'px-3 py-1.5' : 'px-4 py-2'} font-medium`}>Activity</th>
                          <th className={`${isCompact ? 'px-2 py-1.5 w-24' : 'px-4 py-2 w-32'} font-medium text-center`}>Status</th>
                          <th className={`${isCompact ? 'px-2 py-1.5 w-20' : 'px-4 py-2 w-24'} font-medium text-center`}>Priority</th>
                          <th className={`${isCompact ? 'px-2 py-1.5 w-24' : 'px-4 py-2 w-32'} font-medium text-center`}>Due Date</th>
                          <th className={`${isCompact ? 'px-2 py-1.5 w-28' : 'px-4 py-2 w-32'} font-medium text-center`}>Owner</th>
                          <th className={`${isCompact ? 'px-3 py-1.5 w-28' : 'px-4 py-2 w-32'} font-medium text-right`}>Execution</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {stage.activities.map((activity) => (
                          <tr key={activity.id} className={`hover:bg-muted/20 transition-colors ${activity.status === 'Completed' ? 'bg-slate-50/30 opacity-75' : ''}`}>
                            <td className={isCompact ? 'px-3 py-2' : 'px-4 py-3'}>
                              <div className="flex flex-col">
                                <span className={`${isCompact ? 'text-xs' : 'text-sm'} font-medium ${activity.status === 'Completed' ? 'line-through text-muted-foreground' : ''}`}>
                                  {activity.description}
                                </span>
                                {activity.contactName && (
                                  <span className={`${isCompact ? 'text-[9px]' : 'text-[10px]'} text-muted-foreground flex items-center mt-0.5`}>
                                    <ArrowRight className="w-2.5 h-2.5 mr-1" /> {activity.contactName}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className={`${isCompact ? 'px-2 py-2' : 'px-4 py-3'} text-center`}>
                              {renderStatusBadge(stage.id, activity)}
                            </td>
                            <td className={`${isCompact ? 'px-2 py-2' : 'px-4 py-3'} text-center`}>
                              {renderPriorityBadge(stage.id, activity)}
                            </td>
                            <td className={`${isCompact ? 'px-2 py-2' : 'px-4 py-3'} text-center`}>
                              <div className="flex items-center justify-center gap-1 group">
                                <input 
                                  type="date" 
                                  className={`bg-transparent ${isCompact ? 'text-[10px]' : 'text-[11px]'} border-none focus:ring-0 cursor-pointer ${activity.isOverdue && activity.status !== 'Completed' ? 'text-red-600 font-bold' : 'text-muted-foreground'}`}
                                  value={activity.dueDate}
                                  onChange={(e) => handleDueDateChange(stage.id, activity.id, e.target.value)}
                                />
                              </div>
                            </td>
                            <td className={`${isCompact ? 'px-2 py-2' : 'px-4 py-3'} text-center`}>
                              {renderOwnerBadge(stage.id, activity)}
                            </td>
                            <td className={`${isCompact ? 'px-3 py-2' : 'px-4 py-3'} text-right`}>
                              {renderActionButtons(stage.id, activity)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </ScrollArea>

      {/* Execution Dialog */}
      {executingActivity && (
        <ExecutionDialog 
          item={{
            ...executingActivity,
            owner: executingActivity.owner || "You",
            ownerType: "Internal",
            meetingTitle: "Journey Activity",
            meetingDate: "Today",
            meetingExactDate: new Date().toLocaleDateString(),
            meetingTime: "Now",
            contactName: executingActivity.contactName || "Contact",
            companyName: deal?.name || "Company",
            dealStage: stages.find(s => s.activities.some(a => a.id === executingActivity.id))?.name || "Journey",
            createdDate: new Date().toISOString(),
            ageDays: 0,
            dealAtRisk: false,
            metadata: executingActivity.metadata || {}
          } as ActionItem}
          isOpen={!!executingActivity} 
          onClose={() => setExecutingActivity(null)} 
          onConfirm={handleExecuteConfirm} 
        />
      )}

      {/* Custom Owner Dialog */}
      <Dialog open={isCustomOwnerDialogOpen} onOpenChange={setIsCustomOwnerDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Custom Owner</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input 
              placeholder="Enter owner name..." 
              value={customOwnerName} 
              onChange={(e) => setCustomOwnerName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCustomOwnerConfirm()}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCustomOwnerDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCustomOwnerConfirm}>Save Owner</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DealJourneyTab;
