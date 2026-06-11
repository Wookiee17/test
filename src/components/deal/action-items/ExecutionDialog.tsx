import React, { useState } from "react";
import { ActionItem } from "./types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowRight, Calendar, Mail, FileText, Database, Send, AlertTriangle } from "lucide-react";

interface ExecutionDialogProps {
  item: ActionItem | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (item: ActionItem, updatedMetadata: any) => void;
}

export const ExecutionDialog: React.FC<ExecutionDialogProps> = ({ item, isOpen, onClose, onConfirm }) => {
  const [isExecuting, setIsExecuting] = useState(false);
  const [editedData, setEditedData] = useState<any>({});

  // Reset edited data when item changes
  React.useEffect(() => {
    if (item) {
      setEditedData(item.metadata || {});
    }
  }, [item]);

  if (!item) return null;

  const handleConfirm = () => {
    setIsExecuting(true);
    // Simulate API delay
    setTimeout(() => {
      onConfirm(item, editedData);
      setIsExecuting(false);
      onClose();
    }, 1500);
  };

  const renderPreviewContent = () => {
    switch (item.type) {
      case 'send_email':
        return (
          <div className="space-y-4">
            <div className="bg-muted/50 p-4 rounded-lg border space-y-3">
              <div className="flex gap-2 items-center">
                <span className="text-xs font-medium text-muted-foreground w-12">To:</span>
                <span className="text-sm font-semibold">{editedData.recipient_email || item.contactName}</span>
              </div>
              <div className="flex gap-2 items-center">
                <span className="text-xs font-medium text-muted-foreground w-12">Subject:</span>
                <Input className="h-8 text-sm bg-background flex-1" defaultValue={`Follow-up: ${item.meetingTitle}`} />
              </div>
              <div className="pt-2">
                <Textarea 
                  className="min-h-[150px] text-sm font-serif bg-background resize-none" 
                  defaultValue={`Hi ${item.contactName.split(' ')[0]},\n\nGreat speaking with you today regarding ${item.companyName}'s goals.\n\nAs discussed, I have attached the revised pricing based on our conversation about volume discounts.\n\nBest,\nSaleslife Representative`}
                />
              </div>
            </div>
          </div>
        );

      case 'schedule_meeting':
        return (
          <div className="space-y-4">
            <div className="bg-muted/50 p-4 rounded-lg border space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Date & Time</label>
                  <Input type="datetime-local" className="h-8 text-sm bg-background" defaultValue={editedData.proposed_time || "2024-10-30T14:00"} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Duration</label>
                  <select className="flex h-8 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors">
                    <option>30 minutes</option>
                    <option selected>45 minutes</option>
                    <option>60 minutes</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Attendees</label>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="bg-background">{item.contactName}</Badge>
                  <Badge variant="secondary" className="bg-background">You</Badge>
                </div>
              </div>
            </div>
          </div>
        );

      case 'update_crm_field':
      case 'update_deal_stage':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-6 py-6 bg-muted/30 rounded-lg border">
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-1 uppercase font-bold tracking-wider">Current Stage</p>
                <Badge variant="outline" className="text-sm px-3 py-1 bg-background">{editedData.current_value || item.dealStage}</Badge>
              </div>
              <ArrowRight className="w-5 h-5 text-muted-foreground" />
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-1 uppercase font-bold tracking-wider text-emerald-600">New Stage</p>
                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-sm px-3 py-1">{editedData.proposed_value || 'Next Stage'}</Badge>
              </div>
            </div>
          </div>
        );

      case 'create_proposal':
      case 'create_document':
        if (editedData.template_id === 'tpl_roi_case') {
          return (
            <div className="space-y-4">
              <div className="bg-muted/30 p-4 rounded-lg border">
                 <h4 className="font-medium text-sm mb-3 flex items-center gap-2"><FileText className="w-4 h-4 text-purple-500" /> Generated ROI Business Case</h4>
                 <div className="bg-background border p-5 rounded-md text-xs space-y-4 font-serif max-h-72 overflow-y-auto shadow-inner leading-relaxed">
                   <h2 className="text-base font-bold text-center border-b pb-2 mb-4">Business Case: Saleslife Implementation at {item.companyName}</h2>
                   
                   <div className="grid grid-cols-2 gap-4 mb-4">
                     <div>
                       <p className="text-muted-foreground uppercase text-[10px] font-sans font-bold tracking-wider">Prepared For</p>
                       <p className="font-medium">Chief Financial Officer, {item.companyName}</p>
                     </div>
                     <div>
                       <p className="text-muted-foreground uppercase text-[10px] font-sans font-bold tracking-wider">Prepared By</p>
                       <p className="font-medium">{item.contactName} & Saleslife Team</p>
                     </div>
                   </div>

                   <h3 className="font-bold text-sm">1. Executive Summary</h3>
                   <p>{item.companyName} is currently evaluating Saleslife to standardize sales execution and reduce administrative burden. By implementing Saleslife's automated action engine and deal intelligence, we project a 15% increase in sales velocity and a 12% improvement in overall win rates across the enterprise segment.</p>
                   
                   <h3 className="font-bold text-sm mt-4">2. Financial Impact (3-Year Horizon)</h3>
                   <ul className="list-disc pl-5 space-y-1">
                     <li><strong>Total Investment:</strong> $124,000 (Year 1 License + Services)</li>
                     <li><strong>Projected Revenue Lift:</strong> $1.2M annually (based on current pipeline coverage)</li>
                     <li><strong>Rep Time Saved:</strong> ~4.2 hours per rep/week in administrative tasks</li>
                     <li className="text-amber-600 bg-amber-50 inline-block px-1 rounded"><strong>Payback Period:</strong> [MANUAL INPUT REQUIRED] months</li>
                     <li><strong>Estimated ROI:</strong> 285%</li>
                   </ul>

                   <h3 className="font-bold text-sm mt-4">3. Strategic Alignment</h3>
                   <p>This initiative directly aligns with the Q4 mandate to improve operational efficiency and predictably scale revenue without proportionally increasing headcount.</p>
                 </div>
              </div>
            </div>
          );
        }

        return (
          <div className="space-y-4">
            <div className="bg-muted/30 p-4 rounded-lg border flex items-start gap-4">
              <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-medium text-sm">Document Generation Template</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  Will pre-populate with: Deal Name, Amount, Company ({item.companyName}), Contact ({item.contactName}).
                </p>
              </div>
            </div>
          </div>
        );

      case 'link_battle_card':
        return (
          <div className="space-y-4">
            <div className="bg-muted/30 p-4 rounded-lg border">
              <h4 className="font-semibold text-sm mb-2 text-indigo-700 flex items-center gap-2">
                Match Found: {editedData.competitor_name || 'Competitor'}
              </h4>
              <div className="bg-background p-3 rounded border text-sm space-y-2">
                <p className="font-medium text-xs text-muted-foreground uppercase">Why we win</p>
                <p>Our platform offers native bi-directional sync, whereas {editedData.competitor_name || 'they'} rely on third-party middleware resulting in delayed data updates.</p>
              </div>
            </div>
          </div>
        );

      case 'advance_playbook':
        const questions = editedData.playbook_questions || [];
        return (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground mb-2">Review answers extracted from the meeting summary:</p>
            {questions.map((q: any, i: number) => (
              <div key={i} className="flex items-start gap-3 bg-muted/30 p-3 rounded-lg border">
                <Checkbox id={`q-${i}`} defaultChecked={q.checked} className="mt-1" />
                <div className="flex-1 space-y-1.5">
                  <label htmlFor={`q-${i}`} className="text-sm font-medium leading-none cursor-pointer">
                    {q.question}
                  </label>
                  <Input defaultValue={q.proposed_answer} className="h-8 text-xs bg-background" />
                </div>
              </div>
            ))}
          </div>
        );

      case 'recalculate_deal_health':
        return (
          <div className="space-y-4 text-center py-6 bg-muted/30 rounded-lg border">
            <Database className="w-10 h-10 text-indigo-400 mx-auto mb-3" />
            <p className="text-sm font-medium">Triggering Deal Intelligence Engine</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-[250px] mx-auto">
              This will re-evaluate the deal health score using the latest meeting summary and CRM updates.
            </p>
          </div>
        );

      default:
        return <p className="text-sm text-muted-foreground">Are you sure you want to execute this action?</p>;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isExecuting && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Confirm Execution
          </DialogTitle>
          <DialogDescription>
            {item.description}
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          {renderPreviewContent()}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isExecuting}>Cancel</Button>
          <Button onClick={handleConfirm} disabled={isExecuting} className="bg-teams-accent hover:bg-teams-accent-hover text-white">
            {isExecuting ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Executing...
              </>
            ) : (
              <>Confirm & Execute</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
