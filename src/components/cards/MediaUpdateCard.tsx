import React from "react";
import { Newspaper, ArrowRightSquare, Rss, FileText, Mail } from "lucide-react";
import { MediaUpdate } from "@/types";

interface MediaItemProps {
  title: string;
  date: string;
  link?: string;
  type: 'blog' | 'press' | 'newsletter';
}

interface MediaUpdateCardProps {
  data: MediaUpdate;
}

export default function MediaUpdateCard({ data }: MediaUpdateCardProps) {
  // Check if any of the arrays exist and have content
  const hasBlogs = data.blogs && Array.isArray(data.blogs) && data.blogs.length > 0;
  const hasPressReleases = data.press_releases && Array.isArray(data.press_releases) && data.press_releases.length > 0;
  const hasNewsLetters = data.news_letters && Array.isArray(data.news_letters) && data.news_letters.length > 0;

  // Return null if there's no content to display
  if (!hasBlogs && !hasPressReleases && !hasNewsLetters) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Media Updates</h2>
      <ul className="space-y-4">
        {/* Blog Posts */}
        {hasBlogs && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-teams-foreground">
              <Rss className="w-4 h-4 text-teams-accent" />
              <span className="font-medium">Blog Posts</span>
            </div>
            {data.blogs.map((blog, index) => (
              <MediaItem
                key={`blog-${index}`}
                title={blog.title}
                date={blog.date}
                link={blog.link}
                type="blog"
              />
            ))}
          </div>
        )}

        {/* Press Releases */}
        {hasPressReleases && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-teams-foreground">
              <FileText className="w-4 h-4 text-teams-accent" />
              <span className="font-medium">Press Releases</span>
            </div>
            {data.press_releases.map((press, index) => (
              <MediaItem
                key={`press-${index}`}
                title={press.title}
                date={press.date}
                link={press.link}
                type="press"
              />
            ))}
          </div>
        )}

        {/* Newsletters */}
        {hasNewsLetters && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-teams-foreground">
              <Mail className="w-4 h-4 text-teams-accent" />
              <span className="font-medium">Newsletters</span>
            </div>
            {data.news_letters.map((newsletter, index) => (
              <MediaItem
                key={`newsletter-${index}`}
                title={newsletter.title}
                date={newsletter.date}
                link={newsletter.link}
                type="newsletter"
              />
            ))}
          </div>
        )}
      </ul>
    </div>
  );
}

function MediaItem({ title, date, link, type }: MediaItemProps) {
  return (
    <li className="flex items-start pl-6">
      <div className="space-y-1 relative">
        <div className="absolute w-1.5 h-1.5 rounded-full bg-teams-accent -left-4 top-2" />
        <h3 className="text-sm text-teams-foreground font-medium">{title}</h3>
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