import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface RoleConfigTabsProps {
  filtersContent: React.ReactNode;
  handoffContent: React.ReactNode;
  dataScopeContent: React.ReactNode;
  summaryContent: React.ReactNode;
}

export default function RoleConfigTabs({
  filtersContent,
  handoffContent,
  dataScopeContent,
  summaryContent,
}: RoleConfigTabsProps) {
  return (
    <Tabs defaultValue="filters" className="flex-1 flex flex-col overflow-hidden">
      <div className="px-6 pt-4 bg-teams">
        <TabsList className="bg-transparent p-0 h-auto gap-2 justify-start">
          <TabTrigger value="filters">Filters</TabTrigger>
          <TabTrigger value="handoff-rules">Handoff Rules</TabTrigger>
          <TabTrigger value="data-scope">Data Scope</TabTrigger>
          <TabTrigger value="summary">Summary</TabTrigger>
        </TabsList>
      </div>

      <div className="flex-1 overflow-y-auto bg-teams">
        <TabsContent value="filters" className="m-0 p-6 focus-visible:ring-0">
          {filtersContent}
        </TabsContent>
        <TabsContent value="handoff-rules" className="m-0 p-6 focus-visible:ring-0">
          {handoffContent}
        </TabsContent>
        <TabsContent value="data-scope" className="m-0 p-6 focus-visible:ring-0">
          {dataScopeContent}
        </TabsContent>
        <TabsContent value="summary" className="m-0 p-6 focus-visible:ring-0">
          {summaryContent}
        </TabsContent>
      </div>
    </Tabs>
  );
}

function TabTrigger({
  value,
  children,
}: {
  value: string;
  children: React.ReactNode;
}) {
  return (
    <TabsTrigger
      value={value}
      className={cn(
        "rounded-full px-4 py-1.5 text-sm font-medium transition-all",
        "data-[state=inactive]:bg-transparent data-[state=inactive]:text-muted-foreground",
        "data-[state=inactive]:hover:bg-teams-hover data-[state=inactive]:hover:text-foreground",
        "data-[state=active]:bg-teams-icon data-[state=active]:text-white data-[state=active]:shadow-none"
      )}
    >
      {children}
    </TabsTrigger>
  );
}
