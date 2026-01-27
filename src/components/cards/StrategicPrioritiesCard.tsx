import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink, Loader2 } from "lucide-react";
import CardActions from "../ui/CardActions";

interface StrategicPrioritiesCardProps {
  data:
    | {
        strategic_priority: Array<{
          name: string;
          description: string;
          citations: string[];
        }>;
        growth_areas: string[];
        financial_goals: string[];
      }
    | null
    | undefined;
}

export default function StrategicPrioritiesCard({
  data,
}: StrategicPrioritiesCardProps) {
  // Check if there's any strategic priority data to display
  if (!data || 
      (data.strategic_priority.length === 0 && 
       data.growth_areas.length === 0 && 
       data.financial_goals.length === 0)) {
    return null;
  }

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
      CEO Outlook/Strategic plans
      </h2>
      <div className="space-y-4">
        {data.strategic_priority.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-semibold text-lg">Strategic Priorities</h3>
            {data.strategic_priority.map((priority, index) => (
              <div key={index} className="space-y-1">
                <h4 className="font-medium">{priority.name}</h4>
                <p className="text-xs text-teams-foreground">{priority.description}</p>
                {priority.citations.length > 0 && (
                  <div className="text-xs text-gray-500 mt-1">
                    <div>Source:</div>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {priority.citations.map((citation, citationIndex) => (
                        <a
                          key={citationIndex}
                          href={citation}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-teams-link hover:text-teams-link-hover inline-flex items-center gap-0.5"
                        >
                          {new URL(citation).hostname}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {data.growth_areas.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-semibold text-lg">Growth Areas</h3>
            <ul className="list-disc list-inside space-y-1">
              {data.growth_areas.map((area, index) => (
                <li key={index} className="text-xs">
                  {area}
                </li>
              ))}
            </ul>
          </div>
        )}

        {data.financial_goals.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-semibold text-lg">Financial Goals</h3>
            <ul className="list-disc list-inside space-y-1">
              {data.financial_goals.map((goal, index) => (
                <li key={index} className="text-xs">
                  {goal}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <CardActions cardName="Strategic Priorities" />
    </div>
  );
}

