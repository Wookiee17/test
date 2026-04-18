import React, { useEffect, useRef, useState } from "react";
import { Building2, MoreHorizontal } from "lucide-react";
import CardActions from "@/components/ui/CardActions";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CompanyOverview } from "@/types";
import { TranslateIcon } from "@/components/common/TranslateIcon";

function TranslatableField({ text, truncate, lineClamp = 4 }: { text: string; truncate?: boolean; lineClamp?: number }) {
  const [displayText, setDisplayText] = useState(text);
  return (
    <div className="flex items-start gap-1">
      <p className={`text-sm text-teams-foreground ${truncate ? `line-clamp-${lineClamp}` : ''}`}>{displayText}</p>
      <TranslateIcon text={text} onTranslated={setDisplayText} onRestored={() => setDisplayText(text)} />
    </div>
  );
}

interface CompanyOverviewCardProps {
  data: CompanyOverview;
}

const CompanyOverviewContent = ({ data, truncate = false }: { data: CompanyOverview, truncate?: boolean }) => (
  <div className="space-y-4">
    {data.name && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Company Name</h3>
        <p className="text-xs text-teams-foreground capitalize">{data.name}</p>
      </div>
    )}
    {data.type && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Company Type</h3>
        <p className="text-xs text-teams-foreground">{data.type}</p>
      </div>
    )}
    {data.industry_type && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Industry</h3>
        <p className="text-xs text-teams-foreground capitalize">{data.industry_type.toLowerCase()}</p>
      </div>
    )}
    {data.naics_code && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">NAICS Code</h3>
        <p className="text-xs text-teams-foreground">{data.naics_code}</p>
      </div>
    )}
    {data.founding_year && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Founded</h3>
        <p className="text-xs text-teams-foreground">{data.founding_year}</p>
      </div>
    )}
    {data.tagline && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Tagline</h3>
        <TranslatableField text={data.tagline} truncate={truncate} lineClamp={2} />
      </div>
    )}
    {data.description && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Description</h3>
        <TranslatableField text={data.description} truncate={truncate} lineClamp={4} />
      </div>
    )}
    {data.mission && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Mission</h3>
        <TranslatableField text={data.mission} truncate={truncate} lineClamp={2} />
      </div>
    )}
    {data.vision && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Vision</h3>
        <TranslatableField text={data.vision} truncate={truncate} lineClamp={2} />
      </div>
    )}
    {data.summary && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Summary</h3>
        <TranslatableField text={data.summary} truncate={truncate} lineClamp={3} />
      </div>
    )}
  </div>
);

export default function CompanyOverviewCard({ data }: CompanyOverviewCardProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    const checkHeight = () => {
      if (contentRef.current) {
        setShowMore(contentRef.current.offsetHeight > 450);
      }
    };

    checkHeight();
    window.addEventListener('resize', checkHeight);
    return () => window.removeEventListener('resize', checkHeight);
  }, [data]);

  // Check if all data fields are empty or null
  const hasData = Object.values(data).some(value => value != null && value !== '');
  if (!hasData) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4 text-teams-foreground">
      <h2 className="text-xs font-semibold mb-3 flex items-center">
        <Building2 className="w-5 h-5 mr-2 text-teams-accent" />
        Company Overview
      </h2>
      <div ref={contentRef} className={`${showMore ? 'max-h-[460px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent' : ''}`}>
        <CompanyOverviewContent data={data} truncate={showMore} />
      </div>
      <div className="mt-4 flex justify-between items-center">
        <CardActions className="mr-2" cardName="Company Overview" />
        {showMore && (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-teams-link hover:text-teams-link-hover">
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Company Overview</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <CompanyOverviewContent data={data} />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}
