import React from "react";
import { Newspaper } from "lucide-react";
import { News } from "@/types";

interface CompanyNewsCardProps {
  data: News[];
}

const formatNews = (news: News[]) => {
  if (!Array.isArray(news) || news.length === 0) return null;
  return news.map(item => {
    const title = item.news_title || "";
    const description = item.news_description ? `: ${item.news_description}` : "";
    return `${title}${description}`;
  }).join("\n\n");
};

export default function CompanyNewsCard({ data }: CompanyNewsCardProps) {
  if (!data?.length) return null;

  const formattedNews = formatNews(data);
  if (!formattedNews) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center text-teams-foreground">
        <Newspaper className="w-5 h-5 mr-2 text-teams-accent" />
        Company News
      </h2>
      <div className="space-y-2 whitespace-pre-wrap text-teams-muted">
        {formattedNews}
      </div>
    </div>
  );
}