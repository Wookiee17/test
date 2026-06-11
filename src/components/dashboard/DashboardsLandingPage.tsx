import {
  TrendingUp,
  BarChart2,
  Target,
  ShieldCheck,
  UserRound,
  Briefcase,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardDefinition {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

const DASHBOARD_REGISTRY: DashboardDefinition[] = [
  {
    id: "pipeline-forecast",
    label: "Pipeline & Forecast",
    description: "Track opportunities, configure stages, and evaluate quota attainment.",
    icon: TrendingUp,
  },
  {
    id: "team-performance",
    label: "Team Performance",
    description: "Monitor rep activity, deal velocity, and team-wide KPIs.",
    icon: BarChart2,
  },
  {
    id: "forecast-commit",
    label: "Forecast & Commit",
    description: "Review forecast submissions and commit numbers by period.",
    icon: Target,
  },
  {
    id: "cro-command-center",
    label: "CRO Command Center",
    description: "Executive-level revenue health, pipeline coverage, and risk signals.",
    icon: ShieldCheck,
  },
  {
    id: "rep-command-center",
    label: "Rep Command Center",
    description: "Individual rep scorecard, pipeline, and coaching insights.",
    icon: UserRound,
  },
  {
    id: "deal-intel-leadership",
    label: "Deal Intel Leadership",
    description: "Cross-deal intelligence view for leadership teams.",
    icon: Briefcase,
  },
];

interface DashboardsLandingPageProps {
  onSelect: (id: string) => void;
}

export default function DashboardsLandingPage({ onSelect }: DashboardsLandingPageProps) {
  if (DASHBOARD_REGISTRY.length === 0) {
    return (
      <div className="flex-1 p-8 bg-[#0d121f] text-gray-400 text-sm">
        No dashboards available.
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-[#0d121f] p-6">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white tracking-wide">Dashboards</h2>
        <p className="text-xs text-gray-400 mt-1">Select a dashboard to view.</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {DASHBOARD_REGISTRY.map((entry) => {
          const Icon = entry.icon;
          return (
            <div
              key={entry.id}
              onClick={() => onSelect(entry.id)}
              className={cn(
                "bg-teams-card border border-teams-divider rounded-xl p-6",
                "cursor-pointer hover:bg-teams-hover transition-colors"
              )}
            >
              <Icon size={32} className="text-indigo-400 mb-3" />
              <div className="text-sm font-semibold text-white mb-1">{entry.label}</div>
              <div className="text-xs text-gray-400 leading-relaxed">{entry.description}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
