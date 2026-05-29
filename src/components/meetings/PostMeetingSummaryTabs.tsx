import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import type { MeetingMediaStatus, MeetingSummaryData, PostMeetingTabId } from "@/types/index";
import { SummaryTabContent } from "./cards/SummaryTabContent";
import { HighlightsTabContent } from "./cards/HighlightsTabContent";
import { NextStepsTabContent } from "./cards/NextStepsTabContent";
import { MethodologyTabContent } from "./cards/MethodologyTabContent";

interface PostMeetingSummaryTabsProps {
  meetingId: string | undefined;
  summaryData: MeetingSummaryData | null;
  summaryLoading: boolean;
  summaryStatus: MeetingMediaStatus;
  meetingSubject?: string;
}

export function PostMeetingSummaryTabs({
  meetingId,
  summaryData,
  summaryLoading,
  summaryStatus,
  meetingSubject,
}: PostMeetingSummaryTabsProps) {
  const [activeTab, setActiveTab] = useState<PostMeetingTabId>("summary");
  const currentUserId = localStorage.getItem("userId") ?? undefined;

  return (
    <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as PostMeetingTabId)}>
      <TabsList className="grid grid-cols-4 w-full">
        <TabsTrigger value="summary">Summary</TabsTrigger>
        <TabsTrigger value="highlights">Highlights</TabsTrigger>
        <TabsTrigger value="next-steps">Next Steps</TabsTrigger>
        <TabsTrigger value="methodology">Methodology</TabsTrigger>
      </TabsList>

      <TabsContent value="summary">
        <SummaryTabContent
          data={summaryData}
          loading={summaryLoading}
          status={summaryStatus}
          meetingSubject={meetingSubject}
          meetingId={meetingId}
          currentUserId={currentUserId}
        />
      </TabsContent>

      <TabsContent value="highlights">
        <HighlightsTabContent
          data={summaryData}
          loading={summaryLoading}
          status={summaryStatus}
        />
      </TabsContent>

      <TabsContent value="next-steps">
        <NextStepsTabContent
          data={summaryData}
          loading={summaryLoading}
          status={summaryStatus}
        />
      </TabsContent>

      <TabsContent value="methodology">
        <MethodologyTabContent />
      </TabsContent>
    </Tabs>
  );
}
