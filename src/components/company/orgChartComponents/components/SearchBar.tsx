'use client';

import React from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface SearchBarProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  placeholder?: string;
  className?: string;
}

export function SearchBar({ 
  searchTerm, 
  onSearchChange, 
  onClearSearch, 
  placeholder = "Search by name or job title...",
  className = ""
}: SearchBarProps) {
  return (
    <div className={`relative w-full h-10 ${className}`}>
      <Search className="absolute left-3 inset-y-0 my-auto text-muted-foreground w-4 h-4" />
      <Input
        placeholder={placeholder}
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="pl-10 pr-10 teams-input h-10 text-sm w-full"
      />
      {searchTerm && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearSearch}
          className="absolute right-2 inset-y-0 my-auto h-6 w-6 p-0 hover:bg-muted"
          title="Clear search"
        >
          <X className="w-3 h-3" />
        </Button>
      )}
    </div>
  );
}