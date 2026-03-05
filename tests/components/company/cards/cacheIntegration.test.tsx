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
  GoLang_Stock_Url: "http://localhost",
  Person_enrichment_GoLang_API_BASE_URL: "http://localhost",
  cn: (...args: unknown[]) => args.filter(Boolean).join(" "),
}));

// Mock UI components to avoid complex rendering
vi.mock("@/components/ui/CardActions", () => ({
  default: () => null,
}));

vi.mock("@/components/ui/skeleton", () => ({
  Skeleton: () => null,
}));

vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ children }: { children: React.ReactNode }) => children,
  DialogContent: ({ children }: { children: React.ReactNode }) => children,
  DialogHeader: ({ children }: { children: React.ReactNode }) => children,
  DialogTitle: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock("@/components/ui/button", () => ({
  Button: () => null,
}));

vi.mock("@/components/ui/tabs", () => ({
  Tabs: ({ children }: { children: React.ReactNode }) => children,
  TabsContent: ({ children }: { children: React.ReactNode }) => children,
  TabsList: ({ children }: { children: React.ReactNode }) => children,
  TabsTrigger: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock("@/components/ui/use-toast", () => ({
  toast: vi.fn(),
}));

// Mock external libraries
vi.mock("react-router-dom", () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock("react-spinners", () => ({
  SyncLoader: () => null,
}));

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => children,
  BarChart: () => null,
  Bar: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
  Legend: () => null,
  PieChart: () => null,
  Pie: () => null,
  Cell: () => null,
  LineChart: () => null,
  Line: () => null,
  AreaChart: () => null,
  Area: () => null,
}));

vi.mock("@/utils/tracking", () => ({
  trackEvent: vi.fn(),
}));

// Mock modal/popup components
vi.mock("@/components/modals/MeetingsModal", () => ({
  default: () => null,
}));

vi.mock("@/components/meetings/MeetingDetailsPopup", () => ({
  MeetingDetailsPopup: () => null,
}));

import { useContactCardData } from "@/components/contact/hooks/useContactCardData";

const mockUseContactCardData = vi.mocked(useContactCardData);

describe("Company Card Cache Integration", () => {
  beforeEach(() => {
    mockUseContactCardData.mockClear();
  });

  it("BoardMembersCard calls hook with correct cardType 'boardMembers'", async () => {
    mockUseContactCardData.mockReturnValue({
      data: [],
      isLoading: false,
      isCacheHit: false,
      isRefreshing: false,
      error: null,
      refresh: vi.fn(),
    });

    const { BoardMembersCard } = await import(
      "@/components/cards/BoardMembersCard"
    );

    const { render } = await import("@testing-library/react");
    render(<BoardMembersCard domain="example.com" />);

    expect(mockUseContactCardData).toHaveBeenCalled();
    const callArgs = mockUseContactCardData.mock.calls[0][0];
    expect(callArgs.cardType).toBe("boardMembers");
    expect(callArgs.contactId).toBe("example.com");
  });

  it("InvestorsCard calls hook with correct cardType 'investors'", async () => {
    mockUseContactCardData.mockReturnValue({
      data: [],
      isLoading: false,
      isCacheHit: false,
      isRefreshing: false,
      error: null,
      refresh: vi.fn(),
    });

    const { InvestorsCard } = await import(
      "@/components/cards/InvestorsCard"
    );

    const { render } = await import("@testing-library/react");
    render(<InvestorsCard domain="example.com" />);

    expect(mockUseContactCardData).toHaveBeenCalled();
    const callArgs = mockUseContactCardData.mock.calls[0][0];
    expect(callArgs.cardType).toBe("investors");
    expect(callArgs.contactId).toBe("example.com");
  });

  it("OrgChartCard calls hook with correct cardType 'orgChart'", async () => {
    mockUseContactCardData.mockReturnValue({
      data: [],
      isLoading: false,
      isCacheHit: false,
      isRefreshing: false,
      error: null,
      refresh: vi.fn(),
    });

    const { default: OrgChartCard } = await import(
      "@/components/cards/OrgChartCard"
    );

    const { render } = await import("@testing-library/react");
    render(<OrgChartCard domain="example.com" />);

    expect(mockUseContactCardData).toHaveBeenCalled();
    const callArgs = mockUseContactCardData.mock.calls[0][0];
    expect(callArgs.cardType).toBe("orgChart");
    expect(callArgs.contactId).toBe("example.com");
  });

  it("PastMeetingsCard calls hook with correct cardType 'companyPastMeetings'", async () => {
    mockUseContactCardData.mockReturnValue({
      data: { meetings: [], totalEvents: 0, hasMore: false },
      isLoading: false,
      isCacheHit: false,
      isRefreshing: false,
      error: null,
      refresh: vi.fn(),
    });

    const { default: PastMeetingsCard } = await import(
      "@/components/cards/PastMeetingsCard"
    );

    const { render } = await import("@testing-library/react");
    render(<PastMeetingsCard domain="example.com" />);

    expect(mockUseContactCardData).toHaveBeenCalled();
    const callArgs = mockUseContactCardData.mock.calls[0][0];
    expect(callArgs.cardType).toBe("companyPastMeetings");
    expect(callArgs.contactId).toBe("example.com");
  });

  it("CompanyInsightsTab calls hook with linkedinUrl as contactId and cardType 'companyInsights'", async () => {
    mockUseContactCardData.mockReturnValue({
      data: null,
      isLoading: false,
      isCacheHit: false,
      isRefreshing: false,
      error: null,
      refresh: vi.fn(),
    });

    const { default: CompanyInsightsTab } = await import(
      "@/components/company/CompanyInsightsTab"
    );

    const { render } = await import("@testing-library/react");
    render(<CompanyInsightsTab linkedinUrl="https://linkedin.com/company/example" />);

    expect(mockUseContactCardData).toHaveBeenCalled();
    const callArgs = mockUseContactCardData.mock.calls[0][0];
    expect(callArgs.cardType).toBe("companyInsights");
    expect(callArgs.contactId).toBe("https://linkedin.com/company/example");
  });

  it("CompanyEmailsCard calls hook with correct cardType 'companyEmails'", async () => {
    mockUseContactCardData.mockReturnValue({
      data: { emails: [], hasMore: false },
      isLoading: false,
      isCacheHit: false,
      isRefreshing: false,
      error: null,
      refresh: vi.fn(),
    });

    const { default: CompanyEmailsCard } = await import(
      "@/components/cards/CompanyEmailsCard"
    );

    const { render } = await import("@testing-library/react");
    render(<CompanyEmailsCard domain="example.com" />);

    expect(mockUseContactCardData).toHaveBeenCalled();
    const callArgs = mockUseContactCardData.mock.calls[0][0];
    expect(callArgs.cardType).toBe("companyEmails");
    expect(callArgs.contactId).toBe("example.com");
  });

  it("CompanyMeetingsTab calls hook with domain as contactId and cardType 'companyMeetings'", async () => {
    mockUseContactCardData.mockReturnValue({
      data: { meetings: [], totalEvents: 0, hasMore: false },
      isLoading: false,
      isCacheHit: false,
      isRefreshing: false,
      error: null,
      refresh: vi.fn(),
    });

    const { default: CompanyMeetingsTab } = await import(
      "@/components/company/CompanyMeetingsTab"
    );

    const { render } = await import("@testing-library/react");
    render(<CompanyMeetingsTab domain="example.com" />);

    expect(mockUseContactCardData).toHaveBeenCalled();
    const callArgs = mockUseContactCardData.mock.calls[0][0];
    expect(callArgs.cardType).toBe("companyMeetings");
    expect(callArgs.contactId).toBe("example.com");
  });

  it("CompanyMeetingsTab uses emailId as contactId when domain is null", async () => {
    mockUseContactCardData.mockReturnValue({
      data: { meetings: [], totalEvents: 0, hasMore: false },
      isLoading: false,
      isCacheHit: false,
      isRefreshing: false,
      error: null,
      refresh: vi.fn(),
    });

    const { default: CompanyMeetingsTab } = await import(
      "@/components/company/CompanyMeetingsTab"
    );

    const { render } = await import("@testing-library/react");
    render(<CompanyMeetingsTab domain={null} emailId="user@example.com" />);

    expect(mockUseContactCardData).toHaveBeenCalled();
    const callArgs = mockUseContactCardData.mock.calls[0][0];
    expect(callArgs.cardType).toBe("companyMeetings");
    expect(callArgs.contactId).toBe("user@example.com");
  });
});
