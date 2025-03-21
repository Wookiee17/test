import React from "react";
import Field from "./Field";
import { ProductsAndIntellectualProperty } from "@/types";

interface ProductsCardProps {
  data: ProductsAndIntellectualProperty;
}

export default function ProductsCard({ data }: ProductsCardProps) {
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
      <div className="space-y-4">
        {data?.pricing?.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Pricing</h3>
            <p className="text-sm text-teams-foreground">{data?.pricing?.join(", ")}</p>
          </div>
        )}

        {data?.subscription?.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Subscription</h3>
            <p className="text-sm text-teams-foreground">{data?.subscription?.join(", ")}</p>
          </div>
        )}

        {data?.product_types?.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Product Types</h3>
            <div className="space-y-2">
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
            <ul className="list-disc pl-4 space-y-1">
              {data?.product_features?.map((feature, index) => (
                <li key={index} className="text-sm text-teams-foreground">{feature}</li>
              ))}
            </ul>
          </div>
        )}

        {data?.usp_uvp && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">USP/UVP</h3>
            <p className="text-sm text-teams-foreground">{data?.usp_uvp}</p>
          </div>
        )}

        {data?.product_roadmap && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Product Roadmap</h3>
            <p className="text-sm text-teams-foreground">{data?.product_roadmap}</p>
          </div>
        )}
      </div>
    </div>
  );
}