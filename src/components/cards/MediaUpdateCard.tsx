import React from "react";
import { Newspaper, ArrowRightSquare } from "lucide-react";
import { MediaUpdate } from "@/types";

interface MediaUpdateCardProps {
  data: MediaUpdate;
}

export default function MediaUpdateCard({ data }: MediaUpdateCardProps) {
  if (!data.blogs.length) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Media Updates</h2>
      <ul className="space-y-4">
        {data.blogs.map((blog, index) => (
          <li key={index} className="flex items-start">
            <Newspaper className="w-4 h-4 mr-2 text-teams-accent mt-1" />
            <div className="space-y-1">
              <h3 className="text-sm text-teams-foreground font-medium">{blog?.title}</h3>
              <p className="text-xs text-muted-foreground">{blog?.date}</p>
              {blog?.link && (
                <a
                  href={blog?.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-teams-accent hover:underline flex items-center mt-1"
                >
                  <ArrowRightSquare className="w-3 h-3 mr-1" />
                  Read More
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}