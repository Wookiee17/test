import { DataScopeConfig } from "../role-config.data";
import DataScopeCard from "../cards/DataScopeCard";
import VisibleCrmPropertiesCard from "../cards/VisibleCrmPropertiesCard";

interface DataScopeTabProps {
  roleName: string;
  dataScope: DataScopeConfig;
}

export default function DataScopeTab({ roleName, dataScope }: DataScopeTabProps) {
  return (
    <div>
      <DataScopeCard roleName={roleName} dataScope={dataScope} />
      <VisibleCrmPropertiesCard dataScope={dataScope} />
    </div>
  );
}
