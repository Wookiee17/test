import { useState, useEffect } from "react";

interface CardFeature {
  name?: string | null;
}

interface StoredCard {
  id?: string;
  name?: string | null;
  componentKey?: string | null;
  feature?: CardFeature | null;
  featureId?: string | null;
  isActive?: boolean;
}

/**
 * Reads the "askViviCards" localStorage cache and returns a helper that
 * checks whether a specific card (identified by its componentKey or name)
 * is enabled for a given feature.
 *
 * Behaviour:
 *  - If localStorage has never been populated (null) → fail-open (show all).
 *  - If loaded but no cards exist for the feature → fail-open (feature not
 *    configured, don't restrict anything).
 *  - If cards exist for the feature → only show cards present in the list.
 */
export function useFeatureCards(featureName: string): (nameOrKey: string) => boolean {
  const [featureCards, setFeatureCards] = useState<StoredCard[] | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("askViviCards");
    if (stored === null) {
      // Cards haven't been fetched yet — fail-open
      setFeatureCards(null);
      return;
    }
    try {
      const all: StoredCard[] = JSON.parse(stored);
      const forFeature = all.filter(
        (c) => c.feature?.name === featureName && c.isActive !== false
      );
      setFeatureCards(forFeature);
    } catch {
      setFeatureCards(null);
    }
  }, [featureName]);

  return (nameOrKey: string): boolean => {
    // Not loaded or feature not configured → show everything
    if (featureCards === null || featureCards.length === 0) return true;
    return featureCards.some(
      (c) => c.componentKey === nameOrKey || c.name === nameOrKey
    );
  };
}
