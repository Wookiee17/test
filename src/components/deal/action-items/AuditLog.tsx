import React from "react";
import { CheckCircle2, XCircle, Clock, User, FileText, Send, Calendar, RefreshCcw, Database } from "lucide-react";
import { AuditLogEntry } from "./types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

interface AuditLogProps {
  logs: AuditLogEntry[];
}

export const AuditLog: React.FC<AuditLogProps> = ({ logs }) => {
  if (logs.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground text-sm border rounded-lg mt-6">
        No execution history yet.
      </div>
    );
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'send_email': return <Send className="w-4 h-4 text-blue-500" />;
      case 'schedule_meeting': return <Calendar className="w-4 h-4 text-emerald-500" />;
      case 'update_deal_stage':
      case 'update_crm_field': return <Database className="w-4 h-4 text-orange-500" />;
      case 'create_proposal':
      case 'create_document': return <FileText className="w-4 h-4 text-purple-500" />;
      case 'recalculate_deal_health': return <RefreshCcw className="w-4 h-4 text-indigo-500" />;
      default: return <CheckCircle2 className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="mt-8">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Clock className="w-5 h-5" /> Execution History
      </h3>
      <div className="border rounded-xl bg-background overflow-hidden">
        <ScrollArea className="max-h-[300px]">
          <div className="divide-y">
            {logs.map((log) => (
              <div key={log.id} className="p-3 flex items-start gap-4 hover:bg-muted/30 transition-colors">
                <div className="mt-1 flex-shrink-0">
                  {getIcon(log.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium text-foreground">{log.actionDescription}</p>
                    {log.result === 'Success' && <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">Success</Badge>}
                    {log.result === 'Failed' && <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-[10px]">Failed</Badge>}
                    {log.result === 'Manual' && <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-200 text-[10px]">Manual</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground">{log.outputMessage}</p>
                  <div className="flex items-center gap-2 mt-2 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><User className="w-3 h-3" /> {log.user}</span>
                    <span>•</span>
                    <span>{log.timestamp}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
