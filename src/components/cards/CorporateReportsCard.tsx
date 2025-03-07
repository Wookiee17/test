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
  if (data.annual_reports.length === 0 && data.compliance.length === 0) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg shadow-md mb-4 border border-teams-border">
      <h2 className="text-lg font-semibold mb-3">Corporate Reports</h2>
      <Field 
        label="Annual Reports" 
        value={formatReports(data.annual_reports)} 
      />
      <Field 
        label="Compliance" 
        value={formatReports(data.compliance)} 
      />
    </div>
  );
}