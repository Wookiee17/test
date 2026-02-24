import { Link2, CheckSquare, Square } from "lucide-react";
import { PipelineRecord, RoleRecord, StageRecord, RoleStageConfig } from "../roles.data";

interface RoleMappingCardProps {
    role: RoleRecord;
    pipelines: PipelineRecord[];
    stages: StageRecord[];
    selectedPipelineId: string;
    configForm: RoleStageConfig;
}

export default function RoleMappingCard({
    role,
    pipelines,
    stages,
    selectedPipelineId,
    configForm,
}: RoleMappingCardProps) {
    const selectedPipeline = pipelines.find((p) => p.id === selectedPipelineId);
    const pipelineStages = stages.filter((s) => s.pipelineId === selectedPipelineId);
    const accessibleIds = (configForm?.AccessibleStageIds || "").split(",").filter(Boolean);
    const handoffIds = (configForm?.HandoffStageIds || "").split(",").filter(Boolean);
    const accessibleStages = pipelineStages.filter((s) => accessibleIds.includes(s.id));
    const handoffStages = pipelineStages.filter((s) => handoffIds.includes(s.id));


    return (
        <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
            {/* Card Header */}
            <div className="flex items-center gap-2 mb-5">
                <Link2 className="w-4 h-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold">Handover Configuration</h2>
            </div>

            <div className="space-y-5">
                {/* Role Name */}
                <div>
                    <p className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wide">Role Name</p>
                    <p className="text-sm font-medium">{role.name}</p>
                </div>

                <div className="border-t border-teams-divider" />

                {/* Pipeline */}
                <div>
                    <p className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wide">Pipeline</p>
                    {selectedPipeline ? (
                        <p className="text-sm font-medium">{selectedPipeline.name}</p>
                    ) : (
                        <p className="text-sm text-muted-foreground italic">Not configured</p>
                    )}
                </div>

                <div className="border-t border-teams-divider" />

                {/* Can Access Stages */}
                <div>
                    <p className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wide">Can Access</p>
                    {!selectedPipelineId ? (
                        <p className="text-sm text-muted-foreground italic">No pipeline selected</p>
                    ) : pipelineStages.length === 0 ? (
                        <p className="text-sm text-muted-foreground italic">No stages found</p>
                    ) : (
                        <div className="flex flex-col gap-1.5">
                            {pipelineStages.map((stage) => {
                                const isChecked = accessibleIds.includes(stage.id);
                                return (
                                    <div key={stage.id} className="flex items-center gap-2">
                                        {isChecked ? (
                                            <CheckSquare className="w-4 h-4 text-teams-icon-hover shrink-0" />
                                        ) : (
                                            <Square className="w-4 h-4 text-muted-foreground shrink-0" />
                                        )}
                                        <span className={`text-sm ${isChecked ? "text-foreground" : "text-muted-foreground"}`}>
                                            {stage.name}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="border-t border-teams-divider" />

                {/* Handoff Stages */}
                <div>
                    <p className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wide">Handoff</p>
                    {!selectedPipelineId ? (
                        <p className="text-sm text-muted-foreground italic">No pipeline selected</p>
                    ) : pipelineStages.length === 0 ? (
                        <p className="text-sm text-muted-foreground italic">No stages found</p>
                    ) : (
                        <div className="flex flex-col gap-1.5">
                            {pipelineStages.map((stage) => {
                                const isChecked = handoffIds.includes(stage.id);
                                return (
                                    <div key={stage.id} className="flex items-center gap-2">
                                        {isChecked ? (
                                            <CheckSquare className="w-4 h-4 text-teams-icon-hover shrink-0" />
                                        ) : (
                                            <Square className="w-4 h-4 text-muted-foreground shrink-0" />
                                        )}
                                        <span className={`text-sm ${isChecked ? "text-foreground" : "text-muted-foreground"}`}>
                                            {stage.name}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Summary footer */}
                {selectedPipelineId && pipelineStages.length > 0 && (
                    <>
                        <div className="border-t border-teams-divider" />
                        <p className="text-xs text-muted-foreground">
                            {accessibleStages.length} of {pipelineStages.length} stages accessible · {handoffStages.length} handoff
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}
