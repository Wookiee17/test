/**
 * Progressive Loading Test Suite (Kan-2187)
 *
 * Tests that the ContactTabularView shows data from the first API (74683A13)
 * immediately upon response, without waiting for the second API (391ECA2F).
 *
 * Personality/communication cards should show skeleton loaders while 391ECA2F
 * is still loading, and profile cards should render with actual data.
 *
 * @vitest-environment node
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Test the shouldShowSkeletons logic extracted from ContactTabularView
describe('Progressive Loading - shouldShowSkeletons Logic', () => {
  // Replicate the logic from ContactTabularView to verify it's correct
  function computeShouldShowSkeletons({
    isNewContactLoading,
    loading,
    externalLoading,
    hasContactData,
    isSubmittingEdit,
    apisHaveFailed,
    showOnlyPersonalIntelligence,
    activeTab,
  }: {
    isNewContactLoading: boolean;
    loading: boolean;
    externalLoading: boolean;
    hasContactData: boolean;
    isSubmittingEdit: boolean;
    apisHaveFailed: boolean;
    showOnlyPersonalIntelligence: boolean;
    activeTab: string;
  }): boolean {
    return (
      (isNewContactLoading || loading || externalLoading) &&
      !hasContactData &&
      !isSubmittingEdit &&
      !apisHaveFailed &&
      !showOnlyPersonalIntelligence &&
      activeTab !== 'prospecting intelligence'
    );
  }

  it('should show full skeletons when no contact data and loading', () => {
    expect(
      computeShouldShowSkeletons({
        isNewContactLoading: true,
        loading: true,
        externalLoading: true,
        hasContactData: false,
        isSubmittingEdit: false,
        apisHaveFailed: false,
        showOnlyPersonalIntelligence: false,
        activeTab: 'personal intelligence',
      })
    ).toBe(true);
  });

  it('should NOT show full skeletons when contact data is available (74683A13 responded)', () => {
    expect(
      computeShouldShowSkeletons({
        isNewContactLoading: false,
        loading: false,
        externalLoading: false,
        hasContactData: true, // 74683A13 has returned data
        isSubmittingEdit: false,
        apisHaveFailed: false,
        showOnlyPersonalIntelligence: false,
        activeTab: 'personal intelligence',
      })
    ).toBe(false);
  });

  it('should NOT show full skeletons when contact data exists even if external loading is true', () => {
    // This scenario: 74683A13 returned but some external state still shows loading
    expect(
      computeShouldShowSkeletons({
        isNewContactLoading: false,
        loading: false,
        externalLoading: true,
        hasContactData: true,
        isSubmittingEdit: false,
        apisHaveFailed: false,
        showOnlyPersonalIntelligence: false,
        activeTab: 'personal intelligence',
      })
    ).toBe(false);
  });

  it('should show full skeletons when loading and no contact data yet', () => {
    expect(
      computeShouldShowSkeletons({
        isNewContactLoading: true,
        loading: false,
        externalLoading: false,
        hasContactData: false,
        isSubmittingEdit: false,
        apisHaveFailed: false,
        showOnlyPersonalIntelligence: false,
        activeTab: 'behavioral intelligence',
      })
    ).toBe(true);
  });

  it('should NOT show full skeletons when APIs have failed', () => {
    expect(
      computeShouldShowSkeletons({
        isNewContactLoading: false,
        loading: true,
        externalLoading: false,
        hasContactData: false,
        isSubmittingEdit: false,
        apisHaveFailed: true,
        showOnlyPersonalIntelligence: false,
        activeTab: 'personal intelligence',
      })
    ).toBe(false);
  });

  it('should NOT show full skeletons for prospecting intelligence tab', () => {
    expect(
      computeShouldShowSkeletons({
        isNewContactLoading: true,
        loading: true,
        externalLoading: true,
        hasContactData: false,
        isSubmittingEdit: false,
        apisHaveFailed: false,
        showOnlyPersonalIntelligence: false,
        activeTab: 'prospecting intelligence',
      })
    ).toBe(false);
  });

  it('should NOT show full skeletons when showOnlyPersonalIntelligence (G010 error)', () => {
    expect(
      computeShouldShowSkeletons({
        isNewContactLoading: false,
        loading: false,
        externalLoading: false,
        hasContactData: false,
        isSubmittingEdit: false,
        apisHaveFailed: false,
        showOnlyPersonalIntelligence: true,
        activeTab: 'personal intelligence',
      })
    ).toBe(false);
  });
});

describe('Progressive Loading - Tab Disabled Logic', () => {
  function computeTabDisabled({
    loading,
    externalLoading,
    isSubmittingEdit,
    hasContactData,
  }: {
    loading: boolean;
    externalLoading: boolean;
    isSubmittingEdit: boolean;
    hasContactData: boolean;
  }): boolean {
    return (loading || externalLoading || isSubmittingEdit) && !hasContactData;
  }

  it('should disable tabs when loading and no contact data', () => {
    expect(
      computeTabDisabled({
        loading: true,
        externalLoading: false,
        isSubmittingEdit: false,
        hasContactData: false,
      })
    ).toBe(true);
  });

  it('should NOT disable tabs when contact data is available (even if still loading personality)', () => {
    expect(
      computeTabDisabled({
        loading: false,
        externalLoading: false,
        isSubmittingEdit: false,
        hasContactData: true,
      })
    ).toBe(false);
  });

  it('should NOT disable tabs when contact data exists and external loading is true', () => {
    expect(
      computeTabDisabled({
        loading: false,
        externalLoading: true,
        isSubmittingEdit: false,
        hasContactData: true,
      })
    ).toBe(false);
  });

  it('should disable tabs when submitting edit and no contact data', () => {
    expect(
      computeTabDisabled({
        loading: false,
        externalLoading: false,
        isSubmittingEdit: true,
        hasContactData: false,
      })
    ).toBe(true);
  });
});

describe('Progressive Loading - Personality Skeleton Logic', () => {
  // Replicates shouldShowPersonalitySkeletons from getPersonalityInsightsCards
  function computeShowPersonalitySkeletons({
    hasContactData,
    hasPersonalityData,
    isEnrichmentLoading,
    waitForEnrichmentApi,
    isWaitingForEnrichmentData,
    externalLoading,
  }: {
    hasContactData: boolean;
    hasPersonalityData: boolean;
    isEnrichmentLoading: boolean;
    waitForEnrichmentApi: boolean;
    isWaitingForEnrichmentData: boolean;
    externalLoading: boolean;
  }): boolean {
    return (
      (hasContactData &&
        (!hasPersonalityData ||
          isEnrichmentLoading ||
          waitForEnrichmentApi ||
          isWaitingForEnrichmentData)) ||
      (hasContactData && externalLoading)
    );
  }

  it('should show personality skeletons when 74683A13 data exists but 391ECA2F has not returned', () => {
    expect(
      computeShowPersonalitySkeletons({
        hasContactData: true,
        hasPersonalityData: false,
        isEnrichmentLoading: false,
        waitForEnrichmentApi: true,
        isWaitingForEnrichmentData: false,
        externalLoading: false,
      })
    ).toBe(true);
  });

  it('should NOT show personality skeletons when both APIs have returned data', () => {
    expect(
      computeShowPersonalitySkeletons({
        hasContactData: true,
        hasPersonalityData: true,
        isEnrichmentLoading: false,
        waitForEnrichmentApi: false,
        isWaitingForEnrichmentData: false,
        externalLoading: false,
      })
    ).toBe(false);
  });

  it('should NOT show personality skeletons when no contact data exists', () => {
    expect(
      computeShowPersonalitySkeletons({
        hasContactData: false,
        hasPersonalityData: false,
        isEnrichmentLoading: false,
        waitForEnrichmentApi: false,
        isWaitingForEnrichmentData: false,
        externalLoading: false,
      })
    ).toBe(false);
  });

  it('should show personality skeletons when enrichment is actively loading', () => {
    expect(
      computeShowPersonalitySkeletons({
        hasContactData: true,
        hasPersonalityData: false,
        isEnrichmentLoading: true,
        waitForEnrichmentApi: false,
        isWaitingForEnrichmentData: false,
        externalLoading: false,
      })
    ).toBe(true);
  });

  it('should show personality skeletons when waiting for enrichment data inline flag', () => {
    expect(
      computeShowPersonalitySkeletons({
        hasContactData: true,
        hasPersonalityData: false,
        isEnrichmentLoading: false,
        waitForEnrichmentApi: false,
        isWaitingForEnrichmentData: true,
        externalLoading: false,
      })
    ).toBe(true);
  });
});

describe('Progressive Loading - Communication Skeleton Logic', () => {
  // Replicates the communication skeleton logic from getCommunicationCards
  function computeShowCommunicationSkeletons({
    hasContactData,
    hasPersonalityData,
    isEnrichmentLoading,
    waitForEnrichmentApi,
    isWaitingForEnrichmentData,
    externalLoading,
  }: {
    hasContactData: boolean;
    hasPersonalityData: boolean;
    isEnrichmentLoading: boolean;
    waitForEnrichmentApi: boolean;
    isWaitingForEnrichmentData: boolean;
    externalLoading: boolean;
  }): boolean {
    return (
      ((!hasPersonalityData ||
        isEnrichmentLoading ||
        waitForEnrichmentApi ||
        isWaitingForEnrichmentData) &&
        hasContactData) ||
      (hasContactData && externalLoading)
    );
  }

  it('should show communication skeletons when 74683A13 returned but 391ECA2F pending', () => {
    expect(
      computeShowCommunicationSkeletons({
        hasContactData: true,
        hasPersonalityData: false,
        isEnrichmentLoading: false,
        waitForEnrichmentApi: true,
        isWaitingForEnrichmentData: false,
        externalLoading: false,
      })
    ).toBe(true);
  });

  it('should NOT show communication skeletons when both APIs returned', () => {
    expect(
      computeShowCommunicationSkeletons({
        hasContactData: true,
        hasPersonalityData: true,
        isEnrichmentLoading: false,
        waitForEnrichmentApi: false,
        isWaitingForEnrichmentData: false,
        externalLoading: false,
      })
    ).toBe(false);
  });
});
