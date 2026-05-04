// Editable fields: MeetingSummaryData only. Meeting metadata (date, time, attendees, media links) is intentionally excluded.

import type { ElementType } from "react";
import type { MeetingSummaryData } from "@/types/index";
import {
  FileText,
  Target,
  CheckCircle2,
  Star,
  MessageSquare,
  ThumbsUp,
  AlertCircle,
  Clock3,
  Users,
  ListChecks,
  MessageCircle,
  HelpCircle,
  Building2,
} from "lucide-react";

// ---- TagListEditor (T015) ----

interface TagListEditorProps {
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
}

function TagListEditor({ items, onChange, placeholder, label, disabled }: TagListEditorProps) {
  return (
    <div className="space-y-1">
      {label && <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>}
      {items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-1">
          <input
            type="text"
            value={item}
            disabled={disabled}
            placeholder={placeholder ?? ""}
            onChange={(e) => {
              const next = [...items];
              next[idx] = e.target.value;
              onChange(next);
            }}
            className="bg-background border border-input rounded-md px-2 py-1 text-sm flex-1 focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange(items.filter((_, i) => i !== idx))}
            className="text-muted-foreground hover:text-destructive text-xs px-1 disabled:opacity-50"
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange([...items, ""])}
        className="text-xs text-muted-foreground hover:text-foreground mt-1 disabled:opacity-50"
      >
        + Add
      </button>
    </div>
  );
}

// ---- RowEditor (T016) ----

interface ColumnDef {
  key: string;
  label: string;
  type: "text" | "textarea" | "date" | "select";
  options?: string[];
}

interface RowEditorProps {
  rows: Record<string, unknown>[];
  columns: ColumnDef[];
  onChange: (rows: Record<string, unknown>[]) => void;
  disabled?: boolean;
}

function RowEditor({ rows, columns, onChange, disabled }: RowEditorProps) {
  const updateCell = (rowIdx: number, key: string, value: unknown) => {
    onChange(rows.map((row, i) => (i === rowIdx ? { ...row, [key]: value } : row)));
  };

  const addRow = () => {
    const empty: Record<string, unknown> = {};
    columns.forEach((col) => {
      empty[col.key] = col.type === "date" ? null : "";
    });
    onChange([...rows, empty]);
  };

  const removeRow = (idx: number) => {
    onChange(rows.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2">
      {rows.map((row, rowIdx) => (
        <div key={rowIdx} className="border border-input rounded-md p-2 space-y-1 relative pr-6">
          <button
            type="button"
            disabled={disabled}
            onClick={() => removeRow(rowIdx)}
            className="absolute top-1.5 right-1.5 text-muted-foreground hover:text-destructive text-xs disabled:opacity-50"
          >
            ×
          </button>
          {columns.map((col) => (
            <div key={col.key}>
              <label className="text-xs text-muted-foreground block mb-0.5">{col.label}</label>
              {col.type === "textarea" ? (
                <textarea
                  value={(row[col.key] as string) ?? ""}
                  disabled={disabled}
                  rows={2}
                  onChange={(e) => updateCell(rowIdx, col.key, e.target.value)}
                  className="bg-background border border-input rounded-md px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT resize-none"
                />
              ) : col.type === "date" ? (
                <div className="flex items-center gap-1">
                  <input
                    type="date"
                    value={(row[col.key] as string) ?? ""}
                    disabled={disabled}
                    onChange={(e) => updateCell(rowIdx, col.key, e.target.value || null)}
                    className="bg-background border border-input rounded-md px-2 py-1 text-sm flex-1 focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT"
                  />
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => updateCell(rowIdx, col.key, null)}
                    className="text-xs text-muted-foreground hover:text-destructive disabled:opacity-50"
                  >
                    ×
                  </button>
                </div>
              ) : col.type === "select" ? (
                <select
                  value={(row[col.key] as string) ?? ""}
                  disabled={disabled}
                  onChange={(e) => updateCell(rowIdx, col.key, e.target.value)}
                  className="bg-background border border-input rounded-md px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT"
                >
                  <option value="">— Select —</option>
                  {col.options?.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt.charAt(0).toUpperCase() + opt.slice(1)}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={(row[col.key] as string) ?? ""}
                  disabled={disabled}
                  onChange={(e) => updateCell(rowIdx, col.key, e.target.value)}
                  className="bg-background border border-input rounded-md px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT"
                />
              )}
            </div>
          ))}
        </div>
      ))}
      <button
        type="button"
        disabled={disabled}
        onClick={addRow}
        className="text-xs text-muted-foreground hover:text-foreground disabled:opacity-50"
      >
        + Add Row
      </button>
    </div>
  );
}

// ---- Section Header ----

function SectionHeader({ icon: Icon, title }: { icon: ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-2">
      <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
      <span className="text-sm font-semibold">{title}</span>
    </div>
  );
}

// ---- SummaryEditForm (T030: props interface + all onChange handlers) ----

interface SummaryEditFormProps {
  editData: MeetingSummaryData;
  isSaving: boolean;
  onChange: (updated: MeetingSummaryData) => void;
}

export function SummaryEditForm({ editData, isSaving, onChange }: SummaryEditFormProps) {
  const disabled = isSaving;

  return (
    <div className="space-y-6 pb-4">
      {/* T017: Overview */}
      <div>
        <SectionHeader icon={FileText} title="Overview" />
        <div className="pl-6 space-y-2">
          <textarea
            value={editData.overview ?? ""}
            disabled={disabled}
            placeholder="Overview..."
            rows={3}
            onChange={(e) => onChange({ ...editData, overview: e.target.value })}
            className="bg-background border border-input rounded-md px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT resize-none"
          />
          <TagListEditor
            label="Overview Points"
            items={editData.overview_points ?? []}
            disabled={disabled}
            onChange={(pts) => onChange({ ...editData, overview_points: pts })}
          />
        </div>
      </div>

      {/* T018: Meeting Purpose */}
      <div>
        <SectionHeader icon={Target} title="Meeting Purpose" />
        <div className="pl-6 space-y-2">
          <div>
            <label className="text-xs text-muted-foreground block mb-0.5">Type</label>
            <input
              type="text"
              value={editData.meeting_purpose?.type ?? ""}
              disabled={disabled}
              onChange={(e) =>
                onChange({
                  ...editData,
                  meeting_purpose: { ...editData.meeting_purpose, type: e.target.value },
                })
              }
              className="bg-background border border-input rounded-md px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-0.5">Objective</label>
            <textarea
              value={editData.meeting_purpose?.objective ?? ""}
              disabled={disabled}
              rows={2}
              onChange={(e) =>
                onChange({
                  ...editData,
                  meeting_purpose: { ...editData.meeting_purpose, objective: e.target.value },
                })
              }
              className="bg-background border border-input rounded-md px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT resize-none"
            />
          </div>
        </div>
      </div>

      {/* T019: Key Takeaways */}
      <div>
        <SectionHeader icon={CheckCircle2} title="Key Takeaways" />
        <div className="pl-6">
          <TagListEditor
            items={editData.key_takeaways ?? []}
            disabled={disabled}
            onChange={(items) => onChange({ ...editData, key_takeaways: items })}
          />
        </div>
      </div>

      {/* T019: Demo Highlights */}
      <div>
        <SectionHeader icon={Star} title="Demo Highlights" />
        <div className="pl-6">
          <TagListEditor
            items={editData.meeting_demo_highlights ?? []}
            disabled={disabled}
            onChange={(items) => onChange({ ...editData, meeting_demo_highlights: items })}
          />
        </div>
      </div>

      {/* T019: Topics Discussed */}
      <div>
        <SectionHeader icon={MessageSquare} title="Topics Discussed" />
        <div className="pl-6">
          <TagListEditor
            items={editData.topics_discussed ?? []}
            disabled={disabled}
            onChange={(items) => onChange({ ...editData, topics_discussed: items })}
          />
        </div>
      </div>

      {/* T020: Attendee Reactions */}
      <div>
        <SectionHeader icon={ThumbsUp} title="Attendee Reactions" />
        <div className="pl-6 grid grid-cols-2 gap-4">
          <TagListEditor
            label="Liked Most"
            items={editData.attendee_initial_reaction?.liked_most ?? []}
            disabled={disabled}
            onChange={(items) =>
              onChange({
                ...editData,
                attendee_initial_reaction: {
                  ...editData.attendee_initial_reaction,
                  liked_most: items,
                },
              })
            }
          />
          <TagListEditor
            label="Concerns"
            items={editData.attendee_initial_reaction?.concerns ?? []}
            disabled={disabled}
            onChange={(items) =>
              onChange({
                ...editData,
                attendee_initial_reaction: {
                  ...editData.attendee_initial_reaction,
                  concerns: items,
                },
              })
            }
          />
        </div>
      </div>

      {/* T021: Pain Points & Outcomes */}
      <div>
        <SectionHeader icon={AlertCircle} title="Pain Points & Outcomes" />
        <div className="pl-6 grid grid-cols-2 gap-4">
          <TagListEditor
            label="Pain Points"
            items={editData.pain_points_and_outcomes?.pain_points ?? []}
            disabled={disabled}
            onChange={(items) =>
              onChange({
                ...editData,
                pain_points_and_outcomes: {
                  ...editData.pain_points_and_outcomes,
                  pain_points: items,
                },
              })
            }
          />
          <TagListEditor
            label="Desired Outcomes"
            items={editData.pain_points_and_outcomes?.desired_outcomes ?? []}
            disabled={disabled}
            onChange={(items) =>
              onChange({
                ...editData,
                pain_points_and_outcomes: {
                  ...editData.pain_points_and_outcomes,
                  desired_outcomes: items,
                },
              })
            }
          />
        </div>
      </div>

      {/* T022: Timeline & Urgency */}
      <div>
        <SectionHeader icon={Clock3} title="Timeline & Urgency" />
        <div className="pl-6 grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted-foreground block mb-0.5">Timeline</label>
            <input
              type="text"
              value={editData.timeline_and_urgency?.timeline ?? ""}
              disabled={disabled}
              onChange={(e) =>
                onChange({
                  ...editData,
                  timeline_and_urgency: {
                    ...editData.timeline_and_urgency,
                    timeline: e.target.value,
                  },
                })
              }
              className="bg-background border border-input rounded-md px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-0.5">Urgency</label>
            <input
              type="text"
              value={editData.timeline_and_urgency?.urgency ?? ""}
              disabled={disabled}
              onChange={(e) =>
                onChange({
                  ...editData,
                  timeline_and_urgency: {
                    ...editData.timeline_and_urgency,
                    urgency: e.target.value,
                  },
                })
              }
              className="bg-background border border-input rounded-md px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT"
            />
          </div>
        </div>
      </div>

      {/* T023: Sentiment Analysis */}
      <div>
        <SectionHeader icon={ThumbsUp} title="Sentiment Analysis" />
        <div className="pl-6 space-y-2">
          <div>
            <label className="text-xs text-muted-foreground block mb-0.5">Sentiment</label>
            <select
              value={editData.sentiment_analysis?.sentiment ?? ""}
              disabled={disabled}
              onChange={(e) =>
                onChange({
                  ...editData,
                  sentiment_analysis: {
                    ...editData.sentiment_analysis,
                    sentiment: e.target.value,
                  },
                })
              }
              className="bg-background border border-input rounded-md px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT"
            >
              <option value="">— Select —</option>
              <option value="positive">Positive</option>
              <option value="negative">Negative</option>
              <option value="neutral">Neutral</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-0.5">Emotion Level</label>
            <input
              type="text"
              value={editData.sentiment_analysis?.emotion_level ?? ""}
              disabled={disabled}
              onChange={(e) =>
                onChange({
                  ...editData,
                  sentiment_analysis: {
                    ...editData.sentiment_analysis,
                    emotion_level: e.target.value,
                  },
                })
              }
              className="bg-background border border-input rounded-md px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-0.5">Details</label>
            <textarea
              value={editData.sentiment_analysis?.details ?? ""}
              disabled={disabled}
              rows={2}
              onChange={(e) =>
                onChange({
                  ...editData,
                  sentiment_analysis: {
                    ...editData.sentiment_analysis,
                    details: e.target.value,
                  },
                })
              }
              className="bg-background border border-input rounded-md px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT resize-none"
            />
          </div>
        </div>
      </div>

      {/* T024: Stakeholders */}
      <div>
        <SectionHeader icon={Users} title="Stakeholders" />
        <div className="pl-6">
          <RowEditor
            rows={(editData.stakeholders ?? []) as unknown as Record<string, unknown>[]}
            columns={[
              { key: "name", label: "Name", type: "text" },
              { key: "role", label: "Role", type: "text" },
            ]}
            disabled={disabled}
            onChange={(rows) =>
              onChange({ ...editData, stakeholders: rows as unknown as typeof editData.stakeholders })
            }
          />
        </div>
      </div>

      {/* T025: Next Steps */}
      <div>
        <SectionHeader icon={ListChecks} title="Next Steps" />
        <div className="pl-6 space-y-4">
          {(["my_actions", "customer_actions", "unknown_actions"] as const).map((key) => {
            const labels: Record<string, string> = {
              my_actions: "My Actions",
              customer_actions: "Customer Actions",
              unknown_actions: "Unknown Actions",
            };
            return (
              <div key={key}>
                <p className="text-xs font-medium text-muted-foreground mb-1">{labels[key]}</p>
                <RowEditor
                  rows={(editData.next_steps?.[key] ?? []) as unknown as Record<string, unknown>[]}
                  columns={[
                    { key: "description", label: "Description", type: "text" },
                    { key: "due_date", label: "Due Date", type: "date" },
                  ]}
                  disabled={disabled}
                  onChange={(rows) =>
                    onChange({
                      ...editData,
                      next_steps: {
                        ...editData.next_steps,
                        [key]: rows as unknown as typeof editData.next_steps.my_actions,
                      },
                    })
                  }
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* T026: Action Items */}
      <div>
        <SectionHeader icon={CheckCircle2} title="Action Items" />
        <div className="pl-6">
          <RowEditor
            rows={(editData.action_item ?? []) as unknown as Record<string, unknown>[]}
            columns={[
              { key: "task", label: "Task", type: "text" },
              { key: "sentence", label: "Context sentence", type: "textarea" },
            ]}
            disabled={disabled}
            onChange={(rows) =>
              onChange({ ...editData, action_item: rows as unknown as typeof editData.action_item })
            }
          />
        </div>
      </div>

      {/* T027: Feedback */}
      <div>
        <SectionHeader icon={MessageCircle} title="Feedback" />
        <div className="pl-6">
          <TagListEditor
            items={editData.feedback ?? []}
            disabled={disabled}
            onChange={(items) => onChange({ ...editData, feedback: items })}
          />
        </div>
      </div>

      {/* T027: Unanswered Questions */}
      <div>
        <SectionHeader icon={HelpCircle} title="Unanswered Questions" />
        <div className="pl-6">
          <TagListEditor
            items={editData.unanswered_questions ?? []}
            disabled={disabled}
            onChange={(items) => onChange({ ...editData, unanswered_questions: items })}
          />
        </div>
      </div>

      {/* T028: Small Talk */}
      <div>
        <SectionHeader icon={MessageSquare} title="Small Talk" />
        <div className="pl-6">
          <RowEditor
            rows={(editData.small_talk ?? []) as unknown as Record<string, unknown>[]}
            columns={[
              { key: "topic", label: "Topic", type: "text" },
              { key: "question", label: "Question", type: "text" },
              { key: "answer", label: "Answer", type: "text" },
              {
                key: "sentiment",
                label: "Sentiment",
                type: "select",
                options: ["positive", "negative", "neutral"],
              },
            ]}
            disabled={disabled}
            onChange={(rows) =>
              onChange({ ...editData, small_talk: rows as unknown as typeof editData.small_talk })
            }
          />
        </div>
      </div>

      {/* T029: Competitor Mentions */}
      <div>
        <SectionHeader icon={Building2} title="Competitor Mentions" />
        <div className="pl-6">
          <RowEditor
            rows={(editData.competitor_talks ?? []) as unknown as Record<string, unknown>[]}
            columns={[
              { key: "competitor_id", label: "Competitor ID", type: "text" },
              { key: "competitor_name", label: "Name", type: "text" },
              { key: "summary", label: "Summary", type: "textarea" },
              { key: "talk", label: "Original mention", type: "textarea" },
            ]}
            disabled={disabled}
            onChange={(rows) =>
              onChange({
                ...editData,
                competitor_talks: rows as unknown as typeof editData.competitor_talks,
              })
            }
          />
        </div>
      </div>
    </div>
  );
}
