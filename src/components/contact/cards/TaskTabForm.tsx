import { RichTextEditor } from '@/components/common/RichTextEditor';
import { Checkbox } from '@/components/ui/checkbox';

export interface TaskFormData {
  body: string;
  dueDate: string;
  isCompleted: boolean;
}

interface TaskTabFormProps {
  data: TaskFormData;
  onChange: (data: TaskFormData) => void;
}

export function TaskTabForm({ data, onChange }: TaskTabFormProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Task description */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">
          Task <span className="text-destructive">*</span>
        </label>
        <RichTextEditor
          value={data.body}
          onChange={(v) => onChange({ ...data, body: v })}
          placeholder="e.g. Send follow-up deck"
        />
      </div>

      {/* Due date */}
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Due Date</label>
        <input
          type="date"
          value={data.dueDate}
          onChange={(e) => onChange({ ...data, dueDate: e.target.value })}
          className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Completion state */}
      <div className="flex items-center gap-2">
        <Checkbox
          id="task-completed"
          checked={data.isCompleted}
          onCheckedChange={(checked) => onChange({ ...data, isCompleted: checked === true })}
        />
        <label htmlFor="task-completed" className="text-sm font-medium cursor-pointer">
          Mark as completed
        </label>
      </div>
    </div>
  );
}
