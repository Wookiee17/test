'use client';

import React from 'react';
import { ExternalLink, User } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Person, BuyerRole, PersonaType, OrgChartPosition } from './types';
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
    'Recommender': ''
  };
  
  return colors[role] || '';
};

interface PersonCardProps {
  person: OrgChartPosition;
  role?: BuyerRole;
  persona?: PersonaType;
  onClick: () => void;
  isHighlighted?: boolean;
  isMatching?: boolean;
}

export function PersonCard({ 
  person, 
  role, 
  persona, 
  onClick, 
  isHighlighted = false,
  isMatching = true 
}: PersonCardProps) {
  // Apply alumni styling
  const isAlumni = person.isAlumni;
  const cardOpacity = isAlumni ? 'opacity-60' : '';
  const additionalDimming = !isMatching ? 'opacity-30 grayscale hover:opacity-50' : '';

  return (
    <Card 
      className={`cursor-pointer transition-all duration-200 hover:shadow-md hover:scale-105 org-card border border-border ${cardOpacity} ${
        isHighlighted ? 'ring-2 ring-primary shadow-md' : ''
      } ${additionalDimming}`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className={`w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center text-primary-foreground font-semibold text-sm flex-shrink-0 shadow-sm ${
            !isMatching ? 'opacity-60' : ''
          }`}>
            {person.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className={`font-semibold truncate ${
                isMatching ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                {person.fullName}
              </h3>
              {isAlumni && (
                <Badge variant="secondary" className="text-xs">
                  Alum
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
          {role && (
            <Badge 
              className={`${getUpdatedRoleColor(role)} ${!isMatching ? 'opacity-50' : ''}`} 
              variant="secondary"
            >
              {role}
            </Badge>
          )}
          {persona && (
            <Badge 
              variant="outline" 
              className={`ml-1 ${!isMatching ? 'opacity-50' : ''}`}
            >
              {persona}
            </Badge>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              // onClick={(e) => {
              //   e.stopPropagation();
              //   window.open(`/company/contacts?contactId=${person.id}`, '_blank');
              // }}
              className={`p-1 h-auto ${!isMatching ? 'opacity-50' : ''}`}
              title="Open in new tab"
            >
              <User className="w-4 h-4 text-muted-foreground hover:text-primary" />
            </Button>
            {person.linkedInUrl && (
              <Button
                variant="ghost"
                size="sm"
                // onClick={(e) => {
                //   e.stopPropagation();
                //   window.open(person.linkedInUrl, '_blank');
                // }}
                className={`p-1 h-auto ${!isMatching ? 'opacity-50' : ''}`}
                title="Open LinkedIn profile"
              >
                <ExternalLink className="w-4 h-4 text-muted-foreground hover:text-primary" />
              </Button>
            )}
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className={`text-xs ${!isMatching ? 'opacity-50' : ''}`}
          >
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}