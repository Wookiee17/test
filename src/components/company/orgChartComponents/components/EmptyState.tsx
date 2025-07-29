'use client';

import React from 'react';
import { EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  hasSearchTerm: boolean;
  searchTerm?: string;
  onClearSearch?: () => void;
  onClearFilters: () => void;
  className?: string;
}

export function EmptyState({ 
  hasSearchTerm, 
  searchTerm, 
  onClearSearch, 
  onClearFilters, 
  className = "" 
}: EmptyStateProps) {
  return (
    <div className={`text-center py-12 ${className}`}>
      <div className="text-muted-foreground mb-4">
        <EyeOff className="w-16 h-16 mx-auto" />
      </div>
      <h3 className="text-lg font-medium text-foreground mb-2">No matching people found</h3>
      <p className="text-muted-foreground mb-4">
        {hasSearchTerm ? (
          <>Try different search terms or check spelling. Search works across names and job titles.</>
        ) : (
          <>Try adjusting your filter criteria</>
        )}
      </p>
      <div className="flex justify-center gap-2">
        {hasSearchTerm && onClearSearch && (
          <Button variant="outline" onClick={onClearSearch}>
            Clear Search
          </Button>
        )}
        <Button variant="outline" onClick={onClearFilters}>
          Clear All Filters
        </Button>
      </div>
    </div>
  );
}