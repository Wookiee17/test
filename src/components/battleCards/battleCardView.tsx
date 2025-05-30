import { useRef, useEffect } from "react";
import { BattleCardModel } from "@/types";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/utils/analytics";
import { Shield, RefreshCw, FileText, ArrowLeft } from "lucide-react";

interface BattleCardViewProps {
  selectedBattleCard: BattleCardModel | null;
  className?: string;
}

// Battle Card Header component
function BattleCardHeader({ title }: { title: string }) {
  // Utility function to convert text to title case
  const toTitleCase = (text: string): string => {
    return text
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  return (
    <div className="h-40 border-b border-teams-divider px-4 flex items-center justify-between bg-teams">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-teams-icon-hover flex items-center justify-center rounded-md">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <div className="flex items-center gap-2">
          <h2 className="font-semibold">{toTitleCase(title)}</h2>
        </div>
      </div>
      {/* <div className="flex items-center gap-2">
        <button 
          className="flex items-center justify-center h-8 w-8 rounded-md hover:bg-teams-hover teams-transition"
          title="Refresh"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div> */}
    </div>
  );
}

export function BattleCardView({
  selectedBattleCard,
  className,
}: BattleCardViewProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedBattleCard && contentRef.current) {
      contentRef.current.scrollIntoView({ behavior: "smooth" });
      
      // Track battle card view
      trackEvent('battle_card_detail_viewed', {
        battle_card_id: selectedBattleCard.id,
        competitor_name: selectedBattleCard.compititorName,
        competitor_domain: selectedBattleCard.compititorDomain,
        templates_count: selectedBattleCard.templateContentReturnModels?.length || 0,
        timestamp: new Date().toISOString()
      });
    }
  }, [selectedBattleCard]);

  if (!selectedBattleCard) {
    return (
      <div className={cn("flex-1 flex flex-col", className)}>
        {/* <BattleCardHeader title="Battle Cards" /> */}
        <div className="p-8 flex-1 flex flex-col items-center justify-center">
          <div className="bg-teams-card border border-teams-divider rounded-xl p-8 max-w-md w-full flex flex-col items-center text-center shadow-sm">
            <div className="w-16 h-16 bg-teams-primary/10 rounded-full flex items-center justify-center mb-6">
              <FileText className="w-8 h-8 text-teams-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No Battle Card Selected</h3>
            <p className="text-muted-foreground mb-6">Please select a battle card from the list to view detailed information about competitors.</p>
            <div className="flex items-center text-teams-primary text-sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              <span>Select from the list on the left</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex-1 flex flex-col", className)}>
      <BattleCardHeader title={selectedBattleCard.compititorName} />
      <div className="p-8 overflow-y-auto">
        <div ref={contentRef}>
        <div className="max-w-6xl mx-auto">
          {/* Single Card Layout */}
          <div className="bg-teams rounded-xl border border-teams-divider shadow-sm">
            {/* Card Header */}
            <div className="px-8 py-6 border-b border-teams-divider bg-gradient-to-r from-teams-hover/20 via-teams to-teams-hover/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {/* Circular Logo */}
                  <div className="relative w-12 h-12 rounded-full overflow-hidden bg-white shadow-sm border border-teams-divider">
                    <img 
                      src={`https://logo.clearbit.com/${selectedBattleCard.compititorDomain}`}
                      alt={`${selectedBattleCard.compititorName} logo`}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        // Fallback to first letter of company name if logo fails to load
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        target.parentElement!.innerHTML = `<div class="w-full h-full flex items-center justify-center bg-primary/10 text-primary text-xl font-semibold">${selectedBattleCard.compititorName.charAt(0)}</div>`;
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-2xl font-semibold">{selectedBattleCard.compititorName}</h2>
                    <p className="text-sm text-muted-foreground">{selectedBattleCard.compititorDomain}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Template Grid */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 content-start">
                {selectedBattleCard.templateContentReturnModels.map((template) => {
                  // Using a key-based approach instead of useEffect inside a map function
                  // This avoids the React Hook error
                  const templateKey = `${selectedBattleCard.id}-${template.templateId}`;
                  
                  // Track template view once when component mounts
                  setTimeout(() => {
                    trackEvent('battle_card_template_viewed', {
                      battle_card_id: selectedBattleCard.id,
                      template_id: template.templateId,
                      template_name: template.templateName,
                      timestamp: new Date().toISOString()
                    });
                  }, 100);
                  
                  return (
                  <div
                    key={template.templateId}
                    className="group relative overflow-hidden rounded-lg border border-teams-divider transition-all duration-300 hover:shadow-md hover:border-primary/20"
                  >
                    {/* Background Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-br from-teams-hover/5 via-teams to-teams-hover/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    
                    {/* Template Content */}
                    <div className="relative p-4">
                      <div className="flex flex-col">
                        <h3 className="text-base font-medium mb-3 group-hover:text-primary transition-colors duration-300">{template.templateName}</h3>
                        <div className="prose prose-sm max-w-none prose-teams whitespace-pre-wrap text-muted-foreground">
                          {template.content}
                        </div>
                      </div>
                    </div>

                    {/* Top Left Gradient */}
                    <div className="absolute -top-8 -left-8 w-24 h-24 bg-gradient-to-br from-primary/5 via-primary/3 to-transparent rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-300 rotate-12 scale-95 group-hover:scale-100" />
                    
                    {/* Bottom Right Gradient */}
                    <div className="absolute -bottom-8 -right-8 w-24 h-24 bg-gradient-to-tl from-primary/5 via-primary/3 to-transparent rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-300 -rotate-12 scale-95 group-hover:scale-100" />
                  </div>
                );})}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  );
}