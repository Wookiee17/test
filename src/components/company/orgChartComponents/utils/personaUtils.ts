import { PersonaType } from '../types';

export const PERSONA_TYPES: PersonaType[] = ['Target Buyer', 'User Persona'];

export const getPersonaDescription = (persona: PersonaType): string => {
  const descriptions: Record<PersonaType, string> = {
    'Target Buyer': 'Primary decision maker or key influencer in the buying process. This person is most likely to purchase your solution.',
    'User Persona': 'End user who will interact with the product daily. Important for understanding usage patterns and requirements.'
  };
  
  return descriptions[persona] || '';
};

export const getPersonaIcon = (persona: PersonaType): string => {
  const icons: Record<PersonaType, string> = {
    'Target Buyer': 'Target',
    'User Persona': 'Users'
  };
  
  return icons[persona] || 'User';
};

export const getPersonaColor = (persona: PersonaType): string => {
  const colors: Record<PersonaType, string> = {
    'Target Buyer': 'bg-red-100 text-red-800 border-red-200',
    'User Persona': 'bg-blue-100 text-blue-800 border-blue-200'
  };
  
  return colors[persona] || '';
};