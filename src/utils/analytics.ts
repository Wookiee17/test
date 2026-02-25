/**
 * Analytics utility stubs.
 * Microsoft Clarity and PostHog have been removed.
 * These functions are kept as no-ops so existing call-sites don't break.
 */

export function initAnalytics(): void {}

export function trackLoginPage(): void {}

export function trackVerifyPage(_hasEmail: boolean): void {}

export function trackOnboardingPage(_hasUserData: boolean): void {}

export function trackWelcomePage(): void {}

export function trackDashboardPage(_params: {
  initialMenu?: string;
  companyId?: string;
  contactId?: string;
  meetingId?: string;
}): void {}

export function trackAskViviPage(): void {}

export function trackPlaybooksPage(): void {}

export function trackBattleCardsPage(): void {}

export function trackEvent(_eventName: string, _properties?: Record<string, string | number | boolean | null | undefined>): void {}

export function identifyUser(_userId: string, _properties?: Record<string, string | number | boolean | null | undefined>): void {}

export function resetUser(): void {}

export function trackPageView(_url: string, _properties?: Record<string, string | number | boolean | null | undefined>): void {}

export function setDebugMode(_enable: boolean): void {}
