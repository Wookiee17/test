import { useEffect, useMemo, useState } from "react";
import { Loader2, X } from "lucide-react";
import type { PromptVariable } from "./PromptsPageView";
import { getCoreLlmModels, runCorePromptPreview } from "@/api/promptsApi";
import { config } from "@/config/env";

interface PreviewModalProps {
    content: string;
    variables: PromptVariable[];
    onClose: () => void;
}

export function PreviewModal({ content, variables, onClose }: PreviewModalProps) {
    const modelsXClient = config.app.isProd ? "saleslife" : "saleslife-dev";
    const runXClient = "saleslife";

    const [isModelsLoading, setIsModelsLoading] = useState(false);
    const [modelsError, setModelsError] = useState<string | null>(null);
    const [modelsByProvider, setModelsByProvider] = useState<Array<{ name: string; models: string[] }>>([]);

    const allModelOptions = useMemo(() => {
        return modelsByProvider.flatMap((p) => p.models.map((m) => ({ provider: p.name, model: m })));
    }, [modelsByProvider]);

    const [selectedModel, setSelectedModel] = useState<string>("");
    const [variableValues, setVariableValues] = useState<Record<string, string>>({});

    const [isRunning, setIsRunning] = useState(false);
    const [runError, setRunError] = useState<string | null>(null);
    const [outputs, setOutputs] = useState<Array<{ name: string; model: string; output: string }>>([]);

    const templateVariables = useMemo(() => {
        const matches = content.match(/\{\{\w+\}\}/g) || [];
        const names = matches.map((m) => m.replace("{{", "").replace("}}", ""));
        return Array.from(new Set(names));
    }, [content]);

    const allVariableNames = useMemo(() => {
        const fromPanel = (variables || []).map((v) => v.name);
        return Array.from(new Set([...fromPanel, ...templateVariables]));
    }, [templateVariables, variables]);

    useEffect(() => {
        setVariableValues((prev) => {
            const next: Record<string, string> = { ...prev };
            for (const v of allVariableNames) {
                if (next[v] === undefined) next[v] = "";
            }
            return next;
        });
    }, [allVariableNames]);

    useEffect(() => {
        let mounted = true;
        const loadModels = async () => {
            setIsModelsLoading(true);
            setModelsError(null);
            try {
                const res = await getCoreLlmModels(modelsXClient);
                const providers = res?.data?.models || [];

                if (!mounted) return;
                setModelsByProvider(providers);

                const first = providers?.[0]?.models?.[0];
                if (first) setSelectedModel((prev) => prev || first);
            } catch (e) {
                if (!mounted) return;
                setModelsError(e instanceof Error ? e.message : "Failed to fetch models");
                setModelsByProvider([]);
            } finally {
                if (!mounted) return;
                setIsModelsLoading(false);
            }
        };

        loadModels();
        return () => {
            mounted = false;
        };
    }, []);

    const handleRun = async () => {
        setIsRunning(true);
        setRunError(null);
        setOutputs([]);
        try {
            if (!selectedModel) {
                throw new Error("Please select a model");
            }

            const res = await runCorePromptPreview(
                {
                    model: selectedModel,
                    prompt: content,
                    variables: variableValues,
                },
                runXClient
            );

            const results = res?.data?.results || [];
            setOutputs(results);
        } catch (e) {
            setRunError(e instanceof Error ? e.message : "Failed to run preview");
        } finally {
            setIsRunning(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative z-10 w-full max-w-3xl mx-4 max-h-[80vh] rounded-2xl border border-teams-divider bg-teams shadow-2xl flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-teams-divider bg-gradient-to-r from-teams-hover/30 to-transparent">
                    <div>
                        <h2 className="text-lg font-bold text-foreground">Preview</h2>
                        <p className="text-xs text-muted-foreground mt-0.5">Run this prompt against an LLM and see the output</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-teams-hover teams-transition"
                    >
                        <X className="w-5 h-5 text-foreground" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <div className="text-xs font-medium text-muted-foreground mb-1">Model</div>
                                <div className="relative">
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        disabled={isModelsLoading || isRunning}
                                        className="w-full rounded-xl border border-teams-divider bg-teams px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {allModelOptions.length === 0 ? (
                                            <option value="">{isModelsLoading ? "Loading models..." : "No models"}</option>
                                        ) : (
                                            allModelOptions.map((opt) => (
                                                <option key={`${opt.provider}-${opt.model}`} value={opt.model}>
                                                    {opt.provider} — {opt.model}
                                                </option>
                                            ))
                                        )}
                                    </select>
                                    {isModelsLoading && (
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                                        </div>
                                    )}
                                </div>
                                {modelsError && <div className="mt-2 text-xs text-red-400">{modelsError}</div>}
                            </div>

                            <div className="md:text-right md:self-end">
                                <button
                                    type="button"
                                    onClick={handleRun}
                                    disabled={isRunning || isModelsLoading}
                                    className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 teams-transition disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
                                >
                                    {isRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                    Run Preview
                                </button>
                            </div>
                        </div>

                        {allVariableNames.length > 0 && (
                            <div className="rounded-xl border border-teams-divider bg-teams-hover/20 p-4">
                                <div className="text-xs font-medium text-muted-foreground mb-3">Variables</div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {allVariableNames.map((name) => (
                                        <div key={name}>
                                            <label className="block text-xs text-muted-foreground mb-1">{name}</label>
                                            <input
                                                value={variableValues[name] || ""}
                                                onChange={(e) =>
                                                    setVariableValues((prev) => ({
                                                        ...prev,
                                                        [name]: e.target.value,
                                                    }))
                                                }
                                                disabled={isRunning}
                                                className="w-full rounded-xl border border-teams-divider bg-teams px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60 disabled:cursor-not-allowed"
                                                placeholder={`Enter ${name}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div>
                            <div className="text-xs font-medium text-muted-foreground mb-2">Prompt</div>
                            <div className="bg-teams-hover/30 rounded-xl p-4 border border-teams-divider">
                                <pre className="whitespace-pre-wrap text-xs text-foreground font-mono leading-relaxed">{content}</pre>
                            </div>
                        </div>

                        {runError && (
                            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                                {runError}
                            </div>
                        )}

                        {outputs.length > 0 && (
                            <div className="space-y-3">
                                <div className="text-xs font-medium text-muted-foreground">Output</div>
                                {outputs.map((r, idx) => (
                                    <div key={`${r.name}-${r.model}-${idx}`} className="bg-teams-hover/30 rounded-xl p-4 border border-teams-divider">
                                        <div className="text-xs text-muted-foreground mb-2">{r.name} — {r.model}</div>
                                        <pre className="whitespace-pre-wrap text-sm text-foreground font-sans leading-relaxed">{r.output}</pre>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-teams-divider bg-teams">
                    <div className="flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-5 py-2.5 text-sm font-medium rounded-xl bg-teams-hover hover:bg-teams-icon-hover text-foreground hover:text-white teams-transition shadow-md"
                        >
                            Close Preview
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PreviewModal;
