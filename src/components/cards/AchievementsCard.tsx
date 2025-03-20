import React from "react";
import { Trophy } from "lucide-react";
import { Achievement } from "@/types";

interface AchievementsCardProps {
  data: Achievement[];
}

export default function AchievementsCard({ data }: AchievementsCardProps) {
  if (!data.length) return null;
  return (
    <div className="bg-teams p-4 rounded-lg shadow-md mb-4 border border-teams-border text-teams-foreground">
      <h2 className="text-lg font-semibold mb-3 flex items-center">
        <Trophy className="w-5 h-5 mr-2 text-teams-accent" />
        Achievements and Recognition
      </h2>
      <ul className="space-y-4">
        {data.map((award, index) => (
          <li key={index} className="flex items-start">
            <Trophy className="w-5 h-5 text-teams-accent mt-1 mr-2" />
            <div>
              <p className="text-sm text-teams-foreground font-medium">{award.awards_name}</p>
              {award.award_url && (
                <a
                  href={award.award_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-teams-accent hover:underline flex items-center mt-1"
                >
                  View Award
                </a>
              )}
              {award.award_description && (
                <p className="text-xs text-muted-foreground mt-1">{award.award_description}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}