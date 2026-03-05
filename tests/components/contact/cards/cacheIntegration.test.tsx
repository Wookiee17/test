import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the hook module
vi.mock("@/components/contact/hooks/useContactCardData", () => ({
  useContactCardData: vi.fn(() => ({
    data: null,
    isLoading: true,
    isCacheHit: false,
    isRefreshing: false,
    error: null,
    refresh: vi.fn(),
  })),
}));

// Mock utils to prevent import errors
vi.mock("@/lib/utils", () => ({
  API_BASE_URL: "http://localhost",
  GoLang_API_BASE_URL: "http://localhost",
  GoLang_Person_Url: "http://localhost",
  GoLang_Company_Url: "http://localhost",
  cn: (...args: unknown[]) => args.filter(Boolean).join(" "),
}));

// Mock UI components to avoid complex rendering
vi.mock("@/components/ui/CardActions", () => ({
  default: () => null,
}));

import { useContactCardData } from "@/components/contact/hooks/useContactCardData";

const mockUseContactCardData = vi.mocked(useContactCardData);

describe("Contact Card Cache Integration", () => {
  beforeEach(() => {
    mockUseContactCardData.mockClear();
  });

  it("ContactDMsCard calls hook with correct cardType 'dms'", async () => {
    mockUseContactCardData.mockReturnValue({
      data: [],
      isLoading: false,
      isCacheHit: false,
      isRefreshing: false,
      error: null,
      refresh: vi.fn(),
    });

    // Dynamic import to allow mocks to be set up first
    const { default: ContactDMsCard } = await import(
      "@/components/contact/cards/ContactDMsCard"
    );

    const { render } = await import("@testing-library/react");
    render(<ContactDMsCard contactId="c1" />);

    expect(mockUseContactCardData).toHaveBeenCalled();
    const callArgs = mockUseContactCardData.mock.calls[0][0];
    expect(callArgs.cardType).toBe("dms");
    expect(callArgs.contactId).toBe("c1");
  });

  it("ContactEventsCard calls hook with correct cardType 'events'", async () => {
    mockUseContactCardData.mockReturnValue({
      data: { events: [], totalCount: 0 },
      isLoading: false,
      isCacheHit: false,
      isRefreshing: false,
      error: null,
      refresh: vi.fn(),
    });

    const { default: ContactEventsCard } = await import(
      "@/components/contact/cards/ContactEventsCard"
    );

    const { render } = await import("@testing-library/react");
    render(<ContactEventsCard email="test@example.com" />);

    expect(mockUseContactCardData).toHaveBeenCalled();
    const callArgs = mockUseContactCardData.mock.calls[0][0];
    expect(callArgs.cardType).toBe("events");
    expect(callArgs.contactId).toBe("test@example.com");
  });

  it("EmailPersonalizationCard calls hook with contactId 'global' and cardType 'emailPersonalization'", async () => {
    mockUseContactCardData.mockReturnValue({
      data: [],
      isLoading: false,
      isCacheHit: false,
      isRefreshing: false,
      error: null,
      refresh: vi.fn(),
    });

    const { default: EmailPersonalizationCard } = await import(
      "@/components/contact/cards/EmailPersonalizationCard"
    );

    const { render } = await import("@testing-library/react");
    render(<EmailPersonalizationCard contactId="c1" />);

    expect(mockUseContactCardData).toHaveBeenCalled();
    const callArgs = mockUseContactCardData.mock.calls[0][0];
    expect(callArgs.cardType).toBe("emailPersonalization");
    expect(callArgs.contactId).toBe("global");
  });
});
