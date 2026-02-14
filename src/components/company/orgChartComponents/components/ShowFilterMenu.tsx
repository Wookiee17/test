'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { ChevronDown, Eye } from 'lucide-react';

interface ShowFilterMenuProps {
  showAlumni: boolean;
  onToggleAlumni: (value: boolean) => void;
  showMatchedOnly: boolean;
  onToggleMatchedOnly: (value: boolean) => void;
  className?: string;
}

export function ShowFilterMenu({
  showAlumni,
  onToggleAlumni,
  showMatchedOnly,
  onToggleMatchedOnly,
  className = '',
}: ShowFilterMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [openUpwards, setOpenUpwards] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Position dropdown
  useEffect(() => {
    function updatePosition() {
      if (!isOpen) return;
      const btn = triggerRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      const shouldOpenUpwards = spaceBelow < 200 && spaceAbove > spaceBelow;
      setOpenUpwards(shouldOpenUpwards);

      const viewportPadding = 8;
      const availableWidth = window.innerWidth - 2 * viewportPadding;
      // Slightly wider to comfortably fit two columns
      const computedWidth = Math.min(rect.width, Math.min(availableWidth, 340));
      const desiredLeft = rect.left;
      const clampedLeft = Math.max(
        viewportPadding,
        Math.min(desiredLeft, window.innerWidth - viewportPadding - computedWidth)
      );
      const top = shouldOpenUpwards ? rect.top - viewportPadding : rect.bottom + viewportPadding;
      setDropdownStyle({
        position: 'fixed',
        left: clampedLeft,
        top: shouldOpenUpwards ? undefined : top,
        bottom: shouldOpenUpwards ? window.innerHeight - rect.top + viewportPadding : undefined,
        width: computedWidth,
        zIndex: 50,
      });
    }
    updatePosition();
    if (!isOpen) return;
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full sm:w-44 md:w-48 justify-between text-left font-normal h-9 text-sm"
        ref={triggerRef}
        title="Show"
      >
        <div className="flex items-center gap-1.5">
          <Eye className="w-4 h-4" />
          <span className="truncate">Show</span>
        </div>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </Button>

      {isOpen && (
        <div
          className="bg-card border border-border rounded-lg shadow-lg overflow-auto w-auto"
          style={dropdownStyle}
        >
          <div className="p-2 grid grid-cols-2 gap-2">
            <div className="flex items-center justify-between gap-2 p-2 rounded hover:bg-muted/50">
              <label htmlFor="show-alumni" className="text-xs font-medium text-foreground select-none">
                Alumni
              </label>
              <Switch
                id="show-alumni"
                checked={showAlumni}
                onCheckedChange={onToggleAlumni}
                aria-label="Toggle Alumni"
              />
            </div>

            <div className="flex items-center justify-between gap-2 p-2 rounded hover:bg-muted/50">
              <label htmlFor="show-matched" className="text-xs font-medium text-foreground select-none">
                Matched contacts only
              </label>
              <Switch
                id="show-matched"
                checked={showMatchedOnly}
                onCheckedChange={onToggleMatchedOnly}
                aria-label="Toggle Matched contacts only"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

