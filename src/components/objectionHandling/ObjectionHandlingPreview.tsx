import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ObjectionSensitivity } from "@/types";

type FormPayload = {
  label: string;
  triggerPhrases: string[];
  intentSignals: string[];
  recommendedResponse: string;
  talkTrack: string;
  proofPoints: string;
  suggestedFollowUpQuestions: string;
  sensitivity: ObjectionSensitivity;
};

interface ObjectionHandlingPreviewProps {
  form: FormPayload;
}

export default function ObjectionHandlingPreview({ form }: ObjectionHandlingPreviewProps) {
  const hasLabel = form.label.trim();
  const hasGuidance =
    form.recommendedResponse.trim() ||
    form.talkTrack.trim() ||
    form.proofPoints.trim() ||
    form.suggestedFollowUpQuestions.trim();

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Rep View Preview</p>
        <Badge
          variant="outline"
          className={
            form.sensitivity === "Strict"
              ? "text-blue-700 border-blue-300 bg-blue-50 text-xs"
              : "text-amber-700 border-amber-300 bg-amber-50 text-xs"
          }
        >
          {form.sensitivity}
        </Badge>
      </div>

      <Card className="border border-gray-200 shadow-sm">
        <CardHeader className="pb-2 pt-3 px-4">
          <CardTitle className="text-sm font-semibold text-gray-800">
            {hasLabel ? form.label : <span className="text-gray-400 italic">Untitled Category</span>}
          </CardTitle>
          {form.triggerPhrases.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-1">
              {form.triggerPhrases.slice(0, 5).map((phrase, i) => (
                <Badge key={i} variant="secondary" className="text-xs">
                  {phrase}
                </Badge>
              ))}
              {form.triggerPhrases.length > 5 && (
                <Badge variant="secondary" className="text-xs text-gray-400">
                  +{form.triggerPhrases.length - 5} more
                </Badge>
              )}
            </div>
          )}
        </CardHeader>

        <CardContent className="px-4 pb-4 space-y-3">
          {!hasGuidance ? (
            <p className="text-xs text-gray-400 italic">No guidance content yet.</p>
          ) : (
            <>
              {form.recommendedResponse.trim() && (
                <Section title="Recommended Response" content={form.recommendedResponse} />
              )}
              {form.talkTrack.trim() && (
                <Section title="Talk Track" content={form.talkTrack} />
              )}
              {form.proofPoints.trim() && (
                <Section title="Proof Points" content={form.proofPoints} />
              )}
              {form.suggestedFollowUpQuestions.trim() && (
                <Section title="Follow-Up Questions" content={form.suggestedFollowUpQuestions} />
              )}
            </>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-gray-400 text-center">
        Preview — design subject to change
      </p>
    </div>
  );
}

function Section({ title, content }: { title: string; content: string }) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs font-medium text-gray-500">{title}</p>
      <p className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed">{content}</p>
    </div>
  );
}
