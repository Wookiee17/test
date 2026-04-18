import React from 'react';
import { News } from '@/types';
import Field from './Field';
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface IndustryNewsCardProps {
  data: News[];
}

const formatNews = (news: News[]) => {
  if (!Array.isArray(news) || news.length === 0) return null;
  return news.map(item => {
    const title = item.news_title || '';
    const description = item.news_description ? `: ${item.news_description}` : '';
    return `${title}${description}`;
  }).join("\n\n");
};

export default function IndustryNewsCard({ data }: IndustryNewsCardProps) {
  if (!data?.length) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">Industry News</h2>
      <div className="space-y-4">
        {data.map((item, index) => (
          <div key={index}>
            <h3 className="text-xs text-muted-foreground mb-1">{item?.news_title}</h3>
            {item?.news_description && (
              <TranslatableText text={item.news_description} className="text-xs text-teams-foreground" />
            )}
          </div>
        ))}
      </div>
      <CardActions cardName="Industry News" />
    </div>
  );
}
