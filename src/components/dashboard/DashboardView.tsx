import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string;
  className?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, className }) => {
  return (
    <div className={cn("bg-teams-card border border-teams-divider rounded-lg p-6", className)}>
      <h3 className="text-xs font-medium text-gray-400 mb-2">{title}</h3>
      <div className="text-xs font-bold text-white">{value}</div>
    </div>
  );
};

interface ActivityCategoryProps {
  name: string;
  isActive?: boolean;
  onClick?: () => void;
}

const ActivityCategory: React.FC<ActivityCategoryProps> = ({ name, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-4 py-2 text-sm rounded-md transition-colors",
        isActive 
          ? "bg-teams-primary text-white" 
          : "text-gray-400 hover:text-white hover:bg-teams-hover"
      )}
    >
      {name}
    </button>
  );
};

const DashboardView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'enrich'>('overview');
  const [activeCategory, setActiveCategory] = useState('Logins & Visits');

  const activityCategories = [
    'Logins & Visits',
    'Accounts & Contacts', 
    'Deals',
    'Meetings',
    'Org Chart Usage',
    'Org Chart Building'
  ];

  return (
    <div className="flex-1 bg-teams-background p-6 overflow-auto">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <MetricCard title="Accounts Visited (30d)" value="N/A" />
        <MetricCard title="Contacts Created (30d)" value="N/A" />
        <MetricCard title="Org Charts Opened (30d)" value="N/A" />
      </div>

      {/* User Activity Section */}
      <div className="bg-teams-card border border-teams-divider rounded-lg">
        {/* Section Header */}
        <div className="border-b border-teams-divider p-6">
          <h2 className="text-xs font-semibold text-white mb-4">User Activity</h2>
          
          {/* Tabs */}
          <div className="flex space-x-1 bg-teams-background rounded-lg p-1 w-fit">
            <button
              onClick={() => setActiveTab('overview')}
              className={cn(
                "px-4 py-2 text-sm rounded-md transition-colors",
                activeTab === 'overview'
                  ? "bg-teams-primary text-white"
                  : "text-gray-400 hover:text-white"
              )}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('enrich')}
              className={cn(
                "px-4 py-2 text-sm rounded-md transition-colors",
                activeTab === 'enrich'
                  ? "bg-teams-primary text-white"
                  : "text-gray-400 hover:text-white"
              )}
            >
              Enrich
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'overview' && (
            <div>
              {/* Activity Categories */}
              <div className="flex flex-wrap gap-2 mb-6">
                {activityCategories.map((category) => (
                  <ActivityCategory
                    key={category}
                    name={category}
                    isActive={activeCategory === category}
                    onClick={() => setActiveCategory(category)}
                  />
                ))}
              </div>

              {/* Activity Content Area */}
              <div className="min-h-[300px] border-2 border-dashed border-teams-divider rounded-lg flex items-center justify-center">
                <div className="text-center text-gray-400">
                  <div className="text-xs">Activity data for "{activeCategory}" will be displayed here</div>
                  <div className="text-xs mt-2">No data available yet</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'enrich' && (
            <div className="min-h-[300px] border-2 border-dashed border-teams-divider rounded-lg flex items-center justify-center">
              <div className="text-center text-gray-400">
                <div className="text-xs">Enrichment data will be displayed here</div>
                <div className="text-xs mt-2">No data available yet</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Message */}
      <div className="mt-6 bg-blue-900/20 border border-blue-700/30 rounded-lg p-4">
        <div className="flex items-center">
          <div className="w-2 h-2 bg-blue-400 rounded-full mr-3"></div>
          <span className="text-xs text-blue-200">
            Active: Org Chart Building: Indicates deep engagement and strategic planning within target accounts.
          </span>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;

