import { useState, useEffect } from "react";
import { X, Loader2, BarChart } from "lucide-react";
import { PieChart } from "@/components/ui/pie-chart";
import { API_BASE_URL } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";

interface MetricsData {
  timeRange: string;
  usersLoggedIn: number;
  accountsVisited: number;
  contactsVisited: number;
  accountsCreated: number;
  contactsCreated: number;
  internalMeetings: number;
  externalMeetings: number;
  accountContactMappingUpdated: number;
  dealsCreated: number;
  dealsUpdated: number;
}

interface CustomerAnalyticsModalProps {
  customerId: string;
  customerName: string;
  onClose: () => void;
}

const timeRangeLabels: Record<string, string> = {
  "Yesterday": "Yesterday",
  "7Days": "Last 7 Days",
  "14Days": "Last 14 Days",
  "30Days": "Last 30 Days",
  "90Days": "Last 90 Days"
};

export default function CustomerAnalyticsModal({
  customerId,
  customerName,
  onClose
}: CustomerAnalyticsModalProps) {
  const [metrics, setMetrics] = useState<MetricsData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState<string>("7Days");

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoading(true);
      try {
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
          toast({
            title: "Authentication Error",
            description: "Please log in again to view analytics",
            variant: "destructive"
          });
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/Track/cumulative-metrics/${customerId}`, {
          method: "GET",
          headers: {
            "accept": "text/plain",
            "authToken": authToken
          }
        });

        if (!response.ok) {
          throw new Error(`Error fetching analytics: ${response.status}`);
        }

        const data = await response.json();
        setMetrics(data.cumulativeMetrics);
      } catch (error) {
        console.error("Error fetching analytics:", error);
        toast({
          title: "Error loading analytics",
          description: "Could not load customer analytics data",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, [customerId]);

  const selectedMetrics = metrics.find(m => m.timeRange === selectedTimeRange);

  // Transform data for pie charts
  const getEngagementData = () => {
    if (!selectedMetrics) return [];
    
    return [
      { name: 'Accounts Visited', value: selectedMetrics.accountsVisited, color: '#0088FE' },
      { name: 'Contacts Visited', value: selectedMetrics.contactsVisited, color: '#00C49F' },
    ].filter(item => item.value > 0);
  };

  const getCreationData = () => {
    if (!selectedMetrics) return [];
    
    return [
      { name: 'Accounts Created', value: selectedMetrics.accountsCreated, color: '#FFBB28' },
      { name: 'Contacts Created', value: selectedMetrics.contactsCreated, color: '#FF8042' },
      { name: 'Deals Created', value: selectedMetrics.dealsCreated, color: '#8884D8' },
      { name: 'Deals Updated', value: selectedMetrics.dealsUpdated, color: '#9E42F5' },
    ].filter(item => item.value > 0);
  };

  const getMeetingsData = () => {
    if (!selectedMetrics) return [];
    
    return [
      { name: 'Internal Meetings', value: selectedMetrics.internalMeetings, color: '#F5429E' },
      { name: 'External Meetings', value: selectedMetrics.externalMeetings, color: '#41B883' },
    ].filter(item => item.value > 0);
  };

  const engagementData = getEngagementData();
  const creationData = getCreationData();
  const meetingsData = getMeetingsData();

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div 
        className="bg-teams rounded-lg shadow-lg w-full max-w-4xl max-h-[80vh] overflow-hidden flex flex-col border border-teams-border" 
        style={{ backgroundColor: '#292929' }}
      >
        <div className="flex items-center justify-between p-4 border-b border-teams-border">
          <h2 className="text-lg font-medium flex items-center">
            <BarChart className="w-5 h-5 mr-2" />
            Analytics for {customerName}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-teams-hover teams-transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-auto p-4">
          {isLoading ? (
            <div className="flex items-center justify-center p-12">
              <Loader2 className="w-10 h-10 animate-spin text-teams-primary" />
              <span className="ml-3 text-muted-foreground">Loading analytics...</span>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Select Time Range:</label>
                <div className="flex flex-wrap gap-2">
                  {metrics.map((metric) => (
                    <button
                      key={metric.timeRange}
                      onClick={() => setSelectedTimeRange(metric.timeRange)}
                      className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                        selectedTimeRange === metric.timeRange
                          ? "bg-teams-selected text-foreground shadow-md scale-105"
                          : "bg-teams-secondary hover:bg-teams-hover text-foreground hover:scale-102"
                      }`}
                      style={{
                        transform: selectedTimeRange === metric.timeRange ? 'scale(1.05)' : 'scale(1)',
                        boxShadow: selectedTimeRange === metric.timeRange ? '0 4px 12px hsla(var(--primary) / 0.1)' : 'none'
                      }}
                    >
                      {timeRangeLabels[metric.timeRange]}
                    </button>
                  ))}
                </div>
              </div>

              {selectedMetrics && (
                <>
                  <div className="mb-4 px-3 py-2 bg-teams-secondary rounded-md">
                    <h3 className="text-sm font-medium mb-2">Key Statistics</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                      <div className="p-3 bg-teams rounded-md">
                        <p className="text-xs text-muted-foreground">Users Logged In</p>
                        <p className="text-2xl font-semibold">{selectedMetrics.usersLoggedIn}</p>
                      </div>
                      <div className="p-3 bg-teams rounded-md">
                        <p className="text-xs text-muted-foreground">Accounts Visited</p>
                        <p className="text-2xl font-semibold">{selectedMetrics.accountsVisited}</p>
                      </div>
                      <div className="p-3 bg-teams rounded-md">
                        <p className="text-xs text-muted-foreground">Contacts Visited</p>
                        <p className="text-2xl font-semibold">{selectedMetrics.contactsVisited}</p>
                      </div>
                      <div className="p-3 bg-teams rounded-md">
                        <p className="text-xs text-muted-foreground">Accounts Created</p>
                        <p className="text-2xl font-semibold">{selectedMetrics.accountsCreated}</p>
                      </div>
                      <div className="p-3 bg-teams rounded-md">
                        <p className="text-xs text-muted-foreground">Contacts Created</p>
                        <p className="text-2xl font-semibold">{selectedMetrics.contactsCreated}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {engagementData.length > 0 && (
                      <div className="bg-teams-secondary p-4 rounded-md" style={{ minHeight: '250px' }}>
                        <PieChart
                          data={engagementData}
                          title="Engagement Metrics"
                        />
                      </div>
                    )}

                    {creationData.length > 0 && (
                      <div className="bg-teams-secondary p-4 rounded-md" style={{ minHeight: '250px' }}>
                        <PieChart
                          data={creationData}
                          title="Creation Metrics"
                        />
                      </div>
                    )}

                    {meetingsData.length > 0 && (
                      <div className="bg-teams-secondary p-4 rounded-md" style={{ minHeight: '250px' }}>
                        <PieChart
                          data={meetingsData}
                          title="Meeting Metrics"
                        />
                      </div>
                    )}
                  </div>

                  {engagementData.length === 0 && creationData.length === 0 && meetingsData.length === 0 && (
                    <div className="text-center p-8">
                      <p className="text-muted-foreground">No metrics available for this time period</p>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
        
        <div className="border-t border-teams-border p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 teams-transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
