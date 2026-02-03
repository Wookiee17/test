import { Calendar, MoreHorizontal } from "lucide-react";
import { ContactData } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toTitleCase } from "@/lib/utils";
import CardActions from "@/components/ui/CardActions";

interface ContactEducationCardProps {
  data: ContactData;
}

export default function ContactEducationCard({
  data,
}: ContactEducationCardProps) {
  if (!data.education_list || data.education_list.length === 0) {
    return null;
  }

  const visibleEducation = data.education_list.slice(0, 5);
  const hasMore = data.education_list.length > 5;

  const EducationItem = ({ edu }: { edu: (typeof data.education_list)[0] }) => {
    const normalize = (v: unknown) => {
      if (v == null) return "";
      if (typeof v === "number") return v === 0 ? "" : String(v);
      if (typeof v === "string") return v.trim() === "" || v.trim() === "0" ? "" : v.trim();
      return "";
    };

    const fromVal = normalize(edu.from as unknown);
    const toVal = normalize(edu.to as unknown);
    const hasValidFrom = fromVal !== "";
    const hasValidTo = toVal !== "";

    let dateLabel = "";
    if (hasValidFrom) dateLabel += fromVal;
    if (hasValidTo || edu.is_current) {
      if (dateLabel) dateLabel += " - ";
      dateLabel += edu.is_current ? "" : toVal;
    }

    return (
      <div key={edu.id} className="border-l-2 border-teams-divider pl-3">
        <div className="flex items-center gap-2">
          {!!edu.logo && (
            <img
              src={edu.logo}
              alt=""
              className="w-6 h-6 rounded-sm object-contain bg-teams-card border border-teams-border flex-shrink-0"
            />
          )}
          <p className="text-xs font-medium">{toTitleCase(edu.school_name)}</p>
        </div>
        {edu.degree && (
          <p className="text-xs text-muted-foreground">{toTitleCase(edu.degree)}</p>
        )}
        <p className="text-xs text-muted-foreground">{toTitleCase(edu.study)}</p>
        {dateLabel && (
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {dateLabel}
          </p>
        )}
        {edu.domain && (
          <p className="text-xs text-muted-foreground mt-1">
            <strong>School Website:</strong>{" "}
            <a
              href={`https://${edu.domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-teams-link hover:underline"
            >
              {edu.domain}
            </a>
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Education
      </h2>
      <div className="space-y-4">
        {visibleEducation.map((edu) => (
          <EducationItem key={edu.id} edu={edu} />
        ))}
      </div>
      <div className="mt-4 flex justify-between items-center">
        <CardActions cardName="Education" />
        {hasMore && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-teams-link hover:text-teams-link-hover"
              >
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All ({data.education_list.length})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Education History</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <div className="space-y-4">
                  {data.education_list.map((edu) => (
                    <EducationItem key={edu.id} edu={edu} />
                  ))}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

