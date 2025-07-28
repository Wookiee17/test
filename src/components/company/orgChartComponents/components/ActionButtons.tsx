'use client';

import React from 'react';
import { UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ActionButtonsProps {
  onAddPerson: () => void;
  className?: string;
}

export function ActionButtons({ onAddPerson, className = "" }: ActionButtonsProps) {
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <Button
        onClick={onAddPerson}
        className="rounded-md bg-teams-icon-hover text-white teams-transition flex items-center gap-2"
      >
        <UserPlus className="w-4 h-4" />
        Add Person
      </Button>
    </div>
  );
}