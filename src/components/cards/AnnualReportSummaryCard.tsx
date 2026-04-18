import { AnnualReportSummary } from "@/types";
import { FileText } from "lucide-react";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface AnnualReportSummaryCardProps {
  data: AnnualReportSummary;
}

export const AnnualReportSummaryCard = ({
  data,
}: AnnualReportSummaryCardProps) => {
  if (!data?.summary || !data?.date || !data?.sources?.length) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <FileText className="w-5 h-5 mr-2 text-teams-accent" />
        Summary of Annual Reports
      </h2>
      <div className="space-y-4">
        <div className="border-b pb-4 last:border-b-0">
          <TranslatableText text={data?.summary} className="text-xs text-teams-foreground" />
          <p className="text-xs text-muted-foreground mt-2">{data?.date}</p>
          {data?.sources && data?.sources?.length > 0 && (
            <div className="mt-2">
              {data?.sources?.map((source, idx) => (
                <a
                  key={idx}
                  href={source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-teams-accent underline block mt-1"
                >
                  View Source
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      <CardActions cardName="Summary of Annual Reports" />
    </div>
  );
};

