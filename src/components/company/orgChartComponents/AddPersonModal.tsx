'use client';

import React, { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserPlus, Building2 } from 'lucide-react';
import { Person, NewPersonData, OrgChartPosition } from './types';

type PersonLike = Person | OrgChartPosition;

interface AddPersonModalProps {
  isOpen: boolean;
  onClose: () => void;
  people: PersonLike[];
  onAddPerson: (personData: NewPersonData) => void;
}

export function AddPersonModal({ isOpen, onClose, people, onAddPerson }: AddPersonModalProps) {
  console.log("people", people);
  
  const [formData, setFormData] = useState<NewPersonData>({
    fullName: '',
    title: '',
    linkedInUrl: '',
    managerId: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Get all people from the org chart for the reports to dropdown
  const potentialManagers = useMemo(() => {
    // Create a flat list of all people, handling both Person and OrgChartPosition types
    const allPeople = [...people].map(person => ({
      id: person.id,
      fullName: person.fullName,
      title: person.title,
      managerId: person.managerId,
      isAlumni: person.isAlumni,
      // Add any other common fields you need
    }));
    
    // Sort alphabetically by name
    allPeople.sort((a, b) => a.fullName.localeCompare(b.fullName));
    console.log("all people", allPeople);
    
    // Find the top-most person (CEO/President level)
    const topLevel = allPeople.find(person => !person.managerId);
    
    return {
      topLevel,
      all: allPeople
    };
  }, [people]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Job title is required';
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

  const handleSubmit = () => {
    if (validateForm()) {
      const personData: NewPersonData = {
        ...formData,
        managerId: formData.managerId || potentialManagers.topLevel?.id || undefined,
        linkedInUrl: formData.linkedInUrl || undefined
      };
      
      onAddPerson(personData);
      handleClose();
    }
  };

  const handleClose = () => {
    setFormData({
      fullName: '',
      title: '',
      linkedInUrl: '',
      managerId: ''
    });
    setErrors({});
    onClose();
  };

  const handleInputChange = (field: keyof NewPersonData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl bg-card">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <UserPlus className="w-5 h-5" />
            Add New Person
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="flex items-center gap-3 p-4 bg-primary/10 rounded-lg border border-primary/20">
            <Building2 className="w-5 h-5 text-primary" />
            <div>
              <p className="text-sm font-medium text-foreground">Adding to Organization</p>
              <p className="text-xs text-muted-foreground">
                This person will be added to the current organizational structure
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
                Job Title <span className="text-destructive">*</span>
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

          <div className="space-y-2">
            <Label htmlFor="linkedInUrl" className="text-foreground">
              LinkedIn Profile (Optional)
            </Label>
            <Input
              id="linkedInUrl"
              placeholder="https://linkedin.com/in/username"
              value={formData.linkedInUrl}
              onChange={(e) => handleInputChange('linkedInUrl', e.target.value)}
              className={`teams-input ${errors.linkedInUrl ? 'border-destructive' : ''}`}
            />
            {errors.linkedInUrl && (
              <p className="text-xs text-destructive">{errors.linkedInUrl}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="managerId" className="text-foreground">
              Reports To
            </Label>
            <Select 
              value={formData.managerId} 
              onValueChange={(value) => handleInputChange('managerId', value)}
            >
              <SelectTrigger className="teams-input">
                <SelectValue placeholder={
                  potentialManagers.topLevel 
                    ? `Default: ${potentialManagers.topLevel.fullName} (${potentialManagers.topLevel.title})`
                    : "Select reporting manager"
                } />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {potentialManagers.all.map((manager) => (
                  <SelectItem key={manager.id} value={manager.id}>
                    <div className="flex flex-col">
                      <span className="font-medium">{manager.fullName}</span>
                      <span className="text-xs text-muted-foreground">{manager.title}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {potentialManagers.topLevel 
                ? `If not selected, will report to ${potentialManagers.topLevel.fullName}`
                : "Select who this person will report to"
              }
            </p>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-border">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Add Person
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}