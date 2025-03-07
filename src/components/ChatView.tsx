
import { useState } from 'react';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';

interface ChatViewProps {
  onToggleDetails: () => void;
}

const mockMessages = [
  {
    id: '1',
    sender: {
      id: 'user1',
      name: 'Gagandeep Singh',
      avatar: 'GS'
    },
    text: 'what?',
    timestamp: new Date(2024, 8, 17, 15, 18),
    isCurrentUser: false
  },
  {
    id: '2',
    sender: {
      id: 'user2',
      name: 'Roshan M (Unverified)',
      avatar: 'RM'
    },
    text: 'i think new text of credit card is there to add',
    timestamp: new Date(2024, 8, 17, 15, 18),
    isCurrentUser: true
  },
  {
    id: '3',
    sender: {
      id: 'user1',
      name: 'Gagandeep Singh',
      avatar: 'GS'
    },
    text: 'translations?',
    timestamp: new Date(2024, 8, 17, 15, 20),
    isCurrentUser: false
  },
  {
    id: '4',
    sender: {
      id: 'user2',
      name: 'Roshan M (Unverified)',
      avatar: 'RM'
    },
    text: 'yes',
    timestamp: new Date(2024, 8, 17, 15, 21),
    isCurrentUser: true
  },
  {
    id: '5',
    sender: {
      id: 'user1',
      name: 'Gagandeep Singh',
      avatar: 'GS'
    },
    text: 'ok',
    timestamp: new Date(2024, 8, 17, 15, 22),
    isCurrentUser: false
  },
  {
    id: '6',
    sender: {
      id: 'user1',
      name: 'Gagandeep Singh',
      avatar: 'GS'
    },
    text: 'send me the latest',
    timestamp: new Date(2024, 8, 17, 15, 23),
    isCurrentUser: false
  },
  {
    id: '7',
    sender: {
      id: 'user2',
      name: 'Roshan M (Unverified)',
      avatar: 'RM'
    },
    text: 'ok',
    timestamp: new Date(2024, 8, 17, 15, 24),
    isCurrentUser: true
  },
  {
    id: '8',
    sender: {
      id: 'user1',
      name: 'Gagandeep Singh',
      avatar: 'GS'
    },
    text: 'i will stop',
    timestamp: new Date(2024, 8, 17, 15, 25),
    isCurrentUser: false
  },
  {
    id: '9',
    sender: {
      id: 'user3',
      name: 'Unknown User (Unverified)',
      avatar: 'UU'
    },
    text: '',
    timestamp: new Date(2024, 8, 18, 10, 19),
    isCurrentUser: false
  },
  {
    id: '10',
    sender: {
      id: 'user4',
      name: 'Prasad',
      avatar: 'P'
    },
    text: 'https://web.get1page.com/complete?s=(CHECKOUT_SESSION_ID)&sub=freemium',
    timestamp: new Date(2024, 8, 18, 9, 47),
    isCurrentUser: false
  }
];

const ChatView = ({ onToggleDetails }: ChatViewProps) => {
  const [messages, setMessages] = useState(mockMessages);
  
  const handleSendMessage = (text: string) => {
    const newMessage = {
      id: Date.now().toString(),
      sender: {
        id: 'user2',
        name: 'Roshan M (Unverified)',
        avatar: 'RM'
      },
      text,
      timestamp: new Date(),
      isCurrentUser: true
    };
    
    setMessages([...messages, newMessage]);
  };
  
  return (
    <div className="flex-1 flex flex-col h-full">
      <ChatHeader 
        chatName="payments" 
        onToggleDetails={onToggleDetails}
      />
      <MessageList messages={messages} />
      <MessageInput onSendMessage={handleSendMessage} />
    </div>
  );
};

export default ChatView;
