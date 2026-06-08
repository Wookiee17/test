import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export interface Tab {
  id: string;
  title: string;
  type: 'deal' | 'dealHealth' | 'company' | 'contact' | 'meeting' | 'other';
  data: Record<string, unknown>; // This will store the data needed for the tab content (dealId, companyId, meetingId, etc.)
  icon?: React.ReactNode;
  closable?: boolean; // Override default close-button visibility (deal tabs suppress × by default)
}

interface TabsContainerProps {
  tabs: Tab[];
  activeTabId: string | null;
  onTabClick: (tabId: string) => void;
  onTabClose: (tabId: string) => void;
  onTabAdd?: () => void;
}

const TabsContainer: React.FC<TabsContainerProps> = ({
  tabs,
  activeTabId,
  onTabClick,
  onTabClose,
  onTabAdd,
}) => {
  // Handle tab drag and drop for reordering
  const [draggedTab, setDraggedTab] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, tabId: string) => {
    setDraggedTab(tabId);
    // Required for Firefox
    e.dataTransfer.setData('text/plain', tabId);
    // Make the drag image transparent
    const dragImage = document.createElement('div');
    dragImage.style.opacity = '0';
    document.body.appendChild(dragImage);
    e.dataTransfer.setDragImage(dragImage, 0, 0);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetTabId: string) => {
    e.preventDefault();
    if (draggedTab && draggedTab !== targetTabId) {
      // This would be implemented in the parent component
      // onTabReorder(draggedTab, targetTabId);
    }
    setDraggedTab(null);
  };

  const handleDragEnd = () => {
    setDraggedTab(null);
  };

  return (
    <div className="flex items-center bg-teams-background border-b border-teams-divider overflow-x-auto px-2 py-1 relative">
      {tabs.map((tab, index) => (
        <div
          key={tab.id}
          className={`
            flex items-center pl-4 pr-6 py-1.5 mr-4 relative
            transition-all duration-200 ease-in-out transform
            ${activeTabId === tab.id 
              ? "text-white bg-teams-selected font-semibold"
                  : "text-teams-foreground hover:text-white hover:bg-teams-hover"}
            ${index === 0 ? 'ml-0' : '-ml-2'}
            ${activeTabId === tab.id ? 'z-10' : 'z-0'}
            cursor-pointer select-none
            border border-l-0 border-r-0
            rounded-r-lg
            ${index > 0 ? 'border-l border-teams-divider' : ''}
            ${activeTabId === tab.id ? 'hover:bg-teams-selected/90' : 'hover:bg-teams-hover'}
          `}
          onClick={() => onTabClick(tab.id)}
          draggable
          onDragStart={(e) => handleDragStart(e, tab.id)}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, tab.id)}
          onDragEnd={handleDragEnd}
        >
          {/* Subtle glow effect for active tab */}
          {activeTabId === tab.id && (
            <span className="absolute inset-0 bg-black/20 opacity-50 animate-pulse-subtle pointer-events-none rounded-r-lg" />
          )}

          {/* Tab icon */}
          {tab.icon && (
            <span className={`mr-2 ${activeTabId === tab.id ? 'text-white' : 'text-teams-foreground'}`}>
              {tab.icon}
            </span>
          )}
          
          {/* Tab title */}
          <span className={`truncate max-w-[120px] text-sm font-medium ${activeTabId === tab.id ? 'text-white' : (tab.type === 'deal' ? 'text-teams-primary font-semibold' : 'text-teams-foreground dark:hover:text-white hover:text-teams-foreground')}`}>
            {/^(no\s+name\s*)+$/i.test((tab.title || '').trim()) ? 'no name' : tab.title}
          </span>
          
          {/* Close button - hidden for deal tabs unless explicitly marked closable */}
          {(tab.type !== 'deal' || tab.closable) && (
            <button
              className={`ml-1.5 p-0.5 rounded-full absolute right-1.5
                ${activeTabId === tab.id 
                  ? 'text-white hover:bg-white/20'
                  : 'text-teams-foreground-muted hover:bg-teams-bg-hover hover:text-teams-foreground'}
                transition-colors duration-200`}
              onClick={(e) => {
                e.stopPropagation();
                onTabClose(tab.id);
              }}
            >
              <X size={14} className="w-3.5 h-3.5" />
            </button>
          )}
          
          {/* Active tab indicator - Removed as we're using filled style */}
        </div>
      ))}
      
      {/* Add new tab button */}
      {onTabAdd && (
        <div className="relative z-20 ml-1">
          <button
            className="px-3 py-1.5 bg-teams-bg-secondary hover:bg-teams-bg-hover text-teams-foreground-muted hover:text-teams-foreground rounded-r-lg border border-l-0 border-teams-divider"
            onClick={onTabAdd}
          >
            +
          </button>
        </div>
      )}
    </div>
  );
};

export default TabsContainer;
