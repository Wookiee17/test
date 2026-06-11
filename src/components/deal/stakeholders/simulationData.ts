import { Stakeholder, StakeholderRole, SentimentStatus, EngagementStatus } from "./types";

type S = Omit<Stakeholder, "company">;

interface DealScenario {
  label: string;
  stakeholders: S[];
}

const mk = (
  id: string, name: string, title: string, role: StakeholderRole,
  sentiment: SentimentStatus, engagement: EngagementStatus,
  daysSince: number, interactionType: "Email" | "Meeting" | "Call" | "Note",
  signals: string[], recommendedAction?: string, avatarSeed?: string
): S => ({
  id, name, title, role, sentiment, engagementStatus: engagement,
  avatarUrl: `https://i.pravatar.cc/80?u=${avatarSeed || id}`,
  lastInteractionDate: daysSince > 0 ? new Date(Date.now() - daysSince * 86400000).toISOString() : "",
  lastInteractionType: interactionType,
  signals,
  recommendedAction,
});

export const DEAL_SCENARIOS: DealScenario[] = [
  // 0 – Strong deal, champion-led, closing soon
  {
    label: "Champion-Led Close",
    stakeholders: [
      mk("s0_1","Marcus Reid","VP of Revenue Operations","Economic Buyer","Positive","Active",2,"Meeting",["Approved budget verbally in last call.","Cc'd on all recent email threads.","Attended 3 of last 3 meetings."],"Prepare final commercial summary for sign-off."),
      mk("s0_2","Priya Sharma","Head of Sales Enablement","Champion","Positive","Active",1,"Email",["Responds within 1 hour. Highly advocates internally.","Shared our deck with 4 other stakeholders.","Proactively scheduled next steps."]),
      mk("s0_3","David Lim","Senior Solutions Architect","Technical Evaluator","Neutral","Neutral",8,"Email",["Raised 2 technical questions around API rate limits.","Completed security questionnaire.","No red flags noted."]),
      mk("s0_4","Sophie Clarke","Legal Counsel","Legal/Procurement","Neutral","Neutral",5,"Email",["Sent redlines on MSA — minor edits only.","Expected to sign off by end of week."]),
      mk("s0_5","James Wu","CRO","Executive Sponsor","Positive","Active",3,"Meeting",["Attended exec alignment call.","Expressed urgency around Q2 close."],"Reiterate ROI timeline in next exec touch."),
    ]
  },
  // 1 – At-risk: champion going cold
  {
    label: "Champion Going Cold",
    stakeholders: [
      mk("s1_1","Natalie Torres","Director of Sales Ops","Champion","Cooling Off","Neutral",14,"Email",["Response time went from same-day to 8+ days.","Missed last two scheduled calls.","Tone in last email was noticeably shorter."],"Send a brief re-engagement note referencing a specific pain point she raised."),
      mk("s1_2","Richard Park","CFO","Economic Buyer","Unknown","Not Contacted",0,"Note",["No direct contact established yet.","Mentioned by champion as ultimate decision maker."],"Leverage exec sponsor to get a 15-min intro call."),
      mk("s1_3","Fiona Grant","IT Security Lead","Technical Evaluator","Neutral","Neutral",7,"Email",["Completed pen-test questionnaire.","Requested SOC 2 Type II report — sent."]),
      mk("s1_4","Omar Hassan","Procurement Manager","Legal/Procurement","At Risk","At Risk",21,"Email",["Blocked previous vendor on policy grounds.","Has not acknowledged our T&Cs email."],"Escalate through champion or exec to unblock procurement."),
    ]
  },
  // 2 – Missing Economic Buyer, strong technical buy-in
  {
    label: "No Economic Buyer",
    stakeholders: [
      mk("s2_1","Elena Vasquez","Lead Data Engineer","Technical Evaluator","Positive","Active",2,"Meeting",["Completed full technical POC successfully.","Submitted internal recommendation doc.","Very vocal supporter in meetings."]),
      mk("s2_2","Tom Nguyen","Platform Engineering Manager","Technical Evaluator","Positive","Active",1,"Email",["Reviewed integration docs and approved approach.","Forwarded proposal to their CTO."]),
      mk("s2_3","Hannah Bell","Operations Analyst","End User","Positive","Active",3,"Meeting",["Ran 2-week user pilot with positive feedback.","Logged 12 support queries — all resolved."]),
      mk("s2_4","Chris Ford","Scrum Master","End User","Neutral","Neutral",6,"Email",["Participated in training session.","No negative signals."]),
    ]
  },
  // 3 – Multi-stakeholder enterprise, mixed signals
  {
    label: "Complex Enterprise",
    stakeholders: [
      mk("s3_1","Patricia Moon","SVP Operations","Executive Sponsor","Positive","Active",4,"Meeting",["Championed initiative at exec board level.","Budget approved in principle."]),
      mk("s3_2","James Okafor","VP Finance","Economic Buyer","Cooling Off","Neutral",12,"Email",["Requested revised pricing — no response since.","Missed approval checkpoint."],"Follow up with updated 3-year TCO model."),
      mk("s3_3","Lisa Chen","Director of IT","Technical Evaluator","Neutral","Neutral",9,"Email",["Security review ongoing.","Asked about data residency in EU."]),
      mk("s3_4","Miguel Reyes","Head of Procurement","Legal/Procurement","At Risk","At Risk",30,"Note",["Has not been introduced formally.","Internally known to prefer incumbent vendor."],"Request warm intro through executive sponsor."),
      mk("s3_5","Amy Scott","Regional Sales Manager","End User","Positive","Active",2,"Meeting",["Attended all user workshops.","Net Promoter Score of 9 in pilot survey."]),
      mk("s3_6","Ben Carter","IT Security Architect","Technical Evaluator","Neutral","Neutral",7,"Email",["Completed GDPR checklist.","Pending final sign-off from DPO."]),
    ]
  },
  // 4 – Gatekeeper blocking access to exec
  {
    label: "Gatekeeper Blocking",
    stakeholders: [
      mk("s4_1","Sandra Kim","EA to CEO","Gatekeeper","At Risk","At Risk",18,"Email",["Declined two meeting requests on behalf of CEO.","Stated CEO not available until Q3.","Tone has been dismissive."],"Work through champion to secure informal exec introduction."),
      mk("s4_2","Raj Mehta","Head of Strategy","Champion","Positive","Active",3,"Meeting",["Strong internal advocate.","Shared business case doc with leadership.","Has direct access to CEO."]),
      mk("s4_3","Chloe Adams","VP Finance","Economic Buyer","Unknown","Not Contacted",0,"Note",["Identified as budget holder from LinkedIn.","No contact established yet."],"Ask champion for a warm introduction."),
      mk("s4_4","Nathan Brooks","Solutions Engineer","Technical Evaluator","Positive","Active",5,"Email",["POC results were positive.","Submitted green-light to architecture board."]),
    ]
  },
  // 5 – Legal blocking, technical done
  {
    label: "Legal Delay",
    stakeholders: [
      mk("s5_1","Olivia Grant","General Counsel","Legal/Procurement","At Risk","At Risk",25,"Email",["Redlines took 3 weeks — unusual for this size of deal.","Inserted non-standard IP clause.","Two rounds of negotiation still unresolved."],"Escalate to your legal team and propose a redline call this week."),
      mk("s5_2","Kevin Walsh","CTO","Executive Sponsor","Positive","Active",3,"Meeting",["Enthusiastic. Wants to announce at all-hands by end of month.","Applied internal pressure on legal to expedite."]),
      mk("s5_3","Dana Fox","Chief Revenue Officer","Economic Buyer","Positive","Active",6,"Meeting",["Budget confirmed. PO raised pending legal approval.","Attending exec alignment call next week."]),
      mk("s5_4","Zoe Turner","DevOps Lead","Technical Evaluator","Positive","Active",2,"Email",["Integration complete in staging.","Load test passed.","Ready to go-live pending contract."]),
    ]
  },
  // 6 – Early stage, mostly unknown
  {
    label: "Early Discovery",
    stakeholders: [
      mk("s6_1","Aaron Cole","VP of Engineering","Technical Evaluator","Neutral","Neutral",3,"Meeting",["Attended first discovery call.","Expressed interest in API capabilities.","No commitment yet."]),
      mk("s6_2","Isla Moore","Head of Sales","Champion","Positive","Active",2,"Email",["Initiated the conversation internally.","Booked follow-up sessions proactively."]),
      mk("s6_3","Victor Patel","CFO","Economic Buyer","Unknown","Not Contacted",0,"Note",["Mentioned as budget owner during discovery.","Not yet engaged directly."],"Request intro through Isla Moore."),
    ]
  },
  // 7 – Deal at risk: multiple At-Risk stakeholders
  {
    label: "High Risk Pipeline",
    stakeholders: [
      mk("s7_1","Laura Stone","Procurement Director","Legal/Procurement","At Risk","At Risk",22,"Email",["Sent 14-page RFP questionnaire with 5-day deadline.","Requested reference from a non-existent industry.","Tone suggests preference for incumbent."],"Complete RFP swiftly and escalate any blockers immediately."),
      mk("s7_2","Finn O'Brien","IT Director","Technical Evaluator","Cooling Off","Neutral",16,"Email",["Initial enthusiasm has faded after security review delay.","Missed architecture review call."],"Share updated security posture doc proactively."),
      mk("s7_3","Grace Kim","COO","Executive Sponsor","Cooling Off","Neutral",11,"Email",["Was our exec sponsor — has not responded in 2 weeks.","Org restructure may have changed priorities."],"Send a brief exec-level update tied to their new strategic priorities."),
      mk("s7_4","Daniel Marsh","CFO","Economic Buyer","Unknown","Not Contacted",0,"Note",["New CFO — joined 3 months ago.","Unknown stance on this initiative."],"Research their background and request an introductory call."),
      mk("s7_5","Emma Reynolds","Sales Ops Lead","End User","Positive","Active",1,"Meeting",["Highly engaged end user.","Submitted formal request to leadership to approve."],"Use Emma as champion of record while exec engagement is rebuilt."),
    ]
  },
  // 8 – Renewal with strong relationship
  {
    label: "Renewal / Expansion",
    stakeholders: [
      mk("s8_1","Michael Torres","VP Customer Success","Champion","Positive","Active",1,"Meeting",["Long-standing champion. Has been a customer for 3 years.","Submitted renewal approval internally."]),
      mk("s8_2","Sarah Lund","CFO","Economic Buyer","Positive","Active",5,"Email",["Approved 20% expansion budget.","Expressed interest in enterprise tier."]),
      mk("s8_3","Peter Hall","Head of IT","Technical Evaluator","Positive","Active",7,"Email",["Completed upgrade compatibility check.","No issues flagged."]),
      mk("s8_4","Julia Wang","Legal","Legal/Procurement","Neutral","Neutral",4,"Email",["Standard renewal redlines — minor edits only.","Expected to complete by EOW."]),
      mk("s8_5","Carlos Diaz","VP Sales","End User","Positive","Active",2,"Meeting",["Reported 40% efficiency gain from current usage.","Requesting 3 new seats."]),
      mk("s8_6","Nina Ross","CRO","Executive Sponsor","Positive","Active",6,"Meeting",["Advocates expansion at board level.","ROI metrics shared with CEO."]),
    ]
  },
  // 9 – New contact identified, sparse map
  {
    label: "Sparse Coverage",
    stakeholders: [
      mk("s9_1","Ryan Morris","Sales Director","Champion","Positive","Active",3,"Meeting",["Only stakeholder engaged so far.","Wants to move fast but has limited authority.","Flagged two other internal stakeholders to engage."],"Ask Ryan to facilitate introductions to CFO and IT lead."),
    ]
  },
];

/** Deterministically pick a scenario index based on the deal ID string */
export function getScenarioIndex(dealId?: string): number {
  if (!dealId) return 0;
  let hash = 0;
  for (let i = 0; i < dealId.length; i++) {
    hash = (hash * 31 + dealId.charCodeAt(i)) >>> 0;
  }
  return hash % DEAL_SCENARIOS.length;
}
