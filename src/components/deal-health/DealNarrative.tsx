'use client';
import { BarChart2 } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

interface Props {
  dealId: string;
}

export default function DealNarrative({ dealId: _ }: Props) {
  return (
    <Card>
      <CardHeader className="p-2 pb-2">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-teams-accent" />
          <span className="text-xs font-medium">Deal Summary</span>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground text-center py-4">Work in progress.</p>
      </CardContent>
    </Card>
  );
}
