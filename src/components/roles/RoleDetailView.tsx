import { ChevronDown, Loader2 } from "lucide-react";
import { PipelineRecord, RoleRecord, RoleStageConfig, StageRecord } from "./roles.data";
import RoleHeader from "./RoleHeader";
import RoleMappingCard from "./cards/RoleMappingCard";

export type RoleFormState = {
    roleId: string;
    name: string;
    pipelineId: string;
    startStageId: string;
    includeNoStage: boolean;
    allDealStagesIds: string[];
    handoffStageIds: string[];
};

export type AvailableRole = { id: string; name: string };

interface RoleDetailViewProps {
    panelMode: "view" | "add" | "edit";
    role: RoleRecord | null;
    pipelines: PipelineRecord[];
    stages: StageRecord[];
    availableRoles: AvailableRole[];
    // View mode
    selectedPipelineId: string;
    configForm: RoleStageConfig;
    // Form state (add / edit)
    roleForm: RoleFormState;
    setRoleForm: React.Dispatch<React.SetStateAction<RoleFormState>>;
    onSaveRole: () => void;
    onCancelForm: () => void;
    isSaving: boolean;
    // View mode actions
    onEditRole: () => void;
    onDeleteRole: () => void;
}

const selectClass = "w-full h-9 px-3 pr-8 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary appearance-none disabled:opacity-50";
const fieldLabel = "block text-sm font-medium mb-1";

export default function RoleDetailView({
    panelMode,
    role,
    pipelines,
    stages,
    availableRoles,
    selectedPipelineId,
    configForm,
    roleForm,
    setRoleForm,
    onSaveRole,
    onCancelForm,
    isSaving,
    onEditRole,
    onDeleteRole,
}: RoleDetailViewProps) {

    // ── Add / Edit form ────────────────────────────────────────────────────
    if (panelMode === "add" || panelMode === "edit") {
        const formStages = stages.filter((s) => s.pipelineId === roleForm.pipelineId);
        const title = panelMode === "add" ? "Create New Handover" : "Edit Handover";

        return (
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <RoleHeader role={role} titleOverwrite={title} />

                <div className="flex-1 overflow-y-auto bg-teams p-4">
                    <div className="max-w-lg mx-auto w-full">
                        <div className="bg-teams-secondary p-5 rounded-lg border border-teams-border shadow-md">
                            <div className="space-y-5">

                                {/* Role Name */}
                                <div>
                                    <label className={fieldLabel}>Role Name</label>
                                    {panelMode === "add" ? (
                                        <div className="relative">
                                            <select
                                                value={roleForm.roleId}
                                                onChange={(e) => {
                                                    const selectedId = e.target.value;
                                                    const selectedName = availableRoles.find((r) => r.id === selectedId)?.name || "";
                                                    setRoleForm({
                                                        roleId: selectedId,
                                                        name: selectedName,
                                                        pipelineId: "",
                                                        startStageId: "",
                                                        includeNoStage: false,
                                                        allDealStagesIds: [],
                                                        handoffStageIds: [],
                                                    });
                                                }}
                                                disabled={isSaving}
                                                className={selectClass}
                                            >
                                                <option value="">Select role...</option>
                                                {availableRoles.map((r) => (
                                                    <option key={r.id} value={r.id}>{r.name}</option>
                                                ))}
                                            </select>
                                            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                                        </div>
                                    ) : (
                                        /* Edit: read-only display */
                                        <div className="w-full h-9 px-3 rounded-md bg-teams-input text-sm flex items-center text-muted-foreground">
                                            {role?.name ?? "—"}
                                        </div>
                                    )}
                                </div>

                                {/* Pipeline */}
                                <div>
                                    <label className={fieldLabel}>Pipeline</label>
                                    <div className="relative">
                                        <select
                                            value={roleForm.pipelineId}
                                            onChange={(e) =>
                                                setRoleForm((prev) => ({
                                                    ...prev,
                                                    pipelineId: e.target.value,
                                                    startStageId: "",
                                                    includeNoStage: false,
                                                    allDealStagesIds: [],
                                                    handoffStageIds: [],
                                                }))
                                            }
                                            disabled={isSaving}
                                            className={selectClass}
                                        >
                                            <option value="">Select pipeline...</option>
                                            {pipelines.map((p) => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                                    </div>
                                </div>

                                {/* Can Access Stages */}
                                <div>
                                    <label className={fieldLabel}>Can Access</label>
                                    <div className="p-3 border border-teams-border rounded-md bg-teams-input max-h-52 overflow-y-auto">
                                        {!roleForm.pipelineId ? (
                                            <p className="text-sm text-muted-foreground">Select a pipeline first</p>
                                        ) : formStages.length === 0 ? (
                                            <p className="text-sm text-muted-foreground">No stages for this pipeline</p>
                                        ) : (
                                            <div className="flex flex-col gap-2">
                                                {formStages.map((stage) => (
                                                    <label
                                                        key={stage.id}
                                                        className="flex items-center gap-2 cursor-pointer text-sm"
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={roleForm.allDealStagesIds.includes(stage.id)}
                                                            onChange={(e) => {
                                                                const checked = e.target.checked;
                                                                setRoleForm((prev) => ({
                                                                    ...prev,
                                                                    allDealStagesIds: checked
                                                                        ? [...prev.allDealStagesIds, stage.id]
                                                                        : prev.allDealStagesIds.filter((id) => id !== stage.id),
                                                                }));
                                                            }}
                                                            className="w-4 h-4 rounded cursor-pointer accent-blue-600"
                                                        />
                                                        {stage.name}
                                                    </label>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Handoff Stages */}
                                <div>
                                    <label className={fieldLabel}>Handoff</label>
                                    <div className="p-3 border border-teams-border rounded-md bg-teams-input max-h-52 overflow-y-auto">
                                        {!roleForm.pipelineId ? (
                                            <p className="text-sm text-muted-foreground">Select a pipeline first</p>
                                        ) : formStages.length === 0 ? (
                                            <p className="text-sm text-muted-foreground">No stages for this pipeline</p>
                                        ) : (
                                            <div className="flex flex-col gap-2">
                                                {formStages.map((stage) => (
                                                    <label
                                                        key={stage.id}
                                                        className="flex items-center gap-2 cursor-pointer text-sm"
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={roleForm.handoffStageIds.includes(stage.id)}
                                                            onChange={(e) => {
                                                                const checked = e.target.checked;
                                                                setRoleForm((prev) => ({
                                                                    ...prev,
                                                                    handoffStageIds: checked
                                                                        ? [...prev.handoffStageIds, stage.id]
                                                                        : prev.handoffStageIds.filter((id) => id !== stage.id),
                                                                }));
                                                            }}
                                                            className="w-4 h-4 rounded cursor-pointer accent-blue-600"
                                                        />
                                                        {stage.name}
                                                    </label>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Form actions */}
                            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-teams-divider">
                                <button
                                    type="button"
                                    onClick={onCancelForm}
                                    disabled={isSaving}
                                    className="px-4 py-2 rounded-md bg-teams-hover teams-transition text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={onSaveRole}
                                    disabled={isSaving}
                                    className="px-4 py-2 rounded-md bg-teams-icon-hover text-white teams-transition flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                                    {panelMode === "add" ? "Create Handover" : "Save Changes"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // ── Empty state ────────────────────────────────────────────────────────
    if (!role) {
        return (
            <div className="flex-1 flex flex-col h-full">
                <RoleHeader role={null} />
                <div className="flex-1 flex items-center justify-center p-8 text-center bg-teams">
                    <div className="max-w-md">
                        <h3 className="text-lg font-medium mb-2">No handover selected</h3>
                        <p className="text-sm text-muted-foreground">
                            Select a handover from the list on the left to view its configuration.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // ── View mode ──────────────────────────────────────────────────────────
    return (
        <div className="flex-1 flex flex-col h-full overflow-hidden">
            <RoleHeader role={role} onEdit={onEditRole} onDelete={onDeleteRole} />
            <div className="flex-1 overflow-y-auto bg-teams p-4">
                <div className="max-w-lg mx-auto w-full">
                    <RoleMappingCard
                        role={role}
                        pipelines={pipelines}
                        stages={stages}
                        selectedPipelineId={selectedPipelineId}
                        configForm={configForm}
                    />
                </div>
            </div>
        </div>
    );
}
