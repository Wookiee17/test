import { Stakeholder } from "./types";

export const STAKEHOLDER_SEED_DATA: Stakeholder[] = [
  {
    id: "stk_1",
    name: "Sarah Jenkins",
    title: "VP of Sales Operations",
    company: "Acme Corp",
    avatarUrl: "https://i.pravatar.cc/150?u=sarahj",
    role: "Champion",
    engagementStatus: "Active",
    sentiment: "Positive",
    lastInteractionDate: "2026-05-08T14:30:00Z",
    lastInteractionType: "Meeting",
    signals: [
      "Attended the last 3 meetings and actively participated.",
      "Responds to emails within 2 hours on average.",
      "Tone analysis shows strong enthusiasm for the product's automation features."
    ]
  },
  {
    id: "stk_2",
    name: "David Miller",
    title: "Chief Information Officer",
    company: "Acme Corp",
    avatarUrl: "https://i.pravatar.cc/150?u=davidm",
    role: "Technical Evaluator",
    engagementStatus: "Neutral",
    sentiment: "Cooling Off",
    lastInteractionDate: "2026-04-25T09:15:00Z",
    lastInteractionType: "Email",
    signals: [
      "Has not responded to the last 2 emails regarding security architecture.",
      "Response latency increased from 1 day to 7+ days.",
      "Missed the last scheduled technical review meeting."
    ],
    recommendedAction: "Send a personalized brief addressing his specific security concerns mentioned in the initial discovery call."
  },
  {
    id: "stk_3",
    name: "Emily Chen",
    title: "Sales Enablement Manager",
    company: "Acme Corp",
    avatarUrl: "https://i.pravatar.cc/150?u=emilyc",
    role: "End User",
    engagementStatus: "Active",
    sentiment: "Positive",
    lastInteractionDate: "2026-05-07T11:00:00Z",
    lastInteractionType: "Meeting",
    signals: [
      "Highly engaged during the demo.",
      "Asked 5+ specific workflow questions.",
      "Expressed frustration with their current manual process."
    ]
  },
  {
    id: "stk_4",
    name: "Michael Thompson",
    title: "Director of Procurement",
    company: "Acme Corp",
    avatarUrl: "https://i.pravatar.cc/150?u=michaelt",
    role: "Legal/Procurement",
    engagementStatus: "Not Contacted",
    sentiment: "Unknown",
    lastInteractionDate: "",
    lastInteractionType: "Note",
    signals: [
      "No communication history recorded."
    ]
  },
  {
    id: "stk_5",
    name: "Jessica Albon",
    title: "EA to CEO",
    company: "Acme Corp",
    avatarUrl: "https://i.pravatar.cc/150?u=jessica",
    role: "Gatekeeper",
    engagementStatus: "Neutral",
    sentiment: "At Risk",
    lastInteractionDate: "2026-05-01T15:00:00Z",
    lastInteractionType: "Email",
    signals: [
      "Explicitly stated the CEO is not taking new vendor meetings this quarter.",
      "Tone was brief and dismissive."
    ],
    recommendedAction: "Leverage Champion (Sarah Jenkins) to secure a backdoor introduction to the CEO."
  }
];

// Intentionally omitting "Economic Buyer" to trigger the Missing Stakeholder alert for testing.
