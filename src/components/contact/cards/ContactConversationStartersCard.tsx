import React from "react";
import { MessageSquare } from "lucide-react";
import { PersonalityInsightsResponse } from "@/types";

type Props = {
  data: PersonalityInsightsResponse;
};

export default function ContactConversationStartersCard({ data }: Props) {
  const questions = data.questions || [];

  if (!questions.length) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4 flex flex-col">
      <div className="flex items-center mb-3">
        <MessageSquare className="h-5 w-5 text-teams-primary mr-2" />
        <h3 className="text-base font-semibold">Conversation starters</h3>
      </div>

      <ul className="list-disc pl-5 space-y-2">
        {questions.map((q, idx) => (
          <li key={idx} className="text-sm text-teams-foreground">
            {q}
          </li>
        ))}
      </ul>
    </div>
  );
}
