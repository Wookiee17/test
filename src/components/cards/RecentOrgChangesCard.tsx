import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { RecentOrgChange } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface RecentOrgChangesCardProps {
  changes: RecentOrgChange[];
  className?: string;
}

// Helper function to extract domain name from URL
const extractDomainName = (url: string): string => {
  try {
    const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`);
    return urlObj.hostname.replace('www.', '');
  } catch {
    return url;
  }
};

// Helper function to parse and format source string
const parseSourceString = (sourceStr: string): { text: string; url: string }[] => {
  if (!sourceStr) return [];

  // Extract all URLs/domains from the string
  const urlPattern = /(?:https?:\/\/)?(?:www\.)?([a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+)/g;
  const urls: { text: string; url: string }[] = [];
  let match;

  while ((match = urlPattern.exec(sourceStr)) !== null) {
    const domain = match[0];
    urls.push({
      text: extractDomainName(domain),
      url: domain.startsWith('http') ? domain : `https://${domain}`
    });
  }

  // If we found URLs, return them
  if (urls.length > 0) {
    return urls;
  }

  // Fallback: split by common separators if no URLs found
  const parts = sourceStr.split(/,|;/).map(s => s.trim()).filter(Boolean);

  return parts.map(part => {
    // Check if part is a URL
    if (part.startsWith('http://') || part.startsWith('https://') || part.includes('.com') || part.includes('.org') || part.includes('.net')) {
      return {
        text: extractDomainName(part),
        url: part.startsWith('http') ? part : `https://${part}`
      };
    }
    // Otherwise treat as text label
    return {
      text: part,
      url: ''
    };
  });
};

const OrgChangesList = ({
  changes,
}: {
  changes: RecentOrgChange[];
}) => (
  <div className="space-y-4">
    {changes.map((change, index) => (
      <div key={index} className="border-b border-teams-border pb-4 last:border-b-0">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="font-medium text-teams-foreground">
              {change?.change_type}
            </h4>
            <p className="text-xs text-muted-foreground">{change?.date}</p>
          </div>
        </div>
        {change?.details && (
          <TranslatableText text={change.details} className="mt-2 text-sm text-teams-foreground" />
        )}
        {change?.sales_impact && (
          <div className="mt-2 flex items-start gap-1">
            <span className="text-sm font-medium shrink-0">Sales Impact:</span>
            <TranslatableText text={change.sales_impact} className="text-xs text-teams-foreground" as="span" />
          </div>
        )}
        {change?.source && (
          <div className="mt-2">
            {(() => {
              const sources = parseSourceString(change.source);

              if (sources.length === 0) return null;

              // Filter out sources without URLs
              const validSources = sources.filter(s => s.url);

              if (validSources.length === 0) return null;

              if (validSources.length === 1) {
                const source = validSources[0];
                return (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-teams-link hover:underline"
                  >
                    Source: {source.text}
                  </a>
                );
              }

              // Multiple sources - display as list
              return (
                <div className="text-xs">
                  <p className="text-muted-foreground mb-1">Sources:</p>
                  <ul className="list-disc list-inside space-y-1">
                    {validSources.map((source, idx) => (
                      <li key={idx}>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-teams-link hover:underline"
                        >
                          {source.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    ))}
  </div>
);

export const RecentOrgChangesCard = ({
  changes,
  className,
}: RecentOrgChangesCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const INITIAL_DISPLAY_COUNT = 1;

  if (!changes?.length) return null;

  const hasMore = changes.length > INITIAL_DISPLAY_COUNT;
  const displayedChanges = isExpanded ? changes : changes.slice(0, INITIAL_DISPLAY_COUNT);

  return (
    <div className={`bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4 ${className ?? ''}`}>
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Recent Organizational Changes
      </h2>
      <OrgChangesList changes={displayedChanges} />
      <div className="mt-4 flex justify-between items-center">
        <CardActions cardName="Recent Organizational Changes" />
        {hasMore && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-sm text-teams-link hover:text-teams-link-hover transition-colors"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Show Less
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Show More ({changes.length - INITIAL_DISPLAY_COUNT} more)
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

