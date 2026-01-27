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

interface ContactWorkCardProps {
  data: ContactData;
}

export default function ContactWorkCard({ data }: ContactWorkCardProps) {
  if (!data.work_list || data.work_list.length === 0) {
    return null;
  }

  const visibleWork = data.work_list.slice(0, 5);
  const hasMore = data.work_list.length > 5;

  const WorkItem = ({ work }: { work: (typeof data.work_list)[0] }) => (
    <div className="border-l-2 border-teams-divider pl-3">
      <div className="flex items-center gap-2">
        {!!work.company_logo && (
          <img
            src={work.company_logo}
            alt=""
            className="w-6 h-6 rounded-sm object-contain bg-teams-card border border-teams-border flex-shrink-0"
          />
        )}
        <p className="text-xs font-medium">{toTitleCase(work.company_name)}</p>
      </div>
      <p className="text-xs text-muted-foreground">
        {toTitleCase(work.position || work.role)}
      </p>
      {work.employment_type && (
        <p className="text-xs text-muted-foreground">
          {toTitleCase(work.employment_type)}
        </p>
      )}
      {(work.from || work.to || work.is_current) && (
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {work.from || "Unknown"} -{" "}
          {work.is_current ? "Present" : work.to || "Unknown"}
        </p>
      )}
      {work.domain && (
        <p className="text-xs text-muted-foreground mt-1">
          <strong>Company Website:</strong>{" "}
          <a
            href={`https://${work.domain}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-teams-link hover:underline"
          >
            {work.domain}
          </a>
        </p>
      )}
    </div>
  );

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Work Experience
      </h2>
      <div className="space-y-4">
        {visibleWork.map((work) => (
          <WorkItem key={work.id} work={work} />
        ))}
      </div>
      <div className="mt-4 flex justify-between items-center">
        <CardActions cardName="Work Experience" />
        {hasMore && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-teams-link hover:text-teams-link-hover"
              >
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All ({data.work_list.length})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Work Experience History</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <div className="space-y-4">
                  {data.work_list.map((work) => (
                    <WorkItem key={work.id} work={work} />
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

