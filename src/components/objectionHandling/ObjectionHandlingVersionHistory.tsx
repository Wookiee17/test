import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { ObjectionCategoryVersion } from "@/types";
import { cn } from "@/lib/utils";

interface ObjectionHandlingVersionHistoryProps {
  versionHistory: ObjectionCategoryVersion[];
}

export default function ObjectionHandlingVersionHistory({
  versionHistory,
}: ObjectionHandlingVersionHistoryProps) {
  const [open, setOpen] = useState(false);

  if (!versionHistory || versionHistory.length === 0) return null;

  return (
    <div className="border border-gray-200 rounded-md overflow-hidden">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
      >
        <span className="text-xs font-medium text-gray-600">
          Version History ({versionHistory.length})
        </span>
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
        )}
      </button>

      {open && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="px-3 py-2 text-left font-medium text-gray-500 whitespace-nowrap">Version</th>
                <th className="px-3 py-2 text-left font-medium text-gray-500 whitespace-nowrap">Editor</th>
                <th className="px-3 py-2 text-left font-medium text-gray-500 whitespace-nowrap">Timestamp</th>
                <th className="px-3 py-2 text-left font-medium text-gray-500">Fields Changed</th>
              </tr>
            </thead>
            <tbody>
              {[...versionHistory].reverse().map((v) => (
                <tr
                  key={v.versionNumber}
                  className={cn(
                    "border-b border-gray-100 last:border-0",
                    v.versionNumber === versionHistory.length
                      ? "bg-blue-50/40"
                      : "bg-white"
                  )}
                >
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap font-medium">
                    v{v.versionNumber}
                    {v.versionNumber === versionHistory.length && (
                      <span className="ml-1 text-blue-600 font-normal">(latest)</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-gray-700 whitespace-nowrap">{v.editorDisplayName}</td>
                  <td className="px-3 py-2 text-gray-500 whitespace-nowrap">
                    {formatTimestamp(v.timestamp)}
                  </td>
                  <td className="px-3 py-2 text-gray-500">
                    {v.changedFields && v.changedFields.length > 0
                      ? v.changedFields.join(", ")
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function formatTimestamp(ts: string): string {
  try {
    const d = new Date(ts);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return ts;
  }
}
