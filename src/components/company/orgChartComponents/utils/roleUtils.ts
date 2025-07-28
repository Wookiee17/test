import { BuyerRole } from '../types';

export const BUYER_ROLES: BuyerRole[] = [
  'Decision Maker', 'Influencer', 'Champion', 'Detractor', 'Gatekeeper', 
  'User', 'Economic Buyer', 'Technical Buyer', 'Coach', 'Blocker', 
  'Sponsor', 'Procurement', 'Evaluator', 'End User', 'Initiator', 
  'Approver', 'Recommender'
];

export const getRoleColor = (role?: BuyerRole): string => {
  if (!role) return '';
  
  const colors: Record<BuyerRole, string> = {
    'Decision Maker': 'bg-red-100 text-red-800 border-red-200',
    'Economic Buyer': 'bg-red-100 text-red-800 border-red-200',
    'Influencer': 'bg-blue-100 text-blue-800 border-blue-200',
    'Champion': 'bg-green-100 text-green-800 border-green-200',
    'Coach': 'bg-green-100 text-green-800 border-green-200',
    'Sponsor': 'bg-green-100 text-green-800 border-green-200',
    'Technical Buyer': 'bg-purple-100 text-purple-800 border-purple-200',
    'Evaluator': 'bg-purple-100 text-purple-800 border-purple-200',
    'Gatekeeper': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'Procurement': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'Detractor': 'bg-orange-100 text-orange-800 border-orange-200',
    'Blocker': 'bg-orange-100 text-orange-800 border-orange-200',
    'User': 'bg-gray-100 text-gray-800 border-gray-200',
    'End User': 'bg-gray-100 text-gray-800 border-gray-200',
    'Initiator': 'bg-indigo-100 text-indigo-800 border-indigo-200',
    'Approver': 'bg-indigo-100 text-indigo-800 border-indigo-200',
    'Recommender': 'bg-teal-100 text-teal-800 border-teal-200'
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
    'Recommender': 'Makes recommendations but doesn\'t decide'
  };
  
  return descriptions[role] || '';
};