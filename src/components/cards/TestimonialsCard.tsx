import React from "react";
import { Quote } from "lucide-react";
import { Testimonial } from "@/types";

interface TestimonialsCardProps {
  data: {
    testimonials: Testimonial[];
  };
}

export default function TestimonialsCard({ data }: TestimonialsCardProps) {
  if (!data.testimonials?.length) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center text-teams-foreground">
        <Quote className="w-5 h-5 mr-2" />
        Customer Testimonials
      </h2>
      <div className="space-y-4">
        {data.testimonials.map((testimonial, index) => (
          <div key={index} className="border-l-4 border-teams-border pl-4 text-teams-foreground">
            <blockquote className="italic mb-2">
              "{testimonial.statement}"
            </blockquote>
            {testimonial.source && (
              <cite className="text-sm text-teams-muted not-italic">
                - {testimonial.source}
              </cite>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}