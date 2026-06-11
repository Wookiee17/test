import React, { Component, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import DashboardsLandingPage from "./DashboardsLandingPage";

// ---------------------------------------------------------------------------
// Error boundary — catches render errors inside individual dashboard components
// ---------------------------------------------------------------------------
interface ErrorBoundaryProps {
  children: ReactNode;
  onBack: () => void;
}
interface ErrorBoundaryState {
  hasError: boolean;
}

class DashboardErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <p className="text-red-400 text-sm mb-4">Something went wrong loading this dashboard.</p>
          <button
            onClick={this.props.onBack}
            className="text-xs text-indigo-400 hover:text-indigo-300 underline"
          >
            ← Back to Dashboards
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ---------------------------------------------------------------------------
// Dashboard registry labels — used to resolve breadcrumb display name
// ---------------------------------------------------------------------------
const LABELS: Record<string, string> = {
  "pipeline-forecast": "Pipeline & Forecast",
  "team-performance": "Team Performance",
  "forecast-commit": "Forecast & Commit",
  "cro-command-center": "CRO Command Center",
  "rep-command-center": "Rep Command Center",
  "deal-intel-leadership": "Deal Intel Leadership",
};

// ---------------------------------------------------------------------------
// Stub components — replaced when Amit-training components are merged in
// ---------------------------------------------------------------------------
const ComingSoon = ({ label }: { label: string }) => (
  <div className="flex-1 flex flex-col items-center justify-center text-gray-400 text-sm gap-2 p-8">
    <div className="text-white font-semibold text-base">{label}</div>
    <div>Coming soon</div>
  </div>
);

// Individual dashboard component switch
// When the real components are available (post Amit-training merge), replace
// the <ComingSoon> stubs with the actual imports.
const DashboardContent = ({ id, deals }: { id: string; deals: any[] }) => {
  switch (id) {
    case "pipeline-forecast":
      return <ComingSoon label="Pipeline & Forecast" />;
    case "team-performance":
      return <ComingSoon label="Team Performance" />;
    case "forecast-commit":
      return <ComingSoon label="Forecast & Commit" />;
    case "cro-command-center":
      return <ComingSoon label="CRO Command Center" />;
    case "rep-command-center":
      return <ComingSoon label="Rep Command Center" />;
    case "deal-intel-leadership":
      return <ComingSoon label="Deal Intel Leadership" />;
    default:
      return (
        <div className="flex-1 p-8 text-gray-400 text-sm">Dashboard not found.</div>
      );
  }
};

// ---------------------------------------------------------------------------
// DashboardsSection — top-level shell rendered by Dashboard.tsx
// ---------------------------------------------------------------------------
interface DashboardsSectionProps {
  selectedDashboard: string | null;
  onSelect: (id: string) => void;
  onBack: () => void;
  deals: any[];
}

export default function DashboardsSection({
  selectedDashboard,
  onSelect,
  onBack,
  deals,
}: DashboardsSectionProps) {
  if (!selectedDashboard) {
    return <DashboardsLandingPage onSelect={onSelect} />;
  }

  const label = LABELS[selectedDashboard] ?? selectedDashboard;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 px-6 pt-4 pb-2 text-xs shrink-0">
        <button
          onClick={onBack}
          className="text-gray-400 hover:text-white transition-colors cursor-pointer"
        >
          Dashboards
        </button>
        <ChevronRight size={12} className="text-gray-600" />
        <span className="text-white font-medium">{label}</span>
      </div>

      {/* Dashboard content */}
      <DashboardErrorBoundary onBack={onBack}>
        <DashboardContent id={selectedDashboard} deals={deals} />
      </DashboardErrorBoundary>
    </div>
  );
}
