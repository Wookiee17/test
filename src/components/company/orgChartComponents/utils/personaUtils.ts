import { PersonaType } from '../types';

export const PERSONA_TYPES: PersonaType[] = ['Target Buyer', 'User Persona', 'None'];

export const getPersonaDescription = (persona: PersonaType): string => {
  const descriptions: Record<PersonaType, string> = {
    'Target Buyer': 'Primary decision maker or key influencer in the buying process. This person is most likely to purchase your solution.',
    'User Persona': 'End user who will interact with the product daily. Important for understanding usage patterns and requirements.',
    'None': 'No persona assigned. This person does not have a specific buyer persona classification.'
  };
  
  return descriptions[persona] || '';
};

export const getPersonaIcon = (persona: PersonaType): string => {
  const icons: Record<PersonaType, string> = {
    'Target Buyer': 'Target',
    'User Persona': 'Users',
    'None': 'X'
  };
  
  return icons[persona] || 'User';
};

export const getPersonaColor = (persona: PersonaType): string => {
  const colors: Record<PersonaType, string> = {
    'Target Buyer': 'border !bg-red-100 !text-red-800 !border-red-200 dark:!bg-red-900/30 dark:!text-red-300 dark:!border-red-700',
    'User Persona': 'border !bg-blue-100 !text-blue-800 !border-blue-200 dark:!bg-blue-900/30 dark:!text-blue-300 dark:!border-blue-700',
    'None': 'border !bg-gray-100 !text-gray-800 !border-gray-200 dark:!bg-gray-900/30 dark:!text-gray-300 dark:!border-gray-700'
  };
  
  return colors[persona] || 'border !bg-gray-100 !text-gray-800 !border-gray-200 dark:!bg-gray-900/30 dark:!text-gray-300 dark:!border-gray-700';
};