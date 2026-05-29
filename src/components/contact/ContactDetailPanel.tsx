import React, { useState, useRef, useEffect, useCallback } from "react";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { setEntityTag, clearEntityTag } from "@/utils/errorTracking";
import {
  Loader2,
  GripVertical,
  Phone,
  MessageSquare,
  Smile,
  ChevronDown,
  ChevronRight,
  Mic,
  X,
  RefreshCw,
  Clock,
} from "lucide-react";
import { API_BASE_URL, GoLang_API_BASE_URL4 } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

// Import the global SpeechRecognition types
// The types are already declared in src/types/speech-recognition.d.ts
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { toast } from "@/components/ui/use-toast";
import "./ContactDetailPanel.css"; // Import custom CSS for animations

// Removed duplicate Web Speech API declaration - now defined below

// Define a unified Message interface for all message types in the application
interface Message {
  id: string;
  type: "user" | "ai" | "system";
  text: string;
  timestamp: string; // Using ISO string format for timestamps
  content?: string; // For rendering in the UI
  isUser?: boolean; // For UI styling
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

interface SpeechRecognitionResult {
  transcript: string;
  isFinal: boolean;
}

interface RolePlaySession {
  id?: string; // Made optional with '?'
  userId: string;
  contactId: string;
  rolePlayType: "call" | "chat";
  moodId: string;
  isActive: boolean;
  createdDate?: string;
  modifiedDate?: string;
  score?: string;
  transcript?: string;
  callRecordingUrl?: string;
}

interface ScoreCardItem {
  category: string;
  score: number;
  rating: string;
  comments: string;
  suggestions: string;
}

interface Objection {
  objection: string;
  handling: string;
  suggestion: string;
}

interface SessionAnalysisSummary {
  scenarioContext: string;
  strengths: string[];
  areasForImprovement: string[];
  pitchDelivery: string[];
  objectionsRaisedAndHandling: Objection[];
  notableMoments: string[];
  nextSteps: string[];
}

interface SessionAnalysis {
  scoring: {
    scorecard: ScoreCardItem[];
    session_id: string;
    timestamp: string;
    total_score: number;
    percentage: number;
    max_possible_score: number;
  };
  summary: SessionAnalysisSummary;
  session_id: string;
  timestamp: string;
}

interface ContactDetailPanelProps {
  contactId: string; // This is now the actual contact ID
  linkedInUrl?: string; // LinkedIn URL for the contact
}

const ContactDetailPanel: React.FC<ContactDetailPanelProps> = ({
  contactId,
  linkedInUrl,
}) => {
  // Log component mount with contact ID
  console.log(`ContactDetailPanel MOUNTED with contact ID: ${contactId}`);

  // Log component unmount
  useEffect(() => {
    setEntityTag('contactId', contactId);
    return () => {
      console.log(`ContactDetailPanel UNMOUNTED with contact ID: ${contactId}`);
      clearEntityTag('contactId');
    };
  }, [contactId]);
  // ... existing state and functions ...
  const [width, setWidth] = useState(MIN_WIDTH);
  const [selectedMood, setSelectedMood] = useState<MoodType>(null);
  const [moods, setMoods] = useState<RolePlayMood[]>([]);
  const [loadingMoods, setLoadingMoods] = useState(false);
  const [isMoodSectionOpen, setIsMoodSectionOpen] = useState(true);
  const [linkedInUrlState, setLinkedInUrl] = useState(linkedInUrl || "");
  const [pastRolePlays, setPastRolePlays] = useState<RolePlaySession[]>([]);
  const [loadingPastRolePlays, setLoadingPastRolePlays] = useState(false);

  // Helper function to generate unique IDs
  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  };

  // Call and chat related states
  const [isCallActive, setIsCallActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false); // Loading state while transcribing
  const [isLoadingCall, setIsLoadingCall] = useState(false); // Loading state for call API
  const [isChatActive, setIsChatActive] = useState(false);
  const [pastSessions, setPastSessions] = useState<RolePlaySession[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [selectedSession, setSelectedSession] =
    useState<RolePlaySession | null>(null);
  const [sessionAnalysis, setSessionAnalysis] =
    useState<SessionAnalysis | null>(null);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState<boolean>(false);
  const [isSessionModalOpen, setIsSessionModalOpen] = useState(false);
  const [isLoadingChat, setIsLoadingChat] = useState(false);

  // Message and session related states
  const [messages, setMessages] = useState<Message[]>([]);
  const [transcript, setTranscript] = useState("");
  const [audioLevel, setAudioLevel] = useState(0); // For audio visualization
  const [sessionId, setSessionId] = useState(""); // Store the session ID from API response
  const [newMessage, setNewMessage] = useState("");
  const [isLoadingLinkedIn, setIsLoadingLinkedIn] = useState(false);

  // Voice selection states
  const [availableVoices, setAvailableVoices] = useState<
    SpeechSynthesisVoice[]
  >([]);
  const [selectedVoice, setSelectedVoice] =
    useState<SpeechSynthesisVoice | null>(null);
  const [isVoiceDropdownOpen, setIsVoiceDropdownOpen] = useState(false);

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
  const completeAudioChunksRef = useRef<BlobPart[]>([]); // Store all audio chunks for the complete recording

  // Function to load available voices
  const loadVoices = useCallback(() => {
    // Get the list of voices
    const voices = window.speechSynthesis?.getVoices() || [];

    // Filter to only include English voices
    const englishVoices = voices.filter((voice) => voice.lang.startsWith("en"));

    setAvailableVoices(englishVoices);

    // Set a default selected voice if we don't have one yet
    if (!selectedVoice && englishVoices.length > 0) {
      // Try to load preferred voice from localStorage first
      const savedVoiceName = localStorage.getItem("preferredVoiceName");
      let preferredVoice = null;

      if (savedVoiceName) {
        // Try to find the saved voice in available voices
        preferredVoice = englishVoices.find((v) => v.name === savedVoiceName);
        if (preferredVoice) {
          console.log(`Loaded saved voice preference: ${preferredVoice.name}`);
        } else {
          console.log(
            `Saved voice "${savedVoiceName}" not found in available voices`
          );
        }
      }

      // If no saved voice or saved voice not found, use default preferences
      if (!preferredVoice) {
        // Prefer high-quality voices - look for these common names
        const preferredVoices = [
          "Google US English",
          "Microsoft David",
          "Microsoft Zira",
          "Samantha",
          "Alex",
        ];

        // Find a preferred voice
        preferredVoice =
          englishVoices.find((v) =>
            preferredVoices.some((name) => v.name.includes(name))
          ) || englishVoices[0]; // Fall back to first voice if no preferred voice is found
      }

      setSelectedVoice(preferredVoice);
    }
  }, [selectedVoice]);

  // Initialize voices when component mounts and when voiceschanged event fires
  useEffect(() => {
    loadVoices();

    // Add event listener for voiceschanged event
    if (window.speechSynthesis) {
      window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    }

    return () => {
      // Clean up event listener
      if (window.speechSynthesis) {
        window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      }
    };
  }, [loadVoices]);

  // Handle voice selection
  const handleVoiceChange = (voice: SpeechSynthesisVoice) => {
    setSelectedVoice(voice);
    setIsVoiceDropdownOpen(false);

    // Save the selected voice name to localStorage for persistence
    localStorage.setItem("preferredVoiceName", voice.name);

    // Provide feedback
    toast({
      title: "Voice Updated",
      description: `Voice set to ${voice.name}`,
      duration: 1500,
    });
  };

  // Function to fetch past role plays
  const fetchPastRolePlays = useCallback(async () => {
    if (!contactId) {
      console.error("Missing contact ID for fetching past role plays");
      return;
    }

    console.log(`Fetching past role plays for contact ID: ${contactId}`);
    setLoadingPastRolePlays(true);

    try {
      const token = localStorage.getItem("authToken");
      // Ensure we're using the current contactId from props
      const currentContactId = contactId;
      console.log(`Making API call with contact ID: ${currentContactId}`);

      const response = await fetch(
        `${API_BASE_URL}/69A2C049?contactId=${currentContactId}`,
        {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: token || "",
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch past role plays: ${response.status}`);
      }

      const data = await response.json();
      console.log("Past role plays data:", data);
      setPastRolePlays(data);
    } catch (error) {
      console.error("Error fetching past role plays:", error);
      // toast({
      //   title: "Failed to load past role plays",
      //   description: "Please try again later",
      //   variant: "destructive",
      //   duration: 3000,
      // });
    } finally {
      setLoadingPastRolePlays(false);
    }
  }, [contactId]);

  // Fetch past role plays when component mounts or contactId changes
  useEffect(() => {
    console.log("ContactDetailPanel received contact ID:", contactId);

    if (contactId) {
      console.log(
        `Contact ID changed or component mounted. Current ID: ${contactId}`
      );
      // Reset past role plays when contact changes to avoid showing stale data
      setPastRolePlays([]);
      // Fetch new data for the current contact
      fetchPastRolePlays();
    } else {
      console.warn("ContactDetailPanel rendered without a contactId");
    }
  }, [contactId, fetchPastRolePlays]);

  // Function to send LinkedIn profile data with session_id and mood_id parameters

  // Function to send LinkedIn profile data with session_id and mood_id parameters
  const fetchLinkedInProfile = async (sessionId: string, moodId: string) => {
    if (!contactId || !sessionId || !moodId) {
      console.error("Missing required parameters for LinkedIn API", {
        contactId,
        sessionId,
        moodId,
      });
      return;
    }

    setIsLoadingLinkedIn(true);

    try {
      const token = localStorage.getItem("authToken");
      console.log(
        `Sending LinkedIn profile for session ID: ${sessionId}, mood: ${moodId}`
      );

      // Use the LinkedIn URL from state which was passed from the contact view
      // This comes from the linkedInUrl prop that was passed to this component
      console.log(`Using LinkedIn URL: ${linkedInUrlState}`);

      // If LinkedIn URL is not provided, log a warning but proceed with the API call
      if (!linkedInUrlState) {
        console.warn(
          "No LinkedIn URL provided for this contact. Using empty string."
        );
      }

      // Call the set-linkedin-profile API endpoint with the exact format from the curl command
      const response = await fetch(
        `${GoLang_API_BASE_URL4}/set-linkedin-profile`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: token || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            session_id: sessionId,
            linkedin_url: linkedInUrlState || "", // Use the LinkedIn URL from state or empty string if not available
            mood_id: moodId,
          }),
        }
      );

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
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    document.body.style.cursor = "ew-resize";
    document.body.style.userSelect = "none";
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
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  };

  const handleMoodSelect = (value: MoodType) => {
    setSelectedMood(value);
  };

  const getSelectedMoodName = (): string => {
    if (!selectedMood) return "";
    const selectedMoodObj = moods.find((mood) => mood.id === selectedMood);
    return selectedMoodObj ? selectedMoodObj.mood : "";
  };

  // Function to set up audio analysis
  const setupAudioAnalysis = (stream: MediaStream) => {
    try {
      // Create audio context
      // Using type assertion instead of 'any'
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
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
      console.error("Error setting up audio analysis:", error);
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
        const average =
          audioDataRef.current.reduce((sum, value) => sum + value, 0) /
          audioDataRef.current.length;

        // Normalize to 0-1 range and apply more amplification for better visual effect
        // Using a higher multiplier for more dramatic visualization but with smoother response
        const normalizedLevel = Math.min(1, (average / 255) * 4.0);

        // Apply smoother transitions with eased weighting
        // Using 0.6/0.4 weighting for smoother transitions while still being responsive
        setAudioLevel((prevLevel) => prevLevel * 0.6 + normalizedLevel * 0.4);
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
      setMessages((prev) => [...prev]);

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
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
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
      console.error("Error accessing microphone:", error);
      toast({
        title: "Microphone Access Denied",
        description: "Please allow microphone access to use the call feature.",
        variant: "destructive",
        duration: 2000,
      });
      return null;
    }
  };

  // Set up Web Speech API for speech recognition - simplified implementation
  const setupSpeechRecognition = (
    activeSessionId?: string
  ): SpeechRecognition | null => {
    console.log(
      "Setting up new speech recognition instance with session ID:",
      activeSessionId
    );

    // Store the session ID for this recognition instance
    const currentSessionId = activeSessionId || sessionId;
    console.log("Capturing session ID in closure:", currentSessionId);

    // Check if the browser supports speech recognition
    const SpeechRecognitionAPI =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      toast({
        title: "Browser Not Supported",
        description: "Speech recognition is not supported in this browser.",
        variant: "destructive",
        duration: 3000,
      });
      return null;
    }

    try {
      // Create and configure the recognition instance
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = "en-US";
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      // Handle recognition start
      recognition.onstart = () => {
        console.log("Speech recognition started successfully");
        setIsTranscribing(true);
      };

      // Handle recognition results
      recognition.onresult = (event) => {
        try {
          const lastIndex = event.results.length - 1;
          const transcript = event.results[lastIndex][0].transcript.trim();

          if (transcript) {
            console.log(`Speech recognized: "${transcript}"`);

            // Update transcript in UI
            setTranscript((prev) => {
              const newTranscript = prev
                ? `${prev}\n${transcript}`
                : transcript;
              return newTranscript;
            });

            // Add the transcript as a message
            const userMessage: Message = {
              id: generateId(),
              type: "user",
              text: transcript,
              timestamp: new Date().toISOString(),
            };

            setMessages((prev) => [...prev, userMessage]);

            // Use the session ID captured in the closure
            if (currentSessionId) {
              console.log(
                "Sending transcript to API with session ID:",
                currentSessionId
              );
              // Call sendMessageToAPI with the captured session ID
              sendMessageToAPI(transcript, currentSessionId);

              // Log that we're sending the transcript to help with debugging
              console.log(
                `Sending transcript to chat API: "${transcript}" with session ID: ${currentSessionId}`
              );
            } else {
              console.warn("No session ID available for API call");
              // Fall back to using the session ID from state
              sendMessageToAPI(transcript);
            }
          }
        } catch (err) {
          console.error("Error processing speech result:", err);
        }
      };

      // Handle recognition errors
      recognition.onerror = (event) => {
        console.log("Speech recognition error:", event.error);

        // Handle different types of errors appropriately
        if (event.error === "no-speech") {
          // This is a common error that occurs when no speech is detected
          console.log("No speech detected, recognition will continue");

          // If we're in call mode and get a no-speech error, we should still call the API
          // to keep the conversation flowing
          if (isCallActive && currentSessionId) {
            console.log(
              "Call is active but no speech detected, sending empty message to keep conversation going"
            );
            // Send a special message to the API to indicate silence
            sendMessageToAPI("[silence]", currentSessionId);
          }

          // No need to restart here as onend will handle it
        } else if (event.error === "audio-capture") {
          // This occurs when there's an issue with the microphone
          console.warn(
            "Audio capture error - microphone may not be working properly"
          );

          // Show a subtle toast for audio capture issues
          toast({
            title: "Microphone Issue",
            description: "Check that your microphone is working properly.",
            duration: 3000,
          });
        } else if (event.error === "network") {
          // Network errors should be reported but not stop the recognition
          console.warn("Network error in speech recognition");
          toast({
            title: "Network Issue",
            description: "Speech recognition encountered a network problem.",
            variant: "destructive",
            duration: 3000,
          });
        } else {
          // For all other errors, show a toast
          console.error("Unexpected speech recognition error:", event.error);
          toast({
            title: "Recognition Error",
            description: `Error: ${event.error}`,
            variant: "destructive",
            duration: 3000,
          });
        }
      };

      // Handle recognition end - automatically restart if call is still active
      recognition.onend = () => {
        console.log("Speech recognition ended");

        // Only try to restart if the call is still active
        if (isCallActive) {
          console.log(
            "Call is still active, restarting recognition after short delay"
          );

          // Use setTimeout to prevent immediate restarts which can cause issues
          // Increased delay to give more time between recognition sessions
          setTimeout(() => {
            try {
              if (isCallActive) {
                // Double check that we're still in call mode
                if (recognition) {
                  recognition.start();
                  console.log("Recognition restarted successfully");
                } else {
                  console.warn(
                    "Recognition object is null, creating new instance"
                  );
                  // If recognition object is somehow null, create a new one
                  const newRecognition = setupSpeechRecognition(sessionId);
                  if (newRecognition) {
                    recognitionRef.current = newRecognition;
                    newRecognition.start();
                    console.log("Created and started new recognition instance");
                  }
                }
              } else {
                console.log(
                  "Call is no longer active, not restarting recognition"
                );
              }
            } catch (err) {
              console.error("Failed to restart recognition:", err);
              setIsTranscribing(false);

              // Try one more time with a new instance
              try {
                console.log("Attempting to create a new recognition instance");
                const newRecognition = setupSpeechRecognition(sessionId);
                if (newRecognition) {
                  recognitionRef.current = newRecognition;
                  newRecognition.start();
                  console.log(
                    "Recovery successful: created and started new recognition instance"
                  );
                }
              } catch (recoveryErr) {
                console.error("Recovery attempt failed:", recoveryErr);
                toast({
                  title: "Recognition Error",
                  description:
                    "Failed to restart speech recognition. Try refreshing the page.",
                  variant: "destructive",
                  duration: 5000,
                });
              }
            }
          }, 500); // Increased delay before restarting to 500ms
        } else {
          console.log("Call ended, not restarting recognition");
          setIsTranscribing(false);
        }
      };

      return recognition;
    } catch (error) {
      console.error("Error creating speech recognition instance:", error);
      toast({
        title: "Setup Error",
        description: "Could not set up speech recognition",
        variant: "destructive",
        duration: 3000,
      });
      return null;
    }
  };

  // Function to handle text-to-speech for API responses with enhanced reliability
  const speakResponse = (text: string, forceSpeak: boolean = false) => {
    // Only proceed if there's text and either we're in a call or forceSpeak is true
    if (!text || (!isCallActive && !forceSpeak)) return;

    console.log(
      `Speaking response with ${
        forceSpeak ? "forced speech" : "normal call mode"
      }`
    );

    try {
      // Check if browser supports speech synthesis
      if (!window.speechSynthesis) {
        console.warn("Speech synthesis not supported in this browser");
        toast({
          title: "Browser Limitation",
          description: "Text-to-speech is not supported in this browser",
          variant: "destructive",
          duration: 3000,
        });
        return;
      }

      // Cancel any current speech
      window.speechSynthesis.cancel();

      // Clean and prepare the text for better speech synthesis
      const cleanedText = text
        .replace(/\n+/g, " ") // Replace newlines with spaces
        .replace(/\s+/g, " ") // Replace multiple spaces with a single space
        .trim();

      // Split long text into chunks to avoid speech synthesis limitations
      // Most browsers have limits around 200-250 characters
      const maxChunkLength = 200;
      const textChunks = [];

      // Split text at sentence boundaries when possible
      const sentences = cleanedText.match(/[^.!?]+[.!?]+/g) || [cleanedText];

      let currentChunk = "";
      for (const sentence of sentences) {
        // If adding this sentence would make the chunk too long, start a new chunk
        if (
          currentChunk.length + sentence.length > maxChunkLength &&
          currentChunk.length > 0
        ) {
          textChunks.push(currentChunk);
          currentChunk = sentence;
        } else {
          currentChunk += sentence;
        }
      }

      // Add the last chunk if it exists
      if (currentChunk.length > 0) {
        textChunks.push(currentChunk);
      }

      console.log(
        `Split response into ${textChunks.length} chunks for speech synthesis`
      );

      // Initialize variables to track speaking progress
      let currentChunkIndex = 0;

      // Function to speak the next chunk
      const speakNextChunk = () => {
        if (
          currentChunkIndex >= textChunks.length ||
          (!isCallActive && !forceSpeak)
        )
          return;

        const chunkText = textChunks[currentChunkIndex];
        const utterance = new SpeechSynthesisUtterance(chunkText);

        // Configure the utterance
        utterance.rate = 1.0; // Normal speed
        utterance.pitch = 1.0; // Normal pitch
        utterance.volume = 1.0; // Full volume
        utterance.lang = "en-US"; // Set language explicitly

        // Use the selected voice if available
        if (selectedVoice) {
          utterance.voice = selectedVoice;
          console.log(`Using voice: ${selectedVoice.name}`);
        } else {
          // Try to find a good voice if no selected voice
          try {
            const voices = window.speechSynthesis.getVoices();
            const englishVoice = voices.find((v) => v.lang.startsWith("en"));
            if (englishVoice) {
              utterance.voice = englishVoice;
              console.log(`Fallback to voice: ${englishVoice.name}`);
            }
          } catch (voiceError) {
            console.warn("Error selecting fallback voice:", voiceError);
            // Continue with default voice
          }
        }

        // Add event handlers
        utterance.onstart = () => {
          console.log(
            `Started speaking chunk ${currentChunkIndex + 1} of ${
              textChunks.length
            }`
          );
        };

        utterance.onend = () => {
          console.log(
            `Finished speaking chunk ${currentChunkIndex + 1} of ${
              textChunks.length
            }`
          );
          currentChunkIndex++;
          setTimeout(speakNextChunk, 100); // Small pause between chunks
        };

        utterance.onerror = (event) => {
          console.error(
            `Speech synthesis error on chunk ${currentChunkIndex + 1}:`,
            event
          );
          // Try to continue with next chunk on error
          currentChunkIndex++;
          setTimeout(speakNextChunk, 100);
        };

        // Speak the text
        try {
          window.speechSynthesis.speak(utterance);
        } catch (speakError) {
          console.error("Error speaking chunk:", speakError);
          // Try to advance to next chunk
          currentChunkIndex++;
          setTimeout(speakNextChunk, 100);
        }
      };

      // Start speaking the first chunk
      speakNextChunk();

      // Fix for Chrome issue where speech synthesis sometimes stops after 15 seconds
      const keepAlive = setInterval(() => {
        if (!isCallActive && !forceSpeak) {
          clearInterval(keepAlive);
          return;
        }

        // Resume if paused (Chrome bug)
        if (window.speechSynthesis.paused) {
          console.log("Detected paused speech synthesis - resuming");
          window.speechSynthesis.resume();
        }
      }, 5000);

      // Clear interval when component unmounts or call ends
      return () => clearInterval(keepAlive);
    } catch (error) {
      console.error("Error with speech synthesis:", error);
      toast({
        title: "Speech Error",
        description: "Failed to convert text to speech. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  // Function to send message to the chat API and handle text-to-speech response
  // Helper function to delay execution
  const delay = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  // Function to send message to API with retry logic
  const sendMessageToAPI = async (
    message: string,
    sessionIdParam?: string,
    moodId?: string,
    retryCount = 0
  ) => {
    // Use the provided sessionId, fall back to current sessionId from state
    const currentSessionId = sessionIdParam || sessionId;

    if (!message) {
      console.warn("Missing message for chat API");
      return;
    }

    if (!currentSessionId) {
      console.warn("No session ID available for API call");
      return;
    }

    console.log("Using session ID for API call:", currentSessionId);

    // Maximum number of retries
    const MAX_RETRIES = 2;
    // Increasing backoff delay for retries (500ms, 1000ms, 2000ms)
    const RETRY_DELAY = 500 * Math.pow(2, retryCount);

    try {
      // Get the auth token from localStorage instead of hardcoding
      const authToken =
        localStorage.getItem("authToken") ||
        "bef101cd-4eeb-4418-ae6f-660a51f6407d";

      // Prepare the payload using the current session ID
      const payload = {
        session_id: currentSessionId,
        message: message,
      };

      // Add detailed logging to track the API call
      console.log(
        "%c API CALL DETAILS ",
        "background: #0066ff; color: white; font-weight: bold;"
      );
      console.log("URL:", "https://saleslife-roleplay-api-811039469089.europe-north1.run.app/chat");
      console.log("Auth Token:", authToken);
      console.log("Session ID being used:", currentSessionId);
      console.log("Message being sent:", message);
      console.log("Complete Payload:", JSON.stringify(payload, null, 2));
      console.log(
        "Full curl equivalent:",
        `curl -X 'POST' 'https://saleslife-roleplay-api-811039469089.europe-north1.run.app/chat' -H 'accept: application/json' -H 'authToken: ${authToken}' -H 'Content-Type: application/json' -d '${JSON.stringify(
          payload
        )}'`
      );

      // Create a new AbortController for this request
      const controller = new AbortController();

      // Set a timeout that's longer than the server typically takes to respond
      // but not so long that the user experience suffers
      const timeoutId = setTimeout(() => {
        console.warn("Request timeout reached, aborting fetch");
        controller.abort("Request timeout exceeded");
      }, 20000); // 20-second timeout (increased from 15s)

      try {
        const response = await fetch("https://saleslife-roleplay-api-811039469089.europe-north1.run.app/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authToken: authToken,
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        // Clear the timeout since the request completed
        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`API call failed with status: ${response.status}`);
        }

        const data = await response.json();

        // Enhanced logging for API response
        console.log(
          "%c API RESPONSE ",
          "background: #00cc66; color: white; font-weight: bold;"
        );
        console.log("Status:", response.status);
        console.log("Response data:", data);

        if (data.error) {
          console.error("Chat API returned error:", data.error);
          toast({
            title: "Chat API Error",
            description: `Error: ${data.error}`,
            variant: "destructive",
            duration: 3000,
          });
          return;
        }

        // Add the bot response as a message
        if (data.response) {
          const botMessage: Message = {
            id: generateId(),
            type: "ai",
            text: data.response,
            timestamp: new Date().toISOString(),
          };

          setMessages((prev) => [...prev, botMessage]);

          // Debug the current state
          console.log(
            "Current state - isCallActive:",
            isCallActive,
            "isChatActive:",
            isChatActive
          );

          // Always use text-to-speech in call mode, regardless of isCallActive state
          // This ensures we speak responses during calls even if the state isn't properly set
          if (!isChatActive) {
            console.log(
              "Not in chat mode, converting API response to speech:",
              data.response.substring(0, 50) + "..."
            );
            // Use the enhanced speakResponse function to handle text-to-speech
            speakResponse(data.response, true);
          } else {
            console.log("In chat mode, skipping text-to-speech");
          }
        }
      } catch (fetchError) {
        // Clear the timeout to prevent memory leaks
        clearTimeout(timeoutId);

        // Handle AbortError specifically
        if (fetchError.name === "AbortError") {
          console.warn("Request was aborted:", fetchError.message);

          // Implement retry logic for aborted requests
          if (retryCount < MAX_RETRIES) {
            console.log(
              `Retrying request (${
                retryCount + 1
              }/${MAX_RETRIES}) after ${RETRY_DELAY}ms...`
            );

            // Show a toast for the retry
            toast({
              title: "Retrying message",
              description: `Connection issue detected. Retrying... (${
                retryCount + 1
              }/${MAX_RETRIES})`,
              duration: 2000,
            });

            // Wait before retrying
            await delay(RETRY_DELAY);

            // Retry the request with incremented retry count
            return sendMessageToAPI(
              message,
              currentSessionId,
              moodId,
              retryCount + 1
            );
          } else {
            // We've exhausted our retries
            console.error("Maximum retries reached for aborted request");
            toast({
              title: "Connection Error",
              description:
                "Failed to send message after multiple attempts. Please try again later.",
              variant: "destructive",
              duration: 3000,
            });
          }
        } else {
          // Re-throw other fetch errors to be caught by the outer catch block
          throw fetchError;
        }
      }
    } catch (error) {
      if (error.name === "SpeechSynthesisError") {
        console.error("Error playing audio response:", error);
      } else {
        console.error("Error calling chat API:", error);

        // Show a toast for the error if we're not retrying
        if (retryCount >= MAX_RETRIES) {
          toast({
            title: "Chat Error",
            description: "Failed to send or receive message. Please try again.",
            variant: "destructive",
            duration: 3000,
          });
        }
      }
    }
  };

  // Function to send audio data to Google Speech-to-Text API (fallback if Web Speech API fails)
  const sendAudioToSpeechAPI = async (audioBlob: Blob) => {
    try {
      // Check if the audio blob is too small to be meaningful
      if (audioBlob.size < 1000) {
        console.log("Audio blob too small, skipping speech recognition");
        return;
      }

      // Check if we have an active session and contact ID before proceeding
      if (!sessionId || !selectedMood) {
        console.warn(
          "No active session ID or mood for real-time transcription"
        );
        // Continue with transcription but won't be able to send to external API
        return;
      }

      console.log("Processing audio blob:", {
        type: audioBlob.type,
        size: audioBlob.size,
      });

      // Show loading state but don't block UI
      setIsTranscribing(true);

      // Determine the MIME type and set encoding format accordingly
      const mimeType = audioBlob.type || "audio/webm";
      let encodingFormat = "WEBM_OPUS";
      let sampleRate = 48000;

      // Better MIME type detection logic with correct sample rates
      if (mimeType.includes("webm")) {
        encodingFormat = "WEBM_OPUS";
        sampleRate = 48000; // WEBM_OPUS typically uses 48kHz
        console.log("Using WEBM_OPUS encoding with 48kHz sample rate");
      } else if (mimeType.includes("wav") || mimeType.includes("audio/wav")) {
        encodingFormat = "LINEAR16";
        sampleRate = 16000;
        console.log("Using LINEAR16 encoding with 16kHz sample rate");
      } else if (mimeType.includes("ogg")) {
        encodingFormat = "OGG_OPUS";
        sampleRate = 48000; // OGG_OPUS typically uses 48kHz
        console.log("Using OGG_OPUS encoding with 48kHz sample rate");
      } else if (mimeType.includes("mp3") || mimeType.includes("audio/mpeg")) {
        encodingFormat = "MP3";
        sampleRate = 16000; // Most MP3 files will be resampled
        console.log("Using MP3 encoding with 16kHz sample rate");
      } else if (mimeType.includes("flac") || mimeType.includes("audio/flac")) {
        encodingFormat = "FLAC";
        sampleRate = 16000;
        console.log("Using FLAC encoding with 16kHz sample rate");
      } else {
        // Default to LINEAR16 for unknown types
        encodingFormat = "LINEAR16";
        sampleRate = 16000;
        console.warn(
          `Unrecognized audio type: ${mimeType}, defaulting to LINEAR16 with 16kHz sample rate`
        );
      }

      // Convert audio blob to base64
      const reader = new FileReader();

      reader.onload = async (event) => {
        if (!event.target || !event.target.result) {
          console.error("FileReader error: No result");
          setIsTranscribing(false);
          return;
        }

        try {
          // Get the base64 data (remove the data URL prefix)
          const base64Data = event.target.result.toString().split(",")[1];

          // Prepare the request payload for speech recognition
          const payload = {
            audio: {
              content: base64Data,
            },
            config: {
              encoding: encodingFormat,
              sampleRateHertz: sampleRate,
              languageCode: "en-US",
              model: "default",
              enableAutomaticPunctuation: true,
            },
          };

          console.log("Sending audio to speech-to-text API");

          // Get auth token
          const authToken = localStorage.getItem("authToken");
          if (!authToken) {
            console.error("Authentication token not found");
            setIsTranscribing(false);
            return;
          }

          // Call your speech-to-text API endpoint
          const response = await fetch(`${API_BASE_URL}/speech-to-text`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              authToken: authToken,
            },
            body: JSON.stringify(payload),
          });

          if (!response.ok) {
            throw new Error(`Speech API error: ${response.status}`);
          }

          const data = await response.json();
          console.log("Speech-to-text API response:", data);

          // Check if we have a transcript
          if (
            data.results &&
            data.results.length > 0 &&
            data.results[0].alternatives &&
            data.results[0].alternatives.length > 0
          ) {
            const transcript = data.results[0].alternatives[0].transcript;

            if (transcript && transcript.trim()) {
              console.log("Transcript received:", transcript);

              // Update transcript display
              setTranscript((prev) =>
                prev ? `${prev} ${transcript}` : transcript
              );

              // Add the transcript as a message
              const userMessage: Message = {
                id: generateId(),
                type: "user",
                text: transcript,
                timestamp: new Date().toISOString(),
              };

              setMessages((prev) => [...prev, userMessage]);

              // Send transcript to chat API
              if (sessionId) {
                sendMessageToAPI(transcript, sessionId);

                // Also send the transcript to the external API for real-time processing
                if (selectedMood) {
                  sendTranscriptToExternalAPI(
                    transcript,
                    sessionId,
                    selectedMood
                  );
                }
              }
            }
          } else {
            console.log("No transcript returned from speech-to-text API");
          }
        } catch (apiError) {
          console.error("Speech-to-text API error:", apiError);
          // Don't show error toast for every chunk, only log to console
        }

        setIsTranscribing(false);
      };

      reader.onerror = (error) => {
        console.error("FileReader error:", error);
        setIsTranscribing(false);
      };

      // Read the audio blob as data URL
      reader.readAsDataURL(audioBlob);
    } catch (error) {
      console.error("Error sending audio to Speech API:", error);
      setIsTranscribing(false);
    }
  };

  // Function to send transcripts to external API in real-time
  const sendTranscriptToExternalAPI = async (
    transcript: string,
    sessionId: string,
    moodId: string
  ) => {
    if (!transcript || !sessionId || !moodId) {
      console.warn("Missing required parameters for transcript API", {
        transcript,
        sessionId,
        moodId,
      });
      return;
    }

    try {
      const authToken = localStorage.getItem("authToken");
      if (!authToken) {
        console.error("Authentication token not found");
        return;
      }

      // Prepare the payload with the transcript data
      const payload = {
        session_id: sessionId,
        transcript: transcript,
        mood_id: moodId,
        timestamp: new Date().toISOString(),
      };

      console.log("Sending real-time transcript to API:", payload);

      // Make API call to send transcript data
      const response = await fetch(`${API_BASE_URL}/send-transcript`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: authToken,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.warn(
          `Error sending transcript to API (${response.status}):`,
          errorText
        );
        return;
      }

      const data = await response.json();
      console.log("Transcript API response:", data);
    } catch (error) {
      console.error("Error sending transcript to external API:", error);
    }
  };

  // Function to start a role play session with the API
  const startRolePlaySession = async (
    rolePlayType: "call" | "chat"
  ): Promise<string | null> => {
    if (!selectedMood) {
      toast({
        title: "Error",
        description: "Please select a mood before starting a session.",
        variant: "destructive",
        duration: 2000,
      });
      return null;
    }

    // Contact ID validation is no longer needed as we're using the ID directly from props

    try {
      // Get user ID from local storage
      const authToken = localStorage.getItem("authToken");
      const userId = localStorage.getItem("userId");

      if (!authToken || !userId) {
        toast({
          title: "Authentication Error",
          description: "You must be logged in to start a session.",
          variant: "destructive",
          duration: 2000,
        });
        return null;
      }

      // Ensure we're using the current contactId from props
      const currentContactId = contactId;
      console.log(`Creating new session with contact ID: ${currentContactId}`);

      // Create session payload with the contact ID
      const sessionPayload: RolePlaySession = {
        id: "69A2C049-883D-4F27-87E4-9AB7BABADE20", // Generate a temporary ID that will be replaced by the server
        userId: userId,
        contactId: currentContactId, // Use the current contact ID to ensure consistency
        rolePlayType: rolePlayType,
        moodId: selectedMood,
        isActive: true,
      };

      // Make API call to start session
      const response = await fetch(`${API_BASE_URL}/A01216D0`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authToken: authToken,
        },
        body: JSON.stringify(sessionPayload),
      });

      if (!response.ok) {
        throw new Error(`Failed to start session: ${response.status}`);
      }

      const sessionData = await response.json();
      console.log("Session started successfully:", sessionData);

      // Store the session ID from the response
      if (sessionData && sessionData.sessionId) {
        const newSessionId = sessionData.sessionId;
        setSessionId(newSessionId);
        console.log("Session ID saved:", newSessionId);

        // Now that we have a session ID, call the LinkedIn API
        try {
          console.log("Calling LinkedIn API with session ID and mood ID");
          const linkedInResponse = await fetchLinkedInProfile(
            newSessionId,
            selectedMood
          );
          console.log("LinkedIn API call completed:", linkedInResponse);
        } catch (linkedInError) {
          console.error("Error calling LinkedIn API:", linkedInError);
          // Continue with the session even if LinkedIn API fails
        }

        // Return the session ID so it can be used immediately
        return newSessionId;
      } else {
        console.warn(
          "Session started but no sessionId was returned in the response"
        );
        return null;
      }
    } catch (error) {
      console.error("Error starting session:", error);
      toast({
        title: "Session Error",
        description: "Failed to start session. Please try again.",
        variant: "destructive",
        duration: 2000,
      });
      return null;
    }
  };

  // Web Speech API types
  interface SpeechGrammar {
    src: string;
    weight: number;
  }

  interface SpeechGrammarList {
    readonly length: number;
    addFromString(string: string, weight?: number): void;
    addFromURI(src: string, weight?: number): void;
    item(index: number): SpeechGrammar;
    [index: number]: SpeechGrammar;
  }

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

  // Simplified Web Speech API type definitions to avoid complex type errors

  // Using Record type to avoid index signature conflicts
  type SpeechRecognitionEvent = {
    results: {
      readonly length: number;
      [index: number]: {
        readonly length: number;
        readonly isFinal: boolean;
        [index: number]: {
          transcript: string;
          confidence: number;
        };
      };
    };
    resultIndex: number;
  };

  // Reference to the speech recognition instance
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // Function to handle the call button click
  const handleCallClick = async () => {
    const moodName = getSelectedMoodName();
    console.log("Call clicked with mood ID:", selectedMood);
    console.log("Mood name:", moodName);

    // Set loading state to show loading indicator
    setIsLoadingCall(true);

    if (isCallActive) {
      console.log("Call is already active, stopping current call first");
      handleStopCall(); // Stop the current call before starting a new one
      // Small delay to ensure resources are properly cleaned up
      await new Promise((resolve) => setTimeout(resolve, 300));
    }

    console.log("Starting new call session");

    // Reset transcript and messages for a new call
    setTranscript("");
    // Clear old messages
    setMessages([]);

    // Reset audio chunks for new recording
    completeAudioChunksRef.current = [];

    // Set initial audio level to show animation immediately while waiting for mic access
    setAudioLevel(0.1);

    // Start a smooth animation immediately to provide feedback
    const tempAnimFrame = requestAnimationFrame(function animateTemp() {
      setAudioLevel((prev) => {
        // Smoother pulsing animation with longer wavelength
        const newLevel = 0.2 + Math.sin(Date.now() / 800) * 0.15;
        return newLevel;
      });
      animationFrameRef.current = requestAnimationFrame(animateTemp);
    });

    // Start the session with the API - this will return the session ID directly
    console.log("Starting role play session for call...");
    const activeSessionId = await startRolePlaySession("call");

    if (!activeSessionId) {
      // Cancel animation if session failed to start
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      setAudioLevel(0);
      setIsLoadingCall(false); // Clear loading state
      console.error("Failed to start role play session");
      return;
    }

    // Log the session ID we got directly from startRolePlaySession
    console.log("Active session ID for this call:", activeSessionId);

    // Note: The LinkedIn API is already called inside startRolePlaySession, so we don't need to call it again here

    try {
      // Check if Web Speech API is available
      const useSpeechAPI = !!(
        window.SpeechRecognition || window.webkitSpeechRecognition
      );
      console.log(
        `Web Speech API ${
          useSpeechAPI ? "is" : "is not"
        } available in this browser`
      );

      // Stop any previous stream if it exists
      if (streamRef.current) {
        console.log("Stopping previous media stream");
        streamRef.current.getTracks().forEach((track) => {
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
        console.error("Microphone access was denied");
        setIsLoadingCall(false); // Clear loading state if mic access denied
        return; // Exit if microphone access was denied
      }

      // Store the stream reference for later cleanup
      streamRef.current = stream;
      console.log("New MediaStream acquired:", stream.id);

      // Start the call
      setIsCallActive(true);
      setIsListening(true);
      setTranscript("");

      // Set up audio analysis for visualization
      setupAudioAnalysis(stream);

      // Clear loading state now that all setup is complete
      setIsLoadingCall(false);

      if (useSpeechAPI) {
        // Use Web Speech API for speech recognition (like in chat.html)
        try {
          console.log(
            "Setting up Web Speech API for real-time speech recognition"
          );
          // Pass the active session ID to the speech recognition setup
          // Create a new speech recognition instance
          recognitionRef.current = setupSpeechRecognition(activeSessionId);

          if (recognitionRef.current) {
            // Start speech recognition with error handling
            try {
              recognitionRef.current.start();
              console.log(
                "Web Speech API recognition started with session ID:",
                activeSessionId
              );
            } catch (startError) {
              console.error("Error starting speech recognition:", startError);

              // Try again after a short delay
              setTimeout(() => {
                try {
                  if (recognitionRef.current) {
                    recognitionRef.current.start();
                    console.log(
                      "Recognition started successfully on second attempt"
                    );
                  }
                } catch (retryError) {
                  console.error(
                    "Failed to start recognition on retry:",
                    retryError
                  );
                }
              }, 300);
            }

            // Add a message indicating the call has started with Web Speech API
            const systemMessage: Message = {
              id: generateId(),
              type: "system",
              text: `Call started with mood: ${moodName} (using Web Speech API)`,
              timestamp: new Date().toISOString(),
            };

            setMessages([systemMessage]);

            toast({
              title: "Call Started",
              description: `Speaking with ${moodName} mood`,
              duration: 2000,
            });
            return; // Exit early since we're using Web Speech API
          } else {
            console.warn(
              "Web Speech API setup failed, falling back to MediaRecorder"
            );
          }
        } catch (speechError) {
          console.error("Error setting up Web Speech API:", speechError);
          console.warn("Falling back to MediaRecorder for speech recognition");
          setIsLoadingCall(false); // Clear loading state on error
        }
      }

      // If we get here, either Web Speech API is not available or failed to initialize
      // Fall back to MediaRecorder implementation
      console.log("Using MediaRecorder fallback for speech recognition");

      // Try different MIME types for better compatibility
      let mimeType = "";
      const supportedTypes = [
        "audio/webm",
        "audio/webm;codecs=opus",
        "audio/ogg;codecs=opus",
        "audio/wav",
        "audio/mp4",
      ];

      for (const type of supportedTypes) {
        if (MediaRecorder.isTypeSupported(type)) {
          mimeType = type;
          console.log(`Using supported MIME type: ${mimeType}`);
          break;
        }
      }

      try {
        // Create a media recorder with selected mime type or default
        const options = mimeType ? { mimeType } : {};

        // Force a specific timeslice to ensure we get regular dataavailable events
        const timeslice = 1000; // 1 second chunks

        try {
          const mediaRecorder = new MediaRecorder(stream, options);
          console.log(`Created MediaRecorder with options:`, options);
          console.log(`MediaRecorder state: ${mediaRecorder.state}`);
          console.log(`MediaRecorder mimeType: ${mediaRecorder.mimeType}`);

          mediaRecorderRef.current = mediaRecorder;

          // Clear any existing audio chunks before starting a new recording
          completeAudioChunksRef.current = [];
          console.log(
            "Cleared existing audio chunks before starting new recording"
          );

          // Verify the MediaRecorder was created successfully
          if (!mediaRecorderRef.current) {
            throw new Error("MediaRecorder was not properly initialized");
          }
        } catch (recorderError) {
          console.error("Error creating MediaRecorder:", recorderError);
          // Try with a different MIME type as fallback
          try {
            console.log("Trying fallback with audio/webm MIME type");
            const fallbackRecorder = new MediaRecorder(stream, {
              mimeType: "audio/webm",
            });
            mediaRecorderRef.current = fallbackRecorder;
            console.log("Created fallback MediaRecorder successfully");
          } catch (fallbackError) {
            console.error("Fallback MediaRecorder also failed:", fallbackError);
            // Last resort: try with no options
            try {
              console.log("Trying last resort MediaRecorder with no options");
              const lastResortRecorder = new MediaRecorder(stream);
              mediaRecorderRef.current = lastResortRecorder;
              console.log("Created last resort MediaRecorder successfully");
            } catch (lastError) {
              console.error("All MediaRecorder attempts failed:", lastError);
              throw new Error(
                "Could not initialize MediaRecorder with any configuration"
              );
            }
          }
        }

        // Set up data handling
        const audioChunks: BlobPart[] = [];

        if (!mediaRecorderRef.current) {
          console.error("MediaRecorder was not properly initialized");
          setIsLoadingCall(false); // Clear loading state if initialization failed
          return;
        }

        // Handle data available event for real-time processing
        mediaRecorderRef.current.ondataavailable = (event) => {
          // Log the data received
          console.log(
            `MediaRecorder ondataavailable: received chunk of size ${event.data.size} bytes`
          );

          // Add the data to our chunks
          if (event.data.size > 0) {
            audioChunks.push(event.data);

            // Also add to the complete recording chunks for later upload
            completeAudioChunksRef.current.push(event.data);
            console.log(
              `Added chunk to completeAudioChunksRef. Total chunks: ${completeAudioChunksRef.current.length}`
            );

            // Process each chunk in real-time instead of waiting for stop
            const chunkBlob = new Blob([event.data], {
              type: mediaRecorderRef.current?.mimeType || "audio/wav",
            });

            // Send this chunk to the Speech API for real-time processing
            sendAudioToSpeechAPI(chunkBlob);
          } else {
            console.warn("Received empty data chunk from MediaRecorder");
          }
        };

        mediaRecorderRef.current.onstop = () => {
          console.log("MediaRecorder stopped");

          // Create a blob from the audio chunks for final processing if needed
          const audioBlob = new Blob(audioChunks, {
            type: mediaRecorderRef.current?.mimeType || "audio/wav",
          });
          console.log(
            `Created final audio blob with size: ${audioBlob.size} bytes`
          );

          // Log the complete audio chunks for debugging
          console.log(
            `Complete audio chunks count: ${completeAudioChunksRef.current.length}`
          );

          // Only process the final blob if it's large enough (contains meaningful audio)
          if (audioBlob.size > 5000) {
            console.log("Processing final audio chunk on stop");
            // Final processing can be done here if needed
          } else {
            console.warn(
              "Final audio blob is too small, may not contain meaningful audio"
            );
          }

          // Clear the temporary chunks for the next recording segment
          // but DO NOT clear completeAudioChunksRef as we need those for upload
          audioChunks.length = 0;

          // If still listening, start a new recording
          if (isListening && mediaRecorderRef.current) {
            console.log("Still listening, starting new recording segment");
            mediaRecorderRef.current.start(2000); // Record in 2-second chunks
          } else {
            console.log("Not listening anymore, recording has ended");
          }
        };

        // Start recording with shorter chunks for more real-time experience
        try {
          // Use a shorter timeslice to ensure we get regular dataavailable events
          const timeslice = 1000; // 1 second chunks

          console.log("Starting MediaRecorder with timeslice:", timeslice);
          mediaRecorderRef.current.start(timeslice);
          console.log(
            `MediaRecorder started successfully, state: ${mediaRecorderRef.current.state}`
          );

          // Force an immediate dataavailable event to test the recording pipeline
          setTimeout(() => {
            if (
              mediaRecorderRef.current &&
              mediaRecorderRef.current.state === "recording"
            ) {
              console.log(
                "Requesting data from MediaRecorder to test pipeline"
              );
              mediaRecorderRef.current.requestData();
            }
          }, 500);
        } catch (startError) {
          console.error("Error starting MediaRecorder:", startError);
          toast({
            title: "Recording Error",
            description: "Failed to start audio recording. Please try again.",
            variant: "destructive",
            duration: 3000,
          });
        }

        // Add a message indicating the call has started
        const systemMessage: Message = {
          id: generateId(),
          type: "system",
          text: `Call started with mood: ${moodName} (using MediaRecorder fallback)`,
          timestamp: new Date().toISOString(),
        };

        setMessages([systemMessage]);

        // Clear loading state now that everything is set up
        setIsLoadingCall(false);
      } catch (mediaRecorderError) {
        console.error("Error setting up MediaRecorder:", mediaRecorderError);
        toast({
          title: "Call Error",
          description:
            "Failed to initialize audio recording. Please try again.",
          variant: "destructive",
          duration: 2000,
        });
        setIsLoadingCall(false); // Clear loading state on error
      }
    } catch (error) {
      console.error("Error starting call:", error);

      // Stop any partial setup
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      if (mediaRecorderRef.current) {
        try {
          if (mediaRecorderRef.current.state !== "inactive") {
            mediaRecorderRef.current.stop();
          }
        } catch (e) {
          console.warn("Error stopping media recorder:", e);
        }
        mediaRecorderRef.current = null;
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          console.warn("Error stopping recognition:", e);
        }
        recognitionRef.current = null;
      }

      // Reset states
      setIsCallActive(false);
      setIsListening(false);
      setTranscript("");
      setAudioLevel(0);
      setIsLoadingCall(false); // Clear loading state on error

      // Cancel animation if it's still running
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }

      // Show error to user
      toast({
        title: "Call Error",
        description: "There was an error starting the call. Please try again.",
        variant: "destructive",
        duration: 2000,
      });
    }
  };

  // Function to upload audio recording to the API
  const uploadAudioRecording = async (sessionId: string, audioBlob: Blob) => {
    try {
      console.log(`Uploading audio recording for session: ${sessionId}`);
      console.log(
        `Audio blob size: ${audioBlob.size} bytes, type: ${audioBlob.type}`
      );

      if (audioBlob.size === 0) {
        console.warn("Audio blob is empty (0 bytes). Skipping upload.");
        return null;
      }

      // Create FormData object
      const formData = new FormData();

      // Convert Blob to File with appropriate name and type
      const audioFile = new File([audioBlob], `recording-${sessionId}.mp3`, {
        type: "audio/mpeg",
      });

      console.log(
        `Created audio file: ${audioFile.name}, size: ${audioFile.size} bytes, type: ${audioFile.type}`
      );

      // Add file to FormData
      formData.append("file", audioFile);

      // Get auth token
      const authToken =
        localStorage.getItem("authToken") ||
        "bef101cd-4eeb-4418-ae6f-660a51f6407d";

      // Log the curl equivalent for debugging
      console.log(`Equivalent curl command:\ncurl -X 'POST' \
  'https://saleslife-roleplay-api-811039469089.europe-north1.run.app/recording/${sessionId}/upload' \
  -H 'accept: application/json' \
  -H 'authToken: ${authToken}' \
  -H 'Content-Type: multipart/form-data' \
  -F 'file=@recording-${sessionId}.mp3;type=audio/mpeg'`);

      // Upload the recording
      console.log("Sending audio upload request...");
      const response = await fetch(
        `https://saleslife-roleplay-api-811039469089.europe-north1.run.app/recording/${sessionId}/upload`,
        {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: authToken,
          },
          body: formData,
        }
      );

      console.log(
        `Upload response status: ${response.status} ${response.statusText}`
      );

      if (!response.ok) {
        throw new Error(
          `Failed to upload recording: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      console.log("Recording uploaded successfully:", data);

      // Show success toast
      toast({
        title: "Recording Uploaded",
        description: "Call recording has been uploaded successfully.",
        duration: 2000,
      });

      return data;
    } catch (error) {
      console.error("Error uploading audio recording:", error);

      // Show error toast
      toast({
        title: "Upload Failed",
        description: "Failed to upload call recording. Please try again.",
        variant: "destructive",
        duration: 2000,
      });

      return null;
    }
  };

  // Function to stop the call
  const handleStopCall = async () => {
    console.log("Stopping call");

    // First, request any final data from the media recorder before stopping
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      console.log("Requesting final data from MediaRecorder before stopping");
      try {
        // Request any remaining data
        mediaRecorderRef.current.requestData();

        // Give a small delay to allow the data to be processed
        await new Promise((resolve) => setTimeout(resolve, 300));
      } catch (requestError) {
        console.error("Error requesting final data:", requestError);
      }
    } else {
      console.log(
        `MediaRecorder not available or not recording. State: ${
          mediaRecorderRef.current?.state || "null"
        }`
      );
    }

    // Stop the call
    setIsCallActive(false);
    setIsListening(false);
    setTranscript("");

    // Stop audio visualization
    stopSpeakingAnimation();

    // Store the session ID before resetting it
    const currentSessionId = sessionId;
    console.log(`Current session ID for call end: ${currentSessionId}`);

    if (!currentSessionId) {
      console.warn(
        "No session ID available for call end. This should not happen."
      );
    }

    // Log the audio chunks we have collected
    console.log(
      `Audio chunks collected: ${completeAudioChunksRef.current.length}`
    );
    completeAudioChunksRef.current.forEach((chunk, index) => {
      // Check if chunk is a Blob (which has a size property)
      if (chunk instanceof Blob) {
        console.log(`Chunk ${index}: ${chunk.size} bytes`);
      } else {
        console.log(`Chunk ${index}: type=${typeof chunk}`);
      }
    });

    // Create audio blob from collected chunks before stopping the recorder
    let audioBlob: Blob | null = null;

    if (completeAudioChunksRef.current.length > 0) {
      // Determine the MIME type to use
      const mimeType = mediaRecorderRef.current?.mimeType || "audio/mpeg";
      audioBlob = new Blob(completeAudioChunksRef.current, { type: mimeType });
      console.log(
        `Created audio blob with size: ${audioBlob.size} bytes, type: ${mimeType}`
      );

      // For debugging: create an audio URL to verify the blob is valid
      if (audioBlob.size > 0) {
        const audioUrl = URL.createObjectURL(audioBlob);
        console.log(`Audio URL created for debugging: ${audioUrl}`);
        // Don't forget to revoke this URL when done to avoid memory leaks
        setTimeout(() => URL.revokeObjectURL(audioUrl), 10000);
      } else {
        console.warn(
          "Audio blob is empty (0 bytes). This may indicate a recording issue."
        );
      }
    } else {
      console.warn(
        "No audio chunks collected during the call. Recording may have failed."
      );
    }

    // Stop media recorder if it exists
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }

    // Stop all tracks in the stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
        console.log(`Stopped track: ${track.kind}`);
      });
      streamRef.current = null;
    }

    // Stop speech recognition if active
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    // Cancel any animation frames
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    // Stop any ongoing speech synthesis
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    // Reset audio level
    setAudioLevel(0);

    // Reset call state
    setIsCallActive(false);
    setIsTranscribing(false);

    // Add a system message to indicate the call has ended
    const systemMessage: Message = {
      id: generateId(),
      type: "system",
      text: "Call ended",
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, systemMessage]);

    // End the session if we have a session ID
    if (currentSessionId) {
      try {
        console.log("Ending call session with ID:", currentSessionId);
        // Call the API to end the session
        await endRolePlaySession();

        // Upload the audio recording if we have a blob
        if (audioBlob && audioBlob.size > 0) {
          console.log(
            `Preparing to upload audio recording of size ${audioBlob.size} bytes`
          );

          // Ensure the audio blob is of a reasonable size (at least 1KB)
          if (audioBlob.size < 1024) {
            console.warn(
              `Audio blob is very small (${audioBlob.size} bytes), but attempting upload anyway`
            );
          }

          try {
            await uploadAudioRecording(currentSessionId, audioBlob);
            console.log("Audio recording upload completed successfully");
          } catch (uploadError) {
            console.error("Error uploading audio recording:", uploadError);
            toast({
              title: "Upload Error",
              description:
                "Failed to upload the call recording, but the call has been ended.",
              variant: "destructive",
              duration: 3000,
            });
          }
        } else if (completeAudioChunksRef.current.length > 0) {
          // If audioBlob is empty but we have chunks, try to create a new blob from all chunks
          console.log(
            "Audio blob is empty but we have chunks, creating new blob from all chunks"
          );
          const mimeType = mediaRecorderRef.current?.mimeType || "audio/mpeg";
          const newAudioBlob = new Blob(completeAudioChunksRef.current, {
            type: mimeType,
          });

          if (newAudioBlob.size > 0) {
            console.log(
              `Created new audio blob from chunks: ${newAudioBlob.size} bytes`
            );
            try {
              await uploadAudioRecording(currentSessionId, newAudioBlob);
              console.log(
                "Audio recording upload completed successfully (from chunks)"
              );
            } catch (uploadError) {
              console.error(
                "Error uploading audio recording from chunks:",
                uploadError
              );
              toast({
                title: "Upload Error",
                description:
                  "Failed to upload the call recording, but the call has been ended.",
                variant: "destructive",
                duration: 3000,
              });
            }
          } else {
            console.warn("Failed to create valid audio blob from chunks");
          }
        } else if (streamRef.current) {
          // Last resort: If we have a stream reference but no chunks, try to create a dummy audio file
          console.log(
            "No audio chunks collected, but stream is available. Creating dummy audio file."
          );

          try {
            // Create a simple audio context and oscillator to generate a tone
            // Define the AudioContext type properly
            // Add declaration for webkitAudioContext which might not be in the default TypeScript types
            // Handle browser compatibility for AudioContext
            const AudioContextClass =
              window.AudioContext ||
              ("webkitAudioContext" in window
                ? (
                    window as unknown as {
                      webkitAudioContext: typeof AudioContext;
                    }
                  ).webkitAudioContext
                : null);

            if (!AudioContextClass) {
              throw new Error("AudioContext not supported in this browser");
            }

            const audioContext = new AudioContextClass();
            const oscillator = audioContext.createOscillator();
            const destination = audioContext.createMediaStreamDestination();

            oscillator.connect(destination);
            oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // 440 Hz - A4 note

            // Start and stop the oscillator to create a short tone
            oscillator.start();
            await new Promise((resolve) => setTimeout(resolve, 500)); // Generate 0.5 seconds of audio
            oscillator.stop();

            // Create a MediaRecorder to capture this tone
            const dummyRecorder = new MediaRecorder(destination.stream);
            const dummyChunks: BlobPart[] = [];

            dummyRecorder.ondataavailable = (event) => {
              if (event.data.size > 0) {
                dummyChunks.push(event.data);
              }
            };

            dummyRecorder.onstop = async () => {
              const dummyBlob = new Blob(dummyChunks, { type: "audio/mpeg" });
              if (dummyBlob.size > 0) {
                console.log(
                  `Created dummy audio blob: ${dummyBlob.size} bytes`
                );
                try {
                  await uploadAudioRecording(currentSessionId, dummyBlob);
                  console.log("Dummy audio upload completed successfully");
                } catch (dummyError) {
                  console.error("Error uploading dummy audio:", dummyError);
                }
              }
            };

            // Start and stop the recorder to capture the tone
            dummyRecorder.start();
            await new Promise((resolve) => setTimeout(resolve, 600)); // Wait a bit longer than the tone
            dummyRecorder.stop();

            // Clean up
            await audioContext.close();
          } catch (dummyError) {
            console.error("Failed to create dummy audio:", dummyError);
          }
        } else {
          console.warn(
            "No audio data available to upload - no blob, no chunks, and no stream"
          );

          // Create a minimal audio file as a last resort
          try {
            // Create a minimal WAV file with 1 second of silence
            const sampleRate = 8000;
            const numSamples = sampleRate * 1; // 1 second
            const buffer = new ArrayBuffer(44 + numSamples * 2); // 44 bytes header + 2 bytes per sample
            const view = new DataView(buffer);

            // WAV header (44 bytes)
            // "RIFF" chunk descriptor
            view.setUint32(0, 0x52494646, false); // "RIFF" in ASCII
            view.setUint32(4, 36 + numSamples * 2, true); // Chunk size
            view.setUint32(8, 0x57415645, false); // "WAVE" in ASCII

            // "fmt " sub-chunk
            view.setUint32(12, 0x666d7420, false); // "fmt " in ASCII
            view.setUint32(16, 16, true); // Sub-chunk size (16 for PCM)
            view.setUint16(20, 1, true); // Audio format (1 for PCM)
            view.setUint16(22, 1, true); // Number of channels (1 for mono)
            view.setUint32(24, sampleRate, true); // Sample rate
            view.setUint32(28, sampleRate * 2, true); // Byte rate (SampleRate * NumChannels * BitsPerSample/8)
            view.setUint16(32, 2, true); // Block align (NumChannels * BitsPerSample/8)
            view.setUint16(34, 16, true); // Bits per sample

            // "data" sub-chunk
            view.setUint32(36, 0x64617461, false); // "data" in ASCII
            view.setUint32(40, numSamples * 2, true); // Sub-chunk size

            // Create silence (all zeros)
            for (let i = 0; i < numSamples; i++) {
              view.setInt16(44 + i * 2, 0, true); // Silence
            }

            const silenceBlob = new Blob([buffer], { type: "audio/wav" });
            console.log(
              `Created minimal silence WAV file: ${silenceBlob.size} bytes`
            );

            try {
              await uploadAudioRecording(currentSessionId, silenceBlob);
              console.log("Silence audio upload completed successfully");
            } catch (silenceError) {
              console.error("Error uploading silence audio:", silenceError);
            }
          } catch (fallbackError) {
            console.error("Failed to create silence audio:", fallbackError);
          }
        }
      } catch (error) {
        console.error("Error ending call session:", error);
        // Even if there's an error ending the session, we should still reset the UI
      }
    }

    // Clear the audio chunks
    completeAudioChunksRef.current = [];

    // Clear the session ID after ending the session
    setSessionId("");

    // Show toast notification
    toast({
      title: "Call Ended",
      description: "The call has been ended.",
      duration: 1000, // 1 second
    });
  };

  // Function to handle stopping the chat
  const handleStopChat = async () => {
    console.log("Stopping chat...");

    // Store the session ID before resetting it
    const currentSessionId = sessionId;

    // Reset chat state
    setIsChatActive(false);

    // Add a system message to indicate the chat has ended
    const systemMessage: Message = {
      id: generateId(),
      type: "system",
      text: "Chat ended",
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, systemMessage]);

    // End the session if we have a session ID
    if (currentSessionId) {
      try {
        console.log("Ending chat session with ID:", currentSessionId);
        // Call the API to end the session
        await endRolePlaySession();
      } catch (error) {
        console.error("Error ending chat session:", error);
        // Even if there's an error ending the session, we should still reset the UI
      }
    }

    // Clear the session ID after ending the session
    setSessionId("");

    // Show toast notification
    toast({
      title: "Chat Ended",
      description: "The chat has been ended.",
      duration: 1000, // 1 second
    });
  };

  // Function to handle sending a new message
  const handleSendMessage = () => {
    if (!newMessage.trim() || !sessionId) {
      return;
    }

    // Create and add user message
    const userMessage: Message = {
      id: generateId(),
      type: "user",
      text: newMessage.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);

    // Send the message to the API
    sendMessageToAPI(newMessage.trim(), sessionId);

    // Clear the input field
    setNewMessage("");

    // Scroll to bottom after message is added
    setTimeout(() => {
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop =
          messagesContainerRef.current.scrollHeight;
      }
    }, 100);
  };

  // Function to handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNewMessage(e.target.value);
  };

  // Function to handle key press in the input field
  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Function to fetch past role plays
  const fetchPastSessions = useCallback(async () => {
    try {
      setIsLoadingSessions(true);
      const authToken = localStorage.getItem("authToken");
      if (!authToken || !contactId) {
        return;
      }

      // Ensure we're using the current contactId from props
      const currentContactId = contactId;
      console.log(
        `Making API call to fetch sessions with contact ID: ${currentContactId}`
      );

      const response = await fetch(
        `${API_BASE_URL}/69A2C049?contactId=${currentContactId}`,
        {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: authToken,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        // Sort sessions by date (newest first)
        const sortedSessions = Array.isArray(data)
          ? data.sort(
              (a, b) =>
                new Date(b.createdDate || 0).getTime() -
                new Date(a.createdDate || 0).getTime()
            )
          : [];
        setPastSessions(sortedSessions);
      } else {
        console.error("Failed to fetch past sessions:", response.statusText);
        // toast({
        //   title: "Error",
        //   description: "Failed to load past sessions. Please try again.",
        //   variant: "destructive",
        // });
      }
    } catch (error) {
      console.error("Error fetching past sessions:", error);
      toast({
        title: "Error",
        description: "An error occurred while loading past sessions.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingSessions(false);
    }
  }, [contactId]);

  // Format date for display
  const formatDate = useCallback((dateString?: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      // Removed hour and minute to show only the date
    });
  }, []);

  // Fetch past sessions when there's no active call or chat or when contactId changes
  useEffect(() => {
    console.log("Contact ID or call/chat state changed:", {
      contactId,
      isCallActive,
      isChatActive,
    });
    if (!isCallActive && !isChatActive && contactId) {
      console.log(
        "Fetching past sessions due to contact ID change or call/chat state change"
      );
      // Reset past sessions when contact changes to avoid showing stale data
      setPastSessions([]);
      fetchPastSessions();
    }
  }, [isCallActive, isChatActive, contactId, fetchPastSessions]);

  // Function to handle session card click
  const handleSessionClick = async (session: RolePlaySession) => {
    setSelectedSession(session);
    setIsSessionModalOpen(true);

    // Reset previous analysis data
    setSessionAnalysis(null);

    if (session.id) {
      try {
        // Set loading state
        setIsLoadingAnalysis(true);

        // Get auth token from local storage
        const authToken =
          localStorage.getItem("authToken") ||
          "bef101cd-4eeb-4418-ae6f-660a51f6407d";

        console.log(`Fetching analysis for session ID: ${session.id}`);

        // Call the analysis API
        const response = await fetch(
          `https://saleslife-roleplay-api-811039469089.europe-north1.run.app/analyze/${session.id}`,
          {
            method: "POST",
            headers: {
              accept: "application/json",
              authToken: authToken,
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch analysis: ${response.status}`);
        }

        const data = await response.json();
        console.log("Analysis data:", data);

        // Store the analysis data
        setSessionAnalysis(data);
      } catch (error) {
        console.error("Error fetching session analysis:", error);
        // toast({
        //   title: "Analysis Error",
        //   description: "Failed to load session analysis. Please try again.",
        //   variant: "destructive",
        //   duration: 3000,
        // });
      } finally {
        setIsLoadingAnalysis(false);
      }
    }
  };

  // Function to close the session details modal
  const closeSessionModal = () => {
    setIsSessionModalOpen(false);
    setSelectedSession(null);
  };

  // Function to end the role play session with the API - wrapped in useCallback
  const endRolePlaySession = useCallback(async () => {
    try {
      // Get auth token from local storage
      const authToken = localStorage.getItem("authToken");

      if (!authToken) {
        console.error("Authentication token not found");
        return;
      }

      if (!sessionId) {
        console.log("No active session to end");
        return;
      }

      console.log(`Ending session with ID: ${sessionId}`);

      // Make API call to end session
      const [endSessionResponse] = await Promise.all([
        // Original endpoint
        fetch(`${GoLang_API_BASE_URL4}/session/${sessionId}/end`, {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: authToken,
          },
          body: "",
        }),

        // New B56912D3 endpoint - commented out as in contactDP.tsx
        /*
        fetch(`${API_BASE_URL}/B56912D3/${sessionId}`, {
          method: 'POST',
          headers: {
            'accept': 'application/json',
            'authToken': authToken,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({}) // Empty body as per requirement
        })
        */
      ]);

      // Check responses
      if (!endSessionResponse.ok) {
        throw new Error(`Failed to end session: ${endSessionResponse.status}`);
      }

      console.log("Session ended successfully");

      // Clear the session ID
      setSessionId("");
    } catch (error) {
      console.error("Error ending session:", error);
      // Re-throw the error to be handled by the caller
      throw error;
    }
  }, [sessionId]); // Add sessionId as a dependency

  // Clean up resources when component unmounts
  useEffect(() => {
    return () => {
      // Stop any active call when component unmounts
      if (isCallActive) {
        // Inline the necessary cleanup logic instead of calling handleStopCall
        // to avoid the dependency warning

        // Create audio blob from collected chunks before stopping the recorder
        if (completeAudioChunksRef.current.length > 0 && sessionId) {
          const mimeType = mediaRecorderRef.current?.mimeType || "audio/mpeg";
          const audioBlob = new Blob(completeAudioChunksRef.current, {
            type: mimeType,
          });

          // Upload the recording if we have a session ID
          if (audioBlob.size > 0) {
            uploadAudioRecording(sessionId, audioBlob);
          }
        }

        // Stop the media recorder
        if (
          mediaRecorderRef.current &&
          mediaRecorderRef.current.state !== "inactive"
        ) {
          mediaRecorderRef.current.stop();
        }

        // Stop all tracks in the stream
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
        }

        // Cancel any animation frames
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }

        // End the session if we have a session ID
        if (sessionId) {
          endRolePlaySession();
        }

        // Clear the audio chunks
        completeAudioChunksRef.current = [];
      }
    };
  }, [isCallActive, sessionId, endRolePlaySession]);

  const handleChatClick = async () => {
    const moodName = getSelectedMoodName();
    console.log("Chat clicked with mood ID:", selectedMood);
    console.log("Mood name:", moodName);

    // Set loading state
    setIsLoadingChat(true);

    // Clear previous messages when starting a new chat
    setMessages([]);

    try {
      // Clear old messages before starting a new chat
      setMessages([]);

      // Start the session with the API
      const sessionStarted = await startRolePlaySession("chat");

      if (sessionStarted) {
        // Set chat as active
        setIsChatActive(true);

        // Collapse the mood section
        setIsMoodSectionOpen(false);

        // Add a system message indicating the chat has started
        const systemMessage: Message = {
          id: generateId(),
          type: "system",
          text: `Chat started with mood: ${moodName}`,
          timestamp: new Date().toISOString(),
        };

        setMessages([systemMessage]);

        toast({
          title: "Chat Started",
          description: `Chat started with ${moodName} mood.`,
          duration: 1000,
        });
      }
    } catch (error) {
      console.error("Error starting chat:", error);
      toast({
        title: "Chat Error",
        description: "Failed to start chat. Please try again.",
        variant: "destructive",
        duration: 2000,
      });
    } finally {
      setIsLoadingChat(false);
    }
  };

  // Function to get mood name by ID
  const getMoodNameById = (moodId: string) => {
    const mood = moods.find((m) => m.id === moodId);
    return mood ? mood.mood : "Unknown";
  };

  return (
    <div
      ref={containerRef}
      style={{ width: `${width}px` }}
      className="flex flex-col h-full bg-teams border-l border-teams-divider relative overflow-hidden"
    >
      <div
        className="absolute left-0 top-0 bottom-0 w-1 cursor-ew-resize hover:bg-teams-hover flex items-center justify-center z-10"
        onMouseDown={handleMouseDown}
      >
        <GripVertical className="w-4 h-4 text-muted-foreground" />
      </div>

      <div className="h-14 border-b border-teams-divider px-4 flex items-center justify-between">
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
              <h3 className="text-xs font-medium">
                {selectedMood ? (
                  <>
                    Mood:{" "}
                    <span className="font-semibold">
                      {getSelectedMoodName()}
                    </span>
                  </>
                ) : (
                  "Select Mood"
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
                    <ToggleGroupItem
                      key={mood.id}
                      value={mood.id}
                      className="flex-1"
                    >
                      {mood.mood === "Friendly" && (
                        <Smile className="mr-1 h-4 w-4" />
                      )}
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
              disabled={
                !selectedMood || loadingMoods || isLoadingChat || isLoadingCall
              }
            >
              <div className="absolute inset-0 bg-blue-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
              <div className="relative z-10 flex items-center justify-center">
                {isLoadingCall ? (
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                ) : (
                  <Phone className="mr-1 h-4 w-4 group-hover:text-blue-500 transition-colors" />
                )}
                <span>{isLoadingCall ? "Starting..." : "Call"}</span>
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
                <span>{isLoadingChat ? "Starting..." : "Chat"}</span>
              </div>
            </Button>
          </div>
        ) : isCallActive ? (
          <div className="flex flex-col h-full">
            {/* Voice selection dropdown - only shown in call mode */}
            <div className="p-4 mb-2">
              <div className="flex items-center justify-between bg-teams-hover rounded-md p-3">
                <h3 className="text-xs font-medium">Voice Settings</h3>

                <div className="relative">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsVoiceDropdownOpen(!isVoiceDropdownOpen)}
                    className="flex items-center gap-1 text-xs"
                  >
                    <Mic className="h-3 w-3" />
                    {selectedVoice
                      ? selectedVoice.name.split(" ").slice(0, 2).join(" ")
                      : "Select Voice"}
                  </Button>

                  {isVoiceDropdownOpen && (
                    <div className="absolute right-0 top-full mt-1 w-64 bg-teams-hover border border-teams-divider rounded-md shadow-lg z-50 max-h-60 overflow-y-auto">
                      <div className="p-2">
                        <h3 className="text-xs font-semibold mb-2">
                          Select Voice
                        </h3>
                        {availableVoices.length === 0 ? (
                          <p className="text-xs text-muted-foreground">
                            No voices available
                          </p>
                        ) : (
                          <div className="space-y-1">
                            {availableVoices.map((voice) => (
                              <button
                                key={voice.name}
                                onClick={() => {
                                  setSelectedVoice(voice);
                                  setIsVoiceDropdownOpen(false);
                                  localStorage.setItem(
                                    "preferredVoiceName",
                                    voice.name
                                  );
                                  toast({
                                    title: "Voice Updated",
                                    description: `Voice set to ${voice.name}`,
                                    duration: 1500,
                                  });
                                }}
                                className={`w-full text-left px-2 py-1 text-xs rounded-sm hover:bg-teams-hover-light ${
                                  selectedVoice?.name === voice.name
                                    ? "bg-primary text-primary-foreground"
                                    : ""
                                }`}
                              >
                                {voice.name}
                                <span className="text-xs text-muted-foreground ml-1">
                                  ({voice.lang})
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Chat UI with fixed layout - completely redesigned */}
      {isChatActive && (
        <div
          className="flex flex-col h-full"
          style={{ position: "relative", overflow: "hidden" }}
        >
          {/* Messages container - scrollable area that doesn't include the input area */}
          <div
            ref={messagesContainerRef}
            className="overflow-y-auto p-4 flex flex-col"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: "140px" /* Fixed space for input area */,
              overflowY: "auto",
            }}
          >
            {isLoadingLinkedIn && (
              <div className="flex justify-center items-center py-4">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <span className="ml-2 text-sm text-muted-foreground">
                  Loading profile data...
                </span>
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
                    message.type === "user"
                      ? "self-end bg-blue-500 text-white"
                      : "self-start bg-teams-hover"
                  } rounded-lg p-3 shadow-sm`}
                >
                  <p>{message.text}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {new Date(message.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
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
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: "140px",
              zIndex: 10 /* Ensure it stays on top */,
            }}
          >
            <div className="flex items-end gap-2 mb-4">
              <textarea
                value={newMessage}
                onChange={handleInputChange}
                onKeyDown={handleKeyPress}
                placeholder="Type a message..."
                className="flex-1 min-h-[44px] max-h-[120px] p-2 rounded-md bg-teams-hover border-none focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                style={{ height: "44px" }}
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
                  width: `${100 + audioLevel * 40}%`,
                  height: `${100 + audioLevel * 40}%`,
                  opacity: 0.05 + audioLevel * 0.1,
                  background: `radial-gradient(circle, rgba(59,130,246,0.7) 0%, rgba(37,99,235,0) 70%)`,
                  transform: `scale(${0.8 + audioLevel * 0.4})`,
                  animationDuration: "3s",
                }}
              ></div>

              {/* Middle pulsing circle with animation */}
              <div
                className="absolute rounded-full animate-pulse"
                style={{
                  width: `${80 + audioLevel * 30}%`,
                  height: `${80 + audioLevel * 30}%`,
                  opacity: 0.1 + audioLevel * 0.15,
                  background: `radial-gradient(circle, rgba(59,130,246,0.8) 0%, rgba(37,99,235,0) 70%)`,
                  transform: `scale(${0.85 + audioLevel * 0.3})`,
                  animationDuration: "2.5s",
                  animationDelay: "0.5s",
                }}
              ></div>

              {/* Inner circle with microphone */}
              <div
                className="relative z-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 shadow-lg transition-all duration-200 ease-in-out"
                style={{
                  width: `${60 + audioLevel * 10}%`,
                  height: `${60 + audioLevel * 10}%`,
                  boxShadow: `0 0 ${20 + audioLevel * 30}px rgba(59,130,246,${
                    0.3 + audioLevel * 0.3
                  })`,
                  transform: `scale(${0.9 + audioLevel * 0.15})`,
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
                            border: "1px solid rgba(255,255,255,0.3)",
                            transform: `scale(${
                              0.6 + i * 0.05 + audioLevel * 0.1
                            })`,
                            opacity: 0.7 - i * 0.1 + audioLevel * 0.3,
                            animationDuration: `${3 + i}s`,
                            animationDelay: `${i * 0.5}s`,
                            animationIterationCount: "infinite",
                            animationFillMode: "both",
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
                        const baseLength = 30 + Math.sin(i * 0.5) * 5;
                        const audioInfluence = audioLevel * 20;
                        const length = baseLength + audioInfluence;

                        return (
                          <div
                            key={`line-${i}`}
                            className="absolute bg-white rounded-full animate-pulse"
                            style={{
                              width: "2px",
                              height: `${length}%`,
                              opacity: 0.2 + audioLevel * 0.4,
                              top: "50%",
                              left: "50%",
                              transformOrigin: "bottom center",
                              transform: `rotate(${angle}deg) translateX(-50%) scaleY(${
                                0.6 + audioLevel * 0.4
                              })`,
                              animationDelay: `${i * 0.1}s`,
                              animationDuration: "1.5s",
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
                      transform: `scale(${0.9 + audioLevel * 0.2})`,
                    }}
                  >
                    <Mic
                      className="w-8 h-8 transition-all duration-300 ease-in-out"
                      style={{
                        color: `rgba(255, 255, 255, ${0.8 + audioLevel * 0.2})`,
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Floating particles with animation classes */}
              {[...Array(8)].map((_, i) => {
                const angle = (i / 8) * 360;
                const baseDistance = 70 + audioLevel * 20;
                const baseSize = 3 + audioLevel * 4;

                return (
                  <div
                    key={`particle-${i}`}
                    className="absolute rounded-full bg-blue-200 animate-float"
                    style={{
                      width: `${baseSize}px`,
                      height: `${baseSize}px`,
                      opacity: 0.6,
                      transform: `rotate(${angle}deg) translateY(-${baseDistance}px)`,
                      boxShadow: `0 0 ${
                        4 + audioLevel * 6
                      }px rgba(191,219,254,${0.6 + audioLevel * 0.4})`,
                      animationDelay: `${i * 0.2}s`,
                      animationDuration: `${2 + (i % 3)}s`,
                    }}
                  ></div>
                );
              })}
            </div>
          </div>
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

      {/* {isSessionModalOpen && selectedSession && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-semibold">
                {selectedSession.rolePlayType === 'call' ? 'Call' : 'Chat'} 
              </h3>
              <button 
                onClick={closeSessionModal}
                className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Date & Time</p>
                  <p className="font-medium">{formatDate(selectedSession.createdDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Type</p>
                  <div className="flex items-center space-x-2">
                    {selectedSession.rolePlayType === 'call' ? (
                      <Phone className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    ) : (
                      <MessageSquare className="h-4 w-4 text-green-600 dark:text-green-400" />
                    )}
                    <span>
                      {selectedSession.rolePlayType === 'call' ? 'Call' : 'Chat'}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Mood</p>
                  <p>{moods.find(m => m.id === selectedSession.moodId)?.mood || 'N/A'}</p>
                </div>
                {selectedSession.score && (
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Score</p>
                    <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {selectedSession.score}
                    </div>
                  </div>
                )}
              </div>

              {selectedSession.transcript && (
                <div>
                  <h4 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Transcript</h4>
                  <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                    <p className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200">
                      {selectedSession.transcript}
                    </p>
                  </div>
                </div>
              )}

              {selectedSession.rolePlayType === 'call' && selectedSession.callRecordingUrl && (
                <div>
                  <h4 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Recording</h4>
                  <audio 
                    src={selectedSession.callRecordingUrl} 
                    controls 
                    className="w-full"
                  />
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <Button 
                variant="outline" 
                onClick={closeSessionModal}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      </div>
    )} */}

      {/* Empty flex-1 div to push end call button to bottom when not on call */}
      {!isCallActive && (
        <div className="flex-1">
          {/* Empty flex-1 div to take up remaining space */}
        </div>
      )}

      {/* {isSessionModalOpen && selectedSession && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-semibold">
                  {selectedSession.rolePlayType === "call" ? "Call" : "Chat"}{" "}
                  Details
                </h3>
                <button
                  onClick={closeSessionModal}
                  className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Date & Time
                    </p>
                    <p className="font-medium">
                      {formatDate(selectedSession.createdDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Type
                    </p>
                    <div className="flex items-center space-x-2">
                      {selectedSession.rolePlayType === "call" ? (
                        <Phone className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      ) : (
                        <MessageSquare className="h-4 w-4 text-green-600 dark:text-green-400" />
                      )}
                      <span>
                        {selectedSession.rolePlayType === "call"
                          ? "Call"
                          : "Chat"}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Mood
                    </p>
                    <p>
                      {moods.find((m) => m.id === selectedSession.moodId)
                        ?.mood || "N/A"}
                    </p>
                  </div>
                  {selectedSession.score && (
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Score
                      </p>
                      <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        {selectedSession.score}
                      </div>
                    </div>
                  )}
                </div>

                {selectedSession.transcript && (
                  <div>
                    <h4 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Transcript
                    </h4>
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                      <p className="whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200">
                        {selectedSession.transcript}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <Button variant="outline" onClick={closeSessionModal}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )} */}

      {/* Empty flex-1 div to push end call button to bottom when not on call */}
      {!isCallActive && (
        <div className="flex-1">
          {/* Empty flex-1 div to take up remaining space */}
        </div>
      )}

      {/* Past Role Plays Section */}
      {!isCallActive && !isChatActive && (
        <div
          className="flex-1 overflow-hidden flex flex-col pb-4"
          style={{ minHeight: "400px" }}
        >
          <div className="flex items-center justify-between p-4 border-b border-teams-divider">
            <h3 className="font-medium">Past Role Plays</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={fetchPastSessions}
              disabled={isLoadingSessions}
              className="h-8 px-2"
            >
              <RefreshCw
                className={`h-4 w-4 mr-1 ${
                  isLoadingSessions ? "animate-spin" : ""
                }`}
              />
              Refresh
            </Button>
          </div>

          {isLoadingSessions ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : pastSessions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-4 text-center">
              <MessageSquare className="h-10 w-10 mb-2 opacity-30" />
              <p>No past role plays found</p>
              <p className="text-xs mt-1">
                Start a new call or chat to see it here
              </p>
            </div>
          ) : (
            <div
              className="overflow-y-auto py-3 px-3 space-y-2"
              style={{ minHeight: "300px" }}
            >
              {pastSessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => handleSessionClick(session)}
                  className="p-3 mb-2 rounded-md border border-teams-divider hover:bg-teams-hover cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {session.rolePlayType === "call" ? (
                        <Phone className="h-4 w-4 text-blue-500" />
                      ) : (
                        <MessageSquare className="h-4 w-4 text-green-500" />
                      )}
                      <span className="font-medium capitalize">
                        {session.rolePlayType}
                      </span>
                      <span className="text-muted-foreground text-sm">
                        {formatDate(session.createdDate)}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {session.score && (
                        <div className="px-2 py-0.5 bg-teams-hover rounded-full text-xs">
                          Score: {session.score}
                        </div>
                      )}
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    Mood: {getMoodNameById(session.moodId)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Session Details Modal */}
      {isSessionModalOpen && selectedSession && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div
            className="bg-teams rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-teams-divider">
              <h3 className="text-xs font-medium">
                {selectedSession.rolePlayType === "call" ? "Call" : "Chat"}{" "}
                Details
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={closeSessionModal}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="overflow-y-auto p-4 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground">
                    Date
                  </h4>
                  <p>{formatDate(selectedSession.createdDate)}</p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground">
                    Type
                  </h4>
                  <p className="capitalize">{selectedSession.rolePlayType}</p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground">
                    Mood
                  </h4>
                  <p>{getMoodNameById(selectedSession.moodId)}</p>
                </div>
                {selectedSession.score && (
                  <div>
                    <h4 className="text-xs font-medium text-muted-foreground">
                      Score
                    </h4>
                    <p>{selectedSession.score}</p>
                  </div>
                )}
              </div>

              {/* Analysis Loading State */}
              {isLoadingAnalysis && (
                <div className="flex flex-col items-center justify-center py-4">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-2" />
                  <p className="text-xs text-muted-foreground">
                    Loading session analysis...
                  </p>
                </div>
              )}

              {/* Analysis Results */}
              {sessionAnalysis && (
                <div className="space-y-6">
                  <div className="border-t border-teams-divider pt-4">
                    <h3 className="text-xs font-medium mb-4">
                      Session Analysis
                    </h3>

                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-md mb-4 flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Overall Score</h4>
                        <p className="text-xs text-muted-foreground">
                          Based on {sessionAnalysis.scoring.scorecard.length}{" "}
                          criteria
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-bold text-blue-600 dark:text-blue-400">
                          {sessionAnalysis.scoring.percentage}%
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {sessionAnalysis.scoring.total_score} /{" "}
                          {sessionAnalysis.scoring.max_possible_score} points
                        </p>
                      </div>
                    </div>

                    {/* Scenario Context */}
                    <div className="mb-4">
                      <h4 className="text-xs font-medium mb-1">
                        Scenario Context
                      </h4>
                      <p className="text-xs bg-teams-hover rounded-md p-3">
                        {sessionAnalysis.summary.scenarioContext}
                      </p>
                    </div>

                    {/* Strengths and Areas for Improvement */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <h4 className="text-xs font-medium mb-2 text-green-600 dark:text-green-400">
                          Strengths
                        </h4>
                        <ul className="list-disc pl-5 space-y-1">
                          {sessionAnalysis.summary.strengths.map(
                            (strength, index) => (
                              <li key={index} className="text-xs">
                                {strength}
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-medium mb-2 text-amber-600 dark:text-amber-400">
                          Areas for Improvement
                        </h4>
                        <ul className="list-disc pl-5 space-y-1">
                          {sessionAnalysis.summary.areasForImprovement.map(
                            (area, index) => (
                              <li key={index} className="text-xs">
                                {area}
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    </div>

                    {/* Scorecard */}
                    <div className="mb-4">
                      <h4 className="text-xs font-medium mb-2">
                        Detailed Scorecard
                      </h4>
                      <div className="space-y-3">
                        {sessionAnalysis.scoring.scorecard.map(
                          (item, index) => (
                            <div
                              key={index}
                              className="border border-teams-divider rounded-md p-3"
                            >
                              <div className="flex justify-between items-center mb-2">
                                <h5 className="font-medium">{item.category}</h5>
                                <div className="flex items-center space-x-2">
                                  <span className="text-xs text-muted-foreground">
                                    {item.rating}
                                  </span>
                                  <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 rounded-full text-xs font-medium">
                                    {item.score}/10
                                  </span>
                                </div>
                              </div>
                              <p className="text-xs mb-2">{item.comments}</p>
                              <div className="bg-amber-50 dark:bg-amber-900/20 p-2 rounded text-sm">
                                <span className="font-medium">Suggestion:</span>{" "}
                                {item.suggestions}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </div>

                    {/* Next Steps */}
                    <div>
                      <h4 className="text-xs font-medium mb-2 text-blue-600 dark:text-blue-400">
                        Next Steps
                      </h4>
                      <ul className="list-disc pl-5 space-y-1">
                        {sessionAnalysis.summary.nextSteps.map(
                          (step, index) => (
                            <li key={index} className="text-xs">
                              {step}
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* {selectedSession.transcript && (
                <div className="border-t border-teams-divider pt-4">
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">Transcript</h4>
                  <div className="bg-teams-hover rounded-md p-3 text-sm whitespace-pre-wrap">
                    {selectedSession.transcript}
                  </div>
                </div>
              )} */}
              {/* 
              {selectedSession.callRecordingUrl && (
                <div className="border-t border-teams-divider pt-4">
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">Recording</h4>
                  <audio
                    src={selectedSession.callRecordingUrl}
                    controls
                    className="w-full"
                  />
                </div>
              )} */}
            </div>

            <div className="p-4 border-t border-teams-divider flex justify-end">
              <Button onClick={closeSessionModal}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Wrap with ErrorBoundary so crashes show a fallback instead of a blank screen
const ContactDetailPanelWithBoundary: React.FC<ContactDetailPanelProps> = (props) => (
  <ErrorBoundary componentName="ContactDetail" entityType="contact" entityId={props.contactId}>
    <ContactDetailPanel {...props} />
  </ErrorBoundary>
);

export { ContactDetailPanelWithBoundary as ContactDetailPanel };
export default ContactDetailPanelWithBoundary;

