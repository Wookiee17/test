import { HandoffCondition } from "../role-config.data";
import HandoffConfigCard from "../cards/HandoffConfigCard";
import EntityRelationshipsCard from "../cards/EntityRelationshipsCard";

interface HandoffRulesTabProps {
  roleName: string;
  conditions: HandoffCondition[];
}

export default function HandoffRulesTab({
  roleName,
  conditions,
}: HandoffRulesTabProps) {
  return (
    <div>
      <HandoffConfigCard roleName={roleName} conditions={conditions} />
      <EntityRelationshipsCard />
    </div>
  );
}
