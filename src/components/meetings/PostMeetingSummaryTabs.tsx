import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { MeetingSummaryData } from "./hooks/useMeetingCache";
import SummaryTabContent from "./cards/SummaryTabContent";
import HighlightsTabContent from "./cards/HighlightsTabContent";
import NextStepsTabContent from "./cards/NextStepsTabContent";
import MethodologyTabContent from "./cards/MethodologyTabContent";
import { trackEvent } from "@/utils/tracking";

interface Props {
  summaryData?: MeetingSummaryData;
  meetingId?: string;
}

export default function PostMeetingSummaryTabs({ summaryData, meetingId }: Props) {
  const handleTabChange = (tabValue: string) => {
    trackEvent({
      page: "PostMeetingSummary",
      element: "Tab",
      pageAction: "tabSwitch",
      meetingId: meetingId ?? "",
      tabName: tabValue,
    });
  };

  return (
    <Tabs defaultValue="summary" onValueChange={handleTabChange}>
      <TabsList className="overflow-x-auto flex-nowrap w-full justify-start">
        <TabsTrigger value="summary">Summary</TabsTrigger>
        <TabsTrigger value="highlights">Highlights</TabsTrigger>
        <TabsTrigger value="next-steps">Next Steps</TabsTrigger>
        <TabsTrigger value="methodology">Methodology</TabsTrigger>
      </TabsList>
      <TabsContent value="summary" className="mt-4">
        <SummaryTabContent data={summaryData} />
      </TabsContent>
      <TabsContent value="highlights" className="mt-4">
        <HighlightsTabContent data={summaryData} />
      </TabsContent>
      <TabsContent value="next-steps" className="mt-4">
        <NextStepsTabContent data={summaryData} />
      </TabsContent>
      <TabsContent value="methodology" className="mt-4">
        <MethodologyTabContent />
      </TabsContent>
    </Tabs>
  );
}
