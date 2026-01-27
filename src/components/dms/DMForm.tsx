import { useState, useEffect, useCallback, useRef } from "react";
import { X, Loader2, ChevronsUpDown, Check } from "lucide-react";
import { DMTemplate, DMPayload } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { trackEvent } from "@/utils/analytics";
import { API_BASE_URL, GoLang_API_BASE_URL } from "@/lib/utils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface Industry {
  code: string;
  title: string;
}

interface DMFormProps {
  onClose: () => void;
  onSubmit: (dmData: DMPayload) => Promise<void>;
  editingDM?: DMTemplate | null;
  isLoading?: boolean;
}

export function DMForm({
  onClose,
  onSubmit,
  editingDM = null,
  isLoading = false,
}: DMFormProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const contentRef = useRef<HTMLTextAreaElement | null>(null);
  const [showSequenceInput, setShowSequenceInput] = useState("1");
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [selectedIndustry, setSelectedIndustry] = useState<Industry | null>(null);
  const [industrySearch, setIndustrySearch] = useState('');
  const [industryPopoverOpen, setIndustryPopoverOpen] = useState(false);
  const [filteredIndustries, setFilteredIndustries] = useState<Industry[]>([]);
  const [isLoadingIndustries, setIsLoadingIndustries] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isConnectTemplate, setIsConnectTemplate] = useState(false);
  interface VariableItem {
    id: string;
    variable: string;
    description?: string;
    isActive: boolean;
    showSequence?: number;
    isContact?: boolean;
    isSender?: boolean;
    isGeneric?: boolean;
    isUser?: boolean;
  }
  const [dmVariables, setDmVariables] = useState<VariableItem[]>([]);
  const [isLoadingDmVariables, setIsLoadingDmVariables] = useState(false);
  const [hoveredVariable, setHoveredVariable] = useState<VariableItem | null>(null);
  const { toast } = useToast();

  // Initialize form with editing data
  useEffect(() => {
    if (editingDM) {
      setTitle(editingDM.title);
      setContent(editingDM.content);
      setShowSequenceInput(String(editingDM.showSequence ?? 1));
      setSelectedIndustry({
        code: editingDM.industryId,
        title: editingDM.industry
      });
      setIndustrySearch(editingDM.industry);
      setIsConnectTemplate(editingDM.isConnectTemplate ?? false);
    }
  }, [editingDM]);

  // Fetch industries
  const fetchIndustries = useCallback(async () => {
    setIsLoadingIndustries(true);
    try {
      const response = await fetch(`${GoLang_API_BASE_URL}/C3DDE147`, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch industries: ${response.status}`);
      }

      const data = await response.json();
      if (data.data && Array.isArray(data.data)) {
        setIndustries(data.data);
        setFilteredIndustries(data.data);
      }
    } catch (error) {
      console.error('Error fetching industries:', error);
      toast({
        variant: "destructive",
        title: "Failed to load industries",
        description: "Please refresh the page or try again later.",
      });
    } finally {
      setIsLoadingIndustries(false);
    }
  }, [toast]);

  // Handle industry search
  const handleIndustrySearch = useCallback((searchTerm: string) => {
    setIndustrySearch(searchTerm);
    if (!searchTerm.trim()) {
      setFilteredIndustries(industries);
      return;
    }
    
    const filtered = industries.filter(industry => 
      industry.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredIndustries(filtered);
  }, [industries]);

  // Handle selecting an industry from search results
  const handleSelectIndustry = (industry: Industry) => {
    setSelectedIndustry(industry);
    setIndustrySearch(industry.title);
    setIndustryPopoverOpen(false);
  };

  // Handle creating custom industry if not found
  const handleCreateCustomIndustry = () => {
    if (!industrySearch.trim()) return;
    
    const customIndustry: Industry = {
      code: crypto.randomUUID(),
      title: industrySearch.trim()
    };
    
    // Add to industries list
    setIndustries(prev => [...prev, customIndustry]);
    
    // Select this industry
    setSelectedIndustry(customIndustry);
    setIndustryPopoverOpen(false);
  };

  useEffect(() => {
    fetchIndustries();
  }, [fetchIndustries]);

  // Fetch DM variables
  const fetchDmVariables = useCallback(async () => {
    setIsLoadingDmVariables(true);
    try {
      const response = await fetch(`${API_BASE_URL}/C59BB04E`, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch DM variables: ${response.status}`);
      }

      const raw = await response.json();
      const items = (Array.isArray(raw) ? raw : (raw?.data ?? [])) as unknown[];
      // Map to VariableItem, prefer new API shape
      const mapped: VariableItem[] = items
        .map((it) => {
          if (it && typeof it === 'object') {
            const obj = it as Record<string, unknown>;
            const id = typeof obj.id === 'string' ? obj.id : crypto.randomUUID();
            const variableRaw =
              (typeof obj.variable === 'string' && obj.variable) ||
              (typeof obj.name === 'string' && obj.name) ||
              (typeof obj.code === 'string' && obj.code) ||
              (typeof obj.key === 'string' && obj.key) ||
              (typeof obj.dmVariable === 'string' && obj.dmVariable) ||
              '';
            const variable = variableRaw.trim();
            const description = typeof obj.description === 'string' ? obj.description.trim() : undefined;
            const isActive = typeof obj.isActive === 'boolean' ? obj.isActive : true;
            const showSequence = typeof obj.showSequence === 'number'
              ? obj.showSequence
              : parseInt(String(obj.showSequence ?? 0), 10) || 0;
            const isContact = typeof obj.isContact === 'boolean' ? obj.isContact : false;
            const isSender = typeof obj.isSender === 'boolean' ? obj.isSender : false;
            const isGeneric = typeof obj.isGeneric === 'boolean' ? obj.isGeneric : false;
            const isUser = typeof obj.isUser === 'boolean' ? obj.isUser : false;
            if (!variable) return null;
            return { id, variable, description, isActive, showSequence, isContact, isSender, isGeneric, isUser } as VariableItem;
          }
          if (typeof it === 'string') {
            return { id: crypto.randomUUID(), variable: it.trim(), isActive: true } as VariableItem;
          }
          return null;
        })
        .filter((v): v is VariableItem => !!v)
        .filter((v) => v.isActive)
        .sort((a, b) => (a.showSequence ?? 0) - (b.showSequence ?? 0));
      setDmVariables(mapped);
    } catch (error) {
      console.error('Error fetching DM variables:', error);
      toast({
        variant: "destructive",
        title: "Failed to load DM variables",
        description: "Please refresh the page or try again later.",
      });
    } finally {
      setIsLoadingDmVariables(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchDmVariables();
  }, [fetchDmVariables]);

  const handleInsertVariable = (variable: string) => {
    const token = `{{${variable}}}`;
    const textarea = contentRef.current;
    if (!textarea) {
      setContent((prev) => prev + token);
      return;
    }
    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;
    const before = content.slice(0, start);
    const after = content.slice(end);
    const next = `${before}${token}${after}`;
    setContent(next);
    // restore cursor after inserted token
    requestAnimationFrame(() => {
      const pos = start + token.length;
      textarea.focus();
      textarea.setSelectionRange(pos, pos);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      toast({
        variant: "destructive",
        title: "Title is required",
        description: "Please enter a title for the DM template.",
      });
      return;
    }

    if (!content.trim()) {
      toast({
        variant: "destructive",
        title: "Content is required",
        description: "Please enter content for the DM template.",
      });
      return;
    }

    if (!selectedIndustry) {
      toast({
        variant: "destructive",
        title: "Industry is required",
        description: "Please select an industry for the DM template.",
      });
      return;
    }

    setIsSaving(true);
    
    try {
      const parsedSeq = parseInt(showSequenceInput, 10);
      const finalShowSequence = Number.isFinite(parsedSeq) && parsedSeq > 0 ? parsedSeq : 1;
      const dmData: DMPayload = {
        title: title.trim(),
        content: content.trim(),
        industry: selectedIndustry.title,
        industryId: selectedIndustry.code,
        showSequence: finalShowSequence,
        isConnectTemplate: isConnectTemplate,
      };

      // Track form submission
      trackEvent(editingDM ? 'dm_template_updated' : 'dm_template_created', {
        dm_id: editingDM?.id,
        title: dmData.title,
        industry: dmData.industry,
        show_sequence: dmData.showSequence,
        timestamp: new Date().toISOString()
      });

      await onSubmit(dmData);
      
      toast({
        title: editingDM ? "DM Template Updated" : "DM Template Created",
        description: `${dmData.title} has been ${editingDM ? 'updated' : 'created'} successfully.`,
      });

      onClose();
    } catch (error) {
      console.error('Error saving DM template:', error);
      toast({
        variant: "destructive",
        title: `Failed to ${editingDM ? 'update' : 'create'} DM template`,
        description: "Please try again later.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 h-full bg-teams overflow-y-auto">
      <div className="mx-auto w-full max-w-5xl">
        <div className="p-6 border-b border-teams-divider flex items-center justify-between">
          <h2 className="text-xs font-semibold">
            {editingDM ? 'Edit DM Template' : 'Add New DM Template'}
          </h2>
          <button
            onClick={onClose}
            disabled={isSaving}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition disabled:opacity-50"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left: Main form */}
            <div className="flex-1 space-y-6 min-w-0">
              {/* Title Field */}
              <div className="space-y-2">
                <label htmlFor="title" className="text-xs font-medium">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter DM template title..."
                  disabled={isSaving}
                  className="w-full h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                />
              </div>

              {/* Industry Field */}
              <div className="space-y-2">
                <label className="text-xs font-medium">
                  Industry <span className="text-red-500">*</span>
                </label>
                <Popover open={industryPopoverOpen} onOpenChange={(open) => {
                  setIndustryPopoverOpen(open);
                  if (open) {
                    setIndustrySearch('');
                    setFilteredIndustries(industries);
                  }
                }}>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      disabled={isSaving}
                      className={cn(
                        "w-full h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 flex items-center justify-between",
                        !selectedIndustry && "text-muted-foreground"
                      )}
                    >
                      <div className="flex items-center gap-2 truncate">
                        {selectedIndustry ? selectedIndustry.title : "Select industry..."}
                      </div>
                      <div className="flex self-center">
                        {isLoadingIndustries ? (
                          <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        ) : (
                          <ChevronsUpDown className="h-4 w-4 opacity-50" />
                        )}
                      </div>
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" align="start">
                    <Command className="w-full">
                      <CommandInput 
                        placeholder="Search industries..." 
                        className="h-9"
                        value={industrySearch}
                        onValueChange={handleIndustrySearch}
                      />
                      <CommandList>
                        <CommandEmpty>
                          {isLoadingIndustries ? (
                            <div className="flex items-center justify-center p-4">
                              <Loader2 className="h-5 w-5 animate-spin text-primary" />
                            </div>
                          ) : (
                            <div className="py-2 px-4 text-sm text-muted-foreground">
                              <div>No matching industries found</div>
                              {industrySearch.trim() && (
                                <button
                                  type="button"
                                  onClick={handleCreateCustomIndustry}
                                  className="mt-2 text-primary hover:underline text-xs"
                                >
                                  Create "{industrySearch.trim()}"
                                </button>
                              )}
                            </div>
                          )}
                        </CommandEmpty>
                        <CommandGroup>
                          {filteredIndustries.map((industry) => (
                            <CommandItem
                              key={industry.code}
                              value={industry.title}
                              onSelect={() => handleSelectIndustry(industry)}
                              className="cursor-pointer"
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  selectedIndustry?.code === industry.code ? "opacity-100" : "opacity-0"
                                )}
                              />
                              {industry.title}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Show Sequence Field */}
              <div className="space-y-2">
                <label htmlFor="showSequence" className="text-xs font-medium">
                  Show Sequence
                </label>
                <input
                  id="showSequence"
                  type="number"
                  min="1"
                  value={showSequenceInput}
                  onChange={(e) => setShowSequenceInput(e.target.value)}
                  disabled={isSaving}
                  className="w-full h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                />
              </div>

              {/* Is Connect Template Field */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input
                    id="isConnectTemplate"
                    type="checkbox"
                    checked={isConnectTemplate}
                    onChange={(e) => setIsConnectTemplate(e.target.checked)}
                    disabled={isSaving}
                    className="w-4 h-4 text-teams-icon-hover bg-teams-input border-teams-divider rounded focus:ring-primary focus:ring-1 disabled:opacity-50"
                  />
                  <label htmlFor="isConnectTemplate" className="text-xs font-medium cursor-pointer">
                    Connect Template
                  </label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Mark this as a connect template for LinkedIn connection messaging
                </p>
              </div>

              {/* Content Field */}
              <div className="space-y-2">
                <label htmlFor="content" className="text-xs font-medium">
                  Content <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="content"
                  ref={contentRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Enter DM template content..."
                  disabled={isSaving}
                  rows={10}
                  className="w-full px-3 py-2 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 resize-vertical"
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  disabled={isSaving || isLoading}
                  className="px-6 py-2 bg-teams-icon-hover text-primary-foreground rounded-md teams-transition hover:bg-teams-icon-hover/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSaving ? 'Saving...' : (editingDM ? 'Update' : 'Save')}
                </button>
              </div>
            </div>

            {/* Right: Variables sidebar */}
            <div className="w-full lg:w-80 xl:w-96 shrink-0">
              <div className="lg:sticky lg:top-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium">DM Variables</label>
                  <div className="rounded-md border border-teams-divider bg-teams p-3">
                    {isLoadingDmVariables ? (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" /> Loading variables...
                      </div>
                    ) : dmVariables.length === 0 ? (
                      <div className="text-xs text-muted-foreground">No variables available.</div>
                    ) : (
                      <div className="space-y-3">
                        {/* Contact Variables */}
                        {dmVariables.some(v => v.isContact) && (
                          <div>
                            <div className="text-xs font-medium text-muted-foreground mb-2">Contact Variables</div>
                            <div className="flex flex-wrap gap-2">
                              {dmVariables.filter(v => v.isContact).map((v) => (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() => handleInsertVariable(v.variable)}
                                  onMouseEnter={() => setHoveredVariable(v)}
                                  onMouseLeave={() => setHoveredVariable(null)}
                                  className="px-2 py-1 rounded-full text-xs bg-teams-hover hover:bg-teams-icon-hover teams-transition"
                                  title={v.description || `Insert {{${v.variable}}}`}
                                >
                                  {`{{${v.variable}}}`}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Sender Variables */}
                        {dmVariables.some(v => v.isSender) && (
                          <div>
                            <div className="text-xs font-medium text-muted-foreground mb-2">Sender Variables</div>
                            <div className="flex flex-wrap gap-2">
                              {dmVariables.filter(v => v.isSender).map((v) => (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() => handleInsertVariable(v.variable)}
                                  onMouseEnter={() => setHoveredVariable(v)}
                                  onMouseLeave={() => setHoveredVariable(null)}
                                  className="px-2 py-1 rounded-full text-xs bg-teams-hover hover:bg-teams-icon-hover teams-transition"
                                  title={v.description || `Insert {{${v.variable}}}`}
                                >
                                  {`{{${v.variable}}}`}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Generic Variables */}
                        {/* {dmVariables.some(v => v.isGeneric) && (
                          <div>
                            <div className="text-xs font-medium text-muted-foreground mb-2">Generic Variables</div>
                            <div className="flex flex-wrap gap-2">
                              {dmVariables.filter(v => v.isGeneric).map((v) => (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() => handleInsertVariable(v.variable)}
                                  onMouseEnter={() => setHoveredVariable(v)}
                                  onMouseLeave={() => setHoveredVariable(null)}
                                  className="px-2 py-1 rounded-full text-xs bg-teams-hover hover:bg-teams-icon-hover teams-transition"
                                  title={v.description || `Insert {{${v.variable}}}`}
                                >
                                  {`{{${v.variable}}}`}
                                </button>
                              ))}
                            </div>
                          </div>
                        )} */}

                        {/* Your Variables (User) */}
                        {dmVariables.some(v => v.isUser) && (
                          <div>
                            <div className="text-xs font-medium text-muted-foreground mb-2">Your Variables</div>
                            <div className="flex flex-wrap gap-2">
                              {dmVariables.filter(v => v.isUser).map((v) => (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() => handleInsertVariable(v.variable)}
                                  onMouseEnter={() => setHoveredVariable(v)}
                                  onMouseLeave={() => setHoveredVariable(null)}
                                  className="px-2 py-1 rounded-full text-xs bg-teams-hover hover:bg-teams-icon-hover teams-transition"
                                  title={v.description || `Insert {{${v.variable}}}`}
                                >
                                  {`{{${v.variable}}}`}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground space-y-1">
                  <p className="font-medium">Tip:</p>
                  {hoveredVariable && hoveredVariable.description ? (
                    <p className="text-foreground">
                      <span className="font-medium">{`{{${hoveredVariable.variable}}}`}</span>: {hoveredVariable.description}
                    </p>
                  ) : (
                    <p>Hover over a variable to see its description, or click to insert it at the current cursor position in the content field.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

