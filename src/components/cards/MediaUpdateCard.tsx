import React, { useEffect, useRef, useState } from "react";
import {
  Newspaper,
  ArrowRightSquare,
  Rss,
  FileText,
  Mail,
  MoreHorizontal,
} from "lucide-react";
import { MediaUpdate } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CardActions from "../ui/CardActions";

interface MediaItemProps {
  title: string;
  date: string;
  link?: string;
  type: "blog" | "press" | "newsletter";
  truncate?: boolean;
}

interface MediaUpdateCardProps {
  data: MediaUpdate;
}

function MediaItem({
  title,
  date,
  link,
  type,
  truncate = false,
}: MediaItemProps) {
  return (
    <li className="flex items-start pl-6">
      <div className="space-y-1 relative">
        <div className="absolute w-1.5 h-1.5 rounded-full bg-teams-accent -left-4 top-2" />
        <h3
          className={`text-sm text-teams-foreground font-medium ${
            truncate ? "line-clamp-1" : ""
          }`}
        >
          {title}
        </h3>
        <p className="text-xs text-muted-foreground">{date}</p>
        {link && (
          <a
            href={link}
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
  );
}

const MediaSection = ({
  icon: Icon,
  title,
  items,
  truncate = false,
}: {
  icon: React.ElementType;
  title: string;
  items: Array<{ title: string; date: string; link?: string }>;
  truncate?: boolean;
}) => (
  <div className="space-y-2">
    <div className="flex items-center gap-2 text-sm text-teams-foreground">
      <Icon className="w-4 h-4 text-teams-accent" />
      <span className="font-medium">{title}</span>
    </div>
    {items.map((item, index) => (
      <MediaItem
        key={`${title.toLowerCase()}-${index}`}
        title={item.title}
        date={item.date}
        link={item.link}
        type={title.toLowerCase() as "blog" | "press" | "newsletter"}
        truncate={truncate}
      />
    ))}
  </div>
);

export default function MediaUpdateCard({ data }: MediaUpdateCardProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [showMore, setShowMore] = useState(false);

  // Check if any of the arrays exist and have content
  const hasBlogs =
    data.blogs && Array.isArray(data.blogs) && data.blogs.length > 0;
  const hasPressReleases =
    data.press_releases &&
    Array.isArray(data.press_releases) &&
    data.press_releases.length > 0;
  const hasNewsLetters =
    data.news_letters &&
    Array.isArray(data.news_letters) &&
    data.news_letters.length > 0;

  const totalItems =
    (hasBlogs ? data.blogs.length : 0) +
    (hasPressReleases ? data.press_releases.length : 0) +
    (hasNewsLetters ? data.news_letters.length : 0);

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

  // Return null if there's no content to display
  if (!hasBlogs && !hasPressReleases && !hasNewsLetters) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Media Updates
      </h2>
      <div
        ref={contentRef}
        className={`${
          showMore
            ? "max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
            : ""
        }`}
      >
        <ul className="space-y-4">
          {hasBlogs && (
            <MediaSection
              icon={Rss}
              title="Blog Posts"
              items={data.blogs}
              truncate={showMore}
            />
          )}

          {hasPressReleases && (
            <MediaSection
              icon={FileText}
              title="Press Releases"
              items={data.press_releases}
              truncate={showMore}
            />
          )}

          {hasNewsLetters && (
            <MediaSection
              icon={Mail}
              title="Newsletters"
              items={data.news_letters}
              truncate={showMore}
            />
          )}
        </ul>
      </div>

      <div className="mt-4 flex justify-between items-center">
        <CardActions cardName="Media Updates" />
        {showMore && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-teams-link hover:text-teams-link-hover"
              >
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All ({totalItems})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Media Updates</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <ul className="space-y-4">
                  {hasBlogs && (
                    <MediaSection
                      icon={Rss}
                      title="Blog Posts"
                      items={data.blogs}
                    />
                  )}

                  {hasPressReleases && (
                    <MediaSection
                      icon={FileText}
                      title="Press Releases"
                      items={data.press_releases}
                    />
                  )}

                  {hasNewsLetters && (
                    <MediaSection
                      icon={Mail}
                      title="Newsletters"
                      items={data.news_letters}
                    />
                  )}
                </ul>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

