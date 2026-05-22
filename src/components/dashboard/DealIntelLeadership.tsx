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
  ArrowUpRight,
  ArrowDownRight,
  Timer,
  Cpu,
  Flame,
  LineChart,
  ShieldCheck,
  Activity,
  Maximize2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import '@/styles/deal-intel-leadership.css';

interface StrategicCardProps {
  title: string;
  description: string;
  indicator: 'up' | 'down' | 'neutral';
  confidence?: number;
  icon?: React.ReactNode;
  trend?: React.ReactNode;
}

const StrategicCard: React.FC<StrategicCardProps> = ({ title, description, indicator, confidence, icon, trend }) => (
  <div className="strategic-focus-card">
    <div className="card-top">
      <div className="card-icon-wrapper">{icon}</div>
      <div className={cn("indicator-badge", indicator)}>
        {indicator === 'up' && <ArrowUpRight className="w-3 h-3" />}
        {indicator === 'down' && <ArrowDownRight className="w-3 h-3" />}
        {indicator === 'neutral' && <div className="w-1.5 h-1.5 rounded-full bg-current" />}
      </div>
    </div>
    <div className="card-body">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
    <div className="card-bottom">
      {confidence !== undefined && (
        <div className="confidence-level">
          <div className="level-label">AI Confidence</div>
          <div className="level-bar-bg">
            <div className="level-bar-fill" style={{ width: `${confidence}%` }} />
          </div>
          <div className="level-value">{confidence}%</div>
        </div>
      )}
      {trend && <div className="card-trend-viz">{trend}</div>}
    </div>
  </div>
);

interface IntelligenceItemProps {
  title: string;
  description: string;
  category: string;
}

const IntelligenceItem: React.FC<IntelligenceItemProps> = ({ title, description, category }) => (
  <div className="quiet-intelligence-item">
    <div className="item-category">{category}</div>
    <div className="item-content">
      <div className="item-title">{title}</div>
      <div className="item-description">{description}</div>
    </div>
  </div>
);

const DealIntelLeadership: React.FC<{ deals?: any[], companies?: any[], contacts?: any[] }> = ({ deals = [] }) => {
  const atRiskDealsCount = deals.filter(d => d.status === 'at-risk' || d.healthScore < 50).length;
  
  return (
    <div className="leadership-command-center">
      <div className="center-workspace">
        <header className="executive-narrative-section">
          <div className="narrative-meta">
            <Sparkles className="w-4 h-4 text-teams-accent" />
            <span>AI Executive Briefing</span>
          </div>
          <h1 className="narrative-text">
            Enterprise forecast health remains stable overall, though increasing dependency on {atRiskDealsCount || 2} strategic banking accounts continues elevating concentration risk. 
            Healthcare expansion momentum accelerated this week following stronger executive engagement and improved proposal conversion rates. 
            Operational bottlenecks within pricing approvals are beginning to suppress enterprise velocity. 
            AI analysis suggests executive alignment and healthcare expansion remain the highest-leverage areas of focus.
          </h1>
        </header>

        <section className="strategic-focus-grid">
          <StrategicCard 
            title="Forecast Stability"
            description="Commit reliability improving in healthcare; slight softening in enterprise banking momentum."
            indicator="up"
            confidence={94}
            icon={<ShieldCheck className="w-5 h-5" />}
          />
          <StrategicCard 
            title="Revenue Risk"
            description="42% of commit revenue concentrated in Horizon Financial and Apex Bank."
            indicator="neutral"
            confidence={88}
            icon={<AlertTriangle className="w-5 h-5 text-amber-500" />}
          />
          <StrategicCard 
            title="Growth Momentum"
            description="Healthcare expansion velocity accelerated 14% WoW following executive intervention."
            indicator="up"
            confidence={91}
            icon={<Flame className="w-5 h-5 text-teams-accent" />}
          />
          <StrategicCard 
            title="Organizational Friction"
            description="Legal and pricing approvals adding 12 days to average enterprise close cycle."
            indicator="down"
            confidence={85}
            icon={<Timer className="w-5 h-5" />}
          />
          <StrategicCard 
            title="Executive Intervention"
            description="C-suite alignment recommended for Titan Manufacturing to secure Q3 commit."
            indicator="neutral"
            icon={<Activity className="w-5 h-5" />}
          />
        </section>
      </div>

      <aside className="quiet-intelligence-rail">
        <div className="rail-header">
          <Cpu className="w-4 h-4" />
          <span>Strategic Perspective</span>
        </div>

        <div className="rail-sections">
          <div className="rail-group">
            <IntelligenceItem 
              category="Behavioral Shift"
              title="Executive participation increasing"
              description="Stakeholder engagement across tier-1 accounts is 24% higher than trailing 30d average."
            />
          </div>

          <div className="rail-group">
            <IntelligenceItem 
              category="Market Signal"
              title="Healthcare demand accelerating"
              description="Vertical-specific procurement cycles shortening as regulatory urgency increases."
            />
          </div>

          <div className="rail-group">
            <IntelligenceItem 
              category="Organizational Pattern"
              title="Top performers engage earlier"
              description="Correlation detected between early-stage executive alignment and 40% higher win rate."
            />
          </div>

          <div className="rail-group">
            <IntelligenceItem 
              category="Competitive Signal"
              title="Pricing pressure in Banking"
              description="Competitor mentions in banking sector increased 15% WoW during procurement stages."
            />
          </div>

          <div className="rail-group ai-perspective">
            <div className="item-category">AI Strategic Interpretation</div>
            <div className="perspective-content">
              "Operational bottlenecks now outweigh pipeline generation concerns. Healthcare expansion represents the strongest growth lever for the remainder of H1."
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};

export default DealIntelLeadership;
