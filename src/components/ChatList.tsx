
import { useState } from 'react';
import { Search, Filter, Plus, MoreHorizontal } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface ChatItem {
  id: string;
  avatar: string;
  name: string;
  lastMessage: string;
  timestamp: Date;
  unread: boolean;
}

const mockChats: ChatItem[] = [
  {
    id: '1',
    avatar: 'GS',
    name: 'Gagandeep Singh',
    lastMessage: 'translations?',
    timestamp: new Date(2024, 8, 17, 15, 18),
    unread: true
  },
  {
    id: '2',
    avatar: 'RM',
    name: 'Roshan M (Unverified)',
    lastMessage: 'yes',
    timestamp: new Date(2024, 8, 17, 15, 18),
    unread: false
  },
  {
    id: '3',
    avatar: '1P',
    name: '1Page',
    lastMessage: 'Welcome to 1Page Bot! This bot helps you...',
    timestamp: new Date(2024, 10, 28),
    unread: false
  },
  {
    id: '4',
    avatar: 'UU',
    name: 'Unknown User, Unknown User',
    lastMessage: 'Unknown User: you are already present',
    timestamp: new Date(2024, 10, 25),
    unread: false
  },
  {
    id: '5',
    avatar: 'RS',
    name: 'Riya, Savitha, +3',
    lastMessage: 'Riya: Can you send the curl?',
    timestamp: new Date(2024, 9, 31),
    unread: false
  },
  {
    id: '6',
    avatar: 'M',
    name: 'Mamatha',
    lastMessage: 'You: Google service Setup https://demos.ge...',
    timestamp: new Date(2024, 9, 17),
    unread: false
  },
  {
    id: '7',
    avatar: 'EH',
    name: 'Evening Huddle',
    lastMessage: 'Unknown User: curl \'https://cros-anywhere-...',
    timestamp: new Date(2024, 9, 16),
    unread: false
  },
];

const ChatList = () => {
  const [searchValue, setSearchValue] = useState("");
  const [selectedChat, setSelectedChat] = useState('1');
  
  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
      <div className="p-4 flex justify-between items-center">
        <h2 className="text-xs font-semibold">Chat</h2>
        <div className="flex gap-2">
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Filter className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Plus className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>
      
      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Filter by name"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {mockChats.map((chat) => (
          <div 
            key={chat.id}
            onClick={() => setSelectedChat(chat.id)}
            className={cn(
              "px-4 py-3 cursor-pointer teams-transition", 
              selectedChat === chat.id ? "bg-teams-hover" : "hover:bg-teams-hover"
            )}
          >
            <div className="flex items-start gap-3">
              <div className={cn(
                "teams-avatar w-10 h-10 text-sm flex-shrink-0", 
                chat.avatar === 'GS' && "bg-purple-600",
                chat.avatar === 'RM' && "bg-red-600",
                chat.avatar === '1P' && "bg-green-600",
                chat.avatar === 'UU' && "bg-gray-600",
                chat.avatar === 'RS' && "bg-blue-600",
                chat.avatar === 'M' && "bg-pink-600",
                chat.avatar === 'EH' && "bg-indigo-600"
              )}>
                <span>{chat.avatar}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <h3 className={cn(
                    "text-sm font-medium truncate", 
                    chat.unread && "font-semibold"
                  )}>
                    {chat.name}
                  </h3>
                  <span className="text-xs text-muted-foreground ml-2 whitespace-nowrap">
                    {chat.timestamp.getFullYear() === new Date().getFullYear() 
                      ? format(chat.timestamp, 'MM/dd/yyyy')
                      : format(chat.timestamp, 'MM/dd/yyyy')
                    }
                  </span>
                </div>
                <p className={cn(
                  "text-xs text-muted-foreground truncate mt-1", 
                  chat.unread && "text-white"
                )}>
                  {chat.lastMessage}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChatList;

