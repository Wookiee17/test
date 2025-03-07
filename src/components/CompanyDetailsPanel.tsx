
import { X, Search } from 'lucide-react';
import Masonry from "react-masonry-css";

const CompanyDetailsPanel = () => {
  const participants = [
    { name: 'Prasad', avatar: 'P', isActive: true },
    { name: 'Gagandeep Singh', avatar: 'GS', isActive: true },
    { name: 'Roshan M', avatar: 'RM', isActive: false },
    { name: 'SM', avatar: 'SM', isActive: true },
    { name: 'UU', avatar: 'UU', isActive: false },
  ];
  
  const links = [
    { 
      title: 'https://web.get1page.com/complete?s=(CHECK...',
      author: 'Roshan M',
      date: '9/18/24 10:19 AM',
      isUrl: true
    },
    { 
      title: 'Stripe Checkout',
      author: 'Roshan M',
      date: '9/17/24 1:46 PM',
      isUrl: false
    },
    { 
      title: 'buy.stripe.com',
      author: 'Roshan M',
      date: '9/16/24 6:14 PM',
      isUrl: true
    },
    { 
      title: 'buy.stripe.com',
      author: 'Roshan M',
      date: '9/16/24 6:14 PM',
      isUrl: true
    },
    { 
      title: 'buy.stripe.com',
      author: 'Roshan M',
      date: '9/16/24 6:14 PM',
      isUrl: true
    },
  ];
  
  return (
    <div className="w-72 border-l border-teams-divider flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-teams-divider flex items-center justify-between">
        <h3 className="font-medium">In this chat</h3>
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-muted-foreground" />
          <X className="w-4 h-4 text-muted-foreground cursor-pointer" />
        </div>
      </div>
      
      <div className="overflow-y-auto flex-1">
        <div className="p-4">
          <h4 className="text-sm font-medium mb-2">People (4), agents, and bots</h4>
          <div className="flex flex-wrap gap-2 mb-3">
            {participants.map((participant, index) => (
              <div key={index} className="teams-avatar w-8 h-8 relative" style={{ backgroundColor: getAvatarColor(participant.avatar) }}>
                <span>{participant.avatar}</span>
                {participant.isActive && (
                  <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-teams"></div>
                )}
              </div>
            ))}
          </div>
          <button className="text-xs text-teams-selected">See all</button>
        </div>
        
        <div className="border-t border-teams-divider p-4">
          <h4 className="text-sm font-medium mb-2">Shared</h4>
          <div className="space-y-3">
            {links.map((link, index) => (
              <div key={index} className="flex gap-3">
                <div className="w-6 h-6 flex-shrink-0 bg-teams-input rounded flex items-center justify-center">
                  <LinkIcon className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate text-teams-selected hover:underline cursor-pointer">
                    {link.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {link.author} · {link.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <button className="text-xs text-teams-selected mt-3">See all</button>
        </div>
      </div>
    </div>
  );
};

// Helper function to generate consistent avatar colors
const getAvatarColor = (initials: string) => {
  const colors = [
    '#7B83EB', // purple/blue
    '#E17055', // orange
    '#0EA5E9', // blue
    '#6B7280', // gray
    '#8B5CF6', // purple
  ];
  
  // Simple hash function to consistently map initials to colors
  const hash = initials.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
};

// Link icon component
const LinkIcon = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
    className={className}
  >
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

export default CompanyDetailsPanel;
