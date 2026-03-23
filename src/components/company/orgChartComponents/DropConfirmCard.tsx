import React from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ContactResponse } from './OrgChart';
import { OrgChartPosition } from './types';

interface DropConfirmCardProps {
  contact: ContactResponse;
  targetNode: OrgChartPosition | null;
  position: { x: number; y: number };
  onConfirm: () => void;
  onCancel: () => void;
  isAdding: boolean;
}

export function DropConfirmCard({
  contact,
  targetNode,
  position,
  onConfirm,
  onCancel,
  isAdding,
}: DropConfirmCardProps) {
  return (
    <div
      className="fixed z-50 bg-card border border-border rounded-lg shadow-lg px-4 py-3 w-64"
      style={{ left: position.x, top: position.y, transform: 'translate(-50%, -110%)' }}
    >
      <p className="text-xs font-medium text-foreground mb-1">Add to org chart?</p>
      <p className="text-xs text-muted-foreground mb-3">
        Add <span className="font-medium text-foreground">{contact.name}</span>
        {targetNode ? (
          <> under <span className="font-medium text-foreground">{targetNode.fullName}</span></>
        ) : null}
        {' '}to the org chart?
      </p>
      <div className="flex gap-2 justify-end">
        <Button
          size="sm"
          variant="outline"
          className="h-7 text-xs"
          onClick={onCancel}
          disabled={isAdding}
        >
          Cancel
        </Button>
        <Button
          size="sm"
          className="h-7 text-xs text-white hover:opacity-90"
          style={{ backgroundColor: '#444791' }}
          onClick={onConfirm}
          disabled={isAdding}
        >
          {isAdding ? (
            <>
              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
              Adding…
            </>
          ) : (
            'Add'
          )}
        </Button>
      </div>
    </div>
  );
}
