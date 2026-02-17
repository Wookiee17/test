import React, { useEffect, useRef, useState } from "react";
import { YahooFinanceNewsData } from "@/utils/indexedDB";
import { Newspaper, MoreHorizontal } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CardActions from "../ui/CardActions";

interface TickerNewsCardProps {
  data: YahooFinanceNewsData;
}

const TickerNewsContent = ({
  data,
  truncate = false,
}: {
  data: YahooFinanceNewsData;
  truncate?: boolean;
}) => {
  const sortedNews = [...data.data.body].sort(
    (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
  );

  return (
    <div className="space-y-4">
      {sortedNews.map((item, index) => (
        <div
          key={index}
          className="border-b border-teams-divider last:border-b-0 pb-3 last:pb-0"
        >
          <h3
            className={`text-sm font-semibold text-teams-foreground mb-1 ${
              truncate ? "line-clamp-2" : ""
            }`}
          >
            {item.title}
          </h3>
          <div className="text-xs text-muted-foreground mb-2">
            <p>Published: {new Date(item.pubDate).toLocaleDateString()}</p>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{item.source}</span>
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="text-teams-accent hover:underline"
            >
              Read More
            </a>
          </div>
        </div>
      ))}
    </div>
  );
};

export const TickerNewsCard = ({ data }: TickerNewsCardProps) => {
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

  if (!data?.data?.body) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <Newspaper className="w-5 h-5 mr-2 text-teams-accent" />
        Stock News
      </h2>
      <div
        ref={contentRef}
        className={`${
          showMore
            ? "max-h-[460px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
            : ""
        }`}
      >
        <TickerNewsContent data={data} truncate={showMore} />
      </div>
      <div className="mt-4 flex justify-end">
        <CardActions cardName="Stock News" />
        {showMore && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-teams-link hover:text-teams-link-hover"
              >
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Stock News</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <TickerNewsContent data={data} />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
};

export default TickerNewsCard;

