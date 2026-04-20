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

function parseFeatureCards(featureName: string): StoredCard[] | null {
  const stored = localStorage.getItem("askViviCards");
  if (stored === null) return null;
  try {
    const all: StoredCard[] = JSON.parse(stored);
    return all.filter(
      (c) => c.feature?.name === featureName && c.isActive !== false
    );
  } catch {
    return null;
  }
}

/**
 * Reads the "askViviCards" localStorage cache and returns a helper that
 * checks whether a specific card (identified by its componentKey or name)
 * is enabled for a given feature.
 *
 * Behaviour (fail-closed):
 *  - If localStorage has never been populated (null) → hide all cards.
 *  - If loaded but no cards exist for the feature → hide all cards.
 *  - If cards exist for the feature → only show cards present in the list.
 *
 * Reads synchronously on init to avoid a visible flash.
 */
export function useFeatureCards(featureName: string): (nameOrKey: string) => boolean {
  const [featureCards, setFeatureCards] = useState<StoredCard[] | null>(
    () => parseFeatureCards(featureName)
  );

  // Re-read if the localStorage value changes (e.g. AskVivi populates it after mount)
  useEffect(() => {
    setFeatureCards(parseFeatureCards(featureName));
  }, [featureName]);

  return (nameOrKey: string): boolean => {
    // No cards configured for this feature → hide
    if (featureCards === null || featureCards.length === 0) return false;
    return featureCards.some(
      (c) => c.componentKey === nameOrKey || c.name === nameOrKey
    );
  };
}
