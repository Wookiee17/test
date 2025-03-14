import React, { useState, useRef, useEffect } from "react";
import { GripVertical, Book, Check } from "lucide-react";
import { PlaybookModel } from "@/types/index";
import { API_BASE_URL } from "@/lib/utils";

interface MeetingPlaybookViewProps {
  playbook: PlaybookModel | null;
}

const MIN_WIDTH = 384;
const MAX_WIDTH_PERCENTAGE = 50;
const POLLING_INTERVAL = 5000; // 5 seconds

const MeetingPlaybookView: React.FC<MeetingPlaybookViewProps> = ({ playbook }) => {
  const [width, setWidth] = useState(MIN_WIDTH);
  const [currentPlaybook, setCurrentPlaybook] = useState<PlaybookModel | null>(playbook);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);
  const pollingIntervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    setCurrentPlaybook(playbook);
  }, [playbook]);

  useEffect(() => {
    const fetchUpdatedPlaybook = async () => {
      if (!currentPlaybook?.playbookId) return;

      try {
        const response = await fetch(`${API_BASE_URL}/playbooks/${currentPlaybook.playbookId}`, {
          headers: {
            'authToken': localStorage.getItem('authToken') || '',
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch playbook');
        }

        const updatedPlaybook = await response.json();
        setCurrentPlaybook(updatedPlaybook);
      } catch (error) {
        console.error('Error fetching playbook:', error);
      }
    };

    // Start polling when playbook is available
    if (currentPlaybook?.playbookId) {
      fetchUpdatedPlaybook(); // Initial fetch
      pollingIntervalRef.current = setInterval(fetchUpdatedPlaybook, POLLING_INTERVAL);
    }

    // Cleanup interval on unmount or when playbook changes
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [currentPlaybook?.playbookId]);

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
        <h2 className="font-semibold">
          {currentPlaybook ? currentPlaybook.playbookName : "Meeting Playbook"}
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        {!currentPlaybook ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <div className="bg-[#2A2A2A] rounded-lg p-8 border border-[#3A3A3A] max-w-sm">
              <Book className="w-12 h-12 text-muted-foreground mb-4 mx-auto" />
              <h3 className="text-lg font-medium mb-2">No Playbook Selected</h3>
              <p className="text-sm text-muted-foreground">
                Select a playbook from the meeting details to view its content here.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {currentPlaybook.headings?.map((heading) => (
              <div
                key={heading.headingId}
                className="bg-[#2A2A2A] rounded-lg p-4 border border-[#3A3A3A]"
              >
                <h3 className="font-medium mb-3">{heading.headingName}</h3>
                <div className="space-y-2">
                  {heading.questions?.map((question, index) => (
                    <div
                      key={question.questionId}
                      className={`p-3 rounded-lg bg-[#1A1A1A] border border-[#3A3A3A] ${
                        question.isAnswerFound ? 'border-green-500/30' : ''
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
                          <p className={`text-sm ${question.isAnswerFound ? 'line-through text-muted-foreground' : 'text-gray-300'}`}>
                            {question.question}
                          </p>
                          {question.answer && (
                            <div className="mt-2 text-sm bg-[#2A2A2A] p-3 rounded border border-[#3A3A3A]">
                              <p className="text-green-400">Answer:</p>
                              <p className="mt-1 text-gray-300">{question.answer}</p>
                            </div>
                          )}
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
