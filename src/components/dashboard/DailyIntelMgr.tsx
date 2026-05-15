import React from 'react';
import { 
  Zap, 
  Users, 
  Target, 
  AlertTriangle, 
  TrendingDown, 
  Settings, 
  BarChart, 
  Rocket, 
  ShieldAlert, 
  Brain,
  ChevronRight,
  Sparkles,
  Search,
  CheckCircle2,
  Lock,
  Compass,
  Cpu,
  Eye,
  LineChart,
  MessageSquare
} from 'lucide-react';
import { cn } from '@/lib/utils';
import '@/styles/daily-intel-mgr.css';

interface PriorityModuleProps {
  title: string;
  icon: React.ReactNode;
  items: string[];
}

const PriorityModule: React.FC<PriorityModuleProps> = ({ title, icon, items }) => (
  <div className="priority-card">
    <div className="priority-header">
      <div className="priority-title">
        <span className="text-teams-icon-DEFAULT">{icon}</span>
        {title}
      </div>
      <ChevronRight className="w-4 h-4 text-muted-foreground opacity-50" />
    </div>
    <div className="priority-content">
      {items.map((item, idx) => (
        <div key={idx} className="priority-item">
          <div className="item-bullet" />
          <div className="item-text">{item}</div>
        </div>
      ))}
    </div>
  </div>
);

interface IntelligenceSectionProps {
  title: string;
  items: string[];
}

const IntelligenceSection: React.FC<IntelligenceSectionProps> = ({ title, items }) => (
  <div className="intelligence-section">
    <div className="intelligence-section-title">{title}</div>
    {items.map((item, idx) => (
      <div key={idx} className="intelligence-card">
        {item}
      </div>
    ))}
  </div>
);

interface DailyIntelProps {
  deals?: any[];
  companies?: any[];
  contacts?: any[];
}

const DailyIntelMgr: React.FC<DailyIntelProps> = ({ deals = [], companies = [], contacts = [] }) => {
  // Use real data to augment synthetic data
  const dealsCount = deals.length;
  const highValueDeals = deals.filter(d => (d.amount || 0) > 100000).length;
  
  const syntheticData = {
    executiveNarrative: `Enterprise pipeline quality continues improving overall across ${dealsCount} active opportunities, driven by strong expansion momentum within healthcare and increasing executive engagement across ${highValueDeals} strategic accounts. Forecast confidence remains moderate due to elevated dependency on five late-stage banking opportunities representing 38% of committed revenue. Operational bottlenecks within legal and pricing approvals continue suppressing enterprise velocity, while mid-market pipeline generation weakened for the second consecutive week. AI analysis suggests healthcare expansion and executive alignment improvements represent the strongest near-term growth levers.`,
    priorities: [
      {
        title: "Revenue Priorities",
        icon: <Target className="w-4 h-4" />,
        items: [
          "Stabilize enterprise forecast in banking segment",
          "Increase pipeline generation in mid-market",
          "Accelerate healthcare expansion motion",
          "Reduce dependency on two strategic accounts"
        ]
      },
      {
        title: "Forecast Risk Areas",
        icon: <AlertTriangle className="w-4 h-4" />,
        items: [
          "Commit confidence weakening in West region",
          "Late-stage procurement delays impacting Q4 timing",
          "Forecast concentration risk elevated in Enterprise",
          "Close probability declining for manufacturing deals"
        ]
      },
      {
        title: "Pipeline Weaknesses",
        icon: <TrendingDown className="w-4 h-4" />,
        items: [
          "Top-of-funnel creation slowing in EMEA",
          "Proposal-stage bottlenecks increasing",
          "Pipeline coverage below target in Fintech",
          "Enterprise velocity declining for new logos"
        ]
      },
      {
        title: "Organizational Bottlenecks",
        icon: <Settings className="w-4 h-4" />,
        items: [
          "Legal review delays increasing cycle length",
          "Solutions engineering bandwidth constrained",
          "Pricing approvals slowing enterprise deals",
          "Security review capacity saturated"
        ]
      },
      {
        title: "Team Performance Signals",
        icon: <BarChart className="w-4 h-4" />,
        items: [
          "Top performers engage executives 40% earlier",
          "Discovery quality declining in mid-market",
          "Manager coaching frequency weakening",
          "Ramp time increasing for Q1 hires"
        ]
      },
      {
        title: "Growth Opportunities",
        icon: <Rocket className="w-4 h-4" />,
        items: [
          "Healthcare conversion rates accelerating",
          "Expansion opportunities increasing in Enterprise",
          "AI product demand strengthening in FS",
          "Manufacturing segment significantly underpenetrated"
        ]
      },
      {
        title: "Executive Intervention",
        icon: <ShieldAlert className="w-4 h-4" />,
        items: [
          "CEO alignment needed for Horizon Financial",
          "Strategic pricing approval for Apex Bank",
          "Renewal risk escalating with NorthStar Health",
          "Executive sponsor absent in Titan Manufacturing"
        ]
      },
      {
        title: "AI Strategic Recommendations",
        icon: <Brain className="w-4 h-4" />,
        items: [
          "Diversify pipeline to mitigate concentration risk",
          "Prioritize healthcare expansion resources",
          "Address legal approval friction immediately",
          "Double down on executive engagement coaching"
        ]
      }
    ],
    intelligence: [
      {
        title: "Revenue Intelligence",
        items: [
          "Expansion revenue becoming primary growth driver",
          "Enterprise concentration risk increasing (+12%)",
          "Mid-market velocity weakening in second month",
          "Late-stage pipeline quality improving consistently"
        ]
      },
      {
        title: "Forecast Intelligence",
        items: [
          "Forecast confidence weakened despite pipeline growth",
          "Commit reliability declining in Enterprise segment",
          "Forecast variability increasing week-over-week",
          "Procurement delays impacting close probability"
        ]
      },
      {
        title: "Organizational Intelligence",
        items: [
          "Top managers coach 2.5x more in early cycles",
          "Executive engagement correlates with 24% higher win rate",
          "Discovery quality declining across mid-market teams",
          "Ramp effectiveness weakening for new AE cohorts"
        ]
      },
      {
        title: "Market Intelligence",
        items: [
          "Healthcare demand accelerating post-regulatory shift",
          "Manufacturing budgets tightening due to supply costs",
          "AI modernization demand strengthening across all tiers",
          "Financial services procurement cycles extending by 14 days"
        ]
      },
      {
        title: "Operational Intelligence",
        items: [
          "Legal review delays adding 12 days to avg cycle",
          "Pricing approvals slowing enterprise momentum",
          "CRM hygiene degrading forecast quality in West",
          "Solutions engineering capacity constrained at 94%"
        ]
      },
      {
        title: "Competitive Intelligence",
        items: [
          "Competitor mentions increasing in banking accounts",
          "Pricing pressure rising in Enterprise segment",
          "Alternative vendor evaluations accelerating in Retail",
          "Implementation comparisons becoming more frequent"
        ]
      },
      {
        title: "Executive Effectiveness",
        items: [
          "Executive involvement increased win rates by 24%",
          "Strategic account reviews improving forecast confidence",
          "Pricing escalation approvals slowing overall velocity",
          "Leadership intervention most impactful during procurement"
        ]
      },
      {
        title: "AI Strategic Perspective",
        items: [
          "Pipeline quality improving while bottlenecks suppress gains",
          "Forecast concentration remains the largest vulnerability",
          "Healthcare momentum presents strongest growth leverage",
          "Organizational coaching effectiveness outweighs top-of-funnel"
        ]
      }
    ]
  };

  return (
    <div className="daily-intel-mgr-container">
      <div className="main-content scrollbar-none">
        <header className="executive-banner glass">
          <div className="banner-header">
            <Sparkles className="w-4 h-4" />
            <span>Executive AI Briefing</span>
          </div>
          <p className="banner-text">
            {syntheticData.executiveNarrative}
          </p>
        </header>

        <section className="priorities-grid">
          {syntheticData.priorities.map((priority, idx) => (
            <PriorityModule 
              key={idx}
              title={priority.title}
              icon={priority.icon}
              items={priority.items}
            />
          ))}
        </section>
      </div>

      <aside className="intelligence-sidebar scrollbar-none">
        <div className="sidebar-title">
          <Cpu className="w-5 h-5 text-teams-icon-DEFAULT" />
          <span>Executive Intelligence</span>
        </div>
        
        {syntheticData.intelligence.map((section, idx) => (
          <IntelligenceSection 
            key={idx}
            title={section.title}
            items={section.items}
          />
        ))}
      </aside>
    </div>
  );
};

export default DailyIntelMgr;
