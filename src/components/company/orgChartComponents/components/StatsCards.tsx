'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface StatsCardsProps {
  stats: {
    total: number;
    active: number;
    alumni: number;
    withRoles: number;
    withPersonas: number;
  };
  className?: string;
}

const STAT_CONFIGS = [
  { key: 'total', label: 'Total People', color: 'text-primary' },
  { key: 'active', label: 'Active', color: 'text-green-600' },
  { key: 'alumni', label: 'Alumni', color: 'text-orange-600' },
  { key: 'withRoles', label: 'With Roles', color: 'text-blue-600' },
  { key: 'withPersonas', label: 'With Personas', color: 'text-purple-600' }
] as const;

export function StatsCards({ stats, className = "" }: StatsCardsProps) {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-5 gap-4 ${className}`}>
      {STAT_CONFIGS.map(({ key, label, color }) => (
        <Card key={key} className="org-card">
          <CardContent className="p-4">
            <div className={`text-2xl font-bold ${color}`}>
              {stats[key]}
            </div>
            <div className="text-xs text-muted-foreground">{label}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
