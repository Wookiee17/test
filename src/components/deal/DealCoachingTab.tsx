import React, { useState, useRef, useEffect } from "react";
import PersonalityProfileDrawer from "./coaching-v2/PersonalityProfileDrawer";
import { 
  Mic, 
  MicOff, 
  Send, 
  Users, 
  UserPlus, 
  Play, 
  Square, 
  MessageSquare, 
  BarChart2, 
  Star, 
  TrendingUp,
  Target,
  Zap,
  Info,
  X,
  Settings2,
  BrainCircuit,
  Eye
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getScenarios } from "./coaching-v2/CoachingHubTab";

interface DealCoachingTabProps {
  dealId?: string;
  availablePeople?: Array<any>;
  simulationConfig?: any;
}

interface Message {
  id: string;
  role: "user" | "coach" | "prospect";
  text: string;
  timestamp: string;
  personaName?: string;
}

const DEFAULT_SAMPLE_PERSONAS = [
  { id: "1", name: "Sarah (CFO)", role: "prospect", avatar: "https://i.pravatar.cc/150?u=sarah" },
  { id: "2", name: "Alex (VP Eng)", role: "prospect", avatar: "https://i.pravatar.cc/150?u=alex" },
  { id: "3", name: "AI Coach", role: "coach", avatar: "https://i.pravatar.cc/150?u=coach" },
];

const DEFAULT_INITIAL_MESSAGES: Message[] = [
  {
    id: "msg1",
    role: "coach",
    text: "Welcome to the Coaching Center. Based on this deal's stage, we should practice the pricing negotiation. I've brought in Sarah (CFO) and Alex (VP Eng) to roleplay with you. Say hello when you're ready!",
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    personaName: "AI Coach"
  }
];

const DealCoachingTab: React.FC<DealCoachingTabProps> = ({ dealId, availablePeople = [], simulationConfig }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isSimulationActive, setIsSimulationActive] = useState(false);
  const [activePersonas, setActivePersonas] = useState<any[]>([]);
  const [profilePerson, setProfilePerson] = useState<any | null>(null);
  const [currentScenarioId, setCurrentScenarioId] = useState(simulationConfig?.id?.toString() || "1");
  const [useManagerCoach, setUseManagerCoach] = useState(true);
  const [simMode, setSimMode] = useState<"text" | "voice">("text");
  const [simFocus, setSimFocus] = useState("Discovery");
  
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const scenarios = getScenarios(availablePeople);
  const activeScenario = scenarios.find(s => s.id.toString() === currentScenarioId) || scenarios[0];

  useEffect(() => {

  const p1Name = availablePeople[0]?.name || availablePeople[0]?.email || "Sarah";
  const p1Role = availablePeople[0]?.title || "CFO";
  const p1Avatar = availablePeople[0]?.avatar || availablePeople[0]?.profile_pic || "https://i.pravatar.cc/150?u=sarah";

  const p2Name = availablePeople[1]?.name || availablePeople[1]?.email || "Alex";
  const p2Role = availablePeople[1]?.title || "VP Eng";
  const p2Avatar = availablePeople[1]?.avatar || availablePeople[1]?.profile_pic || "https://i.pravatar.cc/150?u=alex";

  const dynamicPersonas = availablePeople.length > 0 ? [
    { id: "1", name: `${p1Name.split(' ')[0]} (${p1Role})`, role: "prospect", avatar: p1Avatar },
    ...(availablePeople.length > 1 ? [{ id: "2", name: `${p2Name.split(' ')[0]} (${p2Role})`, role: "prospect", avatar: p2Avatar }] : []),
    { id: "3", name: "AI Coach", role: "coach", avatar: "https://i.pravatar.cc/150?u=coach" }
  ] : DEFAULT_SAMPLE_PERSONAS;

  const dynamicInitialMessages: Message[] = [
    {
      id: "msg1",
      role: "coach",
      text: currentScenarioId === 'open' 
        ? `Welcome to Open Coaching. No specific scenario selected — feel free to practice any conversation topic. I've brought in ${p1Name.split(' ')[0]} (${p1Role})${availablePeople.length > 1 ? ` and ${p2Name.split(' ')[0]} (${p2Role})` : ''} to roleplay with you. Say hello when you're ready!`
        : `Welcome to the Coaching Center. We are starting the "${activeScenario.title}" scenario. I've brought in ${p1Name.split(' ')[0]} (${p1Role})${availablePeople.length > 1 ? ` and ${p2Name.split(' ')[0]} (${p2Role})` : ''} to roleplay with you. Say hello when you're ready!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      personaName: "AI Coach"
    }
  ];

    setMessages(dynamicInitialMessages);
    setActivePersonas(dynamicPersonas);
  }, [availablePeople, currentScenarioId]);


  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const newUserMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: inputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      personaName: "You"
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setInputText("");

    // Simulate a response if simulation is active
    if (isSimulationActive) {
      setTimeout(() => {
        const responses = [
          { role: "prospect" as const, name: `${p1Name.split(' ')[0]} (${p1Role})`, text: "That price seems a bit high for our current budget constraints. Can we explore a phased rollout?" },
          ...(availablePeople.length > 1 ? [{ role: "prospect" as const, name: `${p2Name.split(' ')[0]} (${p2Role})`, text: `I agree with ${p1Name.split(' ')[0]}. While I love the technical features, we need to justify the ROI this quarter.` }] : []),
          { role: "coach" as const, name: "AI Coach", text: "Good start! Remember to pivot back to the value metrics we discussed in the last meeting. Try asking them about the cost of inaction." }
        ];
        
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        
        setMessages((prev) => [...prev, {
          id: (Date.now() + 1).toString(),
          role: randomResponse.role,
          text: randomResponse.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          personaName: randomResponse.name
        }]);
      }, 1500);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  const toggleSimulation = () => {
    setIsSimulationActive(!isSimulationActive);
    if (!isSimulationActive) {
      setMessages((prev) => [...prev, {
        id: Date.now().toString(),
        role: "coach",
        text: "Simulation started. You are now live with the mock personas.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        personaName: "AI Coach"
      }]);
    }
  };

  const removePersona = (id: string) => {
    setActivePersonas((prev) => prev.filter((p) => p.id !== id));
  };

  const addPersona = (person: any) => {
    if (activePersonas.some(p => p.id === person.id)) return;
    setActivePersonas(prev => [...prev, {
      id: person.id || Math.random().toString(),
      name: person.name || person.email || "Unknown Person",
      role: "prospect",
      avatar: person.avatar || person.profile_pic || ""
    }]);
  };

  return (
    <div className="h-full flex flex-col gap-3 animate-in fade-in duration-300 overflow-hidden">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl p-4 text-white shadow-md relative overflow-hidden flex-shrink-0">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 opacity-20">
          <Zap className="w-48 h-48" />
        </div>
        <div className="relative z-10 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Target className="w-5 h-5" /> Coaching & Simulation Center
            </h2>
            <p className="text-indigo-100 text-sm">
              Roleplay with AI personas tailored to your deal stakeholders.
            </p>
          </div>
          <div className="hidden md:flex gap-3 items-center">
            <Button 
              variant="secondary" 
              className={`font-semibold ${isSimulationActive ? 'bg-red-500 hover:bg-red-600 text-white border-none' : 'bg-white text-indigo-600 hover:bg-indigo-50'}`}
              onClick={toggleSimulation}
            >
              {isSimulationActive ? <><Square className="w-4 h-4 mr-2" /> Stop Simulation</> : <><Play className="w-4 h-4 mr-2" /> Start Simulation</>}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 overflow-hidden min-h-0">
        
        {/* Left Column: Setup & Metrics */}
        <div className="lg:col-span-1 flex flex-col gap-2 overflow-y-auto">
          
          {/* Session Settings */}
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="px-3 py-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs font-semibold flex items-center gap-2">
                  <Settings2 className="w-3.5 h-3.5 text-violet-500" /> Session Settings
                </CardTitle>
                <div className="w-36">
                  <Select value={currentScenarioId} onValueChange={(val) => { setCurrentScenarioId(val); setIsSimulationActive(false); }}>
                    <SelectTrigger className="h-6 text-[10px] border-border px-2">
                      <SelectValue placeholder="Scenario" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open Coaching</SelectItem>
                      {scenarios.map(s => (
                        <SelectItem key={s.id} value={s.id.toString()}>
                          {s.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-3 pb-3 pt-0 space-y-2">
              <div className="grid grid-cols-2 gap-1.5">
                <button 
                  onClick={() => setSimMode('text')}
                  className={`flex items-center justify-center gap-1 p-1.5 rounded-md border transition-all text-[11px] ${
                    simMode === 'text' ? 'border-teams-accent bg-teams-accent/5 text-teams-accent font-semibold' : 'border-transparent bg-muted hover:bg-muted/80 text-muted-foreground'
                  }`}
                >
                  <MessageSquare className="w-3 h-3" /> Text
                </button>
                <button 
                  onClick={() => setSimMode('voice')}
                  className={`flex items-center justify-center gap-1 p-1.5 rounded-md border transition-all text-[11px] ${
                    simMode === 'voice' ? 'border-teams-accent bg-teams-accent/5 text-teams-accent font-semibold' : 'border-transparent bg-muted hover:bg-muted/80 text-muted-foreground'
                  }`}
                >
                  <Mic className="w-3 h-3" /> Voice
                </button>
              </div>
              <div className="flex items-center justify-between p-2 border rounded-md bg-indigo-50/30 dark:bg-indigo-900/10">
                <Label className="text-[11px] font-semibold">AI Manager Coach</Label>
                <Switch checked={useManagerCoach} onCheckedChange={(checked) => {
                  setUseManagerCoach(checked);
                  if (checked) {
                    if (!activePersonas.some(p => p.role === 'coach')) {
                      setActivePersonas(prev => [...prev, { id: "coach", name: "AI Coach", role: "coach", avatar: "https://i.pravatar.cc/150?u=coach" }]);
                    }
                  } else {
                    setActivePersonas(prev => prev.filter(p => p.role !== 'coach'));
                  }
                }} />
              </div>
            </CardContent>
          </Card>

          {/* Active Session Personas */}
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="px-3 py-2">
              <CardTitle className="text-xs font-semibold flex items-center gap-2 text-foreground">
                <Users className="w-3.5 h-3.5 text-violet-500" /> Active Personas
              </CardTitle>
            </CardHeader>
            <CardContent className="px-3 pb-3 pt-0">
              <div className="space-y-2">
                {activePersonas.map((persona, idx) => {
                  const AI_PERSONAS = ['Analytical buyer', 'Relationship focused', 'Driver personality', 'Amiable'];
                  const matchedPerson = availablePeople.find(p => 
                    p.id === persona.id || p.name === persona.name || p.email === persona.name
                  );
                  return (
                    <div key={persona.id} className="p-2 rounded-md border hover:bg-muted/50 transition-colors group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="relative">
                            <Avatar className="h-7 w-7 border border-background shadow-sm">
                              <AvatarImage src={persona.avatar} alt={persona.name} />
                              <AvatarFallback className="text-[10px]">{persona.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-background ${persona.role === 'coach' ? 'bg-blue-500' : 'bg-green-500'}`}></span>
                          </div>
                          <div>
                            <p className="text-xs font-medium leading-none">{persona.name}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5 capitalize">{persona.role}</p>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                          onClick={() => removePersona(persona.id)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                      {persona.role !== 'coach' && (
                        <div className="mt-1.5 pl-9 flex items-center gap-2">
                          <span className="text-[9px] uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-0.5">
                            <BrainCircuit className="w-2.5 h-2.5" />
                            {AI_PERSONAS[idx % AI_PERSONAS.length]}
                          </span>
                          <button
                            className="text-[9px] text-teams-accent hover:underline flex items-center gap-0.5"
                            onClick={(e) => { e.stopPropagation(); setProfilePerson(matchedPerson || persona); }}
                          >
                            <Eye className="w-2.5 h-2.5" /> Profile
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="w-full border-dashed flex gap-2 h-7 text-[11px]">
                      <UserPlus className="w-3 h-3" /> Add person
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-[260px]">
                    <DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-wider">Associated Contacts</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <div className="max-h-[200px] overflow-y-auto">
                      {availablePeople.length === 0 ? (
                        <div className="p-4 text-xs text-muted-foreground text-center">No contacts found for this deal.</div>
                      ) : (
                        availablePeople.map((person, i) => {
                          const isAdded = activePersonas.some(p => p.id === person.id);
                          return (
                            <DropdownMenuItem 
                              key={person.id || i} 
                              onClick={() => addPersona(person)}
                              disabled={isAdded}
                              className="flex items-center gap-2 cursor-pointer py-2"
                            >
                              <Avatar className="h-7 w-7">
                                <AvatarImage src={person.avatar || person.profile_pic} />
                                <AvatarFallback className="text-[10px] bg-muted">{person.name?.charAt(0) || "U"}</AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col flex-1 min-w-0">
                                <span className="text-xs font-medium truncate">{person.name || person.email || "Unknown Person"}</span>
                                {person.title && <span className="text-[10px] text-muted-foreground truncate">{person.title}</span>}
                              </div>
                              {isAdded && <Badge variant="secondary" className="text-[9px] px-1 py-0 h-4">Added</Badge>}
                            </DropdownMenuItem>
                          );
                        })
                      )}
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>


        </div>

        {/* Right Column: Interactive Area */}
        <div className="lg:col-span-2 flex flex-col overflow-hidden min-h-0">
          <Card className="flex-1 flex flex-col overflow-hidden border-border/50 shadow-sm min-h-0">
            <CardHeader className="py-2 px-4 border-b bg-muted/30 flex flex-row items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isSimulationActive ? 'bg-red-500 animate-pulse' : 'bg-muted-foreground'}`}></div>
                <span className="text-xs font-medium">{isSimulationActive ? 'Live' : 'Paused'}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-[10px]">
                  <span className="text-muted-foreground">Talk/Listen</span>
                  <span className="font-semibold text-emerald-600">45/55%</span>
                </div>
                <Separator orientation="vertical" className="h-4" />
                <div className="flex items-center gap-1 text-[10px]">
                  <Star className="w-3 h-3 text-amber-500" />
                  <span className="font-semibold">Confident</span>
                </div>
                <Separator orientation="vertical" className="h-4" />
                <div className="flex items-center gap-1 text-[10px]">
                  <TrendingUp className="w-3 h-3 text-blue-500" />
                  <span className="font-semibold">142 wpm</span>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="flex-1 p-0 overflow-hidden relative bg-slate-50/50 dark:bg-slate-900/20 min-h-0">
              <div 
                ref={scrollRef}
                className="absolute inset-0 overflow-y-auto p-4 space-y-4"
              >
                {messages.map((msg) => {
                  const isUser = msg.role === "user";
                  const isCoach = msg.role === "coach";
                  
                  return (
                    <div key={msg.id} className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
                      <div className={`flex max-w-[80%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                        
                        <Avatar 
                          className={`h-8 w-8 mt-1 flex-shrink-0 ${isCoach ? 'ring-2 ring-violet-500/30' : isUser ? '' : 'cursor-pointer hover:ring-2 hover:ring-indigo-500/50 transition-all'}`}
                          onClick={() => {
                            if (!isUser && !isCoach) {
                              const p = activePersonas.find(p => p.name === msg.personaName);
                              if (p) setProfilePerson(p);
                            }
                          }}
                        >
                          {isUser ? (
                            <AvatarFallback className="bg-primary text-primary-foreground text-xs">You</AvatarFallback>
                          ) : (
                            <>
                              <AvatarImage src={activePersonas.find(p => p.name === msg.personaName)?.avatar} />
                              <AvatarFallback className="text-xs bg-muted">{msg.personaName?.charAt(0)}</AvatarFallback>
                            </>
                          )}
                        </Avatar>
                        
                        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                          <div className="flex items-center gap-2 mb-1">
                            <span 
                              className={`text-[11px] font-medium ${isUser || isCoach ? 'text-muted-foreground' : 'text-indigo-600 dark:text-indigo-400 cursor-pointer hover:underline'}`}
                              onClick={() => {
                                if (!isUser && !isCoach) {
                                  const p = activePersonas.find(p => p.name === msg.personaName);
                                  if (p) setProfilePerson(p);
                                }
                              }}
                            >
                              {msg.personaName}
                            </span>
                            <span className="text-[10px] text-muted-foreground/60">{msg.timestamp}</span>
                            {isCoach && <Badge variant="secondary" className="h-4 px-1 text-[9px] bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300">Coach</Badge>}
                          </div>
                          
                          <div className={`p-3 rounded-2xl text-sm shadow-sm ${
                            isUser 
                              ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                              : isCoach 
                                ? 'bg-white dark:bg-card border-violet-200 dark:border-violet-800/50 border rounded-tl-sm text-foreground' 
                                : 'bg-white dark:bg-card border rounded-tl-sm text-foreground'
                          }`}>
                            {msg.text}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
            
            <div className="p-3 bg-background border-t">
              <div className="flex items-end gap-2 bg-muted/40 p-1.5 rounded-xl border focus-within:ring-1 focus-within:ring-primary focus-within:border-primary transition-all">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={`rounded-full flex-shrink-0 h-10 w-10 ${isVoiceMode ? 'text-red-500 bg-red-50 hover:bg-red-100 hover:text-red-600 dark:bg-red-500/10 dark:hover:bg-red-500/20' : 'text-muted-foreground'}`}
                  onClick={() => setIsVoiceMode(!isVoiceMode)}
                >
                  {isVoiceMode ? <Mic className="w-5 h-5 animate-pulse" /> : <MicOff className="w-5 h-5" />}
                </Button>
                
                <Input 
                  placeholder={isVoiceMode ? "Listening... Speak now" : "Type your response or use voice..."}
                  className="flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 px-2 h-10"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={!isSimulationActive && messages.length > 1}
                />
                
                <Button 
                  size="icon" 
                  className="rounded-full flex-shrink-0 h-10 w-10"
                  onClick={handleSendMessage}
                  disabled={!inputText.trim() || (!isSimulationActive && messages.length > 1)}
                >
                  <Send className="w-4 h-4 ml-0.5" />
                </Button>
              </div>
              {!isSimulationActive && messages.length > 1 && (
                <p className="text-[10px] text-center mt-2 text-muted-foreground flex items-center justify-center gap-1">
                  <Info className="w-3 h-3" /> Start the simulation to continue interacting.
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>


      
      <PersonalityProfileDrawer 
        person={profilePerson} 
        isOpen={!!profilePerson} 
        onClose={() => setProfilePerson(null)} 
      />
    </div>
  );
};

export default DealCoachingTab;
