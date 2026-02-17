import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { useTagsContext } from "@/contexts/useTagsContext";
import { WebSocketTag } from "@/contexts/TagsTypes";

interface KeywordsCardProps {
  className?: string;
  onTagSelect?: (tagId: string) => void;
}

export function KeywordsCard({ className, onTagSelect }: KeywordsCardProps) {
  const { wsTagsReceived } = useTagsContext();
  const [displayedTags, setDisplayedTags] = useState<WebSocketTag[]>([]);

  // Update displayed tags when new tags are received from WebSocket
  useEffect(() => {
    setDisplayedTags(wsTagsReceived);
  }, [wsTagsReceived]);

  // Generate a random color for tags
  const getTagColor = (tagType: string, tagName: string) => {
    // Predefined color pairs (background, text)
    const colorPairs = [
      { bg: '#6532a8', text: '#ffffff' }, // Purple
      { bg: '#2563eb', text: '#ffffff' }, // Blue
      { bg: '#16a34a', text: '#ffffff' }, // Green
      { bg: '#dc2626', text: '#ffffff' }, // Red
      { bg: '#ea580c', text: '#ffffff' }, // Orange
      { bg: '#0891b2', text: '#ffffff' }, // Cyan
      { bg: '#4f46e5', text: '#ffffff' }, // Indigo
      { bg: '#be185d', text: '#ffffff' }, // Pink
    ];
    
    // Use a hash of the tag name to consistently get the same color for the same tag
    let hash = 0;
    const str = tagType + tagName;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Get a consistent index based on the hash
    const index = Math.abs(hash) % colorPairs.length;
    return colorPairs[index];
  };

  // Format tag display name
  const formatTagName = (tag: string) => {
    return tag.replace(/_/g, ' ').toLowerCase().replace(/\\b\\w/g, l => l.toUpperCase());
  };

  return (
    <div className={`bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors ${className}`}>
      <h2 className="text-xs font-semibold mb-4">Keywords in the call</h2>
      
      {/* Keywords in the call section */}
      <div className="bg-[#1e1e1e] rounded-lg p-4">
        {displayedTags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {displayedTags.map(tag => (
              <div 
                key={tag.id}
                className="flex items-center gap-1 px-2 py-1 rounded-md text-xs cursor-pointer"
                style={{
                  backgroundColor: getTagColor(tag.type_name, tag.name).bg,
                  color: getTagColor(tag.type_name, tag.name).text
                }}
                onClick={() => onTagSelect && onTagSelect(tag.id)}
              >
                <span>{tag.type_name} : {formatTagName(tag.name)}</span>
                <X className="w-3 h-3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-2">
            <p className="text-xs text-muted-foreground">No keywords detected yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

