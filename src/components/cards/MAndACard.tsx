import { MAndAData } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface MAndACardProps {
  data: MAndAData[];
}

export const MAndACard = ({ data }: MAndACardProps) => {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
      M&A
      </h2>
      <div className="space-y-4">
        {data.map((item, index) => (
          <div key={index} className="border-b pb-4 last:border-b-0">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-medium text-teams-foreground">
                  {item?.acquiring_company} â†’ {item?.target_company}
                </h4>
                <p className="text-xs text-muted-foreground">
                  {item?.transaction_type} - {item?.announcement_date}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium text-teams-foreground">
                  {item?.deal_value} {item?.deal_currency}
                </p>
                <p className="text-xs text-teams-foreground">{item?.payment_type}</p>
              </div>
            </div>
            {item?.strategic_rationale && (
              <TranslatableText text={item.strategic_rationale} className="mt-2 text-sm text-teams-foreground" />
            )}
            <div className="mt-2">
              <p className="text-xs font-medium text-muted-foreground">Key Conditions:</p>
              <ul className="list-disc list-inside text-sm text-teams-foreground">
                {item?.key_conditions?.map((condition, idx) => (
                  <li key={idx}>{condition}</li>
                ))}
              </ul>
            </div>
            {item?.impact_summary && (
              <div className="mt-2 flex items-start gap-1">
                <span className="text-xs font-medium text-teams-foreground shrink-0">Impact:</span>
                <TranslatableText text={item.impact_summary} className="text-xs text-teams-foreground" as="span" />
              </div>
            )}
          </div>
        ))}
      </div>
      <CardActions cardName="M&A" />
    </div>
  );
};

