import React from "react";
import { Quote } from "lucide-react";
import { Testimonial } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface TestimonialsCardProps {
  data: {
    testimonials: Testimonial[];
  };
}

export default function TestimonialsCard({ data }: TestimonialsCardProps) {
  if (!data.testimonials?.length) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <Quote className="w-4 h-4 mr-2 text-teams-accent" />
        Customer Testimonials
      </h2>
      <div className="space-y-4">
        {data?.testimonials?.map((testimonial, index) => (
          <div key={index} className="border-l-2 border-teams-border pl-3 py-1">
            <div className="text-xs text-teams-foreground mb-2">
              <TranslatableText text={`"${testimonial.statement}"`} className="text-xs text-teams-foreground" />
            </div>
            {testimonial?.source && (
              <cite className="text-xs text-muted-foreground not-italic block">
                - {testimonial.source}
              </cite>
            )}
          </div>
        ))}
      </div>
      <CardActions cardName="Customer Testimonials" />
    </div>
  );
}
