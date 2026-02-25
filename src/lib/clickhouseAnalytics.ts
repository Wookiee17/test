import { v4 as uuidv4 } from 'uuid';
import { config } from '@/config/env';

interface AnalyticsEvent {
  eventName: string;
  eventCategory: string;
  pageUrl?: string;
  pageTitle?: string;
  sessionId?: string;
  properties?: string;
  deviceType?: string;
  screenWidth?: number;
  screenHeight?: number;
}

const BATCH_THRESHOLD = 20;
const FLUSH_INTERVAL_MS = 5000;
const MAX_QUEUE_CAPACITY = 1000;

class Analytics {
  private queue: AnalyticsEvent[] = [];
  private flushInterval: ReturnType<typeof setInterval> | null = null;
  private sessionId: string;
  private apiUrl: string;

  constructor(apiUrl: string) {
    this.apiUrl = apiUrl;
    this.sessionId = this.getOrCreateSessionId();
    this.startAutoFlush();
  }

  private getOrCreateSessionId(): string {
    if (typeof window === 'undefined') return '';
    let id = sessionStorage.getItem('analytics_session_id');
    if (!id) {
      id = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : uuidv4();
      sessionStorage.setItem('analytics_session_id', id);
    }
    return id;
  }

  private getDeviceInfo(): Partial<Pick<AnalyticsEvent, 'deviceType' | 'screenWidth' | 'screenHeight'>> {
    if (typeof window === 'undefined') return {};
    const ua = navigator.userAgent;
    return {
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      deviceType: /Mobile|Android/i.test(ua)
        ? 'mobile'
        : /Tablet|iPad/i.test(ua)
          ? 'tablet'
          : 'desktop',
    };
  }

  track(eventName: string, category: string, properties?: Record<string, unknown>) {
    const device = this.getDeviceInfo();
    this.queue.push({
      eventName,
      eventCategory: category,
      sessionId: this.sessionId,
      pageUrl: typeof window !== 'undefined' ? window.location.href : '',
      pageTitle: typeof document !== 'undefined' ? document.title : '',
      properties: JSON.stringify(properties || {}),
      ...device,
    });

    if (this.queue.length >= BATCH_THRESHOLD) {
      this.flush();
    }

    if (this.queue.length > MAX_QUEUE_CAPACITY) {
      this.queue.splice(0, this.queue.length - MAX_QUEUE_CAPACITY);
    }
  }

  pageView() {
    this.track('page_view', 'navigation');
  }

  featureUsed(feature: string, action: string, extra?: Record<string, unknown>) {
    this.track('feature_used', 'engagement', { feature, action, ...extra });
  }

  buttonClick(buttonId: string, context?: string) {
    this.track('button_click', 'interaction', { buttonId, context });
  }

  private async flush() {
    if (this.queue.length === 0) return;

    const events = [...this.queue];
    this.queue = [];

    const authToken = typeof window !== 'undefined'
      ? localStorage.getItem('authToken')
      : null;

    if (!authToken) {
      this.queue.unshift(...events);
      return;
    }

    try {
      await fetch(`${this.apiUrl}/api/ClickHouseAnalytics/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authToken': authToken,
        },
        body: JSON.stringify(events),
        keepalive: true,
      });
    } catch {
      this.queue.unshift(...events);
    }
  }

  private startAutoFlush() {
    if (typeof window === 'undefined') return;

    this.flushInterval = setInterval(() => this.flush(), FLUSH_INTERVAL_MS);

    window.addEventListener('beforeunload', () => this.flush());

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.flush();
    });
  }

  destroy() {
    if (this.flushInterval) clearInterval(this.flushInterval);
    this.flush();
  }
}

export const analytics: Analytics =
  typeof window !== 'undefined'
    ? new Analytics(config.apis.main)
    : ({
        track: () => {},
        pageView: () => {},
        featureUsed: () => {},
        buttonClick: () => {},
        destroy: () => {},
      } as unknown as Analytics);
