import React from "react";
import { Sparkles, GraduationCap, MapPin } from "lucide-react";
import { ContactData, Education, Place } from "@/types";
import CardActions from "@/components/ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

type Props = {
  data: ContactData;
};

export default function ContactFunFactsCard({ data }: Props) {
  const cityFacts = (data as ContactData & { fun_fact_city?: Record<string, string> })
    .fun_fact_city;
  const collegeFacts = (
    data as ContactData & { fun_fact_college?: Record<string, string> }
  ).fun_fact_college;

  const places: Place[] = data.place_list || [];
  const educations: Education[] = data.education_list || [];

  const hasCityFacts = !!cityFacts && Object.keys(cityFacts).length > 0;
  const hasCollegeFacts = !!collegeFacts && Object.keys(collegeFacts).length > 0;

  if (!hasCityFacts && !hasCollegeFacts) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <div className="flex items-center mb-3">
        <Sparkles className="h-5 w-5 text-teams-primary mr-2" />
        <h3 className="text-xs font-semibold">Fun facts</h3>
      </div>

      <div className="space-y-4">
        {hasCityFacts && (
          <div>
            <div className="flex items-center gap-2 mb-2 text-teams-foreground/90">
              <MapPin className="h-4 w-4 text-teams-muted" />
              <span className="font-medium">City</span>
            </div>
            <ul className="list-disc pl-5 space-y-2">
              {(places.length > 0 ? places.map(p => p.city).filter(Boolean) : Object.keys(cityFacts!)).map(
                (city) => {
                  const fact = cityFacts![city!];
                  if (!fact) return null;
                  return (
                    <li key={`city-${city}`} className="text-xs text-teams-foreground">
                      <span className="font-medium">{city}: </span>
                      <TranslatableText text={fact} className="text-xs text-teams-foreground" as="span" />
                    </li>
                  );
                }
              )}
            </ul>
          </div>
        )}

        {hasCollegeFacts && (
          <div>
            <div className="flex items-center gap-2 mb-2 text-teams-foreground/90">
              <GraduationCap className="h-4 w-4 text-teams-muted" />
              <span className="font-medium">College</span>
            </div>
            <ul className="list-disc pl-5 space-y-2">
              {(educations.length > 0
                ? educations.map(e => e.school_name).filter(Boolean)
                : Object.keys(collegeFacts!)
              ).map((school) => {
                const fact = collegeFacts![school!];
                if (!fact) return null;
                return (
                  <li key={`college-${school}`} className="text-xs text-teams-foreground">
                    <span className="font-medium">{school}: </span>
                    <TranslatableText text={fact} className="text-xs text-teams-foreground" as="span" />
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      <CardActions cardName="Fun Facts" />
    </div>
  );
}

