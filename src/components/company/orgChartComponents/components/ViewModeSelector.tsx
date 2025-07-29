'use client';

import React from 'react';
import { Users, Target, Network } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ViewMode } from '../types';

interface ViewModeSelectorProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  className?: string;
}

const VIEW_MODES = [
  // { mode: 'grid' as ViewMode, label: 'Grid View', icon: Users },
  // { mode: 'hierarchy' as ViewMode, label: 'Tree View', icon: Target },
  { mode: 'visual' as ViewMode, label: 'Org Chart', icon: Network }
];

export function ViewModeSelector({ viewMode, onViewModeChange, className = "" }: ViewModeSelectorProps) {
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {VIEW_MODES.map(({ mode, label, icon: Icon }) => (
        <Button
          key={mode}
          variant={viewMode === mode ? 'default' : 'outline'}
          size="sm"
          onClick={() => onViewModeChange(mode)}
          className="flex items-center gap-2"
        >
          <Icon className="w-4 h-4" />
          {label}
        </Button>
      ))}
    </div>
  );
}