interface RoleConfigTabsProps {
  filtersContent: React.ReactNode;
  handoffContent: React.ReactNode;
  dataScopeContent: React.ReactNode;
  summaryContent: React.ReactNode;
}

export default function RoleConfigTabs({ filtersContent }: RoleConfigTabsProps) {
  return (
    <div className="flex-1 overflow-y-auto bg-teams">
      <div className="p-6">{filtersContent}</div>
    </div>
  );
}
