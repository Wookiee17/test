import React, { useState, useRef, useEffect, useCallback } from "react";
import { useTagsContext } from "@/contexts/useTagsContext";
import { useSoundbitesContext } from "@/contexts/useSoundbitesContext";
import {
  GripVertical,
  Book,
  Check,
  X,
  ChevronDown,
  ChevronRight,
  Shield,
  Swords,
  Loader2,
} from "lucide-react";
import {
  PlaybookModel,
  PlaybookHeadingModel,
  HeadingQuestionModel,
} from "@/types/index";
import { API_BASE_URL, GoLang_API_BASE_URL3 } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

interface TemplateContent {
  templateId: string;
  templateName: string;
  content: string;
}

interface BattleCardData {
  id: string;
  compititorName: string;
  compititorDomain: string;
  templateContentReturnModels: TemplateContent[];
}

interface BattleCardResponse {
  success: boolean;
  status_code: number;
  message: string;
  data: BattleCardData[];
}

interface MeetingPlaybookViewProps {
  playbook: PlaybookModel | null;
  onClose: () => void;
  isRecording: boolean;
}

const MIN_WIDTH = 384;
const MAX_WIDTH_PERCENTAGE = 50;
// Primary WebSocket URL
const WS_URL = "wss://saleslife-meetings-data-811039469089.europe-north1.run.app/ws";
// Fallback URL in case the primary one fails - using a different URL
const FALLBACK_WS_URL = "wss://saleslife-meetings-data-811039469089.europe-north1.run.app/ws";
// Maximum number of reconnection attempts
const MAX_RECONNECT_ATTEMPTS = 5;
// Connection timeout in milliseconds
const CONNECTION_TIMEOUT = 8000;
// Ping interval in milliseconds
const PING_INTERVAL = 20000;
// Debounce delay for WebSocket setup (ms)
const WS_SETUP_DEBOUNCE = 1000;

// Extended WebSocket interface with callId tracking
interface ExtendedWebSocket extends WebSocket {
  callIdUsed?: string;
}

const formatTableContent = (content: string): string => {
  if (!content.includes("|")) return content;

  const lines = content.split(/\n|\|\s*\|/);
  const tableLines = lines
    .map((line) => line.trim())
    .filter((line) => line && !line.match(/^[-|\s]+$/))
    .map((line) => {
      // Clean up extra spaces and pipes
      return `| ${line
        .split("|")
        .map((cell) => cell.trim())
        .filter((cell) => cell)
        .join(" | ")} |`;
    });

  if (tableLines.length < 2) return content;

  // Insert the separator line after the header
  const columnCount = tableLines[0].split("|").length - 2;
  const separator = `|${" --- |".repeat(columnCount)}`;

  return [tableLines[0], separator, ...tableLines.slice(1)].join("\n");
};

const isMarkdown = (content: string): boolean => {
  // Common markdown patterns
  const markdownPatterns = [
    /^#+ /, // Headers
    /\*\*.+\*\*/, // Bold
    /_.+_/, // Italic
    /\[.+\]\(.+\)/, // Links
    /```[\s\S]+```/, // Code blocks
    /^\s*[-*+] /, // Lists
    /^\s*\d+\. /, // Numbered lists
    /^>\s/, // Blockquotes
    /\|.+\|.+\|/, // Tables
    /^---/, // Horizontal rules
  ];

  return markdownPatterns.some((pattern) => pattern.test(content));
};

const MeetingPlaybookView: React.FC<MeetingPlaybookViewProps> = ({
  playbook,
  onClose,
  isRecording,
}) => {
  const [width, setWidth] = useState(MIN_WIDTH);
  const [currentPlaybook, setCurrentPlaybook] = useState<PlaybookModel | null>(playbook);
  const [playbooks, setPlaybooks] = useState<PlaybookModel[]>(playbook ? [playbook] : []);
  const [battleCards, setBattleCards] = useState<BattleCardData[]>([]);
  const [isBattleCardExpanded, setIsBattleCardExpanded] = useState(false);
  const [expandedBattleCards, setExpandedBattleCards] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [wsError, setWsError] = useState<string | null>(null);
  const [tracks, setTracks] = useState<Array<{id: string; name: string; content: string}>>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);
  const wsRef = useRef<ExtendedWebSocket | null>(null);
  const activeWebSocketsRef = useRef<ExtendedWebSocket[]>([]);
  const prevIsRecordingRef = useRef<boolean | null>(null);
  const pingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  // Track all ping intervals with their associated WebSocket to ensure proper cleanup
  const pingIntervalsRef = useRef<Map<ExtendedWebSocket, NodeJS.Timeout>>(new Map());
  const callIdRef = useRef<string | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const setupWebSocketRef = useRef<(() => void) | null>(null);
  
  // Get the tags context to add tags received from WebSocket
  const { addWsTag } = useTagsContext();
  
  // Get the soundbites context to add soundbites received from WebSocket
  const { addWsSoundbite } = useSoundbitesContext();

  // Define fetchBattleCardsByIds first since it has no dependencies on other functions
  const fetchBattleCardsByIds = useCallback(async (battleCardIds: string[]) => {
    if (!battleCardIds || battleCardIds.length === 0) {
      console.log("No battle card IDs provided");
      return;
    }

    try {
      console.log(`Fetching battle cards for IDs: ${battleCardIds.join(', ')}`);
      
      const response = await fetch(
        `https://saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net/785C48E1`,
        {
          method: "POST",
          headers: {
            authToken: "7390d335-c6ac-4bba-8ee6-f3a56dec6fb4",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            BattleCardIds: battleCardIds
          })
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch battle cards: ${response.status}`);
      }

      const data = await response.json();
      console.log("Battle cards data received:", data);
      
      if (data && Array.isArray(data)) {
        setBattleCards(data);
        // Auto-expand the battle card section when new battle cards are received
        setIsBattleCardExpanded(true);
      } else {
        console.log("Received invalid battle cards data format");
      }
    } catch (error) {
      console.error("Error fetching battle cards by IDs:", error);
    }
  }, []);

  const fetchBattleCard = useCallback(async () => {
    const callId = localStorage.getItem("callId");
    if (!callId) return;

    try {
      const response = await fetch(
        `https://saleslifeprod-c3fbe4ahcygbfjg7.northeurope-01.azurewebsites.net/92A1D4D8/${callId}`,
        {
          method: "GET",
          headers: {
            authToken: "7390d335-c6ac-4bba-8ee6-f3a56dec6fb4",
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch battle card");
      }

      const data = await response.json();
      if (data && Array.isArray(data)) {
        setBattleCards(data);
      } else {
        setBattleCards([]);
      }
    } catch (error) {
      // console.error("Error fetching battle card:", error);
      setBattleCards([]);
    }
  }, []);

  // Function to handle reconnection logic
  const handleReconnect = useCallback(() => {
    // Clear any existing ping interval
    if (pingIntervalRef.current) {
      clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = null;
    }
    
    // Reset the WebSocket reference
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch (e) {
        // Ignore errors during close
      }
      wsRef.current = null;
    }
    
    // Only attempt reconnection if recording is active
    if (!isRecording) {
      console.log("Recording is not active, skipping reconnection");
      return;
    }
    
    // Increment reconnection attempts
    reconnectAttemptsRef.current += 1;
    
    // Calculate backoff delay (exponential backoff)
    const delay = Math.min(1000 * Math.pow(1.5, reconnectAttemptsRef.current), 10000);
    
    console.log(`Scheduling reconnection attempt ${reconnectAttemptsRef.current} in ${delay}ms`);
    
    // If we've exceeded maximum reconnection attempts, stop trying
    if (reconnectAttemptsRef.current > MAX_RECONNECT_ATTEMPTS) {
      console.log(`Exceeded maximum reconnection attempts (${MAX_RECONNECT_ATTEMPTS}), giving up`);
      setWsError(`Failed to connect after ${MAX_RECONNECT_ATTEMPTS} attempts`);
      return;
    }
    
    // Schedule reconnection
    reconnectTimeoutRef.current = setTimeout(() => {
      console.log(`Attempting reconnection #${reconnectAttemptsRef.current}`);
      if (setupWebSocketRef.current) {
        setupWebSocketRef.current();
      }
    }, delay);
  }, [isRecording]);

  // Function to establish WebSocket connection - simplified based on working example
  // Debounced setup function to prevent rapid reconnections
  const setupWebSocket = useCallback(() => {
    // Always get the latest callId from localStorage
    const currentCallId = localStorage.getItem("callId");
    const currentPlaybookId = currentPlaybook?.id;
    
    // Update our ref with the latest callId
    callIdRef.current = currentCallId;
    
    console.log("Setting up WebSocket with latest callId:", currentCallId);
    
    // Clear any existing reconnection timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    // Close all existing WebSocket connections except for the one with matching callId
    const activeWs = activeWebSocketsRef.current;
    if (activeWs.length > 0) {
      console.log(`Checking ${activeWs.length} active WebSocket connections`);
      
      // Find if we already have a connection with the current callId
      const matchingWs = activeWs.find(ws => 
        ws.readyState === WebSocket.OPEN && 
        currentCallId && 
        ws.callIdUsed === currentCallId
      );
      
      if (matchingWs) {
        console.log("WebSocket already connected with current callId, skipping reconnection");
        wsRef.current = matchingWs; // Ensure current ref points to the matching connection
        return;
      }
      
      // Close all existing connections as they're for old callIds
      console.log(`Closing ${activeWs.length} old WebSocket connections`);
      activeWs.forEach(ws => {
        if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
          console.log(`Closing old WebSocket with callId: ${ws.callIdUsed}`);
          
          // Clear ping interval for this WebSocket
          const pingInterval = pingIntervalsRef.current.get(ws);
          if (pingInterval) {
            console.log(`Clearing ping interval for WebSocket with callId: ${ws.callIdUsed}`);
            clearInterval(pingInterval);
            pingIntervalsRef.current.delete(ws);
          }
          
          try {
            ws.close();
          } catch (err) {
            console.error("Error closing old WebSocket:", err);
          }
        }
      });
      
      // Clear the active WebSockets array
      activeWebSocketsRef.current = [];
    }

    // Debounce the actual WebSocket setup to prevent rapid reconnections
    reconnectTimeoutRef.current = setTimeout(() => {
      // Always get the latest callId from localStorage again (it might have changed during the debounce)
      const latestCallId = localStorage.getItem("callId");
      callIdRef.current = latestCallId;
      
      // Verify callId and playbook ID are valid
      if (!callIdRef.current || !currentPlaybookId) {
        console.log("WebSocket setup canceled: callId or playbook ID invalid");
        console.log("Latest callId:", callIdRef.current);
        console.log("Current playbook ID:", currentPlaybook?.id);
        setWsError("Missing call ID or playbook ID");
        return;
      }

      // Reset error state
      setWsError(null);
      setWsConnected(false);

      // Close any existing connection
      if (wsRef.current) {
        console.log("Closing existing WebSocket connection");
        try {
          wsRef.current.close();
        } catch (err) {
          console.error("Error closing existing WebSocket:", err);
        }
        wsRef.current = null;
      }

      // Clear any existing ping interval
      if (pingIntervalRef.current) {
        clearInterval(pingIntervalRef.current);
        pingIntervalRef.current = null;
      }

    console.log(`Setting up WebSocket connection to: ${WS_URL}`);
    console.log("Using callId for WebSocket:", callIdRef.current);
    
    try {
      // Create new WebSocket connection - simplified approach from working example
      console.log(`Creating new WebSocket connection to: ${WS_URL}`);
      console.log("Using callId for WebSocket:", callIdRef.current);
      
      const ws = new WebSocket(WS_URL) as ExtendedWebSocket;
      // Store the callId on the WebSocket instance for reference
      ws.callIdUsed = callIdRef.current;
      wsRef.current = ws;
      
      // Add to active WebSockets array for tracking
      activeWebSocketsRef.current.push(ws);
      
      // Reset reconnect attempts since we're creating a new connection
      reconnectAttemptsRef.current = 0;

      ws.onopen = () => {
        // Always get the latest callId from localStorage when subscribing
        const latestCallId = localStorage.getItem("callId");
        callIdRef.current = latestCallId;
        ws.callIdUsed = latestCallId; // Update the stored callId
        
        console.log(
          `WebSocket CONNECTED | callId: ${callIdRef.current} | ` +
          `readyState: ${ws.readyState} | ` +
          `timestamp: ${new Date().toISOString()}`
        );
        setWsConnected(true);
        setWsError(null);
        
        // Subscribe to updates for this call - using the exact format from the working example
        try {
          const subscribeMessage = JSON.stringify({ 
            action: "subscribe", 
            call_id: callIdRef.current 
          });
          console.log("Sending WebSocket subscription:", subscribeMessage);
          ws.send(subscribeMessage);
          
          // Set up a ping every PING_INTERVAL ms to keep the connection alive
          if (pingIntervalRef.current) {
            clearInterval(pingIntervalRef.current);
          }
          
          // Setup ping interval to keep connection alive
          const pingInterval = setInterval(() => {
            if (ws && ws.readyState === WebSocket.OPEN) {
              try {
                console.log(
                `Sending PING | callId: ${callIdRef.current} | WebSocket callId: ${ws.callIdUsed} | ` +
                `readyState: ${ws.readyState} | timestamp: ${new Date().toISOString()}`
              );
                ws.send(JSON.stringify({ action: "ping" }));
              } catch (pingError) {
                console.error("Error sending ping:", pingError);
                clearInterval(pingInterval);
                pingIntervalsRef.current.delete(ws);
              }
            } else {
              console.log("WebSocket not open, clearing ping interval");
              clearInterval(pingInterval);
              pingIntervalsRef.current.delete(ws);
            }
          }, PING_INTERVAL);
          
          // Store the ping interval with its associated WebSocket
          pingIntervalsRef.current.set(ws, pingInterval);
          pingIntervalRef.current = pingInterval; // Keep for backward compatibility
        } catch (openError) {
          console.error("Error in onopen handler:", openError);
          setWsError("Error subscribing to updates");
        }
      };

      ws.onmessage = (event) => {
        try {
          console.log("Raw WebSocket message received:", event.data);
          const message = JSON.parse(event.data);
          console.log(
            `WebSocket message received | Connection: ${wsConnected ? 'CONNECTED' : 'DISCONNECTED'} | ` +
            `Current callId: ${callIdRef.current} | WebSocket callId: ${ws.callIdUsed} | ` +
            `Message:`, message
          );
          
          // Log if the message callId doesn't match our current callId
          if (message.call_id && message.call_id !== callIdRef.current) {
            console.warn(
              `WebSocket message callId mismatch | Message callId: ${message.call_id} | ` +
              `Current callId: ${callIdRef.current}`
            );
          }
          
          // Handle question_asked updates based on the specified format:
          // {"call_id":"f64f182c-9ba0-4137-99ed-f56ef8f31d1d","question_id":"979e817d-9271-4381-8fef-a2be176901e1","question_asked":false,"type":"question_asked"}
          if (
            message.type === "question_asked" && 
            message.question_id && 
            message.call_id === callIdRef.current
          ) {
            // Ensure question_asked is a boolean value
            // let questionAskedValue = false;
            // if (typeof message.question_asked === 'boolean') {
            //   questionAskedValue = message.question_asked;
            // } else if (typeof message.question_asked === 'string') {
            //   questionAskedValue = message.question_asked.toLowerCase() === 'true';
            // }
            
            // console.log(`Question asked update for question ID: ${message.question_id}, status: ${questionAskedValue}`);
            
            // // Update the playbook with the question asked status based on the question_asked value
            // setCurrentPlaybook((prevPlaybook) => {
            //   if (!prevPlaybook) {
            //     console.log("No current playbook to update");
            //     return null;
            //   }
              
            //   // Create a deep copy of the playbook
            //   const updatedPlaybook = { ...prevPlaybook };
            //   let questionFound = false;
              
            //   // Update all headings and questions
            //   if (updatedPlaybook.headings) {
            //     updatedPlaybook.headings = updatedPlaybook.headings.map(heading => {
            //       if (!heading.questions) return heading;
                  
            //       // Update the specific question that matches the question_id
            //       const updatedQuestions = heading.questions.map(question => {
            //         if (question.id === message.question_id) {
            //           questionFound = true;
                      
            //           // Only update if the question is not already marked as asked (true)
            //           // or if the new value is true (marking it as asked)
            //           if (!question.isQuestionAsked || questionAskedValue === true) {
            //             console.log(`Updating question: ${question.question} to isQuestionAsked: ${questionAskedValue}`);
            //             return { ...question, isQuestionAsked: questionAskedValue };
            //           } else {
            //             console.log(`Question: ${question.question} is already marked as asked, not changing to ${questionAskedValue}`);
            //             return question;
            //           }
            //         }
            //         return question;
            //       });
                  
            //       return { ...heading, questions: updatedQuestions };
            //     });
            //   }
              
            //   if (!questionFound) {
            //     console.log(`Question ID ${message.question_id} not found in playbook`);
            //   }
              
            //   return updatedPlaybook;
            // });
          } else if (message.type === "battlecard" && 
                    message.call_id === callIdRef.current && 
                    message.battlecard_ids && 
                    Array.isArray(message.battlecard_ids) && 
                    message.battlecard_ids.length > 0) {
            // Handle battlecard message format:
            // {"call_id":"cbfa8140-6d59-4d54-8188-3f38e3cd435d","battlecard_ids":["8a498455-a3b1-47e9-b6a6-fe8f191f0b03","49ac0516-0e01-46be-b2ec-b43df96cb18a"],"type":"battlecard"}
            console.log(`Battlecard IDs received: ${message.battlecard_ids.join(', ')}`);
            
            // Call the /785C48E1 API endpoint with the battlecard IDs
            fetchBattleCardsByIds(message.battlecard_ids);
          } else if (message.type === "tag" && 
                    message.call_id === callIdRef.current && 
                    message.tags && 
                    Array.isArray(message.tags)) {
            // Handle tag message format:
            // {"call_id":"aec33d8f-b952-4b10-aa5f-e63770773e6f","tags":[{"id":"3bccc990-932c-4123-b772-a6777fa07bcc","name":"2021","type_id":"61168940-a661-4b27-93ce-5f3b2f81a6e4","type_name":"Year"}],"type":"tag"}
            console.log(`Tags received: ${JSON.stringify(message.tags)}`);
            
            // Add each tag to the context
            message.tags.forEach(tag => {
              console.log(`Adding tag: ${tag.name} (${tag.type_name})`);
              addWsTag(tag);
            });
          } else if (message.call_id && message.soundbites && Array.isArray(message.soundbites)) {
            // Handle soundbites message format:
            // { "call_id": "dbbdf32b-dc8d-4f14-94f0-815bbb50ceed", "soundbites": [ { "id": "1650e0b2-246d-490e-9d49-f722593712bf", "phrase": "AI can do it", "context": "yes, you can get a shell of an iOS app if you prompt specific AI tools properly...but you then need to spend 4 \nweeks connecting that app to data, back end, user registration, etc." }
            console.log(`Soundbites received: ${JSON.stringify(message.soundbites)}`);
            
            // Add each soundbite to the context
            message.soundbites.forEach(soundbite => {
              console.log(`Adding soundbite: ${soundbite.phrase}`);
              addWsSoundbite(soundbite);
            });
          } else if (message.type === "pong") {
            console.log(
              `Received PONG response | callId: ${callIdRef.current} | WebSocket callId: ${ws.callIdUsed} | ` +
              `timestamp: ${new Date().toISOString()}`
            );
          } else {
            console.log("Message does not match expected format or conditions:", message);
          }
        } catch (messageError) {
          console.error("Error handling WebSocket message:", messageError);
          console.log("Raw message that caused error:", event.data);
        }
      };

      ws.onclose = (event) => {
      console.log(
        `WebSocket CLOSED | code: ${event.code} | reason: ${event.reason} | ` +
        `callId: ${callIdRef.current} | WebSocket callId: ${ws.callIdUsed} | ` +
        `timestamp: ${new Date().toISOString()}`
      );
      setWsConnected(false);
      
      // Remove this WebSocket from the active connections array
      activeWebSocketsRef.current = activeWebSocketsRef.current.filter(socket => socket !== ws);
      
      // Clear ping interval for this WebSocket
      const pingInterval = pingIntervalsRef.current.get(ws);
      if (pingInterval) {
        console.log(`Clearing ping interval for closed WebSocket with callId: ${ws.callIdUsed}`);
        clearInterval(pingInterval);
        pingIntervalsRef.current.delete(ws);
      }
      
      console.log(`Removed closed WebSocket from active connections. Remaining: ${activeWebSocketsRef.current.length}`);
      
      // Only attempt to reconnect if we're still recording
      if (isRecording) {
        console.log("Recording is still active, attempting to reconnect...");
        
        // Implement reconnection with exponential backoff
        const attempts = reconnectAttemptsRef.current || 0;
        
        if (attempts < MAX_RECONNECT_ATTEMPTS) {
          const timeout = Math.min(1000 * Math.pow(2, attempts), 30000);
          console.log(`Reconnecting in ${timeout}ms (attempt ${attempts + 1} of ${MAX_RECONNECT_ATTEMPTS})`);
          
          reconnectTimeoutRef.current = setTimeout(() => {
            // Clear the callId reference to force getting the latest on reconnect
            callIdRef.current = null;
            reconnectAttemptsRef.current = attempts + 1;
            setupWebSocketRef.current?.();
          }, timeout);
        } else {
          console.log("Maximum reconnection attempts reached, giving up");
          setWsError("Connection lost. Maximum reconnection attempts reached.");
        }
      } else {
        console.log("Recording stopped, not attempting to reconnect");
      }
    };

    ws.onerror = (error) => {
      console.error(
        `WebSocket ERROR | callId: ${callIdRef.current} | WebSocket callId: ${ws.callIdUsed} | ` +
        `timestamp: ${new Date().toISOString()}`, 
        error
      );
      setWsConnected(false);
      setWsError("Connection error occurred");
    };
    } catch (error) {
      console.error("Error setting up WebSocket:", error);
      setWsConnected(false);
      setWsError("Failed to create WebSocket connection");
    }
    }, WS_SETUP_DEBOUNCE); // Debounce delay
  }, [currentPlaybook, isRecording, fetchBattleCardsByIds, addWsTag, addWsSoundbite, wsConnected]);

  // Store the setupWebSocket function in a ref to avoid circular dependencies
  useEffect(() => {
    setupWebSocketRef.current = setupWebSocket;
  }, [setupWebSocket]);

  // Call the fetchUpdatedPlaybook function to refresh data
  const refreshPlaybookData = useCallback(async () => {
    if (!currentPlaybook?.id) {
      console.log("Cannot refresh playbook: no current playbook ID");
      return;
    }

    try {
      setIsLoading(true);
      const playbookId = currentPlaybook.id;
      console.log(`Fetching updated playbook data on recording start for ID: ${playbookId}`);
      
      // Get the latest callId from localStorage
      const newCallId = localStorage.getItem("callId");
      if (!newCallId) {
        console.error("No callId found in localStorage");
        setWsError("No call ID available");
        setIsLoading(false);
        return;
      }
      
      callIdRef.current = newCallId;
      console.log("Using callId for API call:", callIdRef.current);
      
      const response = await fetch(
        `${API_BASE_URL}/78097086/${playbookId}`,
        {
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Failed to fetch playbook on recording start: ${response.status} ${response.statusText}`, errorText);
        setWsError(`Failed to fetch playbook: ${response.status}`);
        throw new Error(`Failed to fetch playbook: ${response.status} ${response.statusText}`);
      }

      const updatedPlaybook = await response.json();
      console.log("Updated playbook data received:", updatedPlaybook);

      // Sort headings by showSequence
      if (updatedPlaybook?.headings) {
        updatedPlaybook.headings.sort(
          (a: PlaybookHeadingModel, b: PlaybookHeadingModel) =>
            (a.showSequence || 0) - (b.showSequence || 0)
        );

        // Sort questions within each heading by showSequence
        updatedPlaybook.headings.forEach(
          (heading: PlaybookHeadingModel) => {
            if (heading.questions) {
              heading.questions.sort(
                (a: HeadingQuestionModel, b: HeadingQuestionModel) =>
                  (a.showSequence || 0) - (b.showSequence || 0)
              );
              
              // Ensure isQuestionAsked is properly set for all questions
              heading.questions.forEach(question => {
                // Make sure isQuestionAsked is a boolean value
                if (question.isQuestionAsked === undefined) {
                  question.isQuestionAsked = false;
                } else if (typeof question.isQuestionAsked === 'string') {
                  // Convert string 'true'/'false' to boolean if needed
                  const questionAsked = question.isQuestionAsked as string;
                  question.isQuestionAsked = questionAsked.toLowerCase() === 'true';
                }
                console.log(`Question ${question.id}: isQuestionAsked = ${question.isQuestionAsked}`);
              });
            }
          }
        );
      }

      console.log("Setting updated playbook state");
      // Store the processed playbook in a local variable to ensure it's properly updated
      setCurrentPlaybook(prevPlaybook => {
        console.log("Previous playbook state:", prevPlaybook);
        console.log("New playbook state:", updatedPlaybook);
        return updatedPlaybook;
      });
      
      // Reset WebSocket connection state
      setWsConnected(false);
      setWsError(null);
      reconnectAttemptsRef.current = 0;
      
      // After fetching the updated playbook, establish the WebSocket connection
      if (setupWebSocketRef.current) {
        setupWebSocketRef.current();
      }
    } catch (error) {
      console.error("Error fetching playbook on recording start:", error);
      if (!wsError) {
        setWsError("Failed to fetch playbook data");
      }
    } finally {
      setIsLoading(false);
    }
  }, [currentPlaybook, wsError]);

  // Handle mouse events for resizing
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDraggingRef.current) return;

    const parentWidth = containerRef.current?.parentElement?.clientWidth || 0;
    const maxWidth = Math.min((parentWidth * MAX_WIDTH_PERCENTAGE) / 100, 800);
    const delta = startXRef.current - e.clientX;
    const newWidth = Math.min(
      Math.max(startWidthRef.current + delta, MIN_WIDTH),
      maxWidth
    );
    setWidth(newWidth);
  }, []);

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false;
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, [handleMouseMove]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    isDraggingRef.current = true;
    startXRef.current = e.clientX;
    startWidthRef.current = width;
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    document.body.style.cursor = "ew-resize";
    document.body.style.userSelect = "none";
  }, [width, handleMouseMove, handleMouseUp]);

  const toggleBattleCard = useCallback((id: string) => {
    setExpandedBattleCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  }, []);

  useEffect(() => {
    if (playbook?.headings) {
      playbook.headings.sort(
        (a: PlaybookHeadingModel, b: PlaybookHeadingModel) =>
          (a.showSequence || 0) - (b.showSequence || 0)
      );

      // Sort questions within each heading by showSequence
      playbook.headings.forEach(
        (heading: PlaybookHeadingModel) => {
          if (heading.questions) {
            heading.questions.sort(
              (a: HeadingQuestionModel, b: HeadingQuestionModel) =>
                (a.showSequence || 0) - (b.showSequence || 0)
            );
          }
        }
      );
    } 

    // Process the playbook to ensure isQuestionAsked is properly set for all questions
    const processedPlaybook = { ...playbook };
    
    if (processedPlaybook.headings) {
      processedPlaybook.headings.forEach(heading => {
        if (heading.questions) {
          heading.questions.forEach(question => {
            // Make sure isQuestionAsked is a boolean value
            if (question.isQuestionAsked === undefined) {
              question.isQuestionAsked = false;
            } else if (typeof question.isQuestionAsked === 'string') {
              // Convert string 'true'/'false' to boolean if needed
              const questionAsked = question.isQuestionAsked as string;
              question.isQuestionAsked = questionAsked.toLowerCase() === 'true';
            }
            console.log(`Question ${question.id}: isQuestionAsked = ${question.isQuestionAsked}`);
          });
        }
      });
    }
    
    setCurrentPlaybook(processedPlaybook);
  }, [playbook]);

  useEffect(() => {
    console.log("Recording state effect triggered - Current:", isRecording, "Previous:", prevIsRecordingRef.current);
    
    // Check if recording state changed from false to true
    if (isRecording && prevIsRecordingRef.current === false) {
      console.log("Recording started (false->true), refreshing playbook data");
      // Reset battle card data when recording starts
      setBattleCards([]);
      setExpandedBattleCards({});
      setIsBattleCardExpanded(false);
      refreshPlaybookData();
    } else if (isRecording && prevIsRecordingRef.current === null) {
      // Special case for initial mount when recording is already true
      console.log("Initial recording state is true, refreshing playbook data");
      
      // Reset battle card data on initial recording
      setBattleCards([]);
      setExpandedBattleCards({});
      setIsBattleCardExpanded(false);
      
      // Delay the API call slightly to ensure currentPlaybook is properly initialized
      setTimeout(() => {
        if (currentPlaybook?.id) {
          refreshPlaybookData();
        } else {
          console.log("No playbook ID available for initial recording state");
        }
      }, 500);
    } else {
      console.log("Recording state changed but not from false->true:", 
        isRecording ? "recording started" : "recording stopped", 
        "Previous state:", prevIsRecordingRef.current);
    }

    // Update the ref for the next render
    prevIsRecordingRef.current = isRecording;
  }, [isRecording, currentPlaybook, refreshPlaybookData]);

  // Effect to handle WebSocket connection based on recording state
  useEffect(() => {
    // Only proceed if recording state has actually changed
    if (isRecording === prevIsRecordingRef.current) {
      return;
    }
    
    // If recording is stopped, close all active WebSocket connections
    if (!isRecording && prevIsRecordingRef.current) {
      const activeWs = activeWebSocketsRef.current;
      if (activeWs.length > 0) {
        console.log(`Closing all ${activeWs.length} WebSocket connections due to recording stop`);
        activeWs.forEach(ws => {
          if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
            // Clear ping interval for this WebSocket
            const pingInterval = pingIntervalsRef.current.get(ws);
            if (pingInterval) {
              console.log(`Clearing ping interval for WebSocket with callId: ${ws.callIdUsed} on recording stop`);
              clearInterval(pingInterval);
              pingIntervalsRef.current.delete(ws);
            }
            
            try {
              ws.close();
            } catch (err) {
              console.error("Error closing WebSocket on recording stop:", err);
            }
          }
        });
        activeWebSocketsRef.current = [];
      }
    }
    
    console.log("Recording state changed:", isRecording, "Previous:", prevIsRecordingRef.current);
    
    // Start WebSocket when recording starts, close it when recording stops
    if (isRecording) {
      console.log("Recording is active, setting up WebSocket");
      // Always get the latest callId from localStorage
      const latestCallId = localStorage.getItem("callId");
      callIdRef.current = latestCallId;
      console.log("Latest Call ID for WebSocket:", callIdRef.current);
      
      if (setupWebSocketRef.current) {
        setupWebSocketRef.current();
      }
    } else if (!isRecording && prevIsRecordingRef.current) {
      console.log("Recording stopped, closing WebSocket");
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      
      if (pingIntervalRef.current) {
        clearInterval(pingIntervalRef.current);
        pingIntervalRef.current = null;
      }
    }
    
    // Capture the current refs for use in cleanup function
    const pingIntervalsMap = pingIntervalsRef.current;
    
    // Cleanup function
    return () => {
      // Only clean up if component is unmounting, not on every dependency change
      if (!isRecording) {
        console.log("Component unmounting or recording stopped, cleaning up WebSocket");
        
        // Close all active WebSocket connections
        const activeWs = activeWebSocketsRef.current;
        if (activeWs.length > 0) {
          console.log(`Cleaning up all ${activeWs.length} WebSocket connections on unmount`);
          activeWs.forEach(ws => {
            if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
              // Clear ping interval for this WebSocket
              const pingInterval = pingIntervalsMap.get(ws);
              if (pingInterval) {
                console.log(`Clearing ping interval for WebSocket with callId: ${ws.callIdUsed} on unmount`);
                clearInterval(pingInterval);
                pingIntervalsMap.delete(ws);
              }
              
              try {
                ws.close();
              } catch (err) {
                console.error("Error closing WebSocket on unmount:", err);
              }
            }
          });
          activeWebSocketsRef.current = [];
        }
        
        wsRef.current = null;
        
        // Clear all ping intervals
        if (pingIntervalsMap.size > 0) {
          console.log(`Clearing all ${pingIntervalsMap.size} ping intervals`);
          pingIntervalsMap.forEach((interval) => {
            clearInterval(interval);
          });
          pingIntervalsMap.clear();
        }
        
        pingIntervalRef.current = null;
      }
    };
  }, [isRecording]); // Only depend on isRecording, not on playbook ID

  useEffect(() => {
    // Initial fetch for battle card and playbook
    if (currentPlaybook?.id) {
      fetchBattleCard();
    }

    return () => {
      // Clean up WebSocket connection on unmount
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [currentPlaybook?.id, fetchBattleCard]);

  useEffect(() => {
    // Clean up resources on unmount or when dependencies change
    return () => {
      // Clear any reconnection timeout
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      
      // Clear any ping interval
      if (pingIntervalRef.current) {
        clearInterval(pingIntervalRef.current);
        pingIntervalRef.current = null;
      }
      
      // Close WebSocket connection
      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch (e) {
          // Ignore errors during close
        }
        wsRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ width: `${width}px` }}
      className="flex flex-col h-full bg-background border-l border-input relative"
    >
      <div
        className="absolute left-0 top-0 bottom-0 w-1 cursor-ew-resize hover:bg-muted flex items-center justify-center z-10"
        onMouseDown={handleMouseDown}
      >
        <GripVertical className="w-4 h-4 text-muted-foreground" />
      </div>

      <div className="h-14 border-b border-input px-4 flex items-center justify-between">
        <div className="flex items-center">
          <h2 className="font-semibold">
            {currentPlaybook ? currentPlaybook.name : "Meeting Playbook"}
          </h2>
          
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg bg-muted text-foreground transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <div className="bg-card rounded-lg p-8 border border-input max-w-sm">
              <Loader2 className="w-12 h-12 text-muted-foreground mb-4 mx-auto animate-spin" />
              <h3 className="text-lg font-medium mb-2">Loading Playbook</h3>
              <p className="text-sm text-muted-foreground">
                Fetching the latest playbook data...
              </p>
            </div>
          </div>
        ) : !currentPlaybook ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <div className="bg-card rounded-lg p-8 border border-input max-w-sm">
              <Book className="w-12 h-12 text-muted-foreground mb-4 mx-auto" />
              <h3 className="text-lg font-medium mb-2">No Playbook Selected</h3>
              <p className="text-sm text-muted-foreground">
                Select a playbook from the meeting details to view its content
                here.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {battleCards.length > 0 && (
              <div className="bg-card rounded-lg p-3 border border-input mb-3">
                <div className="space-y-2">
                  <div
                    className="flex items-center justify-between cursor-pointer"
                    onClick={() => setIsBattleCardExpanded(!isBattleCardExpanded)}
                  >
                    <div className="flex items-center gap-2">
                      <Swords className="w-4 h-4 text-red-500" />
                      <h3 className="font-medium">
                        Battle Cards ({battleCards.length})
                      </h3>
                    </div>
                    <div>
                      {isBattleCardExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </div>
                  </div>
                  {isBattleCardExpanded && (
                    <div className="space-y-4">
                      {battleCards.map((battleCard, index) => (
                        <div key={battleCard.id || index} className="border border-input rounded-md p-3 mt-2">
                          <div 
                            className="flex items-center justify-between cursor-pointer"
                            onClick={() => toggleBattleCard(battleCard.id || `battle-card-${index}`)}
                          >
                            <div>
                              <h4 className="font-medium">{battleCard.compititorName}</h4>
                              <p className="text-sm text-muted-foreground">{battleCard.compititorDomain}</p>
                            </div>
                            <div>
                              {expandedBattleCards[battleCard.id || `battle-card-${index}`] ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </div>
                          </div>

                          {expandedBattleCards[battleCard.id || `battle-card-${index}`] && battleCard.templateContentReturnModels &&
                            battleCard.templateContentReturnModels.length > 0 && (
                              <div className="mt-3 space-y-3">
                                {battleCard.templateContentReturnModels.map((template) => (
                                  <div
                                    key={template.templateId}
                                    className="bg-muted p-3 rounded"
                                  >
                                    <h5 className="font-medium mb-2">
                                      {template.templateName}
                                    </h5>
                                    <div className="text-sm text-muted-foreground prose prose-sm max-w-none dark:prose-invert overflow-x-auto">
                                      {isMarkdown(template.content) ? (
                                        <ReactMarkdown>
                                          {formatTableContent(template.content)}
                                        </ReactMarkdown>
                                      ) : (
                                        <p>{template.content}</p>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {currentPlaybook.headings?.map((heading) => (
              <div
                key={heading.id}
                className="bg-card rounded-lg p-3 border border-input"
              >
                <h3 className="font-medium mb-3">{heading.name}</h3>
                <div className="space-y-2">
                  {heading.questions?.map((question, index) => (
                    <div
                      key={question.id}
                      className={`p-2 rounded-lg bg-muted border ${
                        question.isQuestionAsked
                          ? "border-green-500/30"
                          : "border-input"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1 flex items-center">
                          {/* Question number indicator */}
                          {/* <div className="w-5 h-5 flex items-center justify-center text-sm text-muted-foreground mr-2">
                            {index + 1}
                          </div> */}
                          
                          {/* Visible checkbox */}
                          <input
                            type="checkbox"
                            checked={question.isQuestionAsked}
                            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
                            onChange={async (e) => {
                              // Get the callId from ref or localStorage
                              const callId = callIdRef.current || localStorage.getItem("callId");
                              
                              if (!callId) {
                                console.error("No callId available for updating question status");
                                return;
                              }
                              
                              // Create a deep copy of the current playbook
                              const updatedPlaybook = JSON.parse(JSON.stringify(currentPlaybook));
                              
                              // Find the heading and question to update
                              const headingIndex = updatedPlaybook.headings.findIndex(
                                (h: PlaybookHeadingModel) => h.id === heading.id
                              );
                              
                              if (headingIndex !== -1) {
                                const questionIndex = updatedPlaybook.headings[headingIndex].questions.findIndex(
                                  (q: HeadingQuestionModel) => q.id === question.id
                                );
                                
                                if (questionIndex !== -1) {
                                  // Get the new checked state from the event
                                  const newIsQuestionAsked = e.target.checked;
                                  
                                  // If unchecking, update the state immediately and don't make API call
                                  if (!newIsQuestionAsked) {
                                    updatedPlaybook.headings[headingIndex].questions[questionIndex].isQuestionAsked = false;
                                    setCurrentPlaybook(updatedPlaybook);
                                    return;
                                  }
                                  
                                  // For checking, proceed with API call
                                  updatedPlaybook.headings[headingIndex].questions[questionIndex].isQuestionAsked = true;
                                  setCurrentPlaybook(updatedPlaybook);
                                  
                                  try {
                                    // Call the API to update the question status
                                    const response = await fetch(`${API_BASE_URL}/FAA8EFE6`, {
                                      method: 'POST',
                                      headers: {
                                        'authToken': localStorage.getItem("authToken") || "",
                                        'Content-Type': 'application/json'
                                      },
                                      body: JSON.stringify({
                                        callId: callId,
                                        questionId: question.id,
                                        isQuestionAsked: true
                                      })
                                    });
                                    
                                    if (!response.ok) {
                                      console.error(`Failed to update question status: ${response.status} ${response.statusText}`);
                                      // Revert the UI change if API call fails
                                      updatedPlaybook.headings[headingIndex].questions[questionIndex].isQuestionAsked = false;
                                      setCurrentPlaybook(JSON.parse(JSON.stringify(updatedPlaybook)));
                                    } else {
                                      console.log(`Successfully updated question status for ${question.id}`);
                                      // Update the playbook in the playbooks list
                                      setPlaybooks(prevPlaybooks => {
                                        return prevPlaybooks.map(pb => {
                                          if (pb.id === updatedPlaybook.id) {
                                            const updatedPb = JSON.parse(JSON.stringify(updatedPlaybook));
                                            // Update the specific question in the playbook
                                            const headingIdx = updatedPb.headings.findIndex((h: PlaybookHeadingModel) => h.id === heading.id);
                                            if (headingIdx >= 0) {
                                              const qIdx = updatedPb.headings[headingIdx].questions.findIndex((q: HeadingQuestionModel) => q.id === question.id);
                                              if (qIdx >= 0) {
                                                updatedPb.headings[headingIdx].questions[qIdx].isQuestionAsked = true;
                                              }
                                            }
                                            return updatedPb;
                                          }
                                          return pb;
                                        });
                                      });
                                      
                                      // Keep the checkbox checked in the current playbook
                                      // No need to auto-uncheck after successful API call
                                    }
                                  } catch (error) {
                                    console.error("Error updating question status:", error);
                                    // Revert the UI change if API call fails
                                    updatedPlaybook.headings[headingIndex].questions[questionIndex].isQuestionAsked = false;
                                    setCurrentPlaybook(JSON.parse(JSON.stringify(updatedPlaybook)));
                                  }
                                }
                              }
                            }}
                            title="Mark question as asked"
                          />
                        </div>
                        <div className="flex-1">
                          <p
                            className={`text-sm ${
                              question.isQuestionAsked
                                ? "line-through text-muted-foreground"
                                : ""
                            }`}
                          >
                            {question.question}
                          </p>
                          {/* {question.answer && (
                            <div className="mt-2 text-sm bg-card p-3 rounded border border-input">
                              <p className="mt-1">{question.answer}</p>
                            </div>
                          )} */}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MeetingPlaybookView;
