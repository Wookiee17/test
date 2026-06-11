import React from "react";
import { 
  Play, 
  TrendingUp, 
  TrendingDown, 
  Award, 
  Target, 
  Calendar, 
  BookOpen, 
  Star,
  Activity,
  ArrowRight,
  Info
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// SAMPLE DATA - The Art of the Possible
const PAST_SESSIONS = [
  { id: 1, date: "Today, 9:00 AM", context: "Acme Corp (Discovery)", mode: "Voice", score: 82 },
  { id: 2, date: "Yesterday", context: "TechFlow (Objection Handling)", mode: "Text", score: 76 },
  { id: 3, date: "Oct 12", context: "GlobalNet (Closing)", mode: "Voice", score: 91 },
];


export const getScenarios = (availablePeople: any[]) => {
  const p1Name = availablePeople[0]?.name || availablePeople[0]?.email || "Sarah Jenkins";
  const p1Role = availablePeople[0]?.title || "CFO";
  const p1Avatar = availablePeople[0]?.avatar || availablePeople[0]?.profile_pic || "https://i.pravatar.cc/150?u=sarah";

  const p2Name = availablePeople[1]?.name || availablePeople[1]?.email || "David Miller";
  const p2Role = availablePeople[1]?.title || "Director of Ops";
  const p2Avatar = availablePeople[1]?.avatar || availablePeople[1]?.profile_pic || "https://i.pravatar.cc/150?u=david";

  const p3Name = availablePeople[2]?.name || availablePeople[2]?.email || "Amanda Hayes";
  const p3Role = availablePeople[2]?.title || "EVP Finance";
  const p3Avatar = availablePeople[2]?.avatar || availablePeople[2]?.profile_pic || "https://i.pravatar.cc/150?u=amanda";

  const p4Name = availablePeople[3]?.name || availablePeople[3]?.email || "Robert Chen";
  const p4Role = availablePeople[3]?.title || "VP Engineering";
  const p4Avatar = availablePeople[3]?.avatar || availablePeople[3]?.profile_pic || "https://i.pravatar.cc/150?u=robert";

  return [
    { 
      id: 1, title: "The Budget Pushback", focus: "Objection Handling", difficulty: "Intermediate", industry: "SaaS", avgScore: 74,
      config: {
        useManagerCoach: true,
        mode: "text",
        focus: "Objection Handling",
        stakeholders: [
          { id: availablePeople[0]?.id || "sim-1", name: p1Name, title: p1Role, avatar: p1Avatar, persona: "Analytical buyer, heavily focused on cost. She will immediately push back on your pricing structure." }
        ]
      }
    },
    { 
      id: 2, title: "First Call Discovery", focus: "Discovery", difficulty: "Beginner", industry: "Any", avgScore: 88,
      config: {
        useManagerCoach: true,
        mode: "voice",
        focus: "Discovery",
        stakeholders: [
          { id: availablePeople[1]?.id || "sim-2", name: p2Name, title: p2Role, avatar: p2Avatar, persona: "Amiable but distracted. Needs to be convinced that the problem is worth solving." }
        ]
      }
    },
    { 
      id: 3, title: "CFO ROI Negotiation", focus: "Negotiation", difficulty: "Expert", industry: "Enterprise", avgScore: 61,
      config: {
        useManagerCoach: true,
        mode: "text",
        focus: "Negotiation",
        stakeholders: [
          { id: availablePeople[2]?.id || "sim-3", name: p3Name, title: p3Role, avatar: p3Avatar, persona: "Driver personality. Very aggressive on pricing and demands a strict 6-month ROI." },
          { id: availablePeople[3]?.id || "sim-4", name: p4Name, title: p4Role, avatar: p4Avatar, persona: "Quiet but influential. Wants to make sure the tech is sound before approving budget." }
        ]
      }
    },
    { 
      id: 4, title: "Displacing Legacy Tech", focus: "Competitive", difficulty: "Advanced", industry: "Manufacturing", avgScore: 68,
      config: {
        useManagerCoach: true,
        mode: "text",
        focus: "Competitive Positioning",
        stakeholders: [
          { id: availablePeople[3]?.id || "sim-5", name: p4Name, title: p4Role, avatar: p4Avatar, persona: "Highly defensive of the legacy system he built 10 years ago. Will challenge every claim." }
        ]
      }
    },
  ];
};


const CoachingHubTab: React.FC<{ 
  onNavigateToSetup: () => void;
  onStartScenario: (config: any) => void;
  availablePeople?: any[];
}> = ({ onNavigateToSetup, onStartScenario, availablePeople = [] }) => {
  return (
    <div className="flex-1 overflow-auto p-4 md:p-6 space-y-6 h-full pb-20 animate-in fade-in duration-300">
      
      {/* Top Banner & Quick Start */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-3 bg-gradient-to-br from-indigo-600 to-violet-800 text-white border-none shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Target className="w-48 h-48" />
          </div>
          <CardHeader className="relative z-10 pb-2">
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              Welcome back to the Coaching Center
            </CardTitle>
            <CardDescription className="text-indigo-100">
              You're on a 4-day practice streak. World-class reps practice more than they pitch.
            </CardDescription>
          </CardHeader>
          <CardContent className="relative z-10 mt-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="bg-white text-indigo-700 hover:bg-indigo-50 font-semibold" onClick={onNavigateToSetup}>
                <Play className="w-4 h-4 mr-2" /> Start New Simulation
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 max-w-3xl">

        {/* Recent Sessions */}
        <Card className="border-border/50 shadow-sm flex flex-col">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <Calendar className="w-4 h-4 text-violet-500" /> Recent Sessions
              </CardTitle>
              <Button variant="ghost" size="sm" className="h-8 text-xs">Full History</Button>
            </div>
            <CardDescription className="text-xs">Review past debriefs and scorecards</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 space-y-3">
            {PAST_SESSIONS.map((session) => (
              <div key={session.id} className="p-3 border rounded-lg bg-card hover:bg-muted/50 transition-colors cursor-pointer flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{session.context}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{session.date} • {session.mode} Mode</p>
                </div>
                <div className="flex flex-col items-end">
                  <span className={`text-lg font-bold ${session.score >= 80 ? 'text-emerald-500' : 'text-amber-500'}`}>
                    {session.score}
                  </span>
                  <span className="text-[9px] uppercase tracking-wider text-muted-foreground">Score</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="text-center pt-8 pb-4">
        <p className="text-[10px] text-muted-foreground/60 italic flex items-center justify-center gap-1.5 max-w-2xl mx-auto">
          <Info className="w-3 h-3 flex-shrink-0" />
          Note: Scenario Library and My Performance widgets are populated with sample data to demonstrate "The Art of the Possible" as AI endpoints are currently simulated.
        </p>
      </div>

    </div>
  );
};

export default CoachingHubTab;
