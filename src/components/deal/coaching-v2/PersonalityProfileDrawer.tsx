import React, { useState } from "react";
import { 
  X, 
  BrainCircuit, 
  MessageCircle, 
  GitBranch, 
  Target, 
  ShieldAlert, 
  Lock, 
  ThumbsDown, 
  HeartHandshake,
  CheckCircle2,
  AlertCircle,
  Plus,
  RefreshCw,
  History,
  Calendar,
  ChevronDown,
  ChevronUp,
  Quote,
  ArrowRight
} from "lucide-react";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle,
  SheetDescription
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";

interface PersonalityProfileDrawerProps {
  person: any | null;
  isOpen: boolean;
  onClose: () => void;
}

// SAMPLE DATA - The Art of the Possible
const INITIAL_DIMENSIONS = [
  {
    id: "comm",
    title: "Communication Style",
    icon: <MessageCircle className="w-4 h-4" />,
    confidence: "High",
    bullets: [
      { id: "c1", text: "They prefer highly direct, data-backed communication.", source: "AI" },
      { id: "c2", text: "Avoid long narrative emails; use bullet points and bold metrics.", source: "AI" },
      { id: "c3", text: "Expect them to interrupt if they feel you are giving a generic pitch.", source: "AI" }
    ]
  },
  {
    id: "dec",
    title: "Decision-Making Style",
    icon: <GitBranch className="w-4 h-4" />,
    confidence: "Medium",
    bullets: [
      { id: "d1", text: "Consensus-driven. They will not make a solo call without engineering buy-in.", source: "AI" },
      { id: "d2", text: "They rely heavily on peer reviews and reference calls.", source: "AI" }
    ]
  },
  {
    id: "mot",
    title: "Buying Motivators",
    icon: <Target className="w-4 h-4" />,
    confidence: "High",
    bullets: [
      { id: "m1", text: "Risk reduction is their primary driver, over net-new ROI.", source: "AI" },
      { id: "m2", text: "Status-driven within their org; they want to look like an innovator.", source: "AI" }
    ]
  },
  {
    id: "risk",
    title: "Risk Tolerance",
    icon: <ShieldAlert className="w-4 h-4" />,
    confidence: "Low",
    bullets: [
      { id: "r1", text: "Cautious evaluator. Will want a proof-of-concept.", source: "AI" }
    ]
  },
  {
    id: "trust",
    title: "Trust Signals",
    icon: <Lock className="w-4 h-4" />,
    confidence: "Medium",
    bullets: [
      { id: "t1", text: "Earns trust through live technical demonstrations, not slides.", source: "AI" }
    ]
  },
  {
    id: "obj",
    title: "Objection Patterns",
    icon: <ThumbsDown className="w-4 h-4" />,
    confidence: "High",
    bullets: [
      { id: "o1", text: "Will typically raise security and compliance objections early in the cycle.", source: "AI" },
      { id: "o2", text: "Resolves pricing objections only when tied directly to operational cost savings.", source: "AI" }
    ]
  },
  {
    id: "rel",
    title: "Relationship Preference",
    icon: <HeartHandshake className="w-4 h-4" />,
    confidence: "Medium",
    bullets: [
      { id: "p1", text: "Highly transactional. Skip the small talk and get straight to business.", source: "AI" }
    ]
  }
];

const HISTORICAL_MEETINGS = [
  {
    id: "m1",
    title: "Initial Technical Discovery",
    date: "Mar 12, 2024",
    duration: "45 min",
    summary: "Deep dive into current architecture and scaling bottlenecks.",
    tags: ["Communication Style", "Risk Tolerance"],
    insights: [
      {
        dimTitle: "Risk Tolerance",
        text: "Prospect requested a follow-up agenda be sent in writing before confirming the next meeting, indicating high caution.",
        quote: "Before we schedule the demo, I need a detailed architecture review doc sent to my team so we aren't wasting time."
      }
    ]
  },
  {
    id: "m2",
    title: "Platform Demo & Security Review",
    date: "Mar 28, 2024",
    duration: "60 min",
    summary: "Demo went well but hit friction on compliance.",
    tags: ["Objection Patterns", "Trust Signals"],
    insights: [
      {
        dimTitle: "Objection Patterns",
        text: "Immediately derailed the UI demo to ask about SOC2 compliance and data residency.",
        quote: "I see the dashboards, but where exactly is this data being stored? We can't move forward if it's outside the EU."
      },
      {
        dimTitle: "Trust Signals",
        text: "Was only satisfied when shown the live security center, rejecting the slide deck overview.",
        quote: "Yeah, slides are great, but can you pull up the actual admin console so I can see the audit logs?"
      }
    ]
  }
];

const PersonalityProfileDrawer: React.FC<PersonalityProfileDrawerProps> = ({ person, isOpen, onClose }) => {
  const [dimensions, setDimensions] = useState(INITIAL_DIMENSIONS);
  const [editingBulletId, setEditingBulletId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [expandedMeetingId, setExpandedMeetingId] = useState<string | null>(null);
  const [showHistoryFor, setShowHistoryFor] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(true);

  if (!person) return null;

  const handleEditClick = (bullet: any) => {
    setEditingBulletId(bullet.id);
    setEditValue(bullet.text);
  };

  const handleSaveEdit = (dimId: string, bulletId: string) => {
    if (!editValue.trim()) return;
    
    setDimensions(prev => prev.map(dim => {
      if (dim.id === dimId) {
        return {
          ...dim,
          bullets: dim.bullets.map(b => 
            b.id === bulletId ? { ...b, text: editValue, source: "Human" } : b
          )
        };
      }
      return dim;
    }));
    
    setEditingBulletId(null);
    setIsSaved(false);
    setTimeout(() => setIsSaved(true), 2000); // Simulate auto-save
  };

  const handleAddInsight = (dimId: string) => {
    const newId = `h-${Date.now()}`;
    setDimensions(prev => prev.map(dim => {
      if (dim.id === dimId) {
        return {
          ...dim,
          bullets: [...dim.bullets, { id: newId, text: "New insight...", source: "Human" }]
        };
      }
      return dim;
    }));
    setEditingBulletId(newId);
    setEditValue("");
  };

  const handleResetToAI = (dimId: string) => {
    if (confirm("Reset this dimension to original AI insights? Human edits will be lost.")) {
      setDimensions(prev => prev.map(dim => {
        if (dim.id === dimId) {
          const original = INITIAL_DIMENSIONS.find(d => d.id === dimId);
          return original ? { ...original } : dim;
        }
        return dim;
      }));
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-[600px] p-0 flex flex-col bg-slate-50 dark:bg-slate-950">
        
        {/* Sticky Header */}
        <div className="p-6 bg-background border-b z-10 shadow-sm flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12 border shadow-sm">
                <AvatarImage src={person.avatar || person.profile_pic} />
                <AvatarFallback>{person.name?.charAt(0) || "U"}</AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  {person.name || person.email}
                  <Badge variant="secondary" className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 text-[10px] uppercase">
                    <BrainCircuit className="w-3 h-3 mr-1" /> AI-Generated
                  </Badge>
                </h2>
                <p className="text-sm text-muted-foreground">{person.title || "No Title"} • {person.company || "Associated Company"}</p>
              </div>
            </div>
            {isSaved ? (
              <span className="text-[10px] text-muted-foreground flex items-center gap-1 mt-1"><CheckCircle2 className="w-3 h-3 text-emerald-500" /> Saved</span>
            ) : (
              <span className="text-[10px] text-muted-foreground mt-1">Saving...</span>
            )}
          </div>
          
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-muted-foreground">Profile Completeness</span>
              <span className="text-teams-accent">85%</span>
            </div>
            <Progress value={85} className="h-2" />
            <p className="text-[10px] text-muted-foreground">Based on 6 meetings and 14 data signals. Needs more data on Risk Tolerance.</p>
          </div>
        </div>

        <ScrollArea className="flex-1 p-6">
          <div className="space-y-8 pb-20">
            
            {/* How to Win */}
            <div className="bg-gradient-to-r from-teams-accent to-indigo-600 rounded-xl p-5 text-white shadow-md">
              <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-200" /> How to Win With {person.name?.split(' ')[0] || "Them"}
              </h3>
              <ul className="space-y-2 text-sm text-indigo-50 leading-relaxed list-disc pl-5">
                <li>Lead with business outcomes, not features — they tune out product detail quickly.</li>
                <li>Be prepared to defend your architecture; they will bring their CTO to the second call.</li>
                <li>Do not attempt to build rapport with sports or weather; jump straight to the agenda.</li>
              </ul>
            </div>

            {/* Dimension Cards */}
            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                Personality Dimensions
              </h3>
              
              <div className="grid grid-cols-1 gap-4">
                {dimensions.map(dim => {
                  const hasHumanEdits = dim.bullets.some(b => b.source === "Human");
                  
                  return (
                    <div key={dim.id} className={`bg-card border rounded-xl p-4 shadow-sm transition-all ${dim.confidence === 'Low' ? 'opacity-70 grayscale-[30%]' : ''}`}>
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 bg-muted rounded-md text-foreground/70">
                            {dim.icon}
                          </div>
                          <h4 className="font-bold text-sm">{dim.title}</h4>
                        </div>
                        <div className="flex gap-2 items-center">
                          {hasHumanEdits && (
                            <Badge variant="outline" className="text-[9px] uppercase border-indigo-200 text-indigo-600 bg-indigo-50">Human-Reviewed</Badge>
                          )}
                          <Badge variant="secondary" className={`text-[10px] uppercase ${
                            dim.confidence === 'High' ? 'bg-emerald-100 text-emerald-800' :
                            dim.confidence === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {dim.confidence} Confidence
                          </Badge>
                        </div>
                      </div>

                      {dim.confidence === 'Low' && (
                        <p className="text-[10px] text-red-500 mb-3 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> Limited data — this insight may not yet be reliable.
                        </p>
                      )}

                      <ul className="space-y-2">
                        {dim.bullets.map(bullet => (
                          <li key={bullet.id} className="relative group">
                            {editingBulletId === bullet.id ? (
                              <Input 
                                autoFocus
                                value={editValue}
                                onChange={e => setEditValue(e.target.value)}
                                onBlur={() => handleSaveEdit(dim.id, bullet.id)}
                                onKeyDown={e => e.key === 'Enter' && handleSaveEdit(dim.id, bullet.id)}
                                className="text-sm h-8 mt-1 border-indigo-300 focus-visible:ring-indigo-500"
                              />
                            ) : (
                              <div 
                                onClick={() => handleEditClick(bullet)}
                                className={`text-sm p-1.5 -ml-1.5 rounded cursor-text hover:bg-muted/50 border-l-2 transition-colors ${
                                  bullet.source === 'Human' ? 'border-indigo-500' : 'border-transparent'
                                }`}
                              >
                                {bullet.text}
                                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity bg-muted px-1.5 rounded">
                                  {bullet.source === 'Human' ? 'Edited by You' : 'Click to edit'}
                                </span>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-4 flex justify-between items-center pt-3 border-t border-border/50">
                        <Button variant="ghost" size="sm" className="h-6 text-xs text-muted-foreground hover:text-teams-accent px-2" onClick={() => handleAddInsight(dim.id)}>
                          <Plus className="w-3 h-3 mr-1" /> Add insight
                        </Button>
                        <div className="flex gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className={`h-6 text-[10px] px-2 ${showHistoryFor === dim.id ? 'bg-muted text-foreground' : 'text-muted-foreground'}`}
                            onClick={() => setShowHistoryFor(showHistoryFor === dim.id ? null : dim.id)}
                          >
                            <History className="w-3 h-3 mr-1" /> History
                          </Button>
                          {hasHumanEdits && (
                            <Button variant="ghost" size="sm" className="h-6 text-[10px] text-red-500 hover:text-red-600 hover:bg-red-50 px-2" onClick={() => handleResetToAI(dim.id)}>
                              <RefreshCw className="w-3 h-3 mr-1" /> Reset to AI
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      {showHistoryFor === dim.id && (
                        <div className="mt-3 p-3 bg-muted/30 rounded-lg border text-xs space-y-2 animate-in slide-in-from-top-1">
                          <p className="font-semibold text-muted-foreground text-[10px] uppercase">Edit History</p>
                          {hasHumanEdits ? (
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="font-medium text-foreground">You</span> edited a bullet.
                                <p className="text-[10px] text-muted-foreground mt-0.5">Changed from: "AI Baseline..."</p>
                              </div>
                              <span className="text-[9px] text-muted-foreground">Just now</span>
                            </div>
                          ) : (
                            <p className="text-muted-foreground italic">No human edits yet. This dimension is completely AI-generated.</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Meeting Attribution */}
            <div className="space-y-4 pt-6 border-t">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                What Shaped This Profile
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                Chronological list of historical meetings that the AI processed to build this profile.
              </p>

              <div className="space-y-3">
                {HISTORICAL_MEETINGS.map(meeting => {
                  const isExpanded = expandedMeetingId === meeting.id;
                  
                  return (
                    <div key={meeting.id} className="bg-card border rounded-xl overflow-hidden shadow-sm">
                      <div 
                        className="p-4 cursor-pointer hover:bg-muted/30 transition-colors flex justify-between items-start"
                        onClick={() => setExpandedMeetingId(isExpanded ? null : meeting.id)}
                      >
                        <div>
                          <h4 className="font-bold text-sm flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-violet-500" /> {meeting.title}
                          </h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] text-muted-foreground">{meeting.date} • {meeting.duration}</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {meeting.tags.map(tag => (
                              <Badge key={tag} variant="secondary" className="text-[9px] uppercase bg-slate-100 dark:bg-slate-800">{tag}</Badge>
                            ))}
                          </div>
                        </div>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                      </div>

                      {isExpanded && (
                        <div className="p-4 bg-muted/20 border-t space-y-4 animate-in slide-in-from-top-2 duration-200">
                          <div className="text-xs bg-card p-3 rounded-lg border text-foreground/80 leading-relaxed shadow-sm">
                            <span className="font-semibold block mb-1">Meeting Overview</span>
                            {meeting.summary}
                          </div>
                          
                          <div className="space-y-4">
                            {meeting.insights.map((insight, idx) => (
                              <div key={idx} className="space-y-2">
                                <h5 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                  {insight.dimTitle}
                                </h5>
                                <p className="text-sm pl-2 border-l-2 border-muted-foreground/30">{insight.text}</p>
                                
                                <div className="ml-2 mt-2 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-lg p-3 border border-indigo-100 dark:border-indigo-900/50 relative">
                                  <Quote className="absolute top-2 left-2 w-4 h-4 text-indigo-300 opacity-50" />
                                  <p className="text-xs text-indigo-900 dark:text-indigo-200 pl-5 italic relative z-10 leading-relaxed">
                                    <span className="font-semibold block mb-0.5 not-italic text-[10px] uppercase tracking-wider">{person.name?.split(' ')[0] || "Prospect"} said:</span>
                                    "{insight.quote}"
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="pt-2">
                            <Button variant="link" className="text-[10px] h-auto p-0 text-teams-accent">
                              Go to Full Meeting Summary <ArrowRight className="w-3 h-3 ml-1" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                
                <div className="p-3 border border-dashed rounded-xl flex items-center justify-between text-muted-foreground bg-muted/10">
                  <span className="text-xs">1 Meeting Pending Processing</span>
                  <RefreshCw className="w-3 h-3 animate-spin opacity-50" />
                </div>
              </div>
            </div>

          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};

export default PersonalityProfileDrawer;
