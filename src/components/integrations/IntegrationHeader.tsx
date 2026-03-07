import { ArrowLeft, Plug } from 'lucide-react';
import { useState, useEffect } from 'react';
import { API_BASE_URL } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/hooks/use-toast';

interface IntegrationHeaderProps {
  title: string;
  onBack?: () => void;
}

export default function IntegrationHeader({ title, onBack }: IntegrationHeaderProps) {
  const [settingEnabled, setSettingEnabled] = useState(false);
  const [settingLoading, setSettingLoading] = useState(true);
  const [settingSaving, setSettingSaving] = useState(false);

  useEffect(() => {
    fetchSettingValue();
  }, []);

  const fetchSettingValue = async () => {
    try {
      setSettingLoading(true);
      const authToken = localStorage.getItem('authToken');

      const response = await fetch(
        `${API_BASE_URL}/2E552B02?settingId=03e93a40-cf15-404b-8786-a4720b27c7b5`,
        {
          method: 'GET',
          headers: {
            'authToken': authToken,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch setting value');
      }

      const data = await response.json();
      const value = data === true || data === 'true' || data === 1 || data === '1' || data?.value === true || data?.value === 'true' || data?.settingValue === true || data?.settingValue === 'true';
      setSettingEnabled(value);
    } catch (err) {
      console.error('Error fetching setting value:', err);
    } finally {
      setSettingLoading(false);
    }
  };

  const saveSettingValue = async (enabled: boolean) => {
    const previousValue = settingEnabled;
    setSettingEnabled(enabled);

    try {
      setSettingSaving(true);
      const authToken = localStorage.getItem('authToken');

      const [response, forcedResponse] = await Promise.all([
        fetch(
          `${API_BASE_URL}/AB490B16?settingId=03e93a40-cf15-404b-8786-a4720b27c7b5&settingValue=${enabled}`,
          {
            method: 'POST',
            headers: {
              'authToken': authToken,
              'Content-Type': 'application/json',
            },
          }
        ),
        fetch(
          `${API_BASE_URL}/AB490B16?settingId=03e93a40-cf15-404b-8786-a4720b27c7b5&settingValue=${enabled}&isForced=true`,
          {
            method: 'POST',
            headers: {
              'authToken': authToken,
              'Content-Type': 'application/json',
            },
          }
        ),
      ]);

      if (!response.ok || !forcedResponse.ok) {
        throw new Error('Failed to save setting value');
      }

      toast({
        title: "CRM Auto Sync Updated",
        description: enabled ? "CRM Auto Sync is now enabled" : "CRM Auto Sync is now disabled",
      });
    } catch (err) {
      console.error('Error saving setting value:', err);
      setSettingEnabled(previousValue);
      toast({
        title: "Error",
        description: "Failed to update CRM Auto Sync setting. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSettingSaving(false);
    }
  };

  return (
    <div className="h-14 border-b border-teams-border px-4 flex items-center justify-between bg-teams">
      <div className="flex items-center gap-3">
        {onBack && (
          <button
            onClick={onBack}
            className="p-2 rounded-lg hover:bg-teams-hover teams-transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-teams-icon-hover flex items-center justify-center rounded-md">
            <Plug className="w-4 h-4 text-white" />
          </div>
          <h2 className="font-semibold">{title}</h2>
        </div>
      </div>

      {/* Settings Toggle - right aligned */}
      <div className="flex items-center gap-2">
        {settingLoading ? (
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teams-primary"></div>
        ) : (
          <>
            <span className="text-sm font-medium mr-2">CRM Auto Sync</span>
            <span className="text-xs text-muted-foreground mr-1">
              {settingSaving ? 'Saving...' : settingEnabled ? 'Yes' : 'No'}
            </span>
            <Switch
              checked={settingEnabled}
              onCheckedChange={saveSettingValue}
              disabled={settingSaving}
              className="data-[state=checked]:bg-[#444791]"
            />
          </>
        )}
      </div>
    </div>
  );
}
