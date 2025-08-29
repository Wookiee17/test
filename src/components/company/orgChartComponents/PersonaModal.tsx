'use client';

import React, { useState, useMemo } from 'react';
import { Target, Users, Users2, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Person, PersonaType, OrgChartPosition } from './types';
import { PERSONA_TYPES, getPersonaDescription, getPersonaColor } from './utils';
import { GoLang_Company_Url } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface PersonaModalProps {
  isOpen: boolean;
  onClose: () => void;
  person: Person | null;
  onIdentify: (person: Person, persona: PersonaType) => void;
  domain: string;
  // When true, use the "My org chart" persona endpoint
  isMyOrgChart?: boolean;
}

const PERSONA_ICONS = {
  'Target Buyer': Target,
  'User Persona': Users,
  'None': X
};

export function PersonaModal({ isOpen, onClose, person, onIdentify, domain, isMyOrgChart }: PersonaModalProps) {
  const [selectedPersona, setSelectedPersona] = useState<PersonaType | null>(null);
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const getClientEnvironment = () => {
    const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
    if (hostname.includes('localhost') || hostname.includes('develop.')) {
      return 'saleslife-dev';
    } else if (hostname.includes('staging.')) {
      return 'saleslife-staging';
    }
    return 'saleslife';
  };

  const cleanDomain = (d: string): string => {
    if (!d) return '';
    let cleaned = d.replace(/^https?:\/\//i, '');
    cleaned = cleaned.replace(/^www\./i, '');
    return cleaned.replace(/\/+$/, '');
  };

  const handleIdentify = async () => {
    if (!person || !selectedPersona) return;
    try {
      setIsLoading(true);
      const clientEnv = getClientEnvironment();
      const cleanedDomain = cleanDomain(domain);
      // Choose endpoint based on mode: default vs My org chart
      const apiCode = isMyOrgChart ? '124D9A8F' : 'A2786CA6';
      const response = await fetch(
        `${GoLang_Company_Url}/api/v1/${apiCode}?x-client=${clientEnv}`,
        {
          method: 'POST',
          headers: {
            'accept': 'application/json',
            'Content-Type': 'application/json',
            'authToken': localStorage.getItem('authToken') || ''
          },
          body: JSON.stringify({
            domain: cleanedDomain,
            id: person.id,
            persona: selectedPersona === 'None' ? '' : selectedPersona
          })
        }
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Failed with status ${response.status}`);
      }

      toast({ title: 'Success', description: 'Persona identified successfully.' });
      onIdentify(person, selectedPersona);
      setSelectedPersona(null);
      setNotes('');
    } catch (err) {
      console.error('Identify persona failed:', err);
      toast({ title: 'Error', description: 'Failed to identify persona. Please try again.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!person) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-card">
        <DialogHeader>
          <DialogTitle className="text-foreground">Identify Persona</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="flex items-center space-x-3 p-4 bg-muted/50 rounded-lg">
            <div className="w-12 h-12 bg-gradient-to-br from-bg-teams-icon-hover to-bg-teams-icon-hover/80 rounded-full flex items-center justify-center text-primary-foreground font-semibold">
              {person.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{person.fullName}</h3>
              <p className="text-muted-foreground">{person.title}</p>
            </div>
          </div>

          <div>
            <Label className="text-base font-medium text-foreground">Select Persona Type</Label>
            <div className="space-y-3 mt-3">
              {PERSONA_TYPES.map((type) => {
                const Icon = PERSONA_ICONS[type];
                return (
                  <div
                    key={type}
                    className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md bg-card border-border hover:border-primary/50 ${
                      selectedPersona === type 
                        ? 'border-primary bg-teams-icon-hover/10 shadow-md' 
                        : ''
                    }`}
                    onClick={() => setSelectedPersona(type)}
                  >
                    <div className="flex items-start space-x-3">
                      <input
                        type="radio"
                        checked={selectedPersona === type}
                        onChange={() => setSelectedPersona(type)}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <Icon className="w-5 h-5" />
                          <Badge className={getPersonaColor(type)} variant="secondary">
                            {type}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{getPersonaDescription(type)}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* <div>
            <Label htmlFor="persona-notes" className="text-foreground">Notes (Optional)</Label>
            <Textarea
              id="persona-notes"
              placeholder="Add any additional notes about this persona identification..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-2 bg-input border-border text-foreground"
              rows={3}
            />
          </div> */}

          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleIdentify}
              disabled={!selectedPersona || isLoading}
              className="bg-teams-icon-hover text-primary-foreground hover:bg-teams-icon-hover/90"
            >
              {isLoading ? 'Identifying...' : 'Identify Persona'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}