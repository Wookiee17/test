import { useState, useEffect, useCallback } from "react";
import { Search, X, AudioLines, Loader2, GripHorizontal } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTagsContext } from "@/contexts/useTagsContext";
import { WebSocketTag } from "@/contexts/TagsTypes";
import { useSoundbitesContext } from "@/contexts/useSoundbitesContext";
import { WebSocketSoundbite } from "@/contexts/SoundbitesTypes";
import { toast } from "@/components/ui/use-toast";

// Define the SoundBite type based on the API response
export interface SoundBite {
  id: string;
  customerId: string;
  orgId: string;
  phrase: string;
  context: string;
  isActive: boolean;
}

// Interface for WebSocket phrases (similar to WebSocketTag)
export interface WebSocketPhrase {
  id: string;
  phrase: string;
}

interface SoundBitesCardProps {
  className?: string;
  companies?: { id: string; name: string; domain?: string }[];
}

export function SoundBitesCard({ className, companies = [] }: SoundBitesCardProps) {
  const [allPhrases, setAllPhrases] = useState<SoundBite[]>([]);
  const [selectedPhrases, setSelectedPhrases] = useState<SoundBite[]>([]);
  const [searchValue, setSearchValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [soundBites, setSoundBites] = useState<SoundBite[]>([]);
  const [isLoadingSoundBites, setIsLoadingSoundBites] = useState(false);
  const [selectedSoundBite, setSelectedSoundBite] = useState<SoundBite | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Get tags from WebSocket via context - we'll use these as phrases
  const { wsTagsReceived } = useTagsContext();
  
  // Get soundbites from WebSocket via context
  const { wsSoundbites } = useSoundbitesContext();

  // Create a function to call the /87DA9B36 API
  const createCompanySoundbite = useCallback(async (soundBiteId: string, isActive: boolean) => {
    try {
      // Get the company IDs from the meeting data
      const companyIds = companies.map(company => company.id);
      
      if (companyIds.length === 0) {
        console.log('No company IDs available for the meeting');
        return;
      }
      
      console.log(`Calling /87DA9B36 API with soundBiteId: ${soundBiteId}, isActive: ${isActive}, companyIds:`, companyIds);
      
      const response = await fetch(`${API_BASE_URL}/87DA9B36`, {
        method: 'POST',
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          SoundBiteId: soundBiteId,
          CompanyIds: companyIds,
          IsActive: isActive
        })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to create company soundbite: ${response.status} ${response.statusText}`);
      }
      
    } catch (error) {
      console.error("Error creating company soundbite:", error);
      
    }
  }, [companies]);

  // Fetch the latest sound bites (no filtering)
  const fetchLatestSoundBites = useCallback(async () => {
    setIsLoadingSoundBites(true);
    try {
      const response = await fetch(`${API_BASE_URL}/420A005A`, {
        headers: {
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch sound bites: ${response.status} ${response.statusText}`);
      }

      const responseData = await response.json();
      console.log('Latest sound bites API response:', responseData);
      
      if (responseData.success && Array.isArray(responseData.data)) {
        // Sort by phrase alphabetically and limit to the latest 3 sound bites
        const sortedSoundBites = [...responseData.data].sort((a, b) => {
          return a.phrase.localeCompare(b.phrase);
        });
        setSoundBites(sortedSoundBites.slice(0, 3));
      } else {
        setSoundBites([]);
      }
    } catch (error) {
      console.error("Error fetching latest sound bites:", error);
      setError("Failed to load latest sound bites");
      setSoundBites([]);
    } finally {
      setIsLoadingSoundBites(false);
    }
  }, []);

  // Fetch sound bites based on selected phrases
  const fetchSoundBites = useCallback(async (phrases: SoundBite[]) => {
    if (phrases.length === 0) {
      // If no phrases are selected, fetch the latest sound bites instead
      return fetchLatestSoundBites();
    }
    
    setIsLoadingSoundBites(true);
    try {
      // Filter the sound bites based on the selected phrases
      const filteredSoundBites = allPhrases.filter(soundBite => 
        phrases.some(phrase => phrase.id === soundBite.id)
      );
      
      setSoundBites(filteredSoundBites);
    } catch (error) {
      console.error("Error filtering sound bites:", error);
      setError("Failed to filter sound bites");
      setSoundBites([]);
    } finally {
      setIsLoadingSoundBites(false);
    }
  }, [allPhrases, fetchLatestSoundBites]);

  // Handle adding a phrase
  const handleAddPhrase = useCallback((phrase: SoundBite) => {
    if (!selectedPhrases.some(p => p.id === phrase.id)) {
      const newSelectedPhrases = [...selectedPhrases, phrase];
      setSelectedPhrases(newSelectedPhrases);
      fetchSoundBites(newSelectedPhrases);
      
      // Call the API with isActive = true for manually added phrases
      createCompanySoundbite(phrase.id, true);
    }
    setSearchValue("");
  }, [selectedPhrases, fetchSoundBites, createCompanySoundbite]);

  // Function to fetch all available phrases
  const fetchPhrases = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/420A005A`, {
        headers: {
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch phrases: ${response.status} ${response.statusText}`);
      }

      const phrasesData = await response.json();
      console.log('Phrases API response:', phrasesData);
      
      if (phrasesData.success && Array.isArray(phrasesData.data)) {
        setAllPhrases(phrasesData.data);
      } else {
        setAllPhrases([]);
      }
    } catch (error) {
      console.error("Error fetching phrases:", error);
      setError("Failed to load phrases");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle removing a phrase
  const handleRemovePhrase = useCallback((phraseId: string) => {
    const newSelectedPhrases = selectedPhrases.filter(phrase => phrase.id !== phraseId);
    setSelectedPhrases(newSelectedPhrases);
    // If no phrases are selected, fetch the latest sound bites
    fetchSoundBites(newSelectedPhrases);
  }, [selectedPhrases, fetchSoundBites]);

  // Fetch phrases and latest sound bites on component mount
  useEffect(() => {
    fetchPhrases();
    fetchLatestSoundBites();
  }, [fetchPhrases, fetchLatestSoundBites]);
  
  // This will log new websocket tags but not automatically add them as phrases
  useEffect(() => {
    if (wsTagsReceived.length > 0) {
      console.log('Received WebSocket tags for phrases:', wsTagsReceived);
    }
  }, [wsTagsReceived]);
  
  // This function has been moved up to fix the order of declarations
  
  // This will log new websocket soundbites and call the API
  useEffect(() => {
    if (wsSoundbites.length > 0) {
      console.log('Received WebSocket soundbites:', wsSoundbites);
      
      // Find the soundbite in allPhrases to get the correct ID
      wsSoundbites.forEach(soundbite => {
        // First check if this soundbite already exists in allPhrases
        const existingPhrase = allPhrases.find(phrase => 
          phrase.phrase.toLowerCase() === soundbite.phrase.toLowerCase()
        );
        
        if (existingPhrase) {
          // Call the API with isActive = false for WebSocket soundbites
          createCompanySoundbite(existingPhrase.id, false);
        } else {
          console.log(`Soundbite "${soundbite.phrase}" not found in the available phrases`);
        }
      });
    }
  }, [wsSoundbites, allPhrases, createCompanySoundbite]);
  
  // Convert WebSocket tag to a phrase format
  const convertWebSocketTagToPhrase = (wsTag: WebSocketTag): SoundBite => {
    return {
      id: wsTag.id,
      customerId: '',
      orgId: '',
      phrase: wsTag.name,
      context: `${wsTag.type_name}: ${wsTag.name}`,
      isActive: true
    };
  };
  
  // Convert WebSocket soundbite to a phrase format
  const convertWebSocketSoundbiteToPhrase = (wsSoundbite: WebSocketSoundbite): SoundBite => {
    return {
      id: wsSoundbite.id,
      customerId: '',
      orgId: '',
      phrase: wsSoundbite.phrase,
      context: wsSoundbite.context || wsSoundbite.phrase,
      isActive: true
    };
  };

  // Filter phrases based on search input
  const filteredPhrases = allPhrases.filter(phrase => 
    phrase.phrase.toLowerCase().includes(searchValue.toLowerCase()) &&
    !selectedPhrases.some(p => p.id === phrase.id)
  );
  
  // This ensures we have all phrases from API for search, but display WebSocket phrases in the top section

  // Generate a random color for phrases
  const getPhraseColor = (phrase: string) => {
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
    
    // Use a hash of the phrase to consistently get the same color for the same phrase
    let hash = 0;
    const str = phrase;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Get a consistent index based on the hash
    const index = Math.abs(hash) % colorPairs.length;
    return colorPairs[index];
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const searchContainer = document.getElementById('phrase-search-container');
      if (searchContainer && !searchContainer.contains(target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className={`bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors ${className}`}>
      <h2 className="text-sm font-semibold mb-4">Sound Bites</h2>
      
      {/* Section 1: Phrases in the call */}
      <div className="bg-[#1e1e1e] rounded-lg p-4 mb-4">
        <h3 className="text-sm font-medium text-white mb-3">Phrases in the call</h3>
        
        <div className="flex flex-wrap gap-2">
          {wsSoundbites.length > 0 ? (
            wsSoundbites.map(soundbite => {
              // Check if this phrase is already in selectedPhrases
              const isAlreadySelected = selectedPhrases.some(p => 
                p.phrase.toLowerCase() === soundbite.phrase.toLowerCase()
              );
              
              return (
                <div 
                  key={soundbite.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', JSON.stringify({
                      id: soundbite.id,
                      phrase: soundbite.phrase,
                      context: soundbite.context,
                      isSoundbite: true
                    }));
                    e.currentTarget.classList.add('opacity-50');
                  }}
                  onDragEnd={(e) => {
                    e.currentTarget.classList.remove('opacity-50');
                  }}
                  className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs cursor-grab ${isAlreadySelected ? 'opacity-50' : ''}`}
                  style={{
                    backgroundColor: getPhraseColor(soundbite.phrase).bg,
                    color: getPhraseColor(soundbite.phrase).text
                  }}
                >
                  <GripHorizontal className="w-3 h-3 mr-1" />
                  <span>{soundbite.phrase}</span>
                </div>
              );
            })
          ) : (
            <div className="text-center w-full py-2">
              <p className="text-sm text-muted-foreground">No phrases detected yet</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Section 2: Search bar */}
      <div className="bg-[#1e1e1e] rounded-lg p-4 mb-4">
        <h3 className="text-sm font-medium text-white mb-3">Search sound bites</h3>
        
        {/* Search input with selected phrases */}
        <div className="relative mb-3" id="phrase-search-container">
          <div 
            className="flex flex-wrap items-center gap-2 p-2 rounded-md bg-[#2d2d2d] border border-[#444] min-h-[40px]"
            onClick={() => setShowDropdown(true)}
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.classList.add('border-teams-icon-DEFAULT');
            }}
            onDragLeave={(e) => {
              e.currentTarget.classList.remove('border-teams-icon-DEFAULT');
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('border-teams-icon-DEFAULT');
              try {
                const data = JSON.parse(e.dataTransfer.getData('text/plain'));
                
                // Check if this is a soundbite or a tag
                if (data.isSoundbite) {
                  // Handle soundbite
                  const phraseAlreadySelected = selectedPhrases.some(phrase => 
                    phrase.phrase.toLowerCase() === data.phrase.toLowerCase()
                  );
                  
                  if (!phraseAlreadySelected) {
                    // First check if this soundbite exists in allPhrases to get the correct ID
                    const existingPhrase = allPhrases.find(phrase => 
                      phrase.phrase.toLowerCase() === data.phrase.toLowerCase()
                    );
                    
                    if (existingPhrase) {
                      // Use the existing phrase with the correct ID
                      handleAddPhrase(existingPhrase);
                      // API call is handled in handleAddPhrase
                    } else {
                      // Use the data from the drag event
                      const newPhrase = {
                        id: data.id,
                        customerId: '',
                        orgId: '',
                        phrase: data.phrase,
                        context: data.context || data.phrase,
                        isActive: true
                      };
                      handleAddPhrase(newPhrase);
                    }
                  }
                } else if (data.name) {
                  // Handle tag
                  const phraseAlreadySelected = selectedPhrases.some(phrase => 
                    phrase.phrase.toLowerCase() === data.name.toLowerCase()
                  );
                  
                  if (!phraseAlreadySelected) {
                    const newPhrase = convertWebSocketTagToPhrase(data);
                    handleAddPhrase(newPhrase);
                  }
                }
              } catch (error) {
                console.error('Error handling dropped phrase:', error);
              }
            }}
          >
            {selectedPhrases.map(phrase => (
              <div 
                key={phrase.id}
                className="flex items-center gap-1 px-2 py-1 rounded-md text-xs"
                style={{
                  backgroundColor: getPhraseColor(phrase.phrase).bg,
                  color: getPhraseColor(phrase.phrase).text
                }}
              >
                <span>{phrase.phrase}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemovePhrase(phrase.id);
                  }}
                  className="hover:opacity-80 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <input
              type="text"
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              placeholder={selectedPhrases.length === 0 ? "Search phrases..." : ""}
              className="flex-1 bg-transparent border-none outline-none text-sm text-white min-w-[80px]"
            />
          </div>
          
          {/* Dropdown for search results */}
          {showDropdown && (
            <div 
              className="absolute top-full left-0 right-0 mt-1 bg-[#2d2d2d] border border-[#444] rounded-md max-h-[200px] overflow-y-auto z-10"
            >
              {isLoading ? (
                <div className="p-2 text-center text-sm text-white">Loading...</div>
              ) : filteredPhrases.length > 0 ? (
                filteredPhrases.map(phrase => (
                  <div
                    key={phrase.id}
                    className="p-2 hover:bg-[#3d3d3d] cursor-pointer text-sm text-white"
                    onClick={() => {
                      handleAddPhrase(phrase);
                      setShowDropdown(false);
                    }}
                  >
                    <span className="font-medium">{phrase.phrase}</span>
                  </div>
                ))
              ) : (
                <div className="p-2 text-center text-sm text-white">No matching phrases found</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sound Bites List */}
      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent">
        {isLoadingSoundBites ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-teams-icon-DEFAULT" />
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        ) : soundBites.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">
              {selectedPhrases.length > 0 
                ? "No sound bites found for the selected phrases" 
                : "No sound bites available"}
            </p>
          </div>
        ) : (
          soundBites.map((soundBite) => (
            <div
              key={soundBite.id}
              className="p-3 rounded-md bg-muted hover:bg-muted/80 transition-colors cursor-pointer"
              onClick={() => {
                setSelectedSoundBite(soundBite);
                setIsDialogOpen(true);
              }}
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-teams-icon-hover flex items-center justify-center">
                    <AudioLines className="w-3 h-3 text-white" />
                  </div>
                  <h3 className="text-sm font-medium">{soundBite.phrase}</h3>
                </div>
                
                {soundBite.context && (
                  <p className="text-xs line-clamp-2 mt-1 ml-8">
                    {soundBite.context}
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Sound Bite Detail Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              {selectedSoundBite?.phrase}
            </DialogTitle>
          </DialogHeader>

          {selectedSoundBite && (
            <div className="space-y-4 mt-2">
              {/* Context */}
              {selectedSoundBite.context && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-1">Context</p>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{selectedSoundBite.context}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
