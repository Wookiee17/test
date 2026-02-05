import React from "react";

interface FieldProps {
  label: string;
  value: string | number | null | undefined;
}

const Field: React.FC<FieldProps> = ({ label, value }) => {
    // Return null for any falsy value except 0 and empty string
    if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) return null;
    return (
      <div className="mb-2">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xs text-teams-foreground">{value}</p>
      </div>
    );
  };

export default Field;
