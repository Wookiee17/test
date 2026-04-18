import { ReputationAnalysis } from "@/types";
import { Star, MessageSquare, Building2, Globe2 } from "lucide-react";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface ReputationAnalysisCardProps {
  data: ReputationAnalysis;
}

interface ReviewSectionProps {
  title: string;
  icon: JSX.Element;
  reviews: Array<{ review?: string; url?: string; }>;
}

const ReviewSection = ({ title, icon, reviews }: ReviewSectionProps) => {
  if (!reviews || reviews.length === 0) return null;

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <h3 className="text-xs font-medium text-teams-foreground">{title}</h3>
      </div>
      <div className="space-y-2 pl-6">
        {reviews.map((review, index) => (
          <div key={index} className="text-xs bg-teams-hover p-2 rounded-md">
            <TranslatableText text={review?.review} className="text-teams-foreground mb-1" />
            {review?.url && (
              <a
                href={review?.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-teams-accent hover:underline"
              >
                View Review
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const ReputationAnalysisCard = ({
  data,
}: ReputationAnalysisCardProps) => {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-4 text-teams-foreground">
        Reputation Analysis
      </h2>
      <div className="space-y-6">
        <ReviewSection
          title="Google Reviews"
          icon={<Globe2 className="w-4 h-4 text-teams-accent" />}
          reviews={data.google_reviews}
        />
        <ReviewSection
          title="Glassdoor Reviews"
          icon={<Building2 className="w-4 h-4 text-teams-accent" />}
          reviews={data.glassdoor_reviews}
        />
        <ReviewSection
          title="G2 Reviews"
          icon={<Star className="w-4 h-4 text-teams-accent" />}
          reviews={data.g2_reviews}
        />
        {data.analyst_ratings && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-4 h-4 text-teams-accent" />
              <h3 className="text-xs font-medium text-teams-foreground">Analyst Ratings</h3>
            </div>
            <div className="pl-6"><TranslatableText text={data.analyst_ratings} className="text-xs text-teams-foreground" /></div>
          </div>
        )}
        {data.forecasts && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-4 h-4 text-teams-accent" />
              <h3 className="text-xs font-medium text-teams-foreground">Forecasts</h3>
            </div>
            <div className="pl-6"><TranslatableText text={data.forecasts} className="text-xs text-teams-foreground" /></div>
          </div>
        )}
      </div>
      <CardActions cardName="Reputation Analysis" />
    </div>
  );
};

