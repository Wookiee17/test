import React from "react";
import Field from "./Field";
import { ProductsAndIntellectualProperty } from "@/types";

interface ProductsCardProps {
  data: ProductsAndIntellectualProperty;
}

export default function ProductsCard({ data }: ProductsCardProps) {
  const hasData =
    data.pricing.length > 0 ||
    data.subscription.length > 0 ||
    data.product_types.length > 0 ||
    data.product_features.length > 0 ||
    data.usp_uvp ||
    data.product_roadmap;
  if (!hasData) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Products</h2>
      <Field label="Pricing" value={data.pricing.join(", ")} />
      <Field label="Subscription" value={data.subscription.join(", ")} />
      {data.product_types.length > 0 && (
        <div className="mb-2">
          <p className="text-sm text-teams-muted">Product Types</p>
          <ul className="list-disc pl-5">
            {data.product_types.map((product, index) => (
              <li key={index} className="text-base text-teams-foreground">
                {product.name}: {product.description}
              </li>
            ))}
          </ul>
        </div>
      )}
      {data.product_features.length > 0 && (
        <div className="mb-2">
          <p className="text-sm text-teams-muted">Features</p>
          <ul className="list-disc pl-5">
            {data.product_features.map((feature, index) => (
              <li key={index} className="text-base text-teams-foreground">{feature}</li>
            ))}
          </ul>
        </div>
      )}
      <Field label="USP/UVP" value={data.usp_uvp} />
      <Field label="Product Roadmap" value={data.product_roadmap} />
    </div>
  );
}