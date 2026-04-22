import { useState, useEffect, useCallback } from "react";
import { X, Plus, Eye, EyeOff, ChevronDown, ChevronRight, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { ObjectionCategory, ObjectionSensitivity } from "@/types";
import ObjectionHandlingPreview from "./ObjectionHandlingPreview";
import ObjectionHandlingVersionHistory from "./ObjectionHandlingVersionHistory";

type FormPayload = Omit<ObjectionCategory, "id" | "createdDate" | "modifiedDate" | "versionHistory" | "isActive">;

interface ObjectionHandlingEditProps {
  category: ObjectionCategory | null; // null = create mode
  allCategories: ObjectionCategory[];
  onSave: (payload: FormPayload) => void;
  onCancel: () => void;
}

const EMPTY_FORM: FormPayload = {
  label: "",
  triggerPhrases: [],
  intentSignals: [],
  recommendedResponse: "",
  talkTrack: "",
  proofPoints: "",
  suggestedFollowUpQuestions: "",
  sensitivity: "Strict",
};

export default function ObjectionHandlingEdit({
  category,
  allCategories,
  onSave,
  onCancel,
}: ObjectionHandlingEditProps) {
  const isEditMode = category !== null;

  const [form, setForm] = useState<FormPayload>(EMPTY_FORM);
  const [initialForm, setInitialForm] = useState<FormPayload>(EMPTY_FORM);
  const [isDirty, setIsDirty] = useState(false);
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [triggerPhraseInput, setTriggerPhraseInput] = useState("");
  const [intentSignalInput, setIntentSignalInput] = useState("");

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Pre-populate form when editing
  useEffect(() => {
    if (category) {
      const initial: FormPayload = {
        label: category.label,
        triggerPhrases: [...category.triggerPhrases],
        intentSignals: [...category.intentSignals],
        recommendedResponse: category.recommendedResponse,
        talkTrack: category.talkTrack,
        proofPoints: category.proofPoints,
        suggestedFollowUpQuestions: category.suggestedFollowUpQuestions,
        sensitivity: category.sensitivity,
      };
      setForm(initial);
      setInitialForm(initial);
      setIsDirty(false);
    } else {
      setForm(EMPTY_FORM);
      setInitialForm(EMPTY_FORM);
      setIsDirty(false);
    }
    setErrors({});
    setShowPreview(false);
  }, [category]);

  // Track dirty state
  useEffect(() => {
    const dirty = JSON.stringify(form) !== JSON.stringify(initialForm);
    setIsDirty(dirty);
  }, [form, initialForm]);

  const updateField = useCallback(<K extends keyof FormPayload>(key: K, value: FormPayload[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Clear field error on change
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  // Tag input helpers
  const addTag = (field: "triggerPhrases" | "intentSignals", value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    updateField(field, [...form[field], trimmed]);
  };

  const removeTag = (field: "triggerPhrases" | "intentSignals", index: number) => {
    updateField(field, form[field].filter((_, i) => i !== index));
  };

  const handleTagKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    field: "triggerPhrases" | "intentSignals",
    inputValue: string,
    setInputValue: (v: string) => void
  ) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(field, inputValue);
      setInputValue("");
    } else if (e.key === "Backspace" && !inputValue && form[field].length > 0) {
      removeTag(field, form[field].length - 1);
    }
  };

  // Validation
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!form.label.trim()) {
      newErrors.label = "Label is required.";
    } else {
      const duplicate = allCategories.find(
        (c) => c.label.toLowerCase() === form.label.trim().toLowerCase() && c.id !== category?.id
      );
      if (duplicate) {
        newErrors.label = "A category with this label already exists.";
      }
    }

    if (form.triggerPhrases.length === 0) {
      newErrors.triggerPhrases = "At least one trigger phrase is required.";
    }

    const hasGuidance =
      form.recommendedResponse.trim() ||
      form.talkTrack.trim() ||
      form.proofPoints.trim() ||
      form.suggestedFollowUpQuestions.trim();

    if (!hasGuidance) {
      newErrors.guidance = "At least one guidance field must be filled.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave({
      ...form,
      label: form.label.trim(),
    });
  };

  const handleCancelClick = () => {
    if (isDirty) {
      setShowUnsavedDialog(true);
    } else {
      onCancel();
    }
  };

  const isFormValid = (): boolean => {
    if (!form.label.trim()) return false;
    const duplicate = allCategories.find(
      (c) => c.label.toLowerCase() === form.label.trim().toLowerCase() && c.id !== category?.id
    );
    if (duplicate) return false;
    if (form.triggerPhrases.length === 0) return false;
    const hasGuidance =
      form.recommendedResponse.trim() ||
      form.talkTrack.trim() ||
      form.proofPoints.trim() ||
      form.suggestedFollowUpQuestions.trim();
    return !!hasGuidance;
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-white border-l border-gray-200">
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 shrink-0">
        <h2 className="text-sm font-semibold text-gray-800">
          {isEditMode ? "Edit Objection Category" : "New Objection Category"}
        </h2>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowPreview(!showPreview)}
            className="text-xs gap-1"
          >
            {showPreview ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPreview ? "Hide Preview" : "Preview"}
          </Button>
          <Button size="sm" variant="ghost" onClick={handleCancelClick}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={!isFormValid()}
          >
            Save
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        {/* Form area */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">

          {/* Label */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-700">
              Label <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.label}
              onChange={(e) => updateField("label", e.target.value)}
              placeholder="e.g. Pricing Objection"
              className={cn("h-8 text-sm", errors.label && "border-red-400")}
            />
            {errors.label && (
              <p className="text-xs text-red-500">{errors.label}</p>
            )}
          </div>

          {/* Trigger Phrases */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-700">
              Trigger Phrases <span className="text-red-500">*</span>
            </label>
            <div className={cn(
              "min-h-[36px] border rounded-md px-2 py-1.5 flex flex-wrap gap-1.5 items-center",
              errors.triggerPhrases ? "border-red-400" : "border-gray-200"
            )}>
              {form.triggerPhrases.map((phrase, i) => (
                <Badge key={i} variant="secondary" className="text-xs gap-1 pr-1">
                  {phrase}
                  <button
                    onClick={() => removeTag("triggerPhrases", i)}
                    className="ml-0.5 hover:text-red-500"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </Badge>
              ))}
              <input
                value={triggerPhraseInput}
                onChange={(e) => setTriggerPhraseInput(e.target.value)}
                onKeyDown={(e) => handleTagKeyDown(e, "triggerPhrases", triggerPhraseInput, setTriggerPhraseInput)}
                onBlur={() => {
                  if (triggerPhraseInput.trim()) {
                    addTag("triggerPhrases", triggerPhraseInput);
                    setTriggerPhraseInput("");
                  }
                }}
                placeholder={form.triggerPhrases.length === 0 ? "Type and press Enter or comma to add..." : ""}
                className="flex-1 min-w-[120px] outline-none text-xs bg-transparent"
              />
            </div>
            {errors.triggerPhrases && (
              <p className="text-xs text-red-500">{errors.triggerPhrases}</p>
            )}
            <p className="text-xs text-gray-400">Press Enter or comma to add each phrase.</p>
          </div>

          {/* Intent Signals */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-700">Intent Signals (optional)</label>
            <div className="min-h-[36px] border border-gray-200 rounded-md px-2 py-1.5 flex flex-wrap gap-1.5 items-center">
              {form.intentSignals.map((signal, i) => (
                <Badge key={i} variant="outline" className="text-xs gap-1 pr-1">
                  {signal}
                  <button
                    onClick={() => removeTag("intentSignals", i)}
                    className="ml-0.5 hover:text-red-500"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </Badge>
              ))}
              <input
                value={intentSignalInput}
                onChange={(e) => setIntentSignalInput(e.target.value)}
                onKeyDown={(e) => handleTagKeyDown(e, "intentSignals", intentSignalInput, setIntentSignalInput)}
                onBlur={() => {
                  if (intentSignalInput.trim()) {
                    addTag("intentSignals", intentSignalInput);
                    setIntentSignalInput("");
                  }
                }}
                placeholder={form.intentSignals.length === 0 ? "Type and press Enter..." : ""}
                className="flex-1 min-w-[120px] outline-none text-xs bg-transparent"
              />
            </div>
          </div>

          {/* Detection Sensitivity */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <label className="text-xs font-medium text-gray-700">Detection Sensitivity</label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-3.5 w-3.5 text-gray-400 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[260px] text-xs" side="right">
                    <p><strong>Strict:</strong> Keyword match only — fewer false positives, misses some edge cases.</p>
                    <p className="mt-1"><strong>Broad:</strong> NLP intent-based — wider coverage, higher false positive risk.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="flex gap-2">
              {(["Strict", "Broad"] as ObjectionSensitivity[]).map((level) => (
                <button
                  key={level}
                  onClick={() => updateField("sensitivity", level)}
                  className={cn(
                    "flex-1 py-1.5 text-xs font-medium rounded-md border transition-colors",
                    form.sensitivity === level
                      ? level === "Strict"
                        ? "bg-blue-50 border-blue-400 text-blue-700"
                        : "bg-amber-50 border-amber-400 text-amber-700"
                      : "bg-white border-gray-200 text-gray-500 hover:border-gray-300"
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Guidance fields */}
          {errors.guidance && (
            <p className="text-xs text-red-500 -mt-1">{errors.guidance}</p>
          )}

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-700">Recommended Response</label>
            <Textarea
              value={form.recommendedResponse}
              onChange={(e) => updateField("recommendedResponse", e.target.value)}
              placeholder="What should the rep say when this objection is raised?"
              rows={3}
              className="text-sm resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-700">Talk Track</label>
            <Textarea
              value={form.talkTrack}
              onChange={(e) => updateField("talkTrack", e.target.value)}
              placeholder="Step-by-step conversation guide..."
              rows={3}
              className="text-sm resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-700">Proof Points</label>
            <Textarea
              value={form.proofPoints}
              onChange={(e) => updateField("proofPoints", e.target.value)}
              placeholder="Evidence, case studies, or data to support the response..."
              rows={3}
              className="text-sm resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-700">Suggested Follow-Up Questions</label>
            <Textarea
              value={form.suggestedFollowUpQuestions}
              onChange={(e) => updateField("suggestedFollowUpQuestions", e.target.value)}
              placeholder="Questions to ask after addressing the objection..."
              rows={3}
              className="text-sm resize-none"
            />
          </div>

          {/* Version History (edit mode only) */}
          {isEditMode && category && category.versionHistory?.length > 0 && (
            <ObjectionHandlingVersionHistory versionHistory={category.versionHistory} />
          )}

          <div className="h-4" />
        </div>

        {/* Preview panel */}
        {showPreview && (
          <div className="w-[340px] border-l border-gray-200 overflow-y-auto shrink-0">
            <ObjectionHandlingPreview form={form} />
          </div>
        )}
      </div>

      {/* Unsaved changes dialog */}
      <AlertDialog open={showUnsavedDialog} onOpenChange={setShowUnsavedDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>You have unsaved changes.</AlertDialogTitle>
            <AlertDialogDescription>
              If you leave, your changes will be discarded. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowUnsavedDialog(false)}>
              Stay
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setShowUnsavedDialog(false);
                onCancel();
              }}
            >
              Leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
