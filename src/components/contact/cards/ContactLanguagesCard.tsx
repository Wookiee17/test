import { Languages } from "lucide-react";
import { ContactData } from "@/types";
import CardActions from "@/components/ui/CardActions";

interface ContactLanguagesCardProps {
  data: ContactData;
}

export default function ContactLanguagesCard({ data }: ContactLanguagesCardProps) {
  if (!data.languages || data.languages.length === 0) {
    return null;
  }

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">Languages</h2>
      <div className="flex flex-wrap gap-2">
          {data.languages.map((lang, index) => (
            <span
              key={index}
              className="bg-teams-hover px-2 py-1 rounded text-xs"
            >
              {lang}
            </span>
          ))}
        </div>
      <CardActions cardName="Languages" />
    </div>
  );
}

