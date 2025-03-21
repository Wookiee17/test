import React from 'react';
import Field from './Field';
import { CorporateReports, Report } from '@/types';

interface CorporateReportsCardProps {
  data: CorporateReports;
}

const formatReports = (reports: Report[]) => {
  if (!Array.isArray(reports) || reports.length === 0) return null;
  return reports.map(report => {
    const text = report.text || '';
    const year = report.year ? ` (${report.year})` : '';
    return `${text}${year}`;
  }).join(", ");
};

export default function CorporateReportsCard({ data }: CorporateReportsCardProps) {
  if (data.annual_reports?.length === 0 && data.compliance?.length === 0) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg shadow-md mb-4 border border-teams-border">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Corporate Reports</h2>
      <div className="space-y-4">
        {data.annual_reports?.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Annual Reports</h3>
            <div className="space-y-2">
              {data.annual_reports?.map((report, index) => (
                <p key={index} className="text-sm text-teams-foreground">
                  {report.text}{report.year ? ` (${report.year})` : ''}
                </p>
              ))}
            </div>
          </div>
        )}
        {data.compliance?.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Compliance</h3>
            <div className="space-y-2">
              {data.compliance?.map((report, index) => (
                <p key={index} className="text-sm text-teams-foreground">
                  {report.text}{report.year ? ` (${report.year})` : ''}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}