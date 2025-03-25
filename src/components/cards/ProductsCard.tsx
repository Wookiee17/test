import React, { useEffect, useRef, useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ProductsAndIntellectualProperty } from "@/types";

interface ProductsCardProps {
  data: ProductsAndIntellectualProperty;
}

const ProductsContent = ({ data, truncate = false }: { data: ProductsAndIntellectualProperty, truncate?: boolean }) => (
  <div className="space-y-4">
    {data?.pricing?.length > 0 && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Pricing</h3>
        <p className={`text-sm text-teams-foreground ${truncate ? 'line-clamp-2' : ''}`}>
          {data?.pricing?.join(", ")}
        </p>
      </div>
    )}

    {data?.subscription?.length > 0 && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Subscription</h3>
        <p className={`text-sm text-teams-foreground ${truncate ? 'line-clamp-2' : ''}`}>
          {data?.subscription?.join(", ")}
        </p>
      </div>
    )}

    {data?.product_types?.length > 0 && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Product Types</h3>
        <div className={`space-y-2 ${truncate ? 'line-clamp-4' : ''}`}>
          {data?.product_types?.map((product, index) => (
            <div key={index} className="text-sm text-teams-foreground">
              <span className="font-medium">{product.name}:</span> {product.description}
            </div>
          ))}
        </div>
      </div>
    )}

    {data?.product_features?.length > 0 && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Features</h3>
        <ul className={`list-disc pl-4 space-y-1 ${truncate ? 'line-clamp-4' : ''}`}>
          {data?.product_features?.map((feature, index) => (
            <li key={index} className="text-sm text-teams-foreground">{feature}</li>
          ))}
        </ul>
      </div>
    )}

    {data?.usp_uvp && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">USP/UVP</h3>
        <p className={`text-sm text-teams-foreground ${truncate ? 'line-clamp-2' : ''}`}>
          {data?.usp_uvp}
        </p>
      </div>
    )}

    {data?.product_roadmap && (
      <div>
        <h3 className="text-xs text-muted-foreground mb-1">Product Roadmap</h3>
        <p className={`text-sm text-teams-foreground ${truncate ? 'line-clamp-2' : ''}`}>
          {data?.product_roadmap}
        </p>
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
    window.addEventListener('resize', checkHeight);
    return () => window.removeEventListener('resize', checkHeight);
  }, [data]);

  const hasData =
    data?.pricing?.length > 0 ||
    data?.subscription?.length > 0 ||
    data?.product_types?.length > 0 ||
    data?.product_features?.length > 0 ||
    data?.usp_uvp ||
    data?.product_roadmap;
  if (!hasData) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Products</h2>
      <div ref={contentRef} className={`${showMore ? 'max-h-[450px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-teams-scrollbar scrollbar-track-transparent' : ''}`}>
        <ProductsContent data={data} truncate={showMore} />
      </div>
      {showMore && (
        <div className="mt-4 flex justify-end">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-teams-link hover:text-teams-link-hover">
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
        </div>
      )}
    </div>
  );
}