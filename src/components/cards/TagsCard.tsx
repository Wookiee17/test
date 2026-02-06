import React from "react";
import { Tags } from "lucide-react";
import { BrandingOperations } from "@/types";
import CardActions from "../ui/CardActions";

interface TagsCardProps {
  data: BrandingOperations;
}

export default function TagsCard({ data }: TagsCardProps) {
  if (!data || (!data.tags)) return null;

  const allTags = [
    ...(data.tags || [])
  ].filter(Boolean);

  if (allTags.length === 0) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <Tags className="w-5 h-5 mr-2 text-teams-accent" />
        Tags
      </h2>
      <div className="flex flex-wrap gap-2">
        {allTags.map((tag, index) => (
          <span
            key={index}
            className="px-2 py-1 rounded-full bg-teams-accent/10 text-teams-accent text-sm"
          >
            {tag}
          </span>
        ))}
      </div>
      <CardActions cardName="Tags" />
    </div>
  );
}
