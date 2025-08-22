import { BuyerRole } from '../types';

export const BUYER_ROLES: BuyerRole[] = [
  'Decision Maker', 'Influencer', 'Champion', 'Detractor', 'Gatekeeper', 
  'User', 'Economic Buyer', 'Technical Buyer', 'Coach', 'Blocker', 
  'Sponsor', 'Procurement', 'Evaluator', 'End User', 'Initiator', 
  'Approver', 'Recommender', 'None'
];

export const getRoleColor = (role?: BuyerRole): string => {
  if (!role) return '';
  
  const colors: Record<BuyerRole, string> = {
    'Decision Maker': 'border !bg-red-100 !text-red-800 !border-red-200 dark:!bg-red-900/30 dark:!text-red-300 dark:!border-red-700',
    'Economic Buyer': 'border !bg-red-100 !text-red-800 !border-red-200 dark:!bg-red-900/30 dark:!text-red-300 dark:!border-red-700',
    'Influencer': 'border !bg-blue-100 !text-blue-800 !border-blue-200 dark:!bg-blue-900/30 dark:!text-blue-300 dark:!border-blue-700',
    'Champion': 'border !bg-green-100 !text-green-800 !border-green-200 dark:!bg-green-900/30 dark:!text-green-300 dark:!border-green-700',
    'Coach': 'border !bg-green-100 !text-green-800 !border-green-200 dark:!bg-green-900/30 dark:!text-green-300 dark:!border-green-700',
    'Sponsor': 'border !bg-green-100 !text-green-800 !border-green-200 dark:!bg-green-900/30 dark:!text-green-300 dark:!border-green-700',
    'Technical Buyer': 'border !bg-purple-100 !text-purple-800 !border-purple-200 dark:!bg-purple-900/30 dark:!text-purple-300 dark:!border-purple-700',
    'Evaluator': 'border !bg-purple-100 !text-purple-800 !border-purple-200 dark:!bg-purple-900/30 dark:!text-purple-300 dark:!border-purple-700',
    'Gatekeeper': 'border !bg-yellow-100 !text-yellow-800 !border-yellow-200 dark:!bg-yellow-900/30 dark:!text-yellow-300 dark:!border-yellow-700',
    'Procurement': 'border !bg-yellow-100 !text-yellow-800 !border-yellow-200 dark:!bg-yellow-900/30 dark:!text-yellow-300 dark:!border-yellow-700',
    'Detractor': 'border !bg-orange-100 !text-orange-800 !border-orange-200 dark:!bg-orange-900/30 dark:!text-orange-300 dark:!border-orange-700',
    'Blocker': 'border !bg-orange-100 !text-orange-800 !border-orange-200 dark:!bg-orange-900/30 dark:!text-orange-300 dark:!border-orange-700',
    'User': 'border !bg-gray-100 !text-gray-800 !border-gray-200 dark:!bg-gray-900/30 dark:!text-gray-300 dark:!border-gray-700',
    'End User': 'border !bg-gray-100 !text-gray-800 !border-gray-200 dark:!bg-gray-900/30 dark:!text-gray-300 dark:!border-gray-700',
    'Initiator': 'border !bg-indigo-100 !text-indigo-800 !border-indigo-200 dark:!bg-indigo-900/30 dark:!text-indigo-300 dark:!border-indigo-700',
    'Approver': 'border !bg-indigo-100 !text-indigo-800 !border-indigo-200 dark:!bg-indigo-900/30 dark:!text-indigo-300 dark:!border-indigo-700',
    'Recommender': 'border !bg-teal-100 !text-teal-800 !border-teal-200 dark:!bg-teal-900/30 dark:!text-teal-300 dark:!border-teal-700',
    'None': 'border !bg-gray-100 !text-gray-800 !border-gray-200 dark:!bg-gray-900/30 dark:!text-gray-300 dark:!border-gray-700'
  };
  
  return colors[role] || '';
};

export const getRoleDescription = (role: BuyerRole): string => {
  const descriptions: Record<BuyerRole, string> = {
    'Decision Maker': 'Has final authority to make purchasing decisions',
    'Economic Buyer': 'Controls the budget and financial approval',
    'Influencer': 'Influences the decision but doesn\'t make final call',
    'Champion': 'Advocates for your solution internally',
    'Coach': 'Provides guidance and insider information',
    'Sponsor': 'Senior-level supporter of the initiative',
    'Technical Buyer': 'Evaluates technical aspects and requirements',
    'Evaluator': 'Assesses and compares different solutions',
    'Gatekeeper': 'Controls access to decision makers',
    'Procurement': 'Handles purchasing process and negotiations',
    'Detractor': 'Opposes or creates obstacles to the purchase',
    'Blocker': 'Actively blocks or prevents the purchase',
    'User': 'Will use the product or service daily',
    'End User': 'Final consumer of the product or service',
    'Initiator': 'Started the buying process or identified the need',
    'Approver': 'Must approve the purchase before it proceeds',
    'Recommender': 'Makes recommendations but doesn\'t decide',
    'None': 'No buyer role assigned. This person does not have a specific role in the buying process.'
  };
  
  return descriptions[role] || '';
};