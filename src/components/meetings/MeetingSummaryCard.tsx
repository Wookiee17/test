import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  HelpCircle,
  ListChecks,
  Loader2,
  Maximize2,
  MessageCircle,
  MessageSquare,
  Sparkles,
  Star,
  Target,
  ThumbsUp,
  Users,
} from "lucide-react";
import { useState } from "react";
import type { MeetingSummaryData } from "@/types/index";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface MeetingSummaryCardProps {
  data: MeetingSummaryData | null;
  loading: boolean;
  meetingSubject?: string;
}

function SummaryContent({
  data,
  loading,
  meetingSubject,
}: MeetingSummaryCardProps) {
  return (
    <>
      {loading ? (
        <div className="flex justify-center items-center py-8">
          <Loader2 className="w-8 h-8 animate-spin text-teams-icon-DEFAULT" />
          <span className="ml-3 text-sm text-muted-foreground">
            Loading meeting summary...
          </span>
        </div>
      ) : data ? (
        <div className="space-y-4">
          {/* Meeting Overview */}
          {(data.overview_points?.length > 0 || data.overview) && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-teams-icon-DEFAULT" />
                <h3 className="text-sm font-medium">Meeting Overview</h3>
              </div>
              <div className="pl-6 bg-muted/50 p-3 rounded-md">
                {data.overview_points?.length > 0 ? (
                  <ul className="space-y-1">
                    {data.overview_points.map((point, index) => (
                      <li
                        key={`overview-point-${index}`}
                        className="text-sm text-muted-foreground flex items-start gap-2"
                      >
                        <span className="text-teams-icon-DEFAULT">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">{data.overview}</p>
                )}
              </div>
            </div>
          )}

          {/* Meeting Purpose */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-teams-icon-DEFAULT" />
              <h3 className="text-sm font-medium">Meeting Purpose</h3>
            </div>
            <div className="pl-6 space-y-2">
              {data.meeting_purpose?.type && (
                <div className="mb-2">
                  <span className="text-xs bg-teams-icon-DEFAULT/10 text-teams-icon-DEFAULT px-2 py-0.5 rounded-full">
                    {data.meeting_purpose.type}
                  </span>
                </div>
              )}
              <p className="text-sm text-muted-foreground">
                {data.meeting_purpose?.objective ||
                  `Discussion related to ${meetingSubject || "the meeting"}`}
              </p>
            </div>
          </div>

          {/* Key Takeaways */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-teams-icon-DEFAULT" />
              <h3 className="text-sm font-medium">Key Takeaways</h3>
            </div>
            <ul className="pl-6 space-y-1">
              {data.key_takeaways?.length > 0 ? (
                data.key_takeaways.map((takeaway, index) => (
                  <li
                    key={`takeaway-${index}`}
                    className="text-sm text-muted-foreground flex items-start gap-2"
                  >
                    <span className="text-teams-icon-DEFAULT">•</span>
                    <span>{takeaway}</span>
                  </li>
                ))
              ) : (
                <li className="text-sm text-muted-foreground">
                  No key takeaways recorded for this meeting.
                </li>
              )}
            </ul>
          </div>

          {/* Demo Highlights */}
          {data.meeting_demo_highlights?.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Star className="w-4 h-4 text-teams-icon-DEFAULT" />
                <h3 className="text-sm font-medium">Demo Highlights</h3>
              </div>
              <ul className="pl-6 space-y-1">
                {data.meeting_demo_highlights.map((highlight, index) => (
                  <li
                    key={`demo-highlight-${index}`}
                    className="text-sm text-muted-foreground flex items-start gap-2"
                  >
                    <span className="text-teams-icon-DEFAULT">•</span>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Topics Discussed */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-4 h-4 text-teams-icon-DEFAULT" />
              <h3 className="text-sm font-medium">Topics Discussed</h3>
            </div>
            <ul className="pl-6 space-y-1">
              {data.topics_discussed?.length > 0 ? (
                data.topics_discussed.map((topic, index) => (
                  <li
                    key={`topic-${index}`}
                    className="text-sm text-muted-foreground flex items-start gap-2"
                  >
                    <span className="text-teams-icon-DEFAULT">•</span>
                    <span>{topic}</span>
                  </li>
                ))
              ) : (
                <li className="text-sm text-muted-foreground">
                  No topics recorded for this meeting.
                </li>
              )}
            </ul>
          </div>

          {/* Attendee Reactions */}
          {(data.attendee_initial_reaction?.liked_most?.length > 0 ||
            data.attendee_initial_reaction?.concerns?.length > 0) && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <ThumbsUp className="w-4 h-4 text-teams-icon-DEFAULT" />
                <h3 className="text-sm font-medium">Attendee Reactions</h3>
              </div>
              <div className="pl-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.attendee_initial_reaction?.liked_most?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-medium text-muted-foreground mb-2">
                      Liked Most
                    </h4>
                    <ul className="space-y-1">
                      {data.attendee_initial_reaction.liked_most.map(
                        (item, index) => (
                          <li
                            key={`liked-${index}`}
                            className="text-sm text-muted-foreground flex items-start gap-2"
                          >
                            <span className="text-green-500">•</span>
                            <span>{item}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                )}
                {data.attendee_initial_reaction?.concerns?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-medium text-muted-foreground mb-2">
                      Concerns
                    </h4>
                    <ul className="space-y-1">
                      {data.attendee_initial_reaction.concerns.map(
                        (item, index) => (
                          <li
                            key={`concern-${index}`}
                            className="text-sm text-muted-foreground flex items-start gap-2"
                          >
                            <span className="text-amber-500">•</span>
                            <span>{item}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Pain Points & Outcomes */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-teams-icon-DEFAULT" />
              <h3 className="text-sm font-medium">Pain Points & Outcomes</h3>
            </div>
            <div className="pl-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-2">
                  Pain Points
                </h4>
                <ul className="space-y-1">
                  {data.pain_points_and_outcomes?.pain_points?.length > 0 ? (
                    data.pain_points_and_outcomes.pain_points.map(
                      (point, index) => (
                        <li
                          key={`pain-${index}`}
                          className="text-sm text-muted-foreground flex items-start gap-2"
                        >
                          <span className="text-amber-500">•</span>
                          <span>{point}</span>
                        </li>
                      )
                    )
                  ) : (
                    <li className="text-sm text-muted-foreground">
                      No pain points identified
                    </li>
                  )}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-2">
                  Desired Outcomes
                </h4>
                <ul className="space-y-1">
                  {data.pain_points_and_outcomes?.desired_outcomes?.length >
                  0 ? (
                    data.pain_points_and_outcomes.desired_outcomes.map(
                      (outcome, index) => (
                        <li
                          key={`outcome-${index}`}
                          className="text-sm text-muted-foreground flex items-start gap-2"
                        >
                          <span className="text-green-500">•</span>
                          <span>{outcome}</span>
                        </li>
                      )
                    )
                  ) : (
                    <li className="text-sm text-muted-foreground">
                      No desired outcomes identified
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </div>

          {/* Timeline & Urgency */}
          {data.timeline_and_urgency && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock3 className="w-4 h-4 text-teams-icon-DEFAULT" />
                <h3 className="text-sm font-medium">Timeline & Urgency</h3>
              </div>
              <div className="pl-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">
                    Timeline
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {data.timeline_and_urgency.timeline ||
                      "No timeline information available"}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-medium text-muted-foreground mb-2">
                    Urgency
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {data.timeline_and_urgency.urgency ||
                      "No urgency information available"}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Sentiment Analysis */}
          {data.sentiment_analysis && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <ThumbsUp className="w-4 h-4 text-teams-icon-DEFAULT" />
                <h3 className="text-sm font-medium">Sentiment Analysis</h3>
              </div>
              <div className="pl-6 bg-muted/50 p-3 rounded-md">
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      data.sentiment_analysis.sentiment === "positive"
                        ? "bg-green-100 text-green-700"
                        : data.sentiment_analysis.sentiment === "negative"
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {data.sentiment_analysis.sentiment}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Emotion Level:{" "}
                    {data.sentiment_analysis.emotion_level || "0"}%
                  </span>
                </div>

                {data.sentiment_analysis.emotion_level && (
                  <div className="w-full bg-muted rounded-full h-2 mb-3">
                    <div
                      className={`h-2 rounded-full ${
                        data.sentiment_analysis.sentiment === "positive"
                          ? "bg-green-500"
                          : data.sentiment_analysis.sentiment === "negative"
                          ? "bg-red-500"
                          : "bg-amber-500"
                      }`}
                      style={{
                        width: `${Math.min(
                          parseInt(data.sentiment_analysis.emotion_level) || 0,
                          100
                        )}%`,
                      }}
                    ></div>
                  </div>
                )}

                {data.sentiment_analysis.details && (
                  <p className="text-sm text-muted-foreground">
                    {data.sentiment_analysis.details}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Stakeholders */}
          {data.stakeholders?.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-teams-icon-DEFAULT" />
                <h3 className="text-sm font-medium">Stakeholders</h3>
              </div>
              <div className="pl-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.stakeholders.map((stakeholder, index) => (
                    <div
                      key={`stakeholder-${index}`}
                      className="flex items-center gap-2 bg-muted/50 p-2 rounded-md"
                    >
                      <div className="h-8 w-8 rounded-full bg-teams-icon-DEFAULT/20 flex items-center justify-center text-teams-icon-DEFAULT font-medium text-sm">
                        {stakeholder.name
                          ? stakeholder.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                          : "?"}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {stakeholder.name || "Unknown"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {stakeholder.role || "Role not specified"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Next Steps */}
          {data.next_steps &&
            (data.next_steps.my_actions?.length > 0 ||
              data.next_steps.customer_actions?.length > 0 ||
              data.next_steps.unknown_actions?.length > 0) && (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <ListChecks className="w-4 h-4 text-teams-icon-DEFAULT" />
                  <h3 className="text-sm font-medium">Next Steps</h3>
                </div>
                <div className="pl-6 space-y-3">
                  {[
                    { label: "My Actions", items: data.next_steps.my_actions },
                    { label: "Customer Actions", items: data.next_steps.customer_actions },
                    { label: "Unknown Actions", items: data.next_steps.unknown_actions },
                  ]
                    .filter(({ items }) => items?.length > 0)
                    .map(({ label, items }) => (
                      <div key={label}>
                        <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-1 ${label === "My Actions" ? "bg-blue-100 text-blue-700" : label === "Customer Actions" ? "bg-amber-100 text-amber-700" : "bg-muted text-muted-foreground"}`}>{label}</span>
                        <div className="space-y-1">
                          {items.map((action, index) => (
                            <div key={`${label}-${index}`} className="text-sm">
                              <span className="text-muted-foreground">{action.description}</span>
                              {action.due_date && (
                                <span className="text-muted-foreground/70 ml-1 text-xs">· Due: {action.due_date}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

          {/* Action Items */}
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-teams-icon-DEFAULT" />
              <h3 className="text-sm font-medium">Action Items</h3>
            </div>
            <div className="pl-6">
              {data.action_item?.length > 0 ? (
                <div className="space-y-3">
                  {data.action_item.map((item, index) => (
                    <div
                      key={`action-${index}`}
                      className="bg-muted/50 p-3 rounded-md"
                    >
                      <p className="text-sm font-medium mb-1">{item.task}</p>
                      {item.sentence && (
                        <p className="text-xs text-muted-foreground italic">
                          "{item.sentence}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No action items identified
                </p>
              )}
            </div>
          </div>

          {/* Feedback */}
          {data.feedback?.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <MessageCircle className="w-4 h-4 text-teams-icon-DEFAULT" />
                <h3 className="text-sm font-medium">Feedback</h3>
              </div>
              <ul className="pl-6 space-y-1">
                {data.feedback.map((item, index) => (
                  <li
                    key={`feedback-${index}`}
                    className="text-sm text-muted-foreground flex items-start gap-2"
                  >
                    <span className="text-teams-icon-DEFAULT">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Small Talk */}
          {data.small_talk?.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-4 h-4 text-teams-icon-DEFAULT" />
                <h3 className="text-sm font-medium">Small Talk</h3>
              </div>
              <div className="pl-6 space-y-3">
                {data.small_talk.map((talk, index) => (
                  <div
                    key={`small-talk-${index}`}
                    className="bg-muted/50 p-3 rounded-md"
                  >
                    {talk.topic && (
                      <div className="flex items-center gap-1 mb-2">
                        <span className="text-xs bg-teams-icon-DEFAULT/10 text-teams-icon-DEFAULT px-2 py-0.5 rounded-full">
                          {talk.topic}
                        </span>
                        {talk.sentiment && (
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              talk.sentiment === "positive"
                                ? "bg-green-100 text-green-700"
                                : talk.sentiment === "negative"
                                ? "bg-red-100 text-red-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {talk.sentiment}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="space-y-2">
                      {talk.question && (
                        <div className="flex items-start gap-2">
                          <div className="h-6 w-6 rounded-full bg-teams-icon-DEFAULT/20 flex items-center justify-center text-teams-icon-DEFAULT font-medium text-xs shrink-0 mt-0.5">
                            Q
                          </div>
                          <p className="text-sm">{talk.question}</p>
                        </div>
                      )}
                      {talk.answer && (
                        <div className="flex items-start gap-2">
                          <div className="h-6 w-6 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-medium text-xs shrink-0 mt-0.5">
                            A
                          </div>
                          <p className="text-sm">{talk.answer}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Competitor Mentions */}
          {data.competitor_talks?.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-4 h-4 text-teams-icon-DEFAULT" />
                <h3 className="text-sm font-medium">Competitor Mentions</h3>
              </div>
              <div className="pl-6 space-y-3">
                {data.competitor_talks.map((competitor, index) => (
                  <div
                    key={`competitor-${index}`}
                    className="bg-muted/50 p-3 rounded-md"
                  >
                    <div className="flex items-center gap-1 mb-2">
                      <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                        {competitor.competitor_name}
                      </span>
                    </div>
                    <p className="text-sm mb-2">{competitor.summary}</p>
                    {competitor.talk && (
                      <p className="text-xs text-muted-foreground italic">
                        Original mention: "{competitor.talk}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Unanswered Questions */}
          {data.unanswered_questions?.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <HelpCircle className="w-4 h-4 text-teams-icon-DEFAULT" />
                <h3 className="text-sm font-medium">Unanswered Questions</h3>
              </div>
              <ul className="pl-6 space-y-1">
                {data.unanswered_questions.map((question, index) => (
                  <li
                    key={`question-${index}`}
                    className="text-sm text-muted-foreground flex items-start gap-2"
                  >
                    <span className="text-amber-500">•</span>
                    <span>"{question}"</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <h3 className="text-sm font-medium text-muted-foreground">
            No meeting summary available
          </h3>
          <p className="text-xs text-muted-foreground/70 mt-1 max-w-md">
            The meeting summary will appear here once it's been generated.
          </p>
        </div>
      )}
    </>
  );
}

export function MeetingSummaryCard({
  data,
  loading,
  meetingSubject,
}: MeetingSummaryCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <div className="bg-card rounded-lg p-6 border border-input hover:border-teams-icon-DEFAULT transition-colors">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teams-icon-DEFAULT" />
            Meeting Summary
          </h2>
          <div className="flex items-center gap-2">
            {loading && (
              <Loader2 className="w-4 h-4 animate-spin text-teams-icon-DEFAULT" />
            )}
            <button
              onClick={() => setExpanded(true)}
              className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              title="Expand"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="relative max-h-[480px] overflow-y-auto pr-2">
          <SummaryContent data={data} loading={loading} meetingSubject={meetingSubject} />

          {!loading && data && (
            <div className="pointer-events-none sticky bottom-0 left-0 right-0 h-10 flex items-end justify-center bg-gradient-to-t from-card to-transparent">
              <ChevronDown className="w-4 h-4 text-muted-foreground/70 mb-1" />
            </div>
          )}
        </div>
      </div>

      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="w-4 h-4 text-teams-icon-DEFAULT" />
              Meeting Summary
              {meetingSubject && (
                <span className="text-muted-foreground font-normal">— {meetingSubject}</span>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="overflow-y-auto flex-1 pr-2">
            <SummaryContent data={data} loading={loading} meetingSubject={meetingSubject} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
