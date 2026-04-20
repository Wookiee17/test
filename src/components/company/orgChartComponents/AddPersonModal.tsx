'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import { UserPlus, Building2, Users, ChevronsUpDown, Check, Search } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Person, OrgChartPosition, NewPersonData } from './types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';

type PersonLike = Person | OrgChartPosition;

interface AddPersonModalProps {
  isOpen: boolean;
  onClose: () => void;
  people: PersonLike[];
  onAddPerson: (personData: NewPersonData) => Promise<OrgChartPosition>;
  // Edit mode support
  mode?: 'add' | 'edit';
  personToEdit?: OrgChartPosition | null;
  onUpdatePerson?: (personId: string, personData: NewPersonData) => Promise<OrgChartPosition>;
  // Org view to enable special behaviors (e.g., None for Reports To in 'my')
  orgView?: 'default' | 'my' | 'buying';
}

export function AddPersonModal({ isOpen, onClose, people, onAddPerson, mode = 'add', personToEdit, onUpdatePerson, orgView = 'default' }: AddPersonModalProps) {

  const [formData, setFormData] = useState<NewPersonData>({
    fullName: '',
    title: '',
    email: '',
    phoneNumber: '',
    linkedInUrl: '',
    managerId: '',
    notes: '',
    manages: []
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedManages, setSelectedManages] = useState<string[]>([]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  // Track if user explicitly chose None for Reports To in 'my' view
  const [isNoneSelected, setIsNoneSelected] = useState<boolean>(false);
  // Combobox open state for Reports To
  const [managerOpen, setManagerOpen] = useState<boolean>(false);

  // Populate form for edit mode
  useEffect(() => {
    if (isOpen && mode === 'edit' && personToEdit) {
      // FR-009: compute descendants to detect if saved manager is now invalid (circular)
      const descendantIds = new Set<string>();
      const queue: string[] = [personToEdit.id];
      const visited = new Set<string>([personToEdit.id]);
      while (queue.length > 0) {
        const currentId = queue.shift()!;
        for (const p of people) {
          const pMgr = (p as { managerId?: string }).managerId;
          if (pMgr === currentId && !visited.has(p.id)) {
            visited.add(p.id);
            descendantIds.add(p.id);
            queue.push(p.id);
          }
        }
      }
      // Reset to top-level if saved manager is a descendant (prevents circular hierarchy)
      // or if saved manager is alumni (no longer active)
      const savedManagerId = personToEdit.managerId || '';
      const savedManagerIsAlumni = people.some(p => p.id === savedManagerId && p.isAlumni === true);
      const resolvedManagerId = (descendantIds.has(savedManagerId) || savedManagerIsAlumni) ? '' : savedManagerId;

      setFormData({
        fullName: personToEdit.fullName || '',
        title: personToEdit.title || '',
        email: personToEdit.email || '',
        phoneNumber: personToEdit.phoneNumber || '',
        linkedInUrl: personToEdit.linkedInUrl || '',
        managerId: resolvedManagerId,
        notes: '',
        manages: []
      });
      setSelectedManages([]);
      setErrors({});
      setIsNoneSelected(false);
    }
  }, [isOpen, mode, personToEdit, people]);

  // Ensure the edited person cannot be selected as their own manager (defensive guard)
  useEffect(() => {
    if (mode === 'edit' && personToEdit && formData.managerId === personToEdit.id) {
      setFormData(prev => ({ ...prev, managerId: '' }));
    }
  }, [mode, personToEdit, formData.managerId]);

  // Get all people from the org chart for the reports to dropdown
  const potentialManagers = useMemo(() => {
    // Create a flat list of all people, handling both Person and OrgChartPosition types
    let allPeople = [...people].map(person => {
      const flags = person as Partial<{ isApproved: boolean; isInserted: boolean }>;
      return {
        id: person.id,
        fullName: person.fullName,
        title: person.title,
        managerId: person.managerId,
        isAlumni: person.isAlumni,
        // Flags needed for eligibility in Reports To dropdown
        isApproved: flags.isApproved ?? false,
        isInserted: flags.isInserted ?? false,
        // Add any other common fields you need
      };
    });

    // Exclude alumni from the Reports To dropdown (they are no longer active employees)
    allPeople = allPeople.filter(p => p.isAlumni !== true);

    // In edit mode, exclude the person being edited and all their descendants
    // (Descendants = direct reports, their reports, etc. down to leaf nodes)
    if (mode === 'edit' && personToEdit) {
      // BFS to collect all descendant IDs; cycle guard via visited Set
      const descendantIds = new Set<string>();
      const queue: string[] = [personToEdit.id];
      const visited = new Set<string>([personToEdit.id]);
      while (queue.length > 0) {
        const currentId = queue.shift()!;
        for (const p of allPeople) {
          if (p.managerId === currentId && !visited.has(p.id)) {
            visited.add(p.id);
            descendantIds.add(p.id);
            queue.push(p.id);
          }
        }
      }
      allPeople = allPeople.filter(p => p.id !== personToEdit.id && !descendantIds.has(p.id));
    }

    // Sort alphabetically by name
    allPeople.sort((a, b) => a.fullName.localeCompare(b.fullName));

    // Find the top-most person (CEO/President level) excluding the edited person
    const topLevel = allPeople.find(person => !person.managerId);

    return {
      topLevel,
      all: allPeople
    };
  }, [people, mode, personToEdit]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (orgView !== 'my' && !formData.title.trim()) {
      newErrors.title = 'Job title is required';
    }

    if (formData.email && !isValidEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (formData.linkedInUrl && !isValidLinkedInUrl(formData.linkedInUrl)) {
      newErrors.linkedInUrl = 'Please enter a valid LinkedIn URL';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidLinkedInUrl = (url: string): boolean => {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.includes('linkedin.com');
    } catch {
      return false;
    }
  };

  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleClose = () => {
    setFormData({
      fullName: '',
      title: '',
      email: '',
      phoneNumber: '',
      linkedInUrl: '',
      managerId: '',
      notes: '',
      manages: []
    });
    setSelectedManages([]);
    setErrors({});
    setIsNoneSelected(false);
    onClose();
  };

  const handleSubmit = async () => {
    if (validateForm()) {
      try {
        setIsSubmitting(true);

        // Merge selected manages into form data
        // Determine final managerId with special handling for 'my' view when None is explicitly chosen
        const allowNone = orgView === 'my';
        const resolvedManagerId = allowNone && isNoneSelected
          ? ''
          : (formData.managerId || potentialManagers.topLevel?.id || undefined);

        const finalFormData: NewPersonData = {
          ...formData,
          managerId: resolvedManagerId,
          email: formData.email || undefined,
          phoneNumber: formData.phoneNumber || undefined,
          linkedInUrl: formData.linkedInUrl || undefined,
          notes: formData.notes || undefined,
          manages: selectedManages.length > 0 ? selectedManages : undefined
        };

        // Branch based on mode
        if (mode === 'edit') {
          if (!personToEdit || !onUpdatePerson) {
            console.warn('Edit mode requires personToEdit and onUpdatePerson');
          } else {
            // Do not send manages on edit
            const { manages, ...editData } = finalFormData;
            await onUpdatePerson(personToEdit.id, editData);
          }
        } else {
          await onAddPerson(finalFormData);
        }

        // Close modal after successful API call
        handleClose();
      } catch (error) {
        console.error('Error adding person:', error);
        // Error is already handled in useOrgChart, no need to show another toast here
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleInputChange = (field: keyof NewPersonData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-[95vw] sm:w-auto max-w-2xl p-0 flex flex-col overflow-hidden max-h-[90vh]">
        {/* Header */}
        <DialogHeader className="border-b bg-card px-6 pt-6 pb-4">
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <UserPlus className="w-5 h-5" />
            {mode === 'edit' ? 'Edit Person' : 'Add New Person'}
          </DialogTitle>
        </DialogHeader>

        {/* Content - Only this section scrolls */}
        <div className="overflow-auto flex-1 px-6 py-4" id="scrollable-content">
          <div className="space-y-6">
            <div className="flex items-center gap-3 p-4 bg-primary/10 rounded-lg border border-primary/20">
              <Building2 className="w-5 h-5 text-primary" />
              <div>
                <p className="text-xs font-medium text-foreground">{mode === 'edit' ? 'Editing Person' : 'Adding to Organization'}</p>
                <p className="text-xs text-muted-foreground">
                  {mode === 'edit' ? 'Update the details of this person in the organization' : 'This person will be added to the current organizational structure'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-foreground">
                  Full Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="fullName"
                  placeholder="Enter full name"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  className={`teams-input ${errors.fullName ? 'border-destructive' : ''}`}
                />
                {errors.fullName && (
                  <p className="text-xs text-destructive">{errors.fullName}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="title" className="text-foreground">
                  Job Title {orgView !== 'my' && <span className="text-destructive">*</span>}
                </Label>
                <Input
                  id="title"
                  placeholder="Enter job title"
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className={`teams-input ${errors.title ? 'border-destructive' : ''}`}
                />
                {errors.title && (
                  <p className="text-xs text-destructive">{errors.title}</p>
                )}
              </div>
            </div>

            {orgView !== 'default' && (
              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  value={formData.email || ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`teams-input ${errors.email ? 'border-destructive' : ''}`}
                />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email}</p>
                )}
              </div>
            )}

            {orgView === 'my' && (
              <div className="space-y-2">
                <Label htmlFor="phoneNumber" className="text-foreground">
                  Phone Number
                </Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={formData.phoneNumber || ''}
                  onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                  className="teams-input"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="linkedInUrl" className="text-foreground">
                LinkedIn Profile (Optional)
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="linkedInUrl"
                  placeholder="https://linkedin.com/in/username"
                  value={formData.linkedInUrl}
                  onChange={(e) => handleInputChange('linkedInUrl', e.target.value)}
                  className={`teams-input flex-1 ${errors.linkedInUrl ? 'border-destructive' : ''}`}
                />
                <button
                  type="button"
                  title="Search LinkedIn"
                  onClick={() => {
                    const name = formData.fullName?.includes('@') ? formData.fullName.split('@')[0] : formData.fullName;
                    const domain = formData.email?.includes('@') ? formData.email.split('@')[1] : '';
                    const keywords = [name, domain].filter(Boolean).join(' ');
                    if (keywords.trim()) {
                      window.open(`https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(keywords.trim())}`, '_blank');
                    }
                  }}
                  className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-md border border-input bg-teams-input hover:bg-primary hover:text-white text-foreground teams-transition"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
              {errors.linkedInUrl && (
                <p className="text-xs text-destructive">{errors.linkedInUrl}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes" className="text-foreground">
                Notes
              </Label>
              <Textarea
                id="notes"
                placeholder="Add any additional notes about this person"
                value={formData.notes || ''}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                className="teams-input min-h-[100px]"
              />
            </div>

            {/* {mode !== 'edit' && (
              <div className="space-y-2">
                <Label className="text-foreground flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Manages
                </Label>
                <div className="flex flex-col gap-2">
                  <Select
                    onValueChange={(value) => {
                      if (value && !selectedManages.includes(value)) {
                        setSelectedManages([...selectedManages, value]);
                      }
                    }}
                    value=""
                  >
                    <SelectTrigger className="teams-input">
                      <SelectValue placeholder="Select team members this person manages" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Select Team Members</SelectLabel>
                        {potentialManagers.all
                          .filter(person => person.id !== formData.managerId) // Don't show if they report to this person
                          .map((person) => (
                            <SelectItem key={person.id} value={person.id}>
                              {person.fullName} ({person.title})
                            </SelectItem>
                          ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  
                  {selectedManages.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedManages.map((id) => {
                        const person = potentialManagers.all.find(p => p.id === id);
                        if (!person) return null;
                        return (
                          <Badge 
                            key={id}
                            variant="outline"
                            className="flex items-center gap-1 pr-2"
                          >
                            {person.fullName}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setSelectedManages(selectedManages.filter(pid => pid !== id));
                              }}
                              className="ml-1 text-muted-foreground hover:text-destructive"
                            >
                              Ã—
                            </button>
                          </Badge>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )} */}

            <div className="space-y-2">
              <Label htmlFor="managerId" className="text-foreground">
                Reports To
              </Label>
              <Popover open={managerOpen} onOpenChange={setManagerOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={managerOpen}
                    className="teams-input w-full justify-between"
                  >
                    <span className="truncate text-left">
                      {isNoneSelected && orgView === 'my'
                        ? 'None (Top-level)'
                        : (formData.managerId
                          ? `${potentialManagers.all.find(m => m.id === formData.managerId)?.fullName ?? 'Select reporting manager'}`
                          : (potentialManagers.topLevel
                            ? `${potentialManagers.topLevel.fullName} (${potentialManagers.topLevel.title})`
                            : 'Select reporting manager'))}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                  <Command
                    filter={(value, search) => {
                      if (!search) return 1;
                      return value.toLowerCase().includes(search.toLowerCase()) ? 1 : 0;
                    }}
                  >
                    <CommandInput placeholder="Search manager..." />
                    <CommandList>
                      <CommandEmpty>No results found.</CommandEmpty>
                      <CommandGroup>
                        <div style={{ maxHeight: '300px', overflowY: 'auto' }} onWheel={(e) => e.stopPropagation()}>
                        {orgView === 'my' && (
                          <CommandItem
                            value="__NONE__"
                            onSelect={() => {
                              setIsNoneSelected(true);
                              setFormData(prev => ({ ...prev, managerId: '' }));
                              setManagerOpen(false);
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <Check
                                className={cn(
                                  'h-4 w-4',
                                  isNoneSelected ? 'opacity-100' : 'opacity-0'
                                )}
                              />
                              <div className="flex flex-col">
                                <span className="font-medium">None (Top-level)</span>
                                <span className="text-xs text-muted-foreground">No manager - add at root level</span>
                              </div>
                            </div>
                          </CommandItem>
                        )}
                        {potentialManagers.all
                          // Do not show the same person when editing
                          .filter((manager) => !(mode === 'edit' && personToEdit && manager.id === personToEdit.id))
                          .map((manager) => {
                            const isSelected = !isNoneSelected && formData.managerId === manager.id;
                            return (
                              <CommandItem
                                key={manager.id}
                                value={`${manager.fullName}${manager.title ? ` ${manager.title}` : ''}`}
                                onSelect={() => {
                                  setIsNoneSelected(false);
                                  handleInputChange('managerId', manager.id);
                                  setManagerOpen(false);
                                }}
                              >
                                <div className="flex items-center gap-2">
                                  <Check className={cn('h-4 w-4', isSelected ? 'opacity-100' : 'opacity-0')} />
                                  <div className="flex flex-col">
                                    <span className="font-medium">{manager.fullName}</span>
                                    <span className="text-xs text-muted-foreground">{manager.title}</span>
                                  </div>
                                </div>
                              </CommandItem>
                            );
                          })}
                        </div>
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground">
                {orgView === 'my'
                  ? 'Choose None to add this person at the top level, or select a manager.'
                  : (potentialManagers.topLevel
                    ? `If not selected, will report to ${potentialManagers.topLevel.fullName}`
                    : "Select who this person will report to")
                }
              </p>
            </div>
          </div>
        </div>

        {/* Footer - Always visible at bottom of dialog */}
        <div className="border-t border-border px-6 py-4 bg-card mt-auto">
          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="bg-teams-icon-hover text-primary-foreground hover:bg-teams-icon-hover/90"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-b-transparent"></span>
                  {mode === 'edit' ? 'Saving...' : 'Adding...'}
                </>
              ) : (
                mode === 'edit' ? 'Save Changes' : 'Add Person'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
