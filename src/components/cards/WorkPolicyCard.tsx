import { WorkPolicy } from "@/types";
import CardActions from "../ui/CardActions";

interface WorkPolicyCardProps {
  policy: WorkPolicy;
}

export const WorkPolicyCard = ({ policy }: WorkPolicyCardProps) => {
  if(!policy?.current_policy && !policy?.employee_sentiment && !policy?.details && !policy?.sales_relevance && !policy?.date_updated)
    return null;
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Work Policy
      </h2>
      <div className="space-y-3">
        {policy && policy?.current_policy && (
          <div>
            <h4 className="text-xs text-muted-foreground">Current Policy</h4>
            <p className="text-xs text-teams-foreground">{policy?.current_policy}</p>
          </div>
        )}
        {policy && policy?.employee_sentiment && (
          <div>
            <h4 className="text-xs text-muted-foreground">Employee Sentiment</h4>
            <p className="text-xs text-teams-foreground">{policy?.employee_sentiment}</p>
          </div>
        )}
        {policy && policy?.details && (
          <div>
            <h4 className="text-xs text-muted-foreground">Details</h4>
            <p className="text-xs text-teams-foreground">{policy?.details}</p>
          </div>
        )}
        {policy && policy?.sales_relevance && (
          <div>
            <h4 className="text-xs text-muted-foreground">Sales Relevance</h4>
            <p className="text-xs text-teams-foreground">{policy?.sales_relevance}</p>
          </div>
        )}
        {policy && policy?.date_updated && (
          <div className="text-xs text-teams-foreground">
            Last updated: {policy?.date_updated}
          </div>
        )}
      </div>
      <CardActions cardName="Work Policy" />
    </div>
  );
};

