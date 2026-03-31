import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface NotFoundStateProps {
  entityType: "Contact" | "Company" | "Deal" | "Meeting";
  onReturnHome?: () => void;
  onViewList?: () => void;
}

const entityDisplayNames: Record<string, { singular: string; plural: string; route: string }> = {
  Contact: { singular: "Contact", plural: "Contacts", route: "/c/" },
  Company: { singular: "Company", plural: "Companies", route: "/a/" },
  Deal: { singular: "Deal", plural: "Deals", route: "/d/" },
  Meeting: { singular: "Meeting", plural: "Meetings", route: "/m/" },
};

export const NotFoundState: React.FC<NotFoundStateProps> = ({
  entityType,
  onReturnHome,
  onViewList,
}) => {
  const navigate = useNavigate();
  const display = entityDisplayNames[entityType];

  const handleReturnHome = () => {
    if (onReturnHome) {
      onReturnHome();
    } else {
      navigate("/");
    }
  };

  const handleViewList = () => {
    if (onViewList) {
      onViewList();
    } else {
      navigate(display.route);
    }
  };

  return (
    <div
      className={cn(
        "flex items-center justify-center min-h-screen",
        "bg-gradient-to-b from-slate-50 to-slate-100"
      )}
      role="main"
      aria-label={`${entityType} not found`}
    >
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-slate-100 rounded-full">
              <Search className="w-6 h-6 text-slate-600" aria-hidden="true" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900">
            No data found for {display.singular}
          </CardTitle>
          <CardDescription className="mt-2 text-slate-600">
            The {display.singular.toLowerCase()} you're looking for doesn't exist or may have been deleted.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm text-slate-500 text-center">
            Try viewing all {display.plural.toLowerCase()} or returning to the home page.
          </p>

          <div className="flex flex-col gap-3 pt-4">
            <Button
              onClick={handleViewList}
              variant="default"
              className="w-full"
              aria-label={`View all ${display.plural.toLowerCase()}`}
            >
              View all {display.plural}
            </Button>
            <Button
              onClick={handleReturnHome}
              variant="outline"
              className="w-full"
              aria-label="Return to home page"
            >
              Return to Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NotFoundState;
