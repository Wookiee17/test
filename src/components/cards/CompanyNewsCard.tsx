import React from "react";
import { Newspaper } from "lucide-react";
import { News } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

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
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <Newspaper className="w-5 h-5 mr-2 text-teams-accent" />
        Company News
      </h2>
      <div className="space-y-4">
        {data.map((item, index) => (
          <div key={index}>
            <h3 className="text-xs text-muted-foreground mb-1">{item.news_title}</h3>
            {item.news_description && (
              <TranslatableText text={item.news_description} className="text-xs text-teams-foreground" />
            )}
          </div>
        ))}
      </div>
      <CardActions cardName="Company News" />
    </div>
  );
}
