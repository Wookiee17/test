import React, { useEffect, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Products } from "@/types";
import CardActions from "../ui/CardActions";
import { TranslatableText } from "@/components/common/TranslatableText";

interface ProductsCardProps {
  data: Products;
}

const ProductsContent = ({
  data,
  truncate = false,
}: {
  data: Products;
  truncate?: boolean;
}) => (
  <div className="space-y-4">
    {data?.product_types?.length > 0 && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">Product Types</h3>
        <div className={`space-y-2 ${truncate ? "line-clamp-4" : ""}`}>
          {data?.product_types?.map((product, index) => (
            <div key={index} className="text-xs text-teams-foreground">
              <span className="font-medium">{product.name}:</span>{" "}
              <TranslatableText as="span" text={product.description} className="text-xs text-teams-foreground" />
            </div>
          ))}
        </div>
      </div>
    )}

    {data?.product_features?.length > 0 && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">Features</h3>
        <ul
          className={`list-disc pl-4 space-y-1 ${
            truncate ? "line-clamp-4" : ""
          }`}
        >
          {data?.product_features?.map((feature, index) => (
            <li key={index} className="text-xs text-teams-foreground">
              <TranslatableText as="span" text={feature} className="text-xs text-teams-foreground" />
            </li>
          ))}
        </ul>
      </div>
    )}

    {data?.usp_uvp && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">USP/UVP</h3>
        <TranslatableText
          text={data?.usp_uvp}
          className={`text-sm text-teams-foreground ${
            truncate ? "line-clamp-2" : ""
          }`}
        />
      </div>
    )}

    {data?.product_roadmap?.length > 0 && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">Product Roadmap</h3>
        <ul
          className={`list-disc pl-4 space-y-1 ${
            truncate ? "line-clamp-3" : ""
          }`}
        >
          {data?.product_roadmap?.map((item, index) => (
            <li key={index} className="text-xs text-teams-foreground">
              <TranslatableText as="span" text={item} className="text-xs text-teams-foreground" />
            </li>
          ))}
        </ul>
      </div>
    )}

    {data?.target_audience?.length > 0 && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">Target Audience</h3>
        <ul
          className={`list-disc pl-4 space-y-1 ${
            truncate ? "line-clamp-3" : ""
          }`}
        >
          {data?.target_audience?.map((item, index) => (
            <li key={index} className="text-xs text-teams-foreground">
              <TranslatableText as="span" text={item} className="text-xs text-teams-foreground" />
            </li>
          ))}
        </ul>
      </div>
    )}

    {data?.competitive_edge?.length > 0 && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">Competitive Edge</h3>
        <ul
          className={`list-disc pl-4 space-y-1 ${
            truncate ? "line-clamp-3" : ""
          }`}
        >
          {data?.competitive_edge?.map((item, index) => (
            <li key={index} className="text-xs text-teams-foreground">
              <TranslatableText as="span" text={item} className="text-xs text-teams-foreground" />
            </li>
          ))}
        </ul>
      </div>
    )}

    {data?.roi_metrics?.length > 0 && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">ROI Metrics</h3>
        <ul
          className={`list-disc pl-4 space-y-1 ${
            truncate ? "line-clamp-3" : ""
          }`}
        >
          {data?.roi_metrics?.map((item, index) => (
            <li key={index} className="text-xs text-teams-foreground">
              <TranslatableText as="span" text={item} className="text-xs text-teams-foreground" />
            </li>
          ))}
        </ul>
      </div>
    )}

    {data?.integration_options?.length > 0 && (
      <div>
        <h3 className="text-sm text-muted-foreground mb-1">
          Integration Options
        </h3>
        <ul
          className={`list-disc pl-4 space-y-1 ${
            truncate ? "line-clamp-3" : ""
          }`}
        >
          {data?.integration_options?.map((item, index) => (
            <li key={index} className="text-xs text-teams-foreground">
              <TranslatableText as="span" text={item} className="text-xs text-teams-foreground" />
            </li>
          ))}
        </ul>
      </div>
    )}
  </div>
);

export default function ProductsCard({ data }: ProductsCardProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    const checkHeight = () => {
      if (contentRef.current) {
        setShowMore(contentRef.current.offsetHeight > 450);
      }
    };

    checkHeight();
    window.addEventListener("resize", checkHeight);
    return () => window.removeEventListener("resize", checkHeight);
  }, [data]);

  const hasData =
    data?.product_types?.length > 0 ||
    data?.product_features?.length > 0 ||
    data?.usp_uvp ||
    data?.product_roadmap?.length > 0 ||
    data?.target_audience?.length > 0 ||
    data?.competitive_edge?.length > 0 ||
    data?.roi_metrics?.length > 0 ||
    data?.integration_options?.length > 0;
  if (!hasData) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Products
      </h2>
      <div
        ref={contentRef}
        className={`${
          showMore
            ? "max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent"
            : ""
        }`}
      >
        <ProductsContent data={data} truncate={showMore} />
      </div>
      <div className="mt-4 flex justify-between items-center">
        <CardActions cardName="Products" />
        {showMore && (
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-teams-link hover:text-teams-link-hover"
              >
                <MoreHorizontal className="w-4 h-4 mr-1" />
                Show All
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Product Details</DialogTitle>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto pr-2">
                <ProductsContent data={data} />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

