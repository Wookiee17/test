import React, { useState, useRef, useEffect } from "react";
import {
  GripVertical,
  Book,
  Check,
  X,
  ChevronDown,
  ChevronRight,
  Shield,
  Swords,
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
const POLLING_INTERVAL = 7000; // 7 seconds

// Function to format table content properly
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

// Function to detect if content is markdown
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
  const [currentPlaybook, setCurrentPlaybook] = useState<PlaybookModel | null>(
    playbook
  );
  const [battleCards, setBattleCards] = useState<BattleCardData[]>([]);
  const [isBattleCardExpanded, setIsBattleCardExpanded] = useState(false);
  const [expandedBattleCards, setExpandedBattleCards] = useState<Record<string, boolean>>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);
  const pollingIntervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (playbook?.headings) {
      playbook.headings.sort(
        (a: PlaybookHeadingModel, b: PlaybookHeadingModel) =>
          (a.showSequence || 0) - (b.showSequence || 0)
      );

      // Sort questions within each heading by showSequence
      playbook.headings.forEach((heading: PlaybookHeadingModel) => {
        if (heading.questions) {
          heading.questions.sort(
            (a: HeadingQuestionModel, b: HeadingQuestionModel) =>
              (a.showSequence || 0) - (b.showSequence || 0)
          );
        }
      });
    } 

    setCurrentPlaybook(playbook);
  }, [playbook]);

  useEffect(() => {
    const fetchBattleCard = async () => {
      const callId = localStorage.getItem("callId");
      if (!callId) return;

      try {
        const response = await fetch(
          `https://4d93dee3.1pageplus.com/92A1D4D8/${callId}`,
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
    };

    const fetchUpdatedPlaybook = async () => {
      if (!currentPlaybook?.id) return;

      try {
        const response = await fetch(
          `${API_BASE_URL}/78097086/${currentPlaybook.id}`,
          {
            headers: {
              authToken: localStorage.getItem("authToken") || "",
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch playbook");
        }

        const updatedPlaybook = await response.json();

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
              }
            }
          );
        }

        setCurrentPlaybook(updatedPlaybook);
      } catch (error) {
        console.error("Error fetching playbook:", error);
      }
    };

    let battleCardInterval: NodeJS.Timeout;
    let playbookInterval: NodeJS.Timeout;

    // Start polling if we have a valid playbook ID, regardless of recording state
    if (currentPlaybook?.id) {
      // Initial fetch
      fetchBattleCard();
      fetchUpdatedPlaybook();

      // Start polling intervals
      battleCardInterval = setInterval(fetchBattleCard, POLLING_INTERVAL);
      playbookInterval = setInterval(fetchUpdatedPlaybook, POLLING_INTERVAL);
    }

    return () => {
      if (battleCardInterval) {
        clearInterval(battleCardInterval);
      }
      if (playbookInterval) {
        clearInterval(playbookInterval);
      }
    };
  }, [currentPlaybook?.id]);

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

  const toggleBattleCard = (id: string) => {
    setExpandedBattleCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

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
        <h2 className="font-semibold">
          {currentPlaybook ? currentPlaybook.name : "Meeting Playbook"}
        </h2>
        <button
          onClick={onClose}
          className="p-1 rounded-lg bg-muted text-foreground transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {!currentPlaybook ? (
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
                        question.isAnswerFound
                          ? "border-green-500/30"
                          : "border-input"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 mt-1">
                          {question.isAnswerFound ? (
                            <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
                              <Check className="w-3 h-3 text-green-500" />
                            </div>
                          ) : (
                            <div className="w-5 h-5 flex items-center justify-center text-sm text-muted-foreground">
                              {index + 1}
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <p
                            className={`text-sm ${
                              question.isAnswerFound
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
