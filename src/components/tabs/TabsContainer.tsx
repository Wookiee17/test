import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export interface Tab {
  id: string;
  title: string;
  type: 'deal' | 'company' | 'contact' | 'other';
  data: Record<string, unknown>; // This will store the data needed for the tab content (dealId, companyId, etc.)
  icon?: React.ReactNode;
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
    <div className="flex items-center bg-teams-bg-secondary border-b border-teams-border overflow-x-auto">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className={`
            flex items-center px-3 py-2 border-r border-teams-border relative
            ${activeTabId === tab.id ? 'bg-teams-bg text-teams-foreground' : 'bg-teams-bg-secondary text-teams-foreground-muted hover:bg-teams-bg-hover'}
            cursor-pointer select-none
          `}
          onClick={() => onTabClick(tab.id)}
          draggable
          onDragStart={(e) => handleDragStart(e, tab.id)}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, tab.id)}
          onDragEnd={handleDragEnd}
        >
          {/* Tab icon */}
          {tab.icon && <span className="mr-2">{tab.icon}</span>}
          
          {/* Tab title */}
          <span className="truncate max-w-[150px]">{tab.title}</span>
          
          {/* Close button */}
          <button
            className="ml-2 p-1 rounded-full hover:bg-teams-bg-hover text-teams-foreground-muted hover:text-teams-foreground"
            onClick={(e) => {
              e.stopPropagation();
              onTabClose(tab.id);
            }}
          >
            <X size={14} />
          </button>
          
          {/* Active tab indicator */}
          {activeTabId === tab.id && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teams-primary" />
          )}
        </div>
      ))}
      
      {/* Add new tab button */}
      {onTabAdd && (
        <button
          className="px-3 py-2 hover:bg-teams-bg-hover text-teams-foreground-muted hover:text-teams-foreground"
          onClick={onTabAdd}
        >
          +
        </button>
      )}
    </div>
  );
};

export default TabsContainer;
