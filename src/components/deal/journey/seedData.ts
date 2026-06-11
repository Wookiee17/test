import { DealJourneyStage } from "./types";

export const JOURNEY_STAGES: DealJourneyStage[] = [
  {
    id: "stage-1",
    name: "Discovery",
    description: "Understand the prospect's needs, challenges, and goals.",
    status: "completed",
    activities: [
      {
        id: "act-1-1",
        description: "Initial Qualification Call",
        type: "manual",
        status: "Completed",
        priority: "High",
        dueDate: "2026-04-10",
        contactName: "David Chen",
        owner: "Me",
      },
      {
        id: "act-1-2",
        description: "Send discovery questionnaire",
        type: "send_email",
        status: "Completed",
        priority: "Medium",
        dueDate: "2026-04-12",
        contactName: "David Chen",
        owner: "Me",
      },
      {
        id: "act-1-3",
        description: "Internal stakeholder mapping",
        type: "manual",
        status: "Completed",
        priority: "Medium",
        dueDate: "2026-04-15",
        owner: "Sarah Jenkins",
      }
    ]
  },
  {
    id: "stage-2",
    name: "Qualification",
    description: "Determine if the solution is a good fit and if there is budget.",
    status: "completed",
    activities: [
      {
        id: "act-2-1",
        description: "Budget & Authority verification",
        type: "manual",
        status: "Completed",
        priority: "High",
        dueDate: "2026-04-20",
        contactName: "Sarah Jenkins",
        owner: "Me",
      },
      {
        id: "act-2-2",
        description: "Technical requirements review",
        type: "manual",
        status: "Completed",
        priority: "High",
        dueDate: "2026-04-25",
        contactName: "Kevin Park",
        owner: "Kevin Park",
      }
    ]
  },
  {
    id: "stage-3",
    name: "Solutioning",
    description: "Design and present the proposed solution.",
    status: "current",
    activities: [
      {
        id: "act-3-1",
        description: "Customized Product Demo",
        type: "schedule_meeting",
        status: "Ready to Execute",
        priority: "High",
        dueDate: "2026-05-18",
        contactName: "David Chen",
        owner: "Me",
      },
      {
        id: "act-3-2",
        description: "ROI Analysis presentation",
        type: "manual",
        status: "Pending",
        priority: "High",
        dueDate: "2026-05-20",
        contactName: "Priya Sharma",
        owner: "Me",
      },
      {
        id: "act-3-3",
        description: "Follow up on technical deep dive questions",
        type: "send_email",
        status: "Awaiting Info",
        priority: "Medium",
        dueDate: "2026-05-15",
        isOverdue: true,
        contactName: "Kevin Park",
        owner: "Kevin Park",
      }
    ]
  },
  {
    id: "stage-4",
    name: "Negotiation",
    description: "Finalize pricing, terms, and conditions.",
    status: "upcoming",
    activities: [
      {
        id: "act-4-1",
        description: "Draft pricing proposal",
        type: "create_document",
        status: "Pending",
        priority: "High",
        dueDate: "2026-06-01",
        owner: "Me",
      },
      {
        id: "act-4-2",
        description: "Contract legal review",
        type: "manual",
        status: "Pending",
        priority: "Medium",
        dueDate: "2026-06-05",
        owner: "Legal Team",
      }
    ]
  },
  {
    id: "stage-5",
    name: "Closing",
    description: "Get the contract signed and transition to onboarding.",
    status: "upcoming",
    activities: [
      {
        id: "act-5-1",
        description: "Final executive sign-off",
        type: "manual",
        status: "Pending",
        priority: "High",
        dueDate: "2026-06-15",
        contactName: "David Chen",
        owner: "Me",
      },
      {
        id: "act-5-2",
        description: "Onboarding kickoff meeting",
        type: "schedule_meeting",
        status: "Pending",
        priority: "Medium",
        dueDate: "2026-06-20",
        owner: "Onboarding Team",
      }
    ]
  }
];
