import React, { useState, useRef, useEffect } from 'react';
import { Loader2, GripVertical, Phone, MessageSquare, Smile, ChevronDown, ChevronRight, Mic, X } from 'lucide-react';
import { API_BASE_URL } from '@/lib/utils';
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
const GOOGLE_SPEECH_API_KEY = 'YOUR_GOOGLE_API_KEY';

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
  const [transcript, setTranscript] = useState('');
  const [audioLevel, setAudioLevel] = useState(0); // For audio visualization
  const [sessionId, setSessionId] = useState<string>(''); // Store the session ID from API response

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioDataRef = useRef<Uint8Array | null>(null);

  // Log the contact ID for debugging
  useEffect(() => {
    console.log('ContactDetailPanel received contact ID:', contactId);
  }, [contactId]);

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
        // Filter active moods only
        const activeMoods = data.filter((mood: RolePlayMood) => mood.isActive);
        setMoods(activeMoods);
      } catch (error) {
        console.error("Error fetching moods:", error);
        // Set default moods as fallback
        setMoods([
          { id: '1', mood: 'Friendly', isActive: true },
          { id: '2', mood: 'Hostile', isActive: true },
          { id: '3', mood: 'Angry', isActive: true },
          { id: '4', mood: 'Happy', isActive: true },
        ]);
      } finally {
        setLoadingMoods(false);
      }
    };

    fetchMoods();
  }, []);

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
      });
      return null;
    }
  };

  // Function to send audio data to Google Speech-to-Text API
  const sendAudioToSpeechAPI = async (audioBlob: Blob) => {
    try {
      // Convert blob to base64
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);

      reader.onloadend = async () => {
        const base64Audio = reader.result?.toString().split(',')[1];

        if (!base64Audio) return;

        // Prepare request to Google Speech-to-Text API
        const response = await fetch(`https://speech.googleapis.com/v1/speech:recognize?key=${GOOGLE_SPEECH_API_KEY}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            config: {
              encoding: 'LINEAR16',
              sampleRateHertz: 16000,
              languageCode: 'en-US',
            },
            audio: {
              content: base64Audio,
            },
          }),
        });

        if (!response.ok) {
          throw new Error(`Speech API error: ${response.status}`);
        }

        const data = await response.json();

        if (data.results && data.results.length > 0) {
          const result: SpeechRecognitionResult = {
            transcript: data.results[0].alternatives[0].transcript,
            isFinal: true,
          };

          // Update transcript
          setTranscript((prev) => prev + ' ' + result.transcript);

          // Add the transcript as a message
          if (result.isFinal && result.transcript.trim()) {
            const userMessage: Message = {
              id: Date.now().toString(),
              content: result.transcript,
              isUser: true,
              timestamp: new Date(),
            };

            setMessages((prev) => [...prev, userMessage]);
          }
        }
      };
    } catch (error) {
      console.error('Error sending audio to Speech API:', error);
      toast({
        title: 'Speech Recognition Error',
        description: 'There was an error processing your speech.',
        variant: 'destructive',
      });
    }
  };

  // Function to start a role play session with the API
  const startRolePlaySession = async (rolePlayType: 'call' | 'chat') => {
    if (!selectedMood) {
      toast({
        title: 'Error',
        description: 'Please select a mood before starting a session.',
        variant: 'destructive',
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
        setSessionId(sessionData.sessionId);
        console.log('Session ID saved:', sessionData.sessionId);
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
      });
      return false;
    }
  };

  // Function to handle the call button click
  const handleCallClick = async () => {
    const moodName = getSelectedMoodName();
    console.log('Call clicked with mood ID:', selectedMood);
    console.log('Mood name:', moodName);

    if (isCallActive) {
      return; // Don't start a new call if one is already active
    }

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
    
    // Request microphone access
    const stream = await requestMicrophoneAccess();

    // Cancel temporary animation
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    if (!stream) {
      // Reset audio level if mic access denied
      setAudioLevel(0);
      return; // Exit if microphone access was denied
    }

    // Start the call
    setIsCallActive(true);
    setIsListening(true);
    setTranscript('');

    // Set up audio analysis for visualization
    setupAudioAnalysis(stream);

    // Create a media recorder
    const mediaRecorder = new MediaRecorder(stream);
    mediaRecorderRef.current = mediaRecorder;

    // Set up data handling
    const audioChunks: BlobPart[] = [];

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      // Create a blob from the audio chunks
      const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });

      // Send the audio to the Speech-to-Text API
      sendAudioToSpeechAPI(audioBlob);

      // Clear the chunks for the next recording
      audioChunks.length = 0;

      // If still listening, start a new recording
      if (isListening) {
        mediaRecorder.start(3000); // Record in 3-second chunks
      }
    };

    // Start recording
    mediaRecorder.start(3000); // Record in 3-second chunks

    // Add a message indicating the call has started
    const systemMessage: Message = {
      id: Date.now().toString(),
      content: `Call started with mood: ${moodName}`,
      isUser: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, systemMessage]);

    toast({
      title: 'Call Started',
      description: `Speaking with ${moodName} mood.`,
    });
  };

  // Function to stop the call
  const handleStopCall = () => {
    if (!isCallActive) return;

    // Stop listening
    setIsListening(false);

    // Stop the media recorder
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    // Stop all tracks in the stream
    if (mediaRecorderRef.current && mediaRecorderRef.current.stream) {
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }

    // Reset the media recorder
    mediaRecorderRef.current = null;

    // Stop the animation
    stopSpeakingAnimation();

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
      description: 'Your call has been ended.',
    });
  };

  // Function to end the role play session with the API
  const endRolePlaySession = async () => {
    try {
      // Get auth token from local storage
      const authToken = localStorage.getItem('authToken');
      
      if (!authToken) {
        console.error('Authentication token not found');
        return;
      }
      
      // Make API call to end the session
      const response = await fetch(`${API_BASE_URL}/end-session/${sessionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'authToken': authToken
        },
        body: JSON.stringify({
          isActive: false
        })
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
  };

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
        if (mediaRecorderRef.current && mediaRecorderRef.current.stream) {
          mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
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
  }, [isCallActive, sessionId]);

  const handleChatClick = async () => {
    const moodName = getSelectedMoodName();
    console.log('Chat clicked with mood ID:', selectedMood);
    console.log('Mood name:', moodName);
    
    // Start the session with the API
    const sessionStarted = await startRolePlaySession('chat');
    
    if (sessionStarted) {
      // Implement chat functionality here
      toast({
        title: 'Chat Started',
        description: `Chat started with ${moodName} mood.`,
      });
      
      // Add a message indicating the chat has started
      const systemMessage: Message = {
        id: Date.now().toString(),
        content: `Chat started with mood: ${moodName}`,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, systemMessage]);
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
        {!isCallActive ? (
          <div className="flex gap-2">
            <Button
              onClick={handleCallClick}
              className="flex-1 relative overflow-hidden group"
              variant="outline"
              disabled={!selectedMood || loadingMoods}
            >
              <div className="absolute inset-0 bg-blue-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
              <div className="relative z-10 flex items-center justify-center">
                <Phone className="mr-1 h-4 w-4 group-hover:text-blue-500 transition-colors" />
                <span>Call</span>
              </div>
            </Button>
            <Button
              onClick={handleChatClick}
              className="flex-1"
              variant="outline"
              disabled={!selectedMood || loadingMoods}
            >
              <MessageSquare className="mr-1 h-4 w-4" />
              Chat
            </Button>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            {/* Transcript display at the top */}
            {transcript && (
              <div className="bg-teams-hover rounded-md p-2 text-sm mb-4">
                <p className="text-muted-foreground">{transcript}</p>
              </div>
            )}
          </div>
        )}
      </div>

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
