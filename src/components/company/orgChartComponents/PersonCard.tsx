'use client';

import React, { useState, useRef } from 'react';
import { ExternalLink, Loader2, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Person, BuyerRole, PersonaType, OrgChartPosition } from './types';
import { ContactResponse } from './OrgChart';
import { getRoleColor } from './utils';

// Role color function that uses theme-compatible colors
const getUpdatedRoleColor = (role?: BuyerRole) => {
  if (!role) return '';
  
  // These colors use CSS variables that work in both light and dark themes
  const colors: Record<BuyerRole, string> = {
    'Decision Maker': '',  // Use default Badge styling
    'Economic Buyer': '',
    'Influencer': '',
    'Champion': '',
    'Coach': '',
    'Sponsor': '',
    'Technical Buyer': '',
    'Evaluator': '',
    'Gatekeeper': '',
    'Procurement': '',
    'Detractor': '',
    'Blocker': '',
    'User': '',
    'End User': '',
    'Initiator': '',
    'Approver': '',
    'Recommender': '',
    'None': ''
  };
  
  return colors[role] || '';
};

// Generate consistent and visually appealing avatar colors
const getAvatarBackgroundColor = (name: string) => {
  if (!name) return 'bg-primary/10';
  
  // Generate a consistent hash from the name
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // Use a curated set of colors that work well in both light/dark themes
  const colors = [
    'bg-blue-100 dark:bg-blue-900/80',
    'bg-purple-100 dark:bg-purple-900/80',
    'bg-pink-100 dark:bg-pink-900/80',
    'bg-rose-100 dark:bg-rose-900/80',
    'bg-orange-100 dark:bg-orange-900/80',
    'bg-amber-100 dark:bg-amber-900/80',
    'bg-yellow-100 dark:bg-yellow-900/80',
    'bg-lime-100 dark:bg-lime-900/80',
    'bg-green-100 dark:bg-green-900/80',
    'bg-emerald-100 dark:bg-emerald-900/80',
    'bg-teal-100 dark:bg-teal-900/80',
    'bg-cyan-100 dark:bg-cyan-900/80',
    'bg-sky-100 dark:bg-sky-900/80',
    'bg-indigo-100 dark:bg-indigo-900/80',
    'bg-violet-100 dark:bg-violet-900/80',
    'bg-fuchsia-100 dark:bg-fuchsia-900/80'
  ];
  
  // Select a color based on the hash
  const colorIndex = Math.abs(hash) % colors.length;
  return colors[colorIndex];
};

interface PersonCardProps {
  person: OrgChartPosition;
  role?: BuyerRole;
  persona?: PersonaType;
  onClick: () => void;
  isHighlighted?: boolean;
  isMatching?: boolean;
  handleCreateContact?: (
    personId: string,
    personName: string,
    personLinkedinUrl?: string
  ) => Promise<ContactResponse | null>;
  onAIPillClick?: (person: OrgChartPosition) => void;
  onSyncToCrm?: (person: OrgChartPosition) => Promise<void>;
}

export function PersonCard({
  person,
  role,
  persona,
  onClick,
  isHighlighted = false,
  isMatching = true,
  handleCreateContact,
  onAIPillClick,
  onSyncToCrm,
}: PersonCardProps) {
  const [isNavigating, setIsNavigating] = useState(false);
  const navigatingRef = useRef(false);
  const [isSynced, setIsSynced] = useState(person.crm_synced ?? false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Normalize role/persona to avoid showing "None" with different cases/spaces
  const roleValue = typeof role === 'string' ? role.trim() : role;
  const personaValue = typeof persona === 'string' ? persona.trim() : persona;
  const shouldShowRole = !!roleValue && roleValue.toLowerCase() !== 'none';
  const shouldShowPersona = !!personaValue && personaValue.toLowerCase() !== 'none';
  // Apply alumni styling
  const isAlumni = person.isAlumni;
  const cardOpacity = isAlumni ? 'opacity-60' : '';
  const additionalDimming = !isMatching ? 'opacity-30 grayscale hover:opacity-50' : '';

  const navigateToContact = async () => {
    if (navigatingRef.current || !handleCreateContact) return;
    navigatingRef.current = true;
    try {
      setIsNavigating(true);
      await handleCreateContact(person.id, person.fullName, person.linkedInUrl);
    } catch (error) {
      console.error('Error navigating to contact:', error);
    } finally {
      setIsNavigating(false);
      navigatingRef.current = false;
    }
  };

  const handleSyncToCrm = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSyncing || isSynced || !onSyncToCrm) return;
    try {
      setIsSyncing(true);
      await onSyncToCrm(person);
      setIsSynced(true);
    } catch (error) {
      console.error('Error syncing contact to CRM:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <Card 
      className={`cursor-pointer transition-all duration-200 hover:shadow-md hover:scale-105 org-card border border-border ${cardOpacity} ${
        isHighlighted ? 'ring-2 ring-primary shadow-md' : ''
      } ${additionalDimming}`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center  font-semibold text-sm flex-shrink-0 shadow-sm transition-all duration-200 ${
              !isMatching ? 'opacity-60' : 'hover:shadow-md hover:scale-105'
            } ${getAvatarBackgroundColor(person.fullName)}`}
            style={{
              color: 'hsl(0, 0%, 20%)',
            }}
          >
            {person.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className={`font-semibold truncate ${
                isMatching ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                {person.fullName}
              </h3>
              {isAlumni && (
                <Badge variant="secondary" className="bg-orange-100 text-orange-800 border-orange-200 compact-badge">
                  Alum
                </Badge>
              )}
              {person.addedWithAI && person.needsConfirmation && (
                <Badge
                  variant="secondary"
                  className="bg-violet-100 text-violet-800 border-violet-200 compact-badge cursor-pointer hover:bg-violet-200"
                  onClick={(e) => { e.stopPropagation(); onAIPillClick?.(person); }}
                  title="Added by AI — click to confirm or dismiss"
                >
                  Added with AI
                </Badge>
              )}
            </div>
            <p className={`text-sm line-clamp-2 text-body ${
              isMatching ? 'text-muted-foreground' : 'text-muted-foreground/60'
            }`}>
              {person.title}
            </p>
          </div>
        </div>

        <div className="mt-3 space-y-2">
          {shouldShowRole && (
            <Badge 
            className={`${getRoleColor(roleValue as BuyerRole)} compact-badge ${!isMatching ? 'opacity-50' : ''}`} 
            variant="secondary"
          >
            {roleValue}
          </Badge>
          )}
          {shouldShowPersona && (
            <Badge 
            variant="outline" 
            className={`ml-1 compact-badge ${!isMatching ? 'opacity-50' : ''}`}
          >
            {personaValue}
          </Badge>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between">
          {onSyncToCrm ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={isSyncing || isSynced}
              onClick={handleSyncToCrm}
              className={`p-1 h-auto gap-1 ${!isMatching ? 'opacity-50' : ''}`}
              title={isSynced ? 'Synced to CRM' : 'Sync to CRM'}
            >
              {isSyncing ? (
                <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />
              ) : isSynced ? (
                <CheckCircle2 className="w-3 h-3 text-green-500" />
              ) : (
                <RefreshCw className="w-3 h-3 text-muted-foreground hover:text-primary" />
              )}
              <span className={`text-xs ${isSynced ? 'text-green-500' : 'text-muted-foreground'}`}>
                {isSynced ? 'Synced' : 'Sync to CRM'}
              </span>
            </Button>
          ) : (
            <span />
          )}
          <Button
            variant="ghost"
            size="sm"
            disabled={isNavigating}
            onClick={(e) => {
              e.stopPropagation();
              if (!isNavigating) navigateToContact();
            }}
            className={`p-1 h-auto ${!isMatching ? 'opacity-50' : ''} ${isNavigating ? 'cursor-wait pointer-events-none' : ''}`}
            title="Open contact details"
          >
            {isNavigating ? (
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            ) : (
              <ExternalLink className="w-4 h-4 text-muted-foreground hover:text-primary" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}