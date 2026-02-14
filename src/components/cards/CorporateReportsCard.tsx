import React from "react";
import Field from "./Field";
import { CorporateReports, Report } from "@/types";
import { ExternalLinkIcon } from "@radix-ui/react-icons";
import CardActions from "../ui/CardActions";

interface CorporateReportsCardProps {
  data: CorporateReports;
}

const formatReports = (reports: Report[]) => {
  if (!Array.isArray(reports) || reports.length === 0) return null;
  return reports
    .map((report) => {
      const text = report.text || "";
      const year = report.year ? ` (${report.year})` : "";
      return `${text}${year}`;
    })
    .join(", ");
};

export default function CorporateReportsCard({
  data,
}: CorporateReportsCardProps) {
  if (data.annual_reports?.length === 0 && data.compliance?.length === 0)
    return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg shadow-md mb-4 border border-teams-border">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        10-Ks
      </h2>
      <div className="space-y-4">
        {data.annual_reports?.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">
              Annual Reports
            </h3>
            <div className="space-y-2">
              {data.annual_reports?.map((report, index) => (
                <a
                  key={index}
                  href={report.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-teams-foreground hover:text-teams-primary flex items-center gap-1 group"
                >
                  <span>
                    {report.text}
                    {report.year ? ` (${report.year})` : ""}
                  </span>
                  <ExternalLinkIcon className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        )}
        {data.compliance?.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Compliance</h3>
            <div className="space-y-2">
              {data.compliance?.map((report, index) => (
                <a
                  key={index}
                  href={report.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-teams-foreground hover:text-teams-primary flex items-center gap-1 group"
                >
                  <span>
                    {report.text}
                    {report.year ? ` (${report.year})` : ""}
                  </span>
                  <ExternalLinkIcon className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>
        )}
        <CardActions cardName="10-Ks" />
      </div>
    </div>
  );
}

