import React from 'react';
import { 
  Zap, 
  Users, 
  Target, 
  AlertTriangle, 
  TrendingUp, 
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
  MessageSquare,
  Flame,
  ArrowUpRight,
  ArrowDownRight,
  Timer,
  Network
} from 'lucide-react';
import { cn } from '@/lib/utils';
import '@/styles/daily-intel-rep.css';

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

const DailyIntelRep: React.FC<DailyIntelProps> = ({ deals = [], companies = [], contacts = [] }) => {
  // Use real data to augment synthetic data
  const dealsCount = deals.length;
  const atRiskCount = deals.filter(d => d.status === 'at-risk' || d.healthScore < 50).length;

  const syntheticData = {
    executiveNarrative: `Your enterprise pipeline of ${dealsCount} deals remains healthy overall, though risk concentration continues increasing around ${atRiskCount || 2} late-stage financial services opportunities representing 41% of your quarterly forecast. Horizon Financial shows accelerating executive engagement and strong proposal interaction, while Apex Bank momentum weakened following delayed procurement response. AI analysis suggests reallocating focus toward healthcare expansion opportunities where buying urgency and stakeholder participation continue strengthening.`,
    priorities: [
      {
        title: "Top Strategic Priorities",
        icon: <Target className="w-4 h-4" />,
        items: [
          "Secure CFO alignment for Horizon Financial",
          "Resolve procurement stall at Apex Bank",
          "Prioritize healthcare expansion opportunities",
          "Re-engage executive stakeholders in Titan Manufacturing"
        ]
      },
      {
        title: "Deals Requiring Immediate Attention",
        icon: <AlertTriangle className="w-4 h-4" />,
        items: [
          "Apex Bank inactive for 9 days",
          "Proposal engagement declining at NorthStar Health",
          "Champion responsiveness weakening in Global Logistics",
          "Security review stalled for CyberDyne Systems"
        ]
      },
      {
        title: "Momentum Shifts",
        icon: <Flame className="w-4 h-4" />,
        items: [
          "Proposal views increased 44% (Horizon Financial)",
          "Executive attendance rising (+30% WoW)",
          "Customer urgency strengthening in Healthcare segment",
          "Meeting frequency declining after pricing review"
        ]
      },
      {
        title: "Revenue At Risk",
        icon: <ShieldAlert className="w-4 h-4" />,
        items: [
          "41% of forecast tied to two strategic accounts",
          "Late-stage banking opportunities slowing",
          "Executive engagement missing in commit pipeline",
          "Renewal risk increasing for legacy contracts"
        ]
      },
      {
        title: "Opportunity Expansion Signals",
        icon: <ArrowUpRight className="w-4 h-4" />,
        items: [
          "New department entered discussions (Titan)",
          "Implementation scope expanding (+150k ARR potential)",
          "Hiring growth detected in target accounts",
          "Executive interest increasing in AI products"
        ]
      },
      {
        title: "Blockers & Bottlenecks",
        icon: <Timer className="w-4 h-4" />,
        items: [
          "Legal review delayed by 14 days",
          "Pricing approval pending for Enterprise tier",
          "Security questionnaire incomplete (Apex Bank)",
          "Customer waiting on implementation timeline"
        ]
      },
      {
        title: "AI Recommended Focus Areas",
        icon: <Brain className="w-4 h-4" />,
        items: [
          "Increase executive alignment efforts",
          "Reduce focus on stalled manufacturing deals",
          "Accelerate healthcare expansion opportunities",
          "Prioritize procurement engagement"
        ]
      }
    ],
    intelligence: [
      {
        title: "Behavioral Intelligence",
        items: [
          "Proposal engagement increasing across enterprise deals",
          "Response times slowing after pricing discussions",
          "Executive participation increasing in Q2 pipeline",
          "Buying committee expansion detected (Avg +2 stakeholders)"
        ]
      },
      {
        title: "Relationship Intelligence",
        items: [
          "Champion dependency elevated in 3 strategic accounts",
          "Executive relationships underdeveloped in FS",
          "Procurement engagement weakening WoW",
          "New technical influencer emerging at Horizon"
        ]
      },
      {
        title: "Forecast Intelligence",
        items: [
          "Forecast confidence weakened after stakeholder silence",
          "Commit pipeline overly concentrated in East",
          "Late-stage momentum slowing (+12 days cycle)",
          "Close probability improving in Healthcare"
        ]
      },
      {
        title: "Momentum Intelligence",
        items: [
          "Meeting frequency increasing (+15% overall)",
          "Proposal interaction accelerating in Mid-Market",
          "Procurement cycle slowing overall momentum",
          "Decision urgency strengthening in Retail"
        ]
      },
      {
        title: "Competitive Intelligence",
        items: [
          "Competitor mentions rising in banking opportunities",
          "Pricing scrutiny increasing by 20%",
          "Alternative vendor evaluations detected",
          "Implementation comparisons becoming frequent"
        ]
      },
      {
        title: "Personal Effectiveness",
        items: [
          "Fast follow-up correlates with 24% stronger momentum",
          "Executive engagement driving faster conversions",
          "Discovery quality strongest in Healthcare",
          "Proposal turnaround speed impacting win rates"
        ]
      },
      {
        title: "AI Strategic Perspective",
        items: [
          "Pipeline risk concentration increasing",
          "Healthcare expansion opportunities under-prioritized",
          "Executive engagement remains largest variable",
          "Procurement delays likely to impact Q4 timing"
        ]
      }
    ]
  };

  return (
    <div className="daily-intel-rep-container">
      <div className="main-content scrollbar-none">
        <header className="executive-banner glass">
          <div className="banner-header">
            <Sparkles className="w-4 h-4" />
            <span>AI Strategic Briefing</span>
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
          <span>Strategic Intelligence</span>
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

export default DailyIntelRep;
