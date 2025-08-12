'use client';

import React from 'react';
import { Search } from 'lucide-react';

interface SearchResultsSummaryProps {
  searchTerm: string;
  resultCount: number;
  totalCount: number;
  className?: string;
  onClick?: () => void;
}

export function SearchResultsSummary({ 
  searchTerm, 
  resultCount, 
  totalCount, 
  className = "",
  onClick,
}: SearchResultsSummaryProps) {
  if (!searchTerm.trim()) return null;

  const searchTerms = searchTerm.trim().split(/\s+/).filter(term => term.length > 0);

  return (
    <div
      className={`flex items-center gap-2 text-sm text-muted-foreground bg-blue-50 border border-blue-200 rounded-lg p-3 ${onClick ? 'cursor-pointer hover:bg-blue-100' : ''} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (!onClick) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label={onClick ? `Focus search result ${resultCount} of ${totalCount}` : undefined}
    >
      <Search className="w-4 h-4 text-blue-600" />
      <span className="font-medium text-blue-900">Search Results:</span>
      <span className="text-blue-800">
        Found {resultCount} of {totalCount} people matching "{searchTerm}"
      </span>
      {searchTerms.length > 1 && (
        <span className="text-blue-700">
          • Perfect matches (containing all terms) appear first
        </span>
      )}
    </div>
  );
}