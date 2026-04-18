import { MoreHorizontal, Newspaper } from "lucide-react";
import { News } from "@/types";
import { useEffect, useRef, useState } from "react";
import { TranslatableText } from "@/components/common/TranslatableText";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CardActions from "../ui/CardActions";

interface NewsCardProps {
  companyNews: News[];
  industryNews: News[];
}

export const NewsCard = ({ companyNews, industryNews }: NewsCardProps) => {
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
  }, []);

  if (
    (!companyNews || companyNews.length === 0) &&
    (!industryNews || industryNews.length === 0)
  ) {
    return null;
  }

  const allNews = [
    ...(companyNews || []).map((news) => ({
      ...news,
      type: "Company" as const,
    })),
    ...(industryNews || []).map((news) => ({
      ...news,
      type: "Industry" as const,
    })),
  ];

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-4 flex items-center gap-2 text-teams-foreground">
        <Newspaper className="w-5 h-5 text-teams-accent" />
        News
      </h2>
      <div
        ref={contentRef}
        className={`space-y-4 ${
          showMore
            ? "max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
            : ""
        }`}
      >
        {allNews.map((news, index) => (
          <div
            key={index}
            className="border-b border-teams-border last:border-b-0 pb-4 last:pb-0"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-medium text-teams-foreground">
                {news.news_title}
              </h3>
              <span
                className={`text-xs px-2 py-1 rounded ${
                  news.type === "Company"
                    ? "bg-teams-accent/30 text-teams-accent font-medium"
                    : "bg-teams-hover/50 text-muted-foreground"
                }`}
              >
                {news.type}
              </span>
            </div>
            {news.news_date && (
              <div className="text-xs text-muted-foreground mb-1">
                {new Date(news.news_date).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </div>
            )}
            <TranslatableText text={news.news_description} className="text-xs text-muted-foreground" />
            {news.citations && news.citations.length > 0 && (
              <div className="mt-2">
                {news.citations.map((citation, citationIndex) => (
                  <a
                    key={citationIndex}
                    href={citation}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-teams-accent hover:underline mr-4"
                  >
                    Source {citationIndex + 1}
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-end">
        <CardActions cardName="News" />
        {showMore && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-teams-link hover:text-teams-link-hover"
              >
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All ({allNews.length})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>News</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <div className="space-y-4">
                  {allNews.map((news, index) => (
                    <div
                      key={index}
                      className="border-b border-teams-border last:border-b-0 pb-4 last:pb-0"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-xs font-medium text-teams-foreground">
                          {news.news_title}
                        </h3>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            news.type === "Company"
                              ? "bg-teams-accent/30 text-teams-accent font-medium"
                              : "bg-teams-hover/50 text-muted-foreground"
                          }`}
                        >
                          {news.type}
                        </span>
                      </div>
                      {news.news_date && (
                        <div className="text-xs text-muted-foreground mb-1">
                          {new Date(news.news_date).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </div>
                      )}
                      <TranslatableText text={news.news_description} className="text-xs text-muted-foreground" />
                      {news.citations && news.citations.length > 0 && (
                        <div className="mt-2">
                          {news.citations.map((citation, citationIndex) => (
                            <a
                              key={citationIndex}
                              href={citation}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-teams-accent hover:underline mr-4"
                            >
                              Source {citationIndex + 1}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
};

