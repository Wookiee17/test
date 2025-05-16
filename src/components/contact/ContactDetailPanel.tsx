import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Loader2, GripVertical, Phone, MessageSquare, Smile, ChevronDown, ChevronRight, Mic, X } from 'lucide-react';
import { API_BASE_URL, GoLang_API_BASE_URL4 } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { toast } from '@/components/ui/use-toast';
import './ContactDetailPanel.css'; // Import custom CSS for animations

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

interface RolePlayMood {
  id: string;
  mood: string;
  isActive: boolean;
  createdDate?: string;
  modifiedDate?: string;
}

type MoodType = string | null;

const MIN_WIDTH = 384; // w-96
const MAX_WIDTH_PERCENTAGE = 50;

// Google Speech-to-Text API key (in a real app, this should be stored securely on the server)
const GOOGLE_SPEECH_API_KEY = 'AIzaSyBOti4mM-6x9WDnZIjIeyEU21OpBXqWBgw';

interface SpeechRecognitionResult {
  transcript: string;
  isFinal: boolean;
}

interface RolePlaySession {
  id?: string;
  userId: string;
  contactId: string;
  rolePlayType: string;
  moodId: string;
  isActive: boolean;
}

interface ContactDetailPanelProps {
  contactId: string; // This is now the actual contact ID
}

const ContactDetailPanel = ({ contactId }: ContactDetailPanelProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [width, setWidth] = useState(MIN_WIDTH);
  const [selectedMood, setSelectedMood] = useState<MoodType>(null);
  const [moods, setMoods] = useState<RolePlayMood[]>([]);
  const [loadingMoods, setLoadingMoods] = useState(false);
  const [isMoodSectionOpen, setIsMoodSectionOpen] = useState(true);

  // Call related states
  const [isCallActive, setIsCallActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false); // Loading state while transcribing
  const [transcript, setTranscript] = useState('');
  const [audioLevel, setAudioLevel] = useState(0); // For audio visualization
  const [sessionId, setSessionId] = useState<string>(''); // Store the session ID from API response
  
  // Chat related states
  const [isChatActive, setIsChatActive] = useState(false);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [isLoadingLinkedIn, setIsLoadingLinkedIn] = useState(false);

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null); // Ref for messages container
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null); // Track the MediaStream for cleanup
  const animationFrameRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioDataRef = useRef<Uint8Array | null>(null);

  // Log the contact ID for debugging
  useEffect(() => {
    console.log('ContactDetailPanel received contact ID:', contactId);
  }, [contactId]);

  // Function to send LinkedIn profile data with session_id and mood_id parameters
  const fetchLinkedInProfile = async (sessionId: string, moodId: string) => {
    if (!contactId || !sessionId || !moodId) {
      console.error('Missing required parameters for LinkedIn API', { contactId, sessionId, moodId });
      return;
    }
    
    setIsLoadingLinkedIn(true);
    
    try {
      const token = localStorage.getItem("authToken");
      console.log(`Sending LinkedIn profile for session ID: ${sessionId}, mood: ${moodId}`);
      
      // This is a placeholder - in a real application, you would fetch the LinkedIn URL from somewhere
      // For now, we'll use a hardcoded value as an example
      const linkedinUrl = "https://www.linkedin.com/in/pooran/";
      
      // Call the set-linkedin-profile API endpoint with the exact format from the curl command
      const response = await fetch(`${GoLang_API_BASE_URL4}/set-linkedin-profile`, {
        method: "POST",
        headers: {
          accept: "application/json",
          authToken: token || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session_id: sessionId,
          linkedin_url: linkedinUrl,
          mood_id: moodId
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to send LinkedIn profile: ${response.status}`);
      }

      const data = await response.json();
      console.log("LinkedIn API Response:", data);
      return data;
    } catch (error) {
      console.error("Error sending LinkedIn profile:", error);
      return null;
    } finally {
      setIsLoadingLinkedIn(false);
    }
  };
  
  // Fetch moods from API
  useEffect(() => {
    const fetchMoods = async () => {
      setLoadingMoods(true);
      try {
        const token = localStorage.getItem("authToken");
        const response = await fetch(`${API_BASE_URL}/79168452`, {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: token || "",
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch moods: ${response.status}`);
        }

        const data = await response.json();
        setMoods(data);
      } catch (error) {
        console.error("Error fetching moods:", error);
        toast({
          title: "Failed to load moods",
          description: "Unable to load mood options. Please try again later.",
          variant: "destructive",
          duration: 2000,
        });
      } finally {
        setLoadingMoods(false);
      }
    };

    fetchMoods();
  }, [contactId]);

  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    startXRef.current = e.clientX;
    startWidthRef.current = width;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';
    };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDraggingRef.current) return;

    const parentWidth = containerRef.current?.parentElement?.clientWidth || 0;
    const maxWidth = Math.min((parentWidth * MAX_WIDTH_PERCENTAGE) / 100, 800);
    const delta = startXRef.current - e.clientX;
    const newWidth = Math.min(
      Math.max(startWidthRef.current + delta, MIN_WIDTH),
      maxWidth
    );
    setWidth(newWidth);
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  };

  const handleMoodSelect = (value: MoodType) => {
    setSelectedMood(value);
  };

  const getSelectedMoodName = (): string => {
    if (!selectedMood) return '';
    const selectedMoodObj = moods.find(mood => mood.id === selectedMood);
    return selectedMoodObj ? selectedMoodObj.mood : '';
  };

  // Function to set up audio analysis
  const setupAudioAnalysis = (stream: MediaStream) => {
    try {
      // Create audio context
      // Using type assertion instead of 'any'
      const AudioContextClass = window.AudioContext ||
        ((window as unknown) as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioContext = new AudioContextClass();
      audioContextRef.current = audioContext;

      // Create analyser node with higher FFT size for better frequency resolution
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 2048; // Higher resolution for better visualization
      analyser.smoothingTimeConstant = 0.5; // Medium smoothing for smoother animations
      analyserRef.current = analyser;

      // Create buffer for audio data
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      audioDataRef.current = dataArray;

      // Connect audio source to analyser
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      // Start animation loop
      startSpeakingAnimation();
    } catch (error) {
      console.error('Error setting up audio analysis:', error);
    }
  };

  // Function to start the speaking animation
  const startSpeakingAnimation = () => {
    // Animation function that changes the size of the animation circles based on audio level
    const animate = () => {
      if (analyserRef.current && audioDataRef.current) {
        // Get audio data
        analyserRef.current.getByteFrequencyData(audioDataRef.current);

        // Calculate average volume level (0-255)
        const average = audioDataRef.current.reduce((sum, value) => sum + value, 0) /
                        audioDataRef.current.length;

        // Normalize to 0-1 range and apply more amplification for better visual effect
        // Using a higher multiplier for more dramatic visualization but with smoother response
        const normalizedLevel = Math.min(1, (average / 255) * 4.0);

        // Apply smoother transitions with eased weighting
        // Using 0.6/0.4 weighting for smoother transitions while still being responsive
        setAudioLevel(prevLevel => prevLevel * 0.6 + normalizedLevel * 0.4);
      } else {
        // Fallback animation if audio analysis isn't working
        // Create a smoother, more subtle fallback animation
        // Use a combination of sine waves for more natural movement
        const primaryWave = Math.sin(Date.now() / 800) * 0.2;
        const secondaryWave = Math.sin(Date.now() / 1200 + 1) * 0.1;
        setAudioLevel(0.3 + primaryWave + secondaryWave);
      }

      // Force a re-render to update animations
      // This is important to ensure animations keep moving
      setMessages(prev => [...prev]);

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    // Start the animation
    animationFrameRef.current = requestAnimationFrame(animate);

    // Set an initial audio level to make the animation visible immediately
    // Start with a lower value for a smoother initial appearance
    setAudioLevel(0.3);
  };

  // Function to stop the speaking animation
  const stopSpeakingAnimation = () => {
    // Cancel the animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    // Close audio context
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    // Reset analyser and data
    analyserRef.current = null;
    audioDataRef.current = null;
  };

  // Function to request microphone access
  const requestMicrophoneAccess = async (): Promise<MediaStream | null> => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      return stream;
    } catch (error) {
      console.error('Error accessing microphone:', error);
      toast({
        title: 'Microphone Access Denied',
        description: 'Please allow microphone access to use the call feature.',
        variant: 'destructive',
        duration: 2000,
      });
      return null;
    }
  };

  // Setup Web Speech API for speech recognition
  const setupWebSpeechRecognition = () => {
    if (!window.SpeechRecognition && !window.webkitSpeechRecognition) {
      console.error('Speech recognition not supported in this browser');
      toast({
        title: 'Browser Not Supported',
        description: 'Speech recognition is not supported in this browser.',
        variant: 'destructive',
        duration: 2000,
      });
      return null;
    }

    // Using type assertion to help TypeScript understand these properties exist
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false; // Set to false to get single results
    
    let retryCount = 0;
    const MAX_RETRIES = 3;
    
    recognition.onstart = () => {
      console.log('Speech recognition started');
      setIsTranscribing(true);
    };
    
    recognition.onresult = (event) => {
      retryCount = 0;
      const transcript = event.results[0][0].transcript;
      console.log('Speech recognized:', transcript);
      setIsTranscribing(false);
      
      // Update transcript display
      setTranscript(prev => prev ? `${prev} ${transcript}` : transcript);
      
      // Add the transcript as a message
      const userMessage: Message = {
        id: Date.now().toString(),
        content: transcript,
        isUser: true,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, userMessage]);
      
      // Send transcript to chat API
      if (sessionId && selectedMood) {
        sendMessageToAPI(transcript, sessionId, selectedMood);
      }
    };
    
    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      
      if (event.error === 'no-speech' && retryCount < MAX_RETRIES && isCallActive) {
        retryCount++;
        console.log(`Retrying recognition (attempt ${retryCount}/${MAX_RETRIES})`);
        setTimeout(() => {
          if (isCallActive) recognition.start();
        }, 500);
      } else {
        console.warn(`Speech recognition error: ${event.error}`);
        if (isCallActive) {
          setTimeout(() => {
            if (isCallActive) recognition.start();
          }, 1000); // Add a delay before restarting
        } else {
          setIsTranscribing(false);
        }
      }
    };
    
    recognition.onend = () => {
      console.log('Speech recognition ended');
      if (isCallActive) {
        // Important: Add a slight delay before restarting to allow cleanup
        setTimeout(() => {
          if (isCallActive && recognitionRef.current) {
            console.log('Restarting speech recognition after end event');
            recognitionRef.current.start();
          }
        }, 300);
      } else {
        setIsTranscribing(false);
      }
    };
    
    return recognition;
  };
  
  // Function to send message to the chat API and handle text-to-speech response
  const sendMessageToAPI = async (message: string, sessionId: string, moodId: string) => {
    if (!message || !sessionId) {
      console.warn('Missing required parameters for chat API', { message, sessionId });
      return;
    }
    
    try {
      const authToken = localStorage.getItem('authToken');
      if (!authToken) {
        console.error('Authentication token not found');
        return;
      }
      
      // Prepare the payload for the chat API - using the format from the curl command
      const payload = {
        session_id: sessionId,
        message: message
      };
      
      console.log('Sending message to chat API:', payload);
      
      // Make API call to chat endpoint
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15-second timeout
      
      try {
        const response = await fetch('https://2932a455.1pageplus.com/chat', {
          method: 'POST',
          headers: {
            'accept': 'application/json',
            'authToken': authToken,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error(`Chat API error (${response.status}):`, errorText);
          throw new Error(`Chat API returned ${response.status}: ${errorText}`);
        }
        
        const data = await response.json();
        console.log('Chat API response:', data);
        
        if (data.error) {
          console.error('Chat API returned error:', data.error);
          toast({
            title: 'Chat Error',
            description: data.error,
            variant: 'destructive',
            duration: 2000,
          });
          return;
        }
        
        // Add the bot response as a message
        if (data.response) {
          const botMessage: Message = {
            id: Date.now().toString(),
            content: data.response,
            isUser: false,
            timestamp: new Date(),
          };
          
          setMessages(prev => [...prev, botMessage]);
          
          // Play audio response if available
          if (data.audio) {
            playAudioResponse(data.audio);
          }
        }
      } catch (fetchError) {
        clearTimeout(timeoutId);
        if (fetchError.name === 'AbortError') {
          console.warn('Chat API request timed out after 15 seconds');
        } else {
          console.error('Fetch error with Chat API:', fetchError);
        }
        toast({
          title: 'Communication Error',
          description: 'Failed to communicate with the chat service.',
          variant: 'destructive',
          duration: 2000,
        });
      }
    } catch (error) {
      console.error('Error sending message to chat API:', error);
      toast({
        title: 'Chat Error',
        description: 'There was an error processing your message.',
        variant: 'destructive',
        duration: 2000,
      });
    }
  };
  
  // Function to play audio response
  const playAudioResponse = (audioBase64: string) => {
    try {
      // Create an audio element if it doesn't exist
      let audioPlayer = document.getElementById('audio-player') as HTMLAudioElement;
      
      if (!audioPlayer) {
        audioPlayer = document.createElement('audio');
        audioPlayer.id = 'audio-player';
        audioPlayer.style.display = 'none';
        document.body.appendChild(audioPlayer);
      }
      
      // Set the audio source to the base64 data
      audioPlayer.src = `data:audio/mp3;base64,${audioBase64}`;
      
      // Play the audio
      audioPlayer.play().catch(err => {
        console.error('Audio playback error:', err);
        toast({
          title: 'Audio Playback Error',
          description: 'Could not play the audio response.',
          variant: 'destructive',
          duration: 2000,
        });
      });
    } catch (error) {
      console.error('Error playing audio response:', error);
    }
  };
  
  // Function to send audio data to Google Speech-to-Text API (fallback if Web Speech API fails)
  const sendAudioToSpeechAPI = async (audioBlob: Blob) => {
    try {
      // Check if the audio blob is too small to be meaningful
      if (audioBlob.size < 1000) {
        console.log('Audio blob too small, skipping speech recognition');
        return;
      }
      
      // Check if we have an active session and contact ID before proceeding
      if (!sessionId) {
        console.warn('No active session ID for real-time transcription');
        // Continue with transcription but won't be able to send to external API
      }
      
      console.log('Processing audio blob:', {
        type: audioBlob.type,
        size: audioBlob.size
      });
      
      // Show loading state but don't block UI
      setIsTranscribing(true);
      
      // Determine the MIME type and set encoding format accordingly
      const mimeType = audioBlob.type || 'audio/webm';  
      let encodingFormat = 'WEBM_OPUS';
      let sampleRate = 48000;
      
      // Better MIME type detection logic with correct sample rates
      if (mimeType.includes('webm')) {
        encodingFormat = 'WEBM_OPUS';
        sampleRate = 48000; // WEBM_OPUS typically uses 48kHz
        console.log('Using WEBM_OPUS encoding with 48kHz sample rate');
      } else if (mimeType.includes('wav') || mimeType.includes('audio/wav')) {
        encodingFormat = 'LINEAR16';
        sampleRate = 16000;
        console.log('Using LINEAR16 encoding with 16kHz sample rate');
      } else if (mimeType.includes('ogg')) {
        encodingFormat = 'OGG_OPUS';
        sampleRate = 48000; // OGG_OPUS typically uses 48kHz
        console.log('Using OGG_OPUS encoding with 48kHz sample rate');
      } else if (mimeType.includes('mp3') || mimeType.includes('audio/mpeg')) {
        encodingFormat = 'MP3';
        sampleRate = 16000; // Most MP3 files will be resampled
        console.log('Using MP3 encoding with 16kHz sample rate');
      } else if (mimeType.includes('flac') || mimeType.includes('audio/flac')) {
        encodingFormat = 'FLAC';
        sampleRate = 16000;
        console.log('Using FLAC encoding with 16kHz sample rate');
      } else {
        // Default to LINEAR16 for unknown types
        encodingFormat = 'LINEAR16';
        sampleRate = 16000;
        console.warn(`Unrecognized audio type: ${mimeType}, defaulting to LINEAR16 with 16kHz sample rate`);
      }
      
      // Rest of the Google Speech API implementation...
      // This is kept as a fallback method
    } catch (error) {
      console.error('Error sending audio to Speech API:', error);
      setIsTranscribing(false);
    }
  };
  
  // Function to send transcripts to external API in real-time
  const sendTranscriptToExternalAPI = async (transcript: string, sessionId: string, moodId: string) => {
    if (!transcript || !sessionId || !moodId) {
      console.warn('Missing required parameters for transcript API', { transcript, sessionId, moodId });
      return;
    }
    
    try {
      const authToken = localStorage.getItem('authToken');
      if (!authToken) {
        console.error('Authentication token not found');
        return;
      }
      
      // Prepare the payload with the transcript data
      const payload = {
        session_id: sessionId,
        transcript: transcript,
        mood_id: moodId,
        timestamp: new Date().toISOString()
      };
      
      console.log('Sending real-time transcript to API:', payload);
      
      // Make API call to send transcript data
      const response = await fetch(`${API_BASE_URL}/send-transcript`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authToken': authToken
        },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.warn(`Error sending transcript to API (${response.status}):`, errorText);
        return;
      }
      
      const data = await response.json();
      console.log('Transcript API response:', data);
    } catch (error) {
      console.error('Error sending transcript to external API:', error);
    }
  };

// Function to start a role play session with the API
const startRolePlaySession = async (rolePlayType: 'call' | 'chat') => {
  if (!selectedMood) {
    toast({
      title: 'Error',
      description: 'Please select a mood before starting a session.',
      variant: 'destructive',
      duration: 2000,
    });
    return false;
  }
    
    // Contact ID validation is no longer needed as we're using the ID directly from props

    try {
      // Get user ID from local storage
      const authToken = localStorage.getItem('authToken');
      const userId = localStorage.getItem('userId');

      if (!authToken || !userId) {
        toast({
          title: 'Authentication Error',
          description: 'You must be logged in to start a session.',
          variant: 'destructive',
          duration: 2000,
        });
        return false;
      }

      // Create session payload with the contact ID
      const sessionPayload: RolePlaySession = {
        userId: userId,
        contactId: contactId, // Use the contact ID passed as prop
        rolePlayType: rolePlayType,
        moodId: selectedMood,
        isActive: true
      };

      // Make API call to start session
      const response = await fetch(`${API_BASE_URL}/A01216D0`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authToken': authToken
        },
        body: JSON.stringify(sessionPayload)
      });

      if (!response.ok) {
        throw new Error(`Failed to start session: ${response.status}`);
      }

      const sessionData = await response.json();
      console.log('Session started successfully:', sessionData);
      
      // Store the session ID from the response
      if (sessionData && sessionData.sessionId) {
        const newSessionId = sessionData.sessionId;
        setSessionId(newSessionId);
        console.log('Session ID saved:', newSessionId);
        
        // Now that we have a session ID, call the LinkedIn API
        try {
          console.log('Calling LinkedIn API with session ID and mood ID');
          const linkedInResponse = await fetchLinkedInProfile(newSessionId, selectedMood);
          console.log('LinkedIn API call completed:', linkedInResponse);
        } catch (linkedInError) {
          console.error('Error calling LinkedIn API:', linkedInError);
          // Continue with the session even if LinkedIn API fails
        }
      } else {
        console.warn('Session started but no sessionId was returned in the response');
      }
      
      return true;
    } catch (error) {
      console.error('Error starting session:', error);
      toast({
        title: 'Session Error',
        description: 'Failed to start the session. Please try again.',
        variant: 'destructive',
        duration: 2000,
      });
      return false;
    }
  };

  // Define SpeechRecognition types to avoid 'any'
  interface SpeechRecognitionErrorEvent extends Event {
    error: string;
    message?: string;
  }
  
  interface SpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
  }
  
  interface SpeechRecognitionResult {
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
    isFinal?: boolean;
  }
  
  interface SpeechRecognitionAlternative {
    transcript: string;
    confidence: number;
  }
  
  interface SpeechRecognitionEvent extends Event {
    readonly results: SpeechRecognitionResultList;
    readonly resultIndex: number;
    readonly emma?: Document;
    readonly interpretation?: unknown;
  }
  
  type SpeechRecognitionType = {
    start: () => void;
    stop: () => void;
    abort: () => void;
    onstart: (event: Event) => void;
    onresult: (event: SpeechRecognitionEvent) => void;
    onerror: (event: SpeechRecognitionErrorEvent) => void;
    onend: (event: Event) => void;
    lang: string;
    interimResults: boolean;
    maxAlternatives: number;
  };
  
  // Reference to the speech recognition object
  const recognitionRef = useRef<SpeechRecognitionType | null>(null);
  
  // Function to handle the call button click
  const handleCallClick = async () => {
    const moodName = getSelectedMoodName();
    console.log('Call clicked with mood ID:', selectedMood);
    console.log('Mood name:', moodName);

    if (isCallActive) {
      console.log('Call is already active, stopping current call first');
      handleStopCall(); // Stop the current call before starting a new one
      // Small delay to ensure resources are properly cleaned up
      await new Promise(resolve => setTimeout(resolve, 300));
    }
    
    console.log('Starting new call session');
    
    // Reset transcript and other state for a new call
    setTranscript('');
    
    // Set initial audio level to show animation immediately while waiting for mic access
    setAudioLevel(0.1);
    
    // Start a smooth animation immediately to provide feedback
    const tempAnimFrame = requestAnimationFrame(function animateTemp() {
      setAudioLevel(prev => {
        // Smoother pulsing animation with longer wavelength
        const newLevel = 0.2 + Math.sin(Date.now() / 800) * 0.15;
        return newLevel;
      });
      animationFrameRef.current = requestAnimationFrame(animateTemp);
    });
    
    // Start the session with the API
    const sessionStarted = await startRolePlaySession('call');
    
    if (!sessionStarted) {
      // Cancel animation if session failed to start
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      setAudioLevel(0);
      return;
    }
    
    try {
      // Check if Web Speech API is available
      const useSpeechAPI = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
      console.log(`Web Speech API ${useSpeechAPI ? 'is' : 'is not'} available in this browser`);
      
      // Stop any previous stream if it exists
      if (streamRef.current) {
        console.log('Stopping previous media stream');
        streamRef.current.getTracks().forEach(track => {
          track.stop();
          console.log(`Stopped track type: ${track.kind}`);
        });
        streamRef.current = null;
      }
      
      // Request microphone access
      const stream = await requestMicrophoneAccess();

      // Cancel temporary animation
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      if (!stream) {
        // Reset audio level if mic access denied
        setAudioLevel(0);
        console.error('Microphone access was denied');
        return; // Exit if microphone access was denied
      }
      
      // Store the stream reference for later cleanup
      streamRef.current = stream;
      console.log('New MediaStream acquired:', stream.id);

      // Start the call
      setIsCallActive(true);
      setIsListening(true);
      setTranscript('');

      // Set up audio analysis for visualization
      setupAudioAnalysis(stream);
      
      if (useSpeechAPI) {
        // Use Web Speech API for speech recognition (like in chat.html)
        try {
          console.log('Setting up Web Speech API for real-time speech recognition');
          recognitionRef.current = setupWebSpeechRecognition();
          
          if (recognitionRef.current) {
            // Start speech recognition
            recognitionRef.current.start();
            console.log('Web Speech API recognition started');
            
            // Add a message indicating the call has started with Web Speech API
            const systemMessage: Message = {
              id: Date.now().toString(),
              content: `Call started with mood: ${moodName} (using Web Speech API)`,
              isUser: false,
              timestamp: new Date(),
            };

            setMessages((prev) => [...prev, systemMessage]);

            toast({
              title: 'Call Started',
              description: `Speaking with ${moodName} mood using Web Speech API.`,
              duration: 2000,
            });
            return; // Exit early since we're using Web Speech API
          } else {
            console.warn('Web Speech API setup failed, falling back to MediaRecorder');
          }
        } catch (speechError) {
          console.error('Error setting up Web Speech API:', speechError);
          console.warn('Falling back to MediaRecorder for speech recognition');
        }
      }
      
      // If we get here, either Web Speech API is not available or failed to initialize
      // Fall back to MediaRecorder implementation
      console.log('Using MediaRecorder fallback for speech recognition');
      
      // Try different MIME types for better compatibility
      let mimeType = '';
      const supportedTypes = [
        'audio/webm',
        'audio/webm;codecs=opus',
        'audio/ogg;codecs=opus',
        'audio/wav',
        'audio/mp4'
      ];
      
      for (const type of supportedTypes) {
        if (MediaRecorder.isTypeSupported(type)) {
          mimeType = type;
          console.log(`Using supported MIME type: ${mimeType}`);
          break;
        }
      }
      
      // Create a media recorder with selected mime type or default
      const options = mimeType ? { mimeType } : {};
      const mediaRecorder = new MediaRecorder(stream, options);
      console.log(`Created MediaRecorder with options:`, options);
      
      mediaRecorderRef.current = mediaRecorder;
      
      // Set up data handling
      const audioChunks: BlobPart[] = [];

      if (!mediaRecorderRef.current) {
        console.error('MediaRecorder was not properly initialized');
        return;
      }

      // Handle data available event for real-time processing
      mediaRecorderRef.current.ondataavailable = (event) => {
        // Add the data to our chunks
        if (event.data.size > 0) {
          audioChunks.push(event.data);
          
          // Process each chunk in real-time instead of waiting for stop
          const chunkBlob = new Blob([event.data], { type: mediaRecorderRef.current?.mimeType || 'audio/wav' });
          
          // Send this chunk to the Speech API for real-time processing
          sendAudioToSpeechAPI(chunkBlob);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        // Create a blob from the audio chunks for final processing if needed
        const audioBlob = new Blob(audioChunks, { type: mediaRecorderRef.current?.mimeType || 'audio/wav' });
        
        // Only process the final blob if it's large enough (contains meaningful audio)
        if (audioBlob.size > 5000) {
          console.log('Processing final audio chunk on stop');
          // Final processing can be done here if needed
        }

        // Clear the chunks for the next recording
        audioChunks.length = 0;

        // If still listening, start a new recording
        if (isListening && mediaRecorderRef.current) {
          mediaRecorderRef.current.start(2000); // Record in 2-second chunks
        }
      };

      // Start recording with shorter chunks for more real-time experience
      mediaRecorderRef.current.start(2000); // Record in 2-second chunks for better real-time performance

      // Add a message indicating the call has started
      const systemMessage: Message = {
        id: Date.now().toString(),
        content: `Call started with mood: ${moodName} (using MediaRecorder fallback)`,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, systemMessage]);

      toast({
        title: 'Call Started',
        description: `Speaking with ${moodName} mood (using fallback speech recognition).`,
        duration: 2000,
      });
    } catch (err) {
      console.error('Error setting up call:', err);
      // Clean up resources on error
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      setIsCallActive(false);
      setIsListening(false);
      setAudioLevel(0);
      
      toast({
        title: 'Call Setup Error',
        description: 'There was an error setting up the call.',
        variant: 'destructive',
        duration: 2000,
      });
    }
  };

  // Function to stop the call
  const handleStopCall = () => {
    console.log('Stopping call');
    
    // Stop the call
    setIsCallActive(false);
    setIsListening(false);
    setTranscript('');
    
    // Stop audio visualization
    stopSpeakingAnimation();
    
    // Stop media recorder if it exists
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }
    
    // Stop speech recognition if it exists
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.warn('Error stopping speech recognition:', e);
      }
      recognitionRef.current = null;
    }
    
    // Stop media stream if it exists
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        console.log(`Stopped track type: ${track.kind}`);
      });
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;

    // Stop the animation
    stopSpeakingAnimation();

    // Close audioContext if it exists
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try {
        audioContextRef.current.close();
        console.log('AudioContext closed');
      } catch (err) {
        console.error('Error closing AudioContext:', err);
      }
      audioContextRef.current = null;
      analyserRef.current = null;
    }

    // Set call as inactive
    setIsCallActive(false);
    
    // End the session if we have a session ID
    if (sessionId) {
      endRolePlaySession();
    }

    // Add a message indicating the call has ended
    const systemMessage: Message = {
      id: Date.now().toString(),
      content: 'Call ended',
      isUser: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, systemMessage]);

    toast({
      title: 'Call Ended',
      description: 'The call has been ended.',
      duration: 2000,
    });
    
    // Reset transcript
    setTranscript('');
    setAudioLevel(0);
  };

  // Function to handle stopping the chat
  const handleStopChat = () => {
    console.log('Stopping chat');
    
    // Reset chat states
    setIsChatActive(false);
    setNewMessage('');
    
    // Clear messages from the previous session
    setMessages([]);
    
    // End the session if we have a session ID
    if (sessionId) {
      endRolePlaySession();
    }
    
    toast({
      title: 'Chat Ended',
      description: 'The chat has been ended.',
      duration: 1000, // 2 seconds
    });
  };
  
  // Function to handle sending a new message
  const handleSendMessage = () => {
    if (!newMessage.trim() || !sessionId || !selectedMood) {
      return;
    }
    
    // Create and add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: newMessage.trim(),
      isUser: true,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    // Send the message to the API
    sendMessageToAPI(newMessage.trim(), sessionId, selectedMood);
    
    // Clear the input field
    setNewMessage('');
    
    // Scroll to bottom after message is added
    setTimeout(() => {
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    }, 100);
  };
  
  // Function to handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNewMessage(e.target.value);
  };
  
  // Function to handle key press in the input field
  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };  

  // Function to end the role play session with the API - wrapped in useCallback
  const endRolePlaySession = useCallback(async () => {
    try {
      // Get auth token from local storage
      const authToken = localStorage.getItem('authToken');
      
      if (!authToken) {
        console.error('Authentication token not found');
        return;
      }
      
      if (!sessionId) {
        console.log('No active session to end');
        return;
      }
      
      console.log(`Ending session with ID: ${sessionId}`);
      
      // Make API call to end the session using the new endpoint
      const response = await fetch(`${GoLang_API_BASE_URL4}/session/${sessionId}/end`, {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'authToken': authToken
        },
        body: ''
      });
      
      if (!response.ok) {
        throw new Error(`Failed to end session: ${response.status}`);
      }
      
      console.log('Session ended successfully');
      // Clear the session ID
      setSessionId('');
      
    } catch (error) {
      console.error('Error ending session:', error);
    }
  }, [sessionId]); // Add sessionId as a dependency

  // Clean up resources when component unmounts
  useEffect(() => {
    return () => {
      // Stop any active call when component unmounts
      if (isCallActive) {
        // Inline the necessary cleanup logic instead of calling handleStopCall
        // to avoid the dependency warning

        // Stop the media recorder
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }

        // Stop all tracks in the stream
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }

        // Cancel any animation frames
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        
        // End the session if we have a session ID
        if (sessionId) {
          endRolePlaySession();
        }
      }
    };
  }, [isCallActive, sessionId, endRolePlaySession]);

  const handleChatClick = async () => {
    const moodName = getSelectedMoodName();
    console.log('Chat clicked with mood ID:', selectedMood);
    console.log('Mood name:', moodName);
    
    // Set loading state
    setIsLoadingChat(true);
    
    try {
      // Start the session with the API
      const sessionStarted = await startRolePlaySession('chat');
      
      if (sessionStarted) {
        // Set chat as active
        setIsChatActive(true);
        
        // Collapse the mood section
        setIsMoodSectionOpen(false);
        
        toast({
          title: 'Chat Started',
          description: `Chat started with ${moodName} mood.`,
          duration: 1000,
        });
      }
    } catch (error) {
      console.error('Error starting chat:', error);
      toast({
        title: 'Chat Error',
        description: 'Failed to start chat. Please try again.',
        variant: 'destructive',
        duration: 2000,
      });
    } finally {
      setIsLoadingChat(false);
    }
  };

  return (
    <div
      ref={containerRef}
      style={{ width: `${width}px` }}
      className="flex flex-col h-full bg-teams border-l border-teams-divider relative"
    >
        <div
        className="absolute left-0 top-0 bottom-0 w-1 cursor-ew-resize hover:bg-teams-hover flex items-center justify-center z-10"
          onMouseDown={handleMouseDown}
        >
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </div>

      <div className="h-14 border-b border-teams-divider px-4 flex items-center">
        <h2 className="font-semibold">Role play</h2>
      </div>

      <div className="border-b border-teams-divider">
        <Collapsible
          open={isMoodSectionOpen}
          onOpenChange={setIsMoodSectionOpen}
          className="w-full"
        >
          <CollapsibleTrigger className="flex items-center justify-between w-full p-4 hover:bg-teams-hover">
            <div className="flex items-center">
              <h3 className="text-sm font-medium">
                {selectedMood ? (
                  <>
                    Mood: <span className="font-semibold">{getSelectedMoodName()}</span>
                  </>
                ) : (
                  'Select Mood'
                )}
              </h3>
            </div>
            {isMoodSectionOpen ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </CollapsibleTrigger>

          <CollapsibleContent>
            <div className="px-4 pb-4">
              {loadingMoods ? (
                <div className="flex justify-center py-2">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <ToggleGroup
                  type="single"
                  value={selectedMood || undefined}
                  onValueChange={(value) => handleMoodSelect(value as MoodType)}
                  className="flex flex-wrap gap-1"
                >
                  {moods.map((mood) => (
                    <ToggleGroupItem key={mood.id} value={mood.id} className="flex-1">
                      {mood.mood === 'Friendly' && <Smile className="mr-1 h-4 w-4" />}
                      {mood.mood}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* Call and Chat buttons outside the expander */}
      <div className="border-b border-teams-divider p-4">
        {!isCallActive && !isChatActive ? (
          <div className="flex gap-2">
            <Button
              onClick={handleCallClick}
              className="flex-1 relative overflow-hidden group"
              variant="outline"
              disabled={!selectedMood || loadingMoods || isLoadingChat}
            >
              <div className="absolute inset-0 bg-blue-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
              <div className="relative z-10 flex items-center justify-center">
                <Phone className="mr-1 h-4 w-4 group-hover:text-blue-500 transition-colors" />
                <span>Call</span>
              </div>
            </Button>
            <Button
              onClick={handleChatClick}
              className="flex-1 relative overflow-hidden group"
              variant="outline"
              disabled={!selectedMood || loadingMoods || isLoadingChat}
            >
              <div className="relative z-10 flex items-center justify-center">
                {isLoadingChat ? (
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                ) : (
                  <MessageSquare className="mr-1 h-4 w-4 group-hover:text-blue-500 transition-colors" />
                )}
                <span>{isLoadingChat ? 'Starting...' : 'Chat'}</span>
              </div>
            </Button>
          </div>
        ) : isCallActive ? (
          <div className="flex flex-col h-full">
            {/* Transcript display at the top */}
            {transcript && (
              <div className="bg-teams-hover rounded-md p-2 text-sm mb-4">
                <p className="text-muted-foreground">{transcript}</p>
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Chat UI with fixed layout - completely redesigned */}
      {isChatActive && (
        <div className="flex flex-col h-full" style={{ position: 'relative', overflow: 'hidden' }}>
          {/* Messages container - scrollable area that doesn't include the input area */}
          <div 
            ref={messagesContainerRef} 
            className="overflow-y-auto p-4 flex flex-col"
            style={{ 
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: '140px', /* Fixed space for input area */
              overflowY: 'auto'
            }}
          >
            {isLoadingLinkedIn && (
              <div className="flex justify-center items-center py-4">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <span className="ml-2 text-sm text-muted-foreground">Loading profile data...</span>
              </div>
            )}
            
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <MessageSquare className="h-12 w-12 mb-2 opacity-20" />
                <p>No messages yet. Start chatting!</p>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`mb-4 max-w-[80%] ${
                    message.isUser ? 'self-end bg-blue-500 text-white' : 'self-start bg-teams-hover'
                  } rounded-lg p-3 shadow-sm`}
                >
                  <p>{message.content}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {new Date(message.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              ))
            )}
          </div>
          
          {/* Input area and End Chat button - fixed at bottom with absolute positioning */}
          <div 
            className="border-t border-teams-divider p-4 w-full bg-teams"
            style={{ 
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '140px',
              zIndex: 10 /* Ensure it stays on top */
            }}
          >
            <div className="flex items-end gap-2 mb-4">
              <textarea
                value={newMessage}
                onChange={handleInputChange}
                onKeyDown={handleKeyPress}
                placeholder="Type a message..."
                className="flex-1 min-h-[44px] max-h-[120px] p-2 rounded-md bg-teams-hover border-none focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                style={{ height: '44px' }}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
                className="h-10 px-3"
              >
                <span className="sr-only">Send</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z" />
                </svg>
              </Button>
            </div>
            
            <Button
              onClick={handleStopChat}
              className="w-full"
              variant="destructive"
            >
              <X className="mr-1 h-4 w-4" />
              End Chat
            </Button>
          </div>
        </div>
      )}
      
      {/* When call is active, show the mic button in the center of the screen with equalizer bars */}
      {isCallActive && (
        <div className="flex-1 flex justify-center items-center">
          <div className="relative flex items-center justify-center w-full max-w-md">
            {/* New circular audio visualization */}
            <div className="relative w-48 h-48 flex items-center justify-center">
              {/* Outer pulsing circle with animation */}
              <div 
                className="absolute rounded-full animate-pulse"
                style={{
                  width: `${100 + (audioLevel * 40)}%`,
                  height: `${100 + (audioLevel * 40)}%`,
                  opacity: 0.05 + (audioLevel * 0.1),
                  background: `radial-gradient(circle, rgba(59,130,246,0.7) 0%, rgba(37,99,235,0) 70%)`,
                  transform: `scale(${0.8 + (audioLevel * 0.4)})`,
                  animationDuration: '3s'
                }}
              ></div>
              
              {/* Middle pulsing circle with animation */}
              <div 
                className="absolute rounded-full animate-pulse"
                style={{
                  width: `${80 + (audioLevel * 30)}%`,
                  height: `${80 + (audioLevel * 30)}%`,
                  opacity: 0.1 + (audioLevel * 0.15),
                  background: `radial-gradient(circle, rgba(59,130,246,0.8) 0%, rgba(37,99,235,0) 70%)`,
                  transform: `scale(${0.85 + (audioLevel * 0.3)})`,
                  animationDuration: '2.5s',
                  animationDelay: '0.5s'
                }}
              ></div>
              
              {/* Inner circle with microphone */}
              <div 
                className="relative z-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 shadow-lg transition-all duration-200 ease-in-out"
                style={{
                  width: `${60 + (audioLevel * 10)}%`,
                  height: `${60 + (audioLevel * 10)}%`,
                  boxShadow: `0 0 ${20 + (audioLevel * 30)}px rgba(59,130,246,${0.3 + (audioLevel * 0.3)})`,
                  transform: `scale(${0.9 + (audioLevel * 0.15)})`,
                }}
              >
                <div className="absolute inset-0 rounded-full overflow-hidden">
                  {/* Dynamic wave pattern with explicit animation */}
                  <div className="absolute inset-0 opacity-20">
                    {[...Array(8)].map((_, i) => {
                      return (
                        <div 
                          key={`wave-${i}`}
                          className="absolute inset-0 rounded-full animate-ping"
                          style={{
                            border: '1px solid rgba(255,255,255,0.3)',
                            transform: `scale(${0.6 + (i * 0.05) + (audioLevel * 0.1)})`,
                            opacity: 0.7 - (i * 0.1) + (audioLevel * 0.3),
                            animationDuration: `${3 + i}s`,
                            animationDelay: `${i * 0.5}s`,
                            animationIterationCount: 'infinite',
                            animationFillMode: 'both'
                          }}
                        ></div>
                      );
                    })}
                  </div>
                  
                  {/* Circular audio visualizer with forced animation */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative w-full h-full animate-spin-slow">
                      {[...Array(24)].map((_, i) => {
                        const angle = (i / 24) * 360;
                        
                        // Calculate dynamic length based on audio level and position
                        // Using a fixed time value that will be updated on each render
                        const baseLength = 30 + Math.sin((i * 0.5)) * 5;
                        const audioInfluence = audioLevel * 20;
                        const length = baseLength + audioInfluence;
                        
                        return (
                          <div 
                            key={`line-${i}`}
                            className="absolute bg-white rounded-full animate-pulse"
                            style={{
                              width: '2px',
                              height: `${length}%`,
                              opacity: 0.2 + (audioLevel * 0.4),
                              top: '50%',
                              left: '50%',
                              transformOrigin: 'bottom center',
                              transform: `rotate(${angle}deg) translateX(-50%) scaleY(${0.6 + (audioLevel * 0.4)})`,
                              animationDelay: `${i * 0.1}s`,
                              animationDuration: '1.5s'
                            }}
                          ></div>
                        );
                      })}
                    </div>
                  </div>
                </div>
                
                {/* Center content with microphone */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div 
                    className="rounded-full bg-white/10 backdrop-blur-sm p-4 transition-all duration-300 ease-in-out"
                    style={{
                      transform: `scale(${0.9 + (audioLevel * 0.2)})`,
                    }}
                  >
                    <Mic 
                      className="w-8 h-8 transition-all duration-300 ease-in-out" 
                      style={{
                        color: `rgba(255, 255, 255, ${0.8 + (audioLevel * 0.2)})`,
                      }}
                    />
                  </div>
                </div>
              </div>
              
              {/* Floating particles with animation classes */}
              {[...Array(8)].map((_, i) => {
                const angle = (i / 8) * 360;
                const baseDistance = 70 + (audioLevel * 20);
                const baseSize = 3 + (audioLevel * 4);
                
                return (
                  <div 
                    key={`particle-${i}`}
                    className="absolute rounded-full bg-blue-200 animate-float"
                    style={{
                      width: `${baseSize}px`,
                      height: `${baseSize}px`,
                      opacity: 0.6,
                      transform: `rotate(${angle}deg) translateY(-${baseDistance}px)`,
                      boxShadow: `0 0 ${4 + (audioLevel * 6)}px rgba(191,219,254,${0.6 + (audioLevel * 0.4)})`,
                      animationDelay: `${i * 0.2}s`,
                      animationDuration: `${2 + (i % 3)}s`
                    }}
                  ></div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Empty flex-1 div to push end call button to bottom when not on call */}
      {!isCallActive && (
        <div className="flex-1">
          {/* Empty flex-1 div to take up remaining space */}
        </div>
      )}

      {/* End Call button at the absolute bottom when call is active */}
      {isCallActive && (
        <div className="border-t border-teams-divider p-4 bg-teams mt-auto">
          <Button
            onClick={handleStopCall}
            className="w-full"
            variant="destructive"
          >
            <X className="mr-1 h-4 w-4" />
            End Call
          </Button>
        </div>
      )}
      

    </div>
  );
};

export default ContactDetailPanel;
