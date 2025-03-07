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
    <div className="bg-white p-4 rounded-lg shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center">
        <Quote className="w-5 h-5 mr-2" />
        Customer Testimonials
      </h2>
      <div className="space-y-4">
        {data.testimonials.map((testimonial, index) => (
          <div key={index} className="border-l-4 border-gray-200 pl-4">
            <blockquote className="italic text-gray-700 mb-2">
              "{testimonial.statement}"
            </blockquote>
            {testimonial.source && (
              <cite className="text-sm text-gray-600 not-italic">
                - {testimonial.source}
              </cite>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}