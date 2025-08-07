'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { GraduationCap, AlertTriangle, Loader2 } from 'lucide-react';
import { Person } from './types';

interface AlumniModalProps {
  isOpen: boolean;
  onClose: () => void;
  person: Person | null;
  onMarkAlumni: (person: Person, notes?: string) => void;
  onUnmarkAlumni: (person: Person, notes?: string) => void;
  isLoading?: boolean;
}

export function AlumniModal({ isOpen, onClose, person, onMarkAlumni, onUnmarkAlumni, isLoading = false }: AlumniModalProps) {
  const [notes, setNotes] = useState('');

  const handleMarkAlumni = () => {
    if (!notes.trim()) {
      // Early return if notes are empty
      return;
    }
    if (person) {
      onMarkAlumni(person, notes);
      setNotes('');
    }
  };


  const handleUnmarkAlumni = () => {
    if (!notes.trim()) {
      // Early return if notes are empty
      return;
    }
    if (person) {
      onUnmarkAlumni(person, notes);
    }
  };

  const handleClose = () => {
    setNotes('');
    onClose();
  };

  if (!person) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl bg-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <GraduationCap className="w-5 h-5" />
            {person.isAlumni ? 'Alumni Status' : 'Mark as Alumni'}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="flex items-center space-x-3 p-4 bg-muted/50 rounded-lg">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center text-primary-foreground font-semibold">
              {person.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-foreground">{person.fullName}</h3>
                {person.isAlumni && (
                  <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-200">
                    Alumni
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">{person.title}</p>
              {person.alumniDate && (
                <p className="text-xs text-muted-foreground mt-1">
                  Alumni since: {new Date(person.alumniDate).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>

          {!person.isAlumni ? (
            <>
              <div className="flex items-start gap-3 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-orange-900">Mark as Alumni</h4>
                  <p className="text-sm text-orange-700 mt-1">
                    This person will be marked as no longer with the organization. They will appear dimmed 
                    in all views with an "Alumni" tag and won't appear in active filters by default.
                  </p>
                </div>
              </div>

              <div>
                <Label htmlFor="alumni-notes" className="text-foreground">
                  Notes
                </Label>
                <Textarea
                  id="alumni-notes"
                  placeholder="Add any notes about this person's departure (e.g., last working day, new role, etc.)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-2 bg-input border-border text-foreground"
                  rows={3}
                />
              </div>

              <div className="flex justify-end space-x-3">
                <Button 
                  variant="outline" 
                  onClick={handleClose}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleMarkAlumni}
                  className="bg-orange-600 text-white hover:bg-orange-700"
                  disabled={!notes.trim() || isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Mark as Alumni"
                  )}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <GraduationCap className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-blue-900">Alumni Status</h4>
                  <p className="text-sm text-blue-700 mt-1">
                    This person is currently marked as alumni. You can restore them to active status 
                    if they've rejoined the organization.
                  </p>
                </div>
              </div>

              <div>
                <Label htmlFor="alumni-notes" className="text-foreground">
                  Notes
                </Label>
                <Textarea
                  id="alumni-notes"
                  placeholder="Add any notes about this person's departure (e.g., last working day, new role, etc.)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-2 bg-input border-border text-foreground"
                  rows={3}
                />
              </div>

              <div className="flex justify-end space-x-3">
                <Button 
                  variant="outline" 
                  onClick={handleClose}
                  disabled={isLoading}
                >
                  Close
                </Button>
                <Button 
                  onClick={handleUnmarkAlumni}
                  className="bg-teams-icon-hover text-primary-foreground hover:bg-teams-icon-hover/90"
                  disabled={!notes.trim() || isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Restore to Active"
                  )}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}