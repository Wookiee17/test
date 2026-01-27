import { useState, useEffect } from "react";
import { Search, Filter, Plus, MoreHorizontal, Loader2, AudioLines } from "lucide-react";
import { cn, API_BASE_URL } from "@/lib/utils";
import AddSoundBiteForm from "./AddSoundBiteForm";

// Define the SoundBite type based on the API response
export interface SoundBite {
  id: string;
  customerId: string;
  orgId: string;
  phrase: string;
  context: string;
  isActive: boolean;
}

interface SoundBiteListProps {
  onSoundBiteClick: (soundBite: SoundBite) => void;
  selectedSoundBiteId: string | null;
  refreshTrigger?: number; // Increment this value to trigger a refresh
}

export default function SoundBiteList({
  onSoundBiteClick,
  selectedSoundBiteId,
  refreshTrigger = 0
}: SoundBiteListProps) {
  const [searchValue, setSearchValue] = useState("");
  const [soundBites, setSoundBites] = useState<SoundBite[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const fetchSoundBites = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/420A005A`, {
        headers: {
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch sound bites');
      }

      const data = await response.json();
      if (data.success) {
        setSoundBites(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch sound bites');
      }
    } catch (error) {
      console.error('Error fetching sound bites:', error);
      setError(error instanceof Error ? error.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSoundBites();
  }, [refreshTrigger]); // Re-fetch when refreshTrigger changes

  const filteredSoundBites = soundBites.filter(soundBite => 
    soundBite.phrase.toLowerCase().includes(searchValue.toLowerCase()) ||
    soundBite.context.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
      <div className="p-4 flex justify-between items-center">
        <h2 className="text-xs font-semibold">Sound Bites</h2>
        <div className="flex gap-2">
          {/* <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Filter className="w-5 h-5 text-muted-foreground" />
          </button> */}
          <button 
            onClick={() => setShowAddForm(true)}
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
          >
            <Plus className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search sound bites"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full">
            <Loader2 className="w-8 h-8 text-primary animate-spin mb-2" />
            <p className="text-xs text-muted-foreground">Loading sound bites...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full p-4 text-center">
            <p className="text-xs text-red-500 mb-2">{error}</p>
            <button 
              onClick={fetchSoundBites}
              className="px-4 py-2 rounded-md text-sm bg-teams-hover text-foreground teams-transition"
            >
              Try Again
            </button>
          </div>
        ) : filteredSoundBites.length > 0 ? (
          filteredSoundBites.map((soundBite) => (
            <div
              key={soundBite.id}
              onClick={() => onSoundBiteClick(soundBite)}
              className={cn(
                "px-4 py-3 cursor-pointer teams-transition",
                selectedSoundBiteId === soundBite.id
                  ? "bg-teams-selected"
                  : "hover:bg-teams-hover"
              )}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-teams-icon-hover flex items-center justify-center">
                  <AudioLines className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-medium truncate">
                      {soundBite.phrase}
                    </h3>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                    {soundBite.context}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm p-4 text-center">
            {searchValue ? (
              <p>No sound bites found matching "{searchValue}"</p>
            ) : (
              <p>No sound bites found. Add your first sound bite using the + button above.</p>
            )}
          </div>
        )}
      </div>

      {showAddForm && (
        <AddSoundBiteForm
          onClose={() => setShowAddForm(false)}
          onSuccess={fetchSoundBites}
        />
      )}
    </div>
  );
}
