'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Person, BuyerRole } from './types';
import { BUYER_ROLES, getRoleColor, getRoleDescription } from './utils';
import { GoLang_Company_Url } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface RoleAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  person: Person | null;
  onAssign: (person: Person, role: BuyerRole) => void;
  domain: string;
  // When true, use the "My org chart" endpoints
  isMyOrgChart?: boolean;
}

export function RoleAssignmentModal({ isOpen, onClose, person, onAssign, domain, isMyOrgChart }: RoleAssignmentModalProps) {
  const [selectedRole, setSelectedRole] = useState<BuyerRole | null>(null);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper function to get x-client value based on environment
  const getClientEnvironment = () => {
    const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
    if (hostname.includes('localhost') || hostname.includes('develop.')) return 'saleslife-dev';
    if (hostname.includes('staging.')) return 'saleslife-staging';
    return 'saleslife';
  };

  // Helper to clean domain
  const cleanDomain = (value: string): string => {
    if (!value) return '';
    let cleaned = value.replace(/^https?:\/\//i, '');
    cleaned = cleaned.replace(/^www\./i, '');
    return cleaned.replace(/\/+$/, '');
  };

  const handleAssign = async () => {
    if (!person || !selectedRole) return;
    try {
      setIsSubmitting(true);
      const token = localStorage.getItem('authToken') || '';
      if (!token) {
        toast({ title: 'Authentication required', description: 'Please sign in again.', variant: 'destructive' });
        return;
      }

      const clientEnv = getClientEnvironment();
      const cleanedDomain = cleanDomain(domain);

      // Choose endpoint based on mode: default vs My org chart
      const apiCode = isMyOrgChart ? '3D3AA362' : 'ECAE7FB7';

      const response = await fetch(`${GoLang_Company_Url}/api/v1/${apiCode}?x-client=${clientEnv}`, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          authToken: token,
        },
        body: JSON.stringify({
          domain: cleanedDomain,
          id: person.id,
          role: selectedRole === 'None' ? '' : selectedRole,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error('Assign role failed:', response.status, errText);
        throw new Error('Failed to assign role');
      }

      // Optionally read response JSON if needed
      // const result = await response.json();

      toast({ title: 'Role assigned', description: `${person.fullName} set as ${selectedRole}.` });

      // Update local state via callback
      onAssign(person, selectedRole);
      setSelectedRole(null);
      setNotes('');
      onClose();
    } catch (e) {
      toast({ title: 'Error', description: 'Could not assign role. Please try again.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!person) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto bg-card">
        <DialogHeader>
          <DialogTitle className="text-foreground">Assign Buyer Role</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="flex items-center space-x-3 p-4 bg-muted/50 rounded-lg">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center text-primary-foreground font-semibold">
              {person.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{person.fullName}</h3>
              <p className="text-muted-foreground">{person.title}</p>
            </div>
          </div>

          <div>
            <Label className="text-base font-medium text-foreground">Select Buyer Role</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              {BUYER_ROLES.map((role) => (
                <div
                  key={role}
                  className={`p-3 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md bg-card border-border hover:border-primary/50 ${
                    selectedRole === role 
                      ? 'border-primary bg-primary/10 shadow-md' 
                      : ''
                  }`}
                  onClick={() => setSelectedRole(role)}
                >
                  <div className="flex items-start space-x-3">
                    <input
                      type="radio"
                      checked={selectedRole === role}
                      onChange={() => setSelectedRole(role)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <Badge className={getRoleColor(role)} variant="secondary">
                        {role}
                      </Badge>
                      <p className="text-sm text-muted-foreground mt-1">{getRoleDescription(role)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* <div>
            <Label htmlFor="notes" className="text-foreground">Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any additional notes about this role assignment..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-2 bg-input border-border text-foreground"
              rows={3}
            />
          </div> */}

          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button 
              onClick={handleAssign}
              disabled={!selectedRole || isSubmitting}
              className="bg-teams-icon-hover text-primary-foreground hover:bg-teams-icon-hover/90"
            >
              {isSubmitting ? 'Assigning...' : 'Assign Role'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}