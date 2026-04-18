import { PersonalityInsightsApiResponse } from "@/types";
import CardActions from "@/components/ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface ContactInteractionTipsCardProps {
  data: PersonalityInsightsApiResponse["data"];
}

export default function ContactInteractionTipsCard({ data }: ContactInteractionTipsCardProps) {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">Interaction Tips</h2>
      <div className="space-y-4">
        {data.what_to_say.length > 0 && (
          <div>
            <h3 className="text-xs font-medium mb-2 text-green-500">What to Say</h3>
            <ul className="space-y-2">
              {data.what_to_say.map((tip, index) => (
                <li key={index} className="text-xs text-teams-foreground flex items-start gap-2">
                  <span className="text-green-500">{"\u2714"}</span>
                  <TranslatableText text={tip} className="text-xs text-teams-foreground" as="span" />
                </li>
              ))}
            </ul>
          </div>
        )}
        {data.what_to_avoid.length > 0 && (
          <div>
            <h3 className="text-xs font-medium mb-2 text-red-500">What not to say</h3>
            <ul className="space-y-2">
              {data.what_to_avoid.map((tip, index) => (
                <li key={index} className="text-xs text-teams-foreground flex items-start gap-2">
                  <span className="text-red-500">{"\u2717"}</span>
                  <TranslatableText text={tip} className="text-xs text-teams-foreground" as="span" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <CardActions cardName="Interaction Tips" />
    </div>
  );
}
