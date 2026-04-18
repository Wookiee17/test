import React, { useEffect, useRef, useState } from "react";
import { Trophy, MoreHorizontal } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Achievement } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface AchievementsCardProps {
  data: Achievement[];
}

const AchievementsList = ({
  data,
  truncate = false,
}: {
  data: Achievement[];
  truncate?: boolean;
}) => (
  <ul className="space-y-4">
    {data.map((award, index) => (
      <li key={index} className="flex items-start">
        <div>
          <p className="text-xs text-teams-foreground font-medium">
            {award?.awards_name}
          </p>
          {award?.award_url && (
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
            <TranslatableText
              text={award.award_description}
              className={`text-xs text-muted-foreground mt-1 ${
                truncate ? "line-clamp-2" : ""
              }`}
            />
          )}
        </div>
      </li>
    ))}
  </ul>
);

export default function AchievementsCard({ data }: AchievementsCardProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    const checkHeight = () => {
      if (contentRef.current) {
        setShowMore(contentRef.current.offsetHeight > 450);
      }
    };

    checkHeight();
    window.addEventListener("resize", checkHeight);
    return () => window.removeEventListener("resize", checkHeight);
  }, [data]);

  if (!data.length || data.length === 0) return null;

  if (
    data[0].awards_name === "" &&
    data[0].award_url === "" &&
    data[0].award_description === ""
  )
    return null;

  return (
    <div className="bg-teams p-4 rounded-lg shadow-md mb-4 border border-teams-border text-teams-foreground">
      <h2 className="text-xs font-semibold mb-3 flex items-center">
        <Trophy className="w-5 h-5 mr-2 text-teams-accent" />
        Industry Awards & Recognition
      </h2>
      <div
        ref={contentRef}
        className={`${
          showMore
            ? "max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
            : ""
        }`}
      >
        <AchievementsList data={data} truncate={showMore} />
      </div>

      <div className="mt-4 flex justify-between items-center">
        <CardActions className="mr-2" cardName="Industry Awards & Recognition" />
        {showMore && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-teams-link hover:text-teams-link-hover"
              >
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All ({data.length})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Industry awards and recognition</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <AchievementsList data={data} />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

