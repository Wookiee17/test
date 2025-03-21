import { ReputationAnalysis } from "@/types";

interface ReputationAnalysisCardProps {
  data: ReputationAnalysis;
}

export const ReputationAnalysisCard = ({
  data,
}: ReputationAnalysisCardProps) => {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">
        Reputation Analysis
      </h2>
      <div className="space-y-4">
        {data.google_reviews.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-teams-foreground mb-2">
              Google Reviews
            </h3>
            <div className="space-y-2">
              {data.google_reviews.map((review, index) => (
                <div key={index} className="text-sm">
                  <p className="text-teams-foreground">{review?.review}</p>
                  {review?.url && (
                    <a
                      href={review?.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-teams-accent  underline mt-1 block"
                    >
                      View Source
                    </a>
                  )}
                </div>
              ))}
            </div>{" "}
          </div>
        )}

        {data.analyst_ratings && (
          <div>
            <h3 className="text-sm font-medium text-teams-foreground mb-2">
              Analyst Ratings
            </h3>
            <p className="text-sm text-teams-foreground">
              {data?.analyst_ratings}
            </p>
          </div>
        )}

        {data?.forecasts && (
          <div>
            <h3 className="text-sm font-medium text-teams-foreground mb-2">
              Forecasts
            </h3>
            <p className="text-sm text-teams-foreground">{data.forecasts}</p>
          </div>
        )}
      </div>
    </div>
  );
};
