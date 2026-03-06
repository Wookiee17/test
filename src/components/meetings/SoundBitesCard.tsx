import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { Search, X, AudioLines, Loader2, GripHorizontal } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTagsContext } from "@/contexts/useTagsContext";
import { trackEvent } from "@/utils/tracking";
import { WebSocketTag } from "@/contexts/TagsTypes";
import { useSoundbitesContext } from "@/contexts/useSoundbitesContext";
import { WebSocketSoundbite } from "@/contexts/SoundbitesTypes";
import { toast } from "@/components/ui/use-toast";
import CardActions from "../ui/CardActions";

// Define the SoundBite type based on the API response
export interface SoundBite {
  id: string;
  customerId: string;
  orgId: string;
  phrase: string;
  context: string;
  isActive: boolean;
}

// Define the CompanySoundBite type based on the API response
export interface CompanySoundBite {
  id: string;
  customerId: string;
  orgId: string;
  cCompanyId: string;
  soundBiteId: string;
  isActive: boolean;
  createdDate: string;
  modifiedDate: string;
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
  const [companySoundBites, setCompanySoundBites] = useState<CompanySoundBite[]>([]);
  const [isLoadingCompanySoundBites, setIsLoadingCompanySoundBites] = useState(false);
  const [activeSoundBites, setActiveSoundBites] = useState<SoundBite[]>([]);
  const [inactiveSoundBites, setInactiveSoundBites] = useState<SoundBite[]>([]);
  
  // Get tags from WebSocket via context - we'll use these as phrases
  const { wsTagsReceived } = useTagsContext();
  
  // Get soundbites from WebSocket via context
  const { wsSoundbites } = useSoundbitesContext();
  
  // Helper function to remove duplicates based on phrase content (case insensitive)
  const getDistinctSoundBites = (soundBites: SoundBite[]): SoundBite[] => {
    const uniquePhrases = new Map<string, SoundBite>();
    
    soundBites.forEach(soundBite => {
      const lowerPhrase = soundBite.phrase.toLowerCase();
      if (!uniquePhrases.has(lowerPhrase)) {
        uniquePhrases.set(lowerPhrase, soundBite);
      }
    });
    
    return Array.from(uniquePhrases.values());
  };
  
  // Process company sound bites and map them with the full list
  const processCompanySoundBites = useCallback((companySoundBiteData: CompanySoundBite[]) => {
    // If no company sound bites came back, clear any previously selected lists so UI doesn't show stale data
    if (companySoundBiteData.length === 0) {
      setActiveSoundBites([]);
      setInactiveSoundBites([]);
      return;
    }

    if (!soundBites.length) {
      console.log('Cannot process company sound bites - soundBites list empty');
      return;
    }
    
    console.log('Processing company sound bites:', companySoundBiteData);
    console.log('Available sound bites to match with:', soundBites);
    
    const activeTemp: SoundBite[] = [];
    const inactiveTemp: SoundBite[] = [];
    
    // Map company sound bites to the full list
    companySoundBiteData.forEach(companySoundBite => {
      console.log('Looking for sound bite with ID:', companySoundBite.soundBiteId);
      const matchingSoundBite = soundBites.find(sb => sb.id === companySoundBite.soundBiteId);
      
      if (matchingSoundBite) {
        console.log('Found matching sound bite:', matchingSoundBite);
        if (companySoundBite.isActive) {
          console.log('Adding to active sound bites');
          activeTemp.push(matchingSoundBite);
        } else {
          console.log('Adding to inactive sound bites');
          inactiveTemp.push(matchingSoundBite);
        }
      } else {
        console.log('No matching sound bite found for ID:', companySoundBite.soundBiteId);
      }
    });
    
    // Get distinct sound bites
    const active = getDistinctSoundBites(activeTemp);
    const inactive = getDistinctSoundBites(inactiveTemp);
    
    console.log('Final active sound bites (distinct):', active);
    console.log('Final inactive sound bites (distinct):', inactive);
    
    setActiveSoundBites(active);
    setInactiveSoundBites(inactive);
    
    // Update selected phrases with active sound bites
    setSelectedPhrases(active);
    
    console.log('Processed sound bites - Active:', active.length, 'Inactive:', inactive.length);
  }, [soundBites]);

  // Create a reference to fetchCompanySoundBites to avoid circular dependencies
  const fetchCompanySoundBitesRef = useRef<() => Promise<void>>();
  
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
      
      // After successful API call, fetch the updated company sound bites
      if (fetchCompanySoundBitesRef.current) {
        fetchCompanySoundBitesRef.current();
      }
      
    } catch (error) {
      console.error("Error creating company soundbite:", error);
    }
  }, [companies]);

  // Reset local state whenever meeting (companies prop) changes to avoid stale data
  useEffect(() => {
    setCompanySoundBites([]);
    setActiveSoundBites([]);
    setInactiveSoundBites([]);
    setSoundBites([]);
  }, [companies]);

  // Fetch company sound bites
  const fetchCompanySoundBites = useCallback(async () => {
    if (companies.length === 0) {
      // If there are no companies for this meeting, clear state to avoid showing previous meeting data
      setCompanySoundBites([]);
      setActiveSoundBites([]);
      setInactiveSoundBites([]);
      console.log('No companies available to fetch sound bites');
      return;
    }
    
    setIsLoadingCompanySoundBites(true);
    try {
      const companyIds = companies.map(company => company.id);
      console.log('Fetching company sound bites for company IDs:', companyIds);
      
      const response = await fetch(`${API_BASE_URL}/1347ACBC`, {
        method: 'POST',
        headers: {
          'authToken': localStorage.getItem('authToken') || '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          CompanyIds: companyIds
        })
      });

      if (!response.ok) {
        if (response.status === 404) { setCompanySoundBites([]); setActiveSoundBites([]); setInactiveSoundBites([]); setIsLoadingCompanySoundBites(false); return; }
        throw new Error(`Failed to fetch company sound bites: ${response.status} ${response.statusText}`);
      }

      const responseText = await response.text();
      console.log('Raw company sound bites API response:', responseText);
      
      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch (e) {
        console.error('Error parsing JSON response:', e);
        throw new Error('Invalid JSON response from company sound bites API');
      }
      
      console.log('Parsed company sound bites API response:', responseData);
      
      // Check if the response is directly an array or has a data property
      let companySoundBitesData: CompanySoundBite[] = [];
      if (Array.isArray(responseData)) {
        // Direct array response
        companySoundBitesData = responseData;
        console.log('Response is a direct array');
      } else if (responseData?.success && Array.isArray(responseData.data)) {
        // Success with data property
        companySoundBitesData = responseData.data;
        console.log('Response has success and data properties');
      } else {
        console.error('Unexpected response format:', responseData);
        throw new Error('Unexpected response format from company sound bites API');
      }
      
      console.log('Company sound bites data to process:', companySoundBitesData);
      setCompanySoundBites(companySoundBitesData);
      
      // Process and map sound bites based on isActive flag
      processCompanySoundBites(companySoundBitesData);
    } catch (error) {
      console.error("Error fetching company sound bites:", error);
      toast({
        title: "Error",
        description: "Failed to load company sound bites",
        variant: "destructive",
        duration: 3000
      });
    } finally {
      setIsLoadingCompanySoundBites(false);
    }
  }, [companies, processCompanySoundBites]);
  
  // Fetch the latest sound bites (no filtering)
  const fetchLatestSoundBites = useCallback(async () => {
    setIsLoadingSoundBites(true);
    try {
      console.log('Fetching latest sound bites from /420A005A');
      const response = await fetch(`${API_BASE_URL}/420A005A`, {
        headers: {
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        if (response.status === 404) { setSoundBites([]); setIsLoadingSoundBites(false); return; }
        throw new Error(`Failed to fetch sound bites: ${response.status} ${response.statusText}`);
      }

      const responseText = await response.text();
      console.log('Raw sound bites API response:', responseText);
      
      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch (e) {
        console.error('Error parsing JSON response:', e);
        throw new Error('Invalid JSON response from sound bites API');
      }
      
      console.log('Parsed sound bites API response:', responseData);
      
      if (responseData.success && Array.isArray(responseData.data)) {
        // Sort by phrase alphabetically
        const sortedSoundBites = [...responseData.data].sort((a, b) => {
          return a.phrase.localeCompare(b.phrase);
        });
        console.log('Sorted sound bites:', sortedSoundBites);
        setSoundBites(sortedSoundBites);
      } else {
        console.error('Unexpected response format:', responseData);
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
    console.log('Adding phrase to selected phrases:', phrase);
    
    // Check if phrase already exists by content (case insensitive)
    const phraseExists = selectedPhrases.some(p => 
      p.id === phrase.id || p.phrase.toLowerCase() === phrase.phrase.toLowerCase()
    );
    
    // Only add if not already there
    if (!phraseExists) {
      const newSelectedPhrases = [...selectedPhrases, phrase];
      setSelectedPhrases(newSelectedPhrases);
      
      // Call the API with isActive = true for manually added phrases
      createCompanySoundbite(phrase.id, true);
    }
    
    setSearchValue("");
  }, [selectedPhrases, createCompanySoundbite]);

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
        if (response.status === 404) { setAllPhrases([]); setIsLoading(false); return; }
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
    console.log('Removing phrase with ID:', phraseId);
    
    // Update selectedPhrases
    const newSelectedPhrases = selectedPhrases.filter(phrase => phrase.id !== phraseId);
    setSelectedPhrases(newSelectedPhrases);
    
    // Call the API to update isActive to false
    createCompanySoundbite(phraseId, false);
  }, [selectedPhrases, createCompanySoundbite]);

  // Fetch phrases and latest sound bites on component mount and when companies change
  useEffect(() => {
    let isMounted = true;
    
    const fetchData = async () => {
      try {
        await fetchPhrases();
        if (isMounted) {
          await fetchLatestSoundBites();
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    
    fetchData();
    
    return () => {
      isMounted = false;
    };
  }, [fetchPhrases, fetchLatestSoundBites, companies]);
  
  // Fetch company sound bites when companies or soundBites change
  useEffect(() => {
    if (companies.length > 0 && soundBites.length > 0) {
      fetchCompanySoundBites();
    }
  }, [companies, soundBites, fetchCompanySoundBites]);
  
  // Update the UI when companySoundBites changes
  useEffect(() => {
    // This effect will run after the API call updates companySoundBites
    if (companySoundBites.length > 0 && soundBites.length > 0) {
      processCompanySoundBites(companySoundBites);
    }
  }, [companySoundBites, soundBites, processCompanySoundBites]);
  
  // Set the fetchCompanySoundBites reference
  useEffect(() => {
    fetchCompanySoundBitesRef.current = fetchCompanySoundBites;
  }, [fetchCompanySoundBites]);
  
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
        // Check if this soundbite already exists in any of our collections to avoid duplicates
        const existsInActive = activeSoundBites.some(sb => 
          sb.phrase.toLowerCase() === soundbite.phrase.toLowerCase()
        );
        
        const existsInInactive = inactiveSoundBites.some(sb => 
          sb.phrase.toLowerCase() === soundbite.phrase.toLowerCase()
        );
        
        const existsInSelected = selectedPhrases.some(sb => 
          sb.phrase.toLowerCase() === soundbite.phrase.toLowerCase()
        );
        
        // Only process if it doesn't already exist in any collection
        if (!existsInActive && !existsInInactive && !existsInSelected) {
          // First check if this soundbite already exists in allPhrases
          const existingPhrase = allPhrases.find(phrase => 
            phrase.phrase.toLowerCase() === soundbite.phrase.toLowerCase()
          );
          
          if (existingPhrase) {
            console.log(`Processing new WebSocket soundbite: ${soundbite.phrase}`);
            // Call the API with isActive = false for WebSocket soundbites
            createCompanySoundbite(existingPhrase.id, false);
          } else {
            console.log(`Soundbite "${soundbite.phrase}" not found in the available phrases`);
          }
        } else {
          console.log(`Skipping duplicate WebSocket soundbite: ${soundbite.phrase}`);
        }
      });
    }
  }, [wsSoundbites, allPhrases, createCompanySoundbite, activeSoundBites, inactiveSoundBites, selectedPhrases]);
  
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

  // Filter phrases based on search input - ensure distinct values
  const filteredPhrases = useMemo(() => {
    // First filter by search term and exclude already selected phrases
    const filtered = allPhrases.filter(phrase => 
      phrase.phrase.toLowerCase().includes(searchValue.toLowerCase()) &&
      !selectedPhrases.some(p => p.id === phrase.id)
    );
    
    // Then ensure distinct values by phrase content (case insensitive)
    return getDistinctSoundBites(filtered);
  }, [allPhrases, searchValue, selectedPhrases]);
  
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
      <h2 className="text-xs font-semibold mb-4">Sound Bites</h2>
      
      {/* Section 1: Phrases in the call */}
      <div className="bg-teams-card rounded-lg p-4 mb-4 border border-teams-divider dark:border-opacity-100 shadow-md dark:shadow-lg">
        <h3 className="font-medium text-teams-foreground mb-3">Phrases in the call</h3>
        
        <div className="flex flex-wrap gap-2">
          {isLoadingCompanySoundBites ? (
            <div className="text-center w-full py-2">
              <Loader2 className="w-4 h-4 animate-spin mx-auto" />
            </div>
          ) : inactiveSoundBites.length > 0 || wsSoundbites.length > 0 ? (
            <>
              {/* Show inactive company sound bites */}
              {inactiveSoundBites.length > 0 ? (
                // Using getDistinctSoundBites to ensure only distinct values are shown
                inactiveSoundBites.map(soundbite => {
                  // Check if this phrase is already in selectedPhrases
                  const isAlreadySelected = selectedPhrases.some(p => 
                    p.id === soundbite.id || p.phrase.toLowerCase() === soundbite.phrase.toLowerCase()
                  );
                  
                  return (
                    <div 
                      key={`inactive-${soundbite.id}`}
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
                <div className="text-xs text-muted-foreground mb-2">No inactive sound bites found</div>
              )}
              
              {/* Show websocket soundbites that don't already exist in inactive or active sound bites */}
              {wsSoundbites.length > 0 ? (
                // First filter out duplicates within the wsSoundbites array itself
                Array.from(new Map(wsSoundbites.map(item => 
                  [item.phrase.toLowerCase(), item]
                )).values())
                  .filter(wsSoundbite => {
                    // Filter out websocket soundbites that already exist in inactive or active sound bites
                    const existsInInactive = inactiveSoundBites.some(sb => 
                      sb.phrase.toLowerCase() === wsSoundbite.phrase.toLowerCase()
                    );
                    
                    const existsInActive = activeSoundBites.some(sb => 
                      sb.phrase.toLowerCase() === wsSoundbite.phrase.toLowerCase()
                    );
                    
                    return !existsInInactive && !existsInActive;
                  })
                  .map(soundbite => {
                    // Check if this phrase is already in selectedPhrases
                    const isAlreadySelected = selectedPhrases.some(p => 
                      p.phrase.toLowerCase() === soundbite.phrase.toLowerCase()
                    );
                    
                    // Create a unique key by combining id with a prefix to avoid collisions
                    const uniqueKey = `ws-soundbite-${soundbite.id}`;
                    
                    return (
                      <div 
                        key={uniqueKey}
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
              ) : null}
            </>
          ) : (
            <div className="text-center w-full py-2">
              <p className="text-xs text-teams-foreground/70">No phrases detected yet</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Section 2: Search bar with active sound bites */}
      <div className="bg-teams-card rounded-lg p-4 mb-4 border border-teams-divider dark:border-opacity-100 shadow-md dark:shadow-lg">
        <h3 className="font-medium text-teams-foreground mb-3">Search sound bites</h3>
        
        {/* Search input with selected phrases */}
        <div className="relative mb-3" id="phrase-search-container">
          <div 
            className="flex flex-wrap items-center gap-2 p-2 rounded-md bg-teams-input border border-teams-divider min-h-[40px]"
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
                console.log('Dropped data:', data);
                
                // Check if this is a soundbite or a tag
                if (data.isSoundbite) {
                  // Find the full sound bite object from any of our sources
                  const soundBite = soundBites.find(sb => sb.id === data.id) || 
                                   allPhrases.find(sb => sb.id === data.id) ||
                                   inactiveSoundBites.find(sb => sb.id === data.id);
                  
                  if (soundBite) {
                    console.log('Found sound bite to add:', soundBite);
                    handleAddPhrase(soundBite);
                  } else {
                    console.log('Creating new sound bite from data');
                    // Create a new sound bite object if not found
                    const newSoundBite: SoundBite = {
                      id: data.id,
                      customerId: '',
                      orgId: '',
                      phrase: data.phrase,
                      context: data.context || data.phrase,
                      isActive: true
                    };
                    handleAddPhrase(newSoundBite);
                  }
                } else if (data.name) {
                  // Handle tag
                  const newPhrase = convertWebSocketTagToPhrase(data);
                  handleAddPhrase(newPhrase);
                }
              } catch (error) {
                console.error('Error handling dropped phrase:', error);
              }
            }}
          >
            {/* Display active sound bites from company sound bites */}
            {activeSoundBites.map(phrase => (
              <div 
                key={`active-${phrase.id}`}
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
            
            {/* Display other selected phrases */}
            {selectedPhrases
              .filter(phrase => !activeSoundBites.some(active => active.id === phrase.id))
              .map(phrase => (
                <div 
                  key={`selected-${phrase.id}`}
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
              className="flex-1 bg-transparent border-none outline-none text-sm text-teams-foreground min-w-[80px]"
            />
          </div>
          
          {/* Dropdown for search results */}
          {showDropdown && (
            <div 
              className="absolute top-full left-0 right-0 mt-1 bg-teams-input border border-teams-divider rounded-md max-h-[200px] overflow-y-auto z-10"
            >
              {isLoading ? (
                <div className="p-2 text-center text-sm text-teams-foreground">Loading...</div>
              ) : filteredPhrases.length > 0 ? (
                filteredPhrases.map(phrase => (
                  <div
                    key={`filtered-${phrase.id}`}
                    className="p-2 hover:bg-teams-hover cursor-pointer text-sm text-teams-foreground"
                    onClick={() => {
                      handleAddPhrase(phrase);
                      setShowDropdown(false);
                    }}
                  >
                    <span className="font-medium">{phrase.phrase}</span>
                  </div>
                ))
              ) : (
                <div className="p-2 text-center text-sm text-teams-foreground">No matching phrases found</div>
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
            <p className="text-xs text-destructive">{error}</p>
          </div>
        ) : soundBites.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-xs text-teams-foreground/70">
              {selectedPhrases.length > 0 
                ? "No sound bites found for the selected phrases" 
                : "No sound bites available"}
            </p>
          </div>
        ) : (
          (() => {
            // If there are selected phrases (active sound bites), show only those with context
            let soundBitesToDisplay: SoundBite[] = [];
            
            if (activeSoundBites.length > 0) {
              // Filter active sound bites to only show those with context
              // Ensure distinct values by using the helper function
              const withContext = activeSoundBites.filter(sb => sb.context && sb.context.trim() !== '');
              soundBitesToDisplay = getDistinctSoundBites(withContext);
              console.log('Displaying distinct active sound bites with context:', soundBitesToDisplay.length);
            } else {
              // If no active sound bites, show any 3 sound bites (distinct)
              soundBitesToDisplay = getDistinctSoundBites(soundBites).slice(0, 3);
              console.log('Displaying default 3 distinct sound bites');
            }
            
            return soundBitesToDisplay.map((soundBite) => (
              <div
                key={`display-${soundBite.id}`}
                className="p-3 rounded-md bg-teams-hover hover:bg-teams-selected transition-colors cursor-pointer"
                onClick={() => {
                  setSelectedSoundBite(soundBite);
                  setIsDialogOpen(true);
                  trackEvent({
                    page: 'Meeting',
                    element: 'soundBite',
                    pageAction: 'dialogOpened'
                  });
                }}
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-teams-icon-hover flex items-center justify-center">
                      <AudioLines className="w-3 h-3 text-white" />
                    </div>
                    <h3 className="text-xs font-medium">{soundBite.phrase}</h3>
                  </div>
                  
                  {soundBite.context && (
                    <p className="text-xs text-teams-foreground/70 line-clamp-2 mt-1 ml-8">
                      {soundBite.context}
                    </p>
                  )}
                </div>
              </div>
            ));
          })()
        )}
      </div>

      <CardActions cardName="Sound Bites" />

      {/* Sound Bite Detail Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xs font-semibold">
              {selectedSoundBite?.phrase}
            </DialogTitle>
          </DialogHeader>

          {selectedSoundBite && (
            <div className="space-y-4 mt-2">
              {/* Context */}
              {selectedSoundBite.context && (
                <div className="mt-4">
                  <p className="text-xs font-medium mb-1">Context</p>
                  <p className="text-xs text-teams-foreground/70 whitespace-pre-wrap">{selectedSoundBite.context}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

