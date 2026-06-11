import React, { useState } from "react";
import PersonalityProfileDrawer from "./PersonalityProfileDrawer";
import { 
  Users, 
  Settings2, 
  Mic, 
  MessageSquare, 
  Play, 
  UserPlus, 
  BrainCircuit, 
  Check,
  Briefcase
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";

interface SimulationSetupTabProps {
  availablePeople: any[];
  onStartSession: (config: any) => void;
}

const SimulationSetupTab: React.FC<SimulationSetupTabProps> = ({ availablePeople, onStartSession }) => {
  const [selectedStakeholders, setSelectedStakeholders] = useState<any[]>([]);
  const [useManagerCoach, setUseManagerCoach] = useState(true);
  const [mode, setMode] = useState<"text" | "voice">("text");
  const [focus, setFocus] = useState("Discovery");
  const [profilePerson, setProfilePerson] = useState<any | null>(null);

  const toggleStakeholder = (person: any) => {
    if (selectedStakeholders.find(p => p.id === person.id)) {
      setSelectedStakeholders(prev => prev.filter(p => p.id !== person.id));
    } else {
      if (selectedStakeholders.length < 6) {
        setSelectedStakeholders(prev => [...prev, person]);
      }
    }
  };

  const handleStart = () => {
    onStartSession({
      stakeholders: selectedStakeholders,
      useManagerCoach,
      mode,
      focus
    });
  };

  return (
    <div className="flex-1 overflow-auto p-4 md:p-6 space-y-6 h-full pb-20 animate-in fade-in duration-300 max-w-5xl mx-auto">
      
      <div className="text-center space-y-2 mb-8">
        <h2 className="text-2xl font-bold tracking-tight">Configure New Session</h2>
        <p className="text-muted-foreground">Select your stakeholders, set your focus, and start practicing.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Stakeholders */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border/50 shadow-sm h-full flex flex-col">
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="w-4 h-4 text-teams-accent" /> Select Stakeholders
                </CardTitle>
                <Badge variant="secondary">{selectedStakeholders.length}/6 Selected</Badge>
              </div>
              <CardDescription className="text-xs">
                Choose the people from this deal you want the AI to simulate. 
                The AI will adopt their persona based on CRM enrichment data.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 flex-1 flex flex-col">
              <ScrollArea className="flex-1 h-[300px]">
                <div className="p-4 space-y-3">
                  {availablePeople.length === 0 ? (
                    <div className="text-center p-6 text-muted-foreground text-sm">
                      No contacts associated with this deal yet.
                    </div>
                  ) : (
                    availablePeople.map((person, idx) => {
                      const isSelected = !!selectedStakeholders.find(p => p.id === person.id);
                      return (
                        <div 
                          key={person.id || idx}
                          onClick={() => toggleStakeholder(person)}
                          className={`flex items-start gap-4 p-3 rounded-lg border cursor-pointer transition-all ${
                            isSelected ? 'bg-indigo-50/50 border-indigo-200 dark:bg-indigo-900/20 dark:border-indigo-800' : 'bg-card hover:bg-muted/50'
                          }`}
                        >
                          <div className={`mt-1 flex-shrink-0 w-4 h-4 rounded-full border flex items-center justify-center ${
                            isSelected ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-muted-foreground/30'
                          }`}>
                            {isSelected && <Check className="w-3 h-3" />}
                          </div>
                          
                          <Avatar className="h-10 w-10 border shadow-sm">
                            <AvatarImage src={person.avatar || person.profile_pic} />
                            <AvatarFallback>{person.name?.charAt(0) || "U"}</AvatarFallback>
                          </Avatar>
                          
                          <div 
                            className="flex-1 min-w-0" 
                            onClick={(e) => { e.stopPropagation(); setProfilePerson(person); }}
                          >
                            <p className="text-sm font-semibold truncate text-foreground hover:text-teams-accent transition-colors">{person.name || person.email}</p>
                            <p className="text-xs text-muted-foreground truncate">{person.title || "No Title"}</p>
                            
                            {/* "Simulation Hint" - The Art of Possible */}
                            <div className="mt-2 text-[10px] uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-1 hover:text-indigo-800 transition-colors">
                              <BrainCircuit className="w-3 h-3" />
                              AI Persona: {['Analytical buyer', 'Relationship focused', 'Driver personality', 'Amiable'][idx % 4]}
                              <span className="ml-2 px-1.5 py-0.5 bg-indigo-100 dark:bg-indigo-900/50 rounded text-[9px]">View Profile</span>
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Right Col: Settings & Launch */}
        <div className="space-y-6 flex flex-col">
          
          <Card className="border-border/50 shadow-sm flex-1">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-base flex items-center gap-2">
                <Settings2 className="w-4 h-4 text-violet-500" /> Session Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-4">
              
              {/* Coaching Focus */}
              <div className="space-y-3">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Coaching Focus</Label>
                <Select value={focus} onValueChange={setFocus}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Focus" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Full Conversation">Full Conversation</SelectItem>
                    <SelectItem value="Discovery">Discovery & Pain</SelectItem>
                    <SelectItem value="Objection Handling">Objection Handling</SelectItem>
                    <SelectItem value="Negotiation">Negotiation & Pricing</SelectItem>
                    <SelectItem value="Closing">Closing</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Mode Selection */}
              <div className="space-y-3">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Simulation Mode</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setMode('text')}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all ${
                      mode === 'text' ? 'border-teams-accent bg-teams-accent/5' : 'border-transparent bg-muted hover:bg-muted/80'
                    }`}
                  >
                    <MessageSquare className={`w-5 h-5 mb-2 ${mode === 'text' ? 'text-teams-accent' : 'text-muted-foreground'}`} />
                    <span className={`text-xs font-semibold ${mode === 'text' ? 'text-teams-accent' : 'text-muted-foreground'}`}>Text Mode</span>
                  </button>
                  <button 
                    onClick={() => setMode('voice')}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 transition-all ${
                      mode === 'voice' ? 'border-teams-accent bg-teams-accent/5' : 'border-transparent bg-muted hover:bg-muted/80'
                    }`}
                  >
                    <Mic className={`w-5 h-5 mb-2 ${mode === 'voice' ? 'text-teams-accent' : 'text-muted-foreground'}`} />
                    <span className={`text-xs font-semibold ${mode === 'voice' ? 'text-teams-accent' : 'text-muted-foreground'}`}>Voice Mode</span>
                  </button>
                </div>
              </div>

              {/* Manager Coach Toggle */}
              <div className="flex items-center justify-between p-3 border rounded-lg bg-indigo-50/30 dark:bg-indigo-900/10">
                <div className="space-y-0.5">
                  <Label className="text-sm font-semibold flex items-center gap-1.5">
                    AI Manager Coach
                  </Label>
                  <p className="text-[10px] text-muted-foreground max-w-[160px]">
                    Get real-time hints and suggestions during the simulation.
                  </p>
                </div>
                <Switch checked={useManagerCoach} onCheckedChange={setUseManagerCoach} />
              </div>

            </CardContent>
            
            <CardFooter className="pt-0 pb-6 px-6">
              <Button 
                size="lg" 
                className="w-full bg-gradient-to-r from-teams-accent to-indigo-600 hover:from-teams-accent-hover hover:to-indigo-700 text-white font-bold shadow-md h-12"
                disabled={selectedStakeholders.length === 0}
                onClick={handleStart}
              >
                <Play className="w-4 h-4 mr-2" /> 
                {selectedStakeholders.length === 0 ? "Select Stakeholders" : "Launch Session"}
              </Button>
            </CardFooter>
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

export default SimulationSetupTab;
