import { useState, useEffect } from "react";
import { ChevronLeft, Pencil, Loader2, Save, Users, X, Plus, Tag as TagIcon } from "lucide-react";
import { trackEvent } from "@/utils/analytics";
import { cn, API_ENDPOINTS, GoLang_API_BASE_URL, API_BASE_URL } from "@/lib/utils";
import { SuccessModel, Tag } from "./SuccessList";
import { AddSuccessForm } from "./AddSuccessForm";
import { RichTextEditor } from "../common/RichTextEditor";
import { Button } from "@/components/ui/button";

interface Industry {
  code: string;
  title: string;
}

interface TagType {
  id: string;
  name: string;
}

interface SuccessDetailViewProps {
  success: SuccessModel | null;
  onBack: () => void;
  onEdit: (success: SuccessModel) => void;
  onUpdate: (updatedSuccess: SuccessModel) => void;
  isEditing: boolean;
  isLoading?: boolean;
}

export function SuccessDetailView({
  success,
  onBack,
  onEdit,
  onUpdate,
  isEditing,
  isLoading = false,
}: SuccessDetailViewProps) {
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [tagTypes, setTagTypes] = useState<TagType[]>([]);
  const [editedSuccess, setEditedSuccess] = useState<Partial<SuccessModel>>({});
  const [isLoadingIndustries, setIsLoadingIndustries] = useState(false);
  const [isLoadingTagTypes, setIsLoadingTagTypes] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newTag, setNewTag] = useState({ name: '', type: '' });
  const [tags, setTags] = useState<Tag[]>([]);

  // Fetch data when in edit mode
  useEffect(() => {
    if (isEditing) {
      fetchIndustries();
      fetchTagTypes();
      // Initialize edited success with current values
      if (success) {
        setEditedSuccess({
          ...success,
        });
        // Initialize tags
        setTags(success.tags || []);
      }
    }
  }, [isEditing, success]);
  
  // Fetch tag types from API
  const fetchTagTypes = async () => {
    setIsLoadingTagTypes(true);
    try {
      const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.GET_TAG_TYPES}`, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch tag types: ${response.status}`);
      }

      const data = await response.json();
      console.log('Tag types API response:', data);
      
      // Check different possible response structures
      if (data && Array.isArray(data)) {
        // Direct array response
        setTagTypes(data.map((item: { id?: string; name: string }) => ({
          id: item.id || item.name,
          name: item.name
        })));
      } else if (data && data.data && Array.isArray(data.data)) {
        // Response with data property containing array
        setTagTypes(data.data.map((item: { id?: string; name: string }) => ({
          id: item.id || item.name,
          name: item.name
        })));
      } else if (data && typeof data === 'object') {
        // Response with object structure
        const extractedTypes = [];
        for (const key in data) {
          if (Object.prototype.hasOwnProperty.call(data, key)) {
            extractedTypes.push({
              id: key,
              name: data[key]
            });
          }
        }
        setTagTypes(extractedTypes);
      } else {
        // Fallback to default tag types if API fails
        console.warn('Using fallback tag types due to unexpected API response format');
        setTagTypes([
          { id: 'product', name: 'Product' },
          { id: 'feature', name: 'Feature' },
          { id: 'industry', name: 'Industry' },
          { id: 'use_case', name: 'Use Case' },
          { id: 'outcome', name: 'Outcome' },
          { id: 'other', name: 'Other' }
        ]);
      }
    } catch (error) {
      console.error('Error fetching tag types:', error);
      // Fallback to default tag types if API fails
      setTagTypes([
        { id: 'product', name: 'Product' },
        { id: 'feature', name: 'Feature' },
        { id: 'industry', name: 'Industry' },
        { id: 'use_case', name: 'Use Case' },
        { id: 'outcome', name: 'Outcome' },
        { id: 'other', name: 'Other' }
      ]);
    } finally {
      setIsLoadingTagTypes(false);
    }
  };
  
  // Handle adding a new tag
  const handleAddTag = () => {
    if (newTag.name.trim() && newTag.type) {
      // Find the selected tag type to get its name
      const selectedTagType = tagTypes.find(tagType => tagType.id === newTag.type);
      
      const newTagItem: Tag = {
        id: `tag-${Date.now()}`,
        name: newTag.name.trim(),
        type: selectedTagType?.name || newTag.type,
        tagTypeId: newTag.type // Store the tagTypeId for the API call
      };
      
      const updatedTags = [...tags, newTagItem];
      setTags(updatedTags);
      
      // Update editedSuccess with the new tags
      setEditedSuccess(prev => ({
        ...prev,
        tags: updatedTags
      }));
      
      // Reset the new tag form
      setNewTag({ name: '', type: '' });
    }
  };
  
  // Handle removing a tag
  const handleRemoveTag = (tagId: string) => {
    const updatedTags = tags.filter(tag => tag.id !== tagId);
    setTags(updatedTags);
    
    // Update editedSuccess with the updated tags
    setEditedSuccess(prev => ({
      ...prev,
      tags: updatedTags
    }));
  };

  const fetchIndustries = async () => {
    setIsLoadingIndustries(true);
    try {
      const response = await fetch(`${GoLang_API_BASE_URL}/${API_ENDPOINTS.GET_INDUSTRY_LIST}`, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'authToken': 'bef101cd-4eeb-4418-ae6f-660a51f6407d'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch industries: ${response.status}`);
      }

      const data = await response.json();
      if (data.data && Array.isArray(data.data)) {
        setIndustries(data.data);
      }
    } catch (error) {
      console.error('Error fetching industries:', error);
    } finally {
      setIsLoadingIndustries(false);
    }
  };

  const handleInputChange = (field: keyof SuccessModel, value: string) => {
    setEditedSuccess(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const onCancel = () => {
    // Reset edited values and go back
    setEditedSuccess({});
    setTags(success?.tags || []);
    onBack();
  };

  const handleSave = async () => {
    if (success && editedSuccess) {
      setIsSaving(true);
      try {
        // Prepare the tags in the format required by the API
        const formattedTags = tags.map(tag => {
          // Ensure we have a valid TagTypeId
          if (!tag.tagTypeId && tag.type) {
            // Try to find the tag type ID from the tagTypes list
            const matchingTagType = tagTypes.find(tt => tt.name === tag.type);
            if (matchingTagType) {
              tag.tagTypeId = matchingTagType.id;
            }
          }
          
          return {
            Tag: tag.id,
            TagTypeId: tag.tagTypeId, // Use the tagTypeId from the API response
            Name: tag.name,
            FColor: tag.fColor || "",
            BColor: tag.bColor || ""
          };
        });

        // Prepare the update payload
        const updatePayload = {
          SuccessId: success.id,
          IndustryId: editedSuccess.IndustryId || success.IndustryId || "",
          WhatWasBuilt: editedSuccess.whatWasBuilt || success.whatWasBuilt || "",
          WhatWasAchived: editedSuccess.whatWasAchieved || success.whatWasAchieved || "",
          TagIds: formattedTags
        };

        // Make the API call
        const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.UPDATE_SUCCESS}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'authToken': localStorage.getItem('authToken') || ''
          },
          body: JSON.stringify(updatePayload)
        });

        if (!response.ok) {
          throw new Error(`Failed to update success: ${response.status}`);
        }

        // Create the updated success model to pass back to the parent component
        const updatedSuccess: SuccessModel = {
          ...success,
          ...editedSuccess,
          IndustryId: editedSuccess.IndustryId || success.IndustryId,
          whatWasBuilt: editedSuccess.whatWasBuilt || success.whatWasBuilt,
          whatWasAchieved: editedSuccess.whatWasAchieved || success.whatWasAchieved,
          tags: tags,
          updatedAt: new Date().toISOString()
        };

        // Call the onUpdate callback with the updated success
        onUpdate(updatedSuccess);
        
        console.log('Success updated successfully');
      } catch (error) {
        console.error('Error updating success:', error);
        // You could add a toast notification here for error feedback
      } finally {
        setIsSaving(false);
      }
    }
  };

  if (!success) {
    return (
      <div className="flex-1 bg-teams-secondary p-6 flex items-center justify-center">
        {isLoading ? (
          <div className="flex flex-col items-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Loading success story...</p>
          </div>
        ) : (
          <p className="text-muted-foreground">Select a success story to view details</p>
        )}
      </div>
    );
  }
  
  if (isEditing) {
    return (
      <div className="flex-1 bg-teams-secondary overflow-hidden flex flex-col">
        <div className="p-4 flex justify-between items-center border-b border-teams-divider">
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
              disabled={isSaving}
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
            <h2 className="text-xl font-semibold truncate">Edit {success.name}</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={onCancel} disabled={isSaving}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <>
                  <span className="mr-2">Saving...</span>
                  <div className="h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                </>
              ) : 'Save'}
            </Button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          {/* Deal info */}
          <div className="bg-teams p-4 rounded-md mb-6">
            <h3 className="text-lg font-medium mb-3">Deal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Deal Name</p>
                <p className="text-sm font-medium">{success.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Won On</p>
                <p className="text-sm font-medium">{success.wonOn || 'Not specified'}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Deal Status</p>
                <p className="text-sm font-medium">{success.dealStatus || 'Not specified'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Description</p>
                <p className="text-sm">{success.description || 'No description provided.'}</p>
              </div>
            </div>
          </div>

          {/* Company info */}
          <div className="bg-teams p-4 rounded-md mb-6">
            <h3 className="text-lg font-medium mb-3">Company Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Company Name</p>
                <p className="text-sm">{success.companyName || 'Not specified'}</p>
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Industry</label>
                <select
                  className="w-full p-2 rounded-md border border-teams-divider bg-teams-secondary"
                  value={editedSuccess.IndustryId || ''}
                  onChange={(e) => handleInputChange('IndustryId', e.target.value)}
                  disabled={isLoadingIndustries || isLoading}
                >
                  <option value="">Select an industry</option>
                  {industries.map((industry) => (
                    <option key={industry.code} value={industry.title}>
                      {industry.title}
                    </option>
                  ))}
                </select>
                {isLoadingIndustries && (
                  <div className="flex items-center mt-1">
                    <Loader2 className="w-3 h-3 animate-spin mr-2" />
                    <span className="text-xs text-muted-foreground">Loading industries...</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* People list */}
          {success.contactNames && (
            <div className="bg-teams p-4 rounded-md mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-medium">People Involved</h3>
              </div>
              <div className="space-y-2">
                {success.contactNames.split(',').map((name, index) => (
                  name.trim() && (
                    <div key={index} className="flex items-center gap-2 p-2 bg-teams-secondary rounded-md">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                        {name.trim()[0]}
                      </div>
                      <span className="text-sm">{name.trim()}</span>
                    </div>
                  )
                ))}
              </div>
            </div>
          )}

          {/* Tags section */}
          <div className="bg-teams p-4 rounded-md mb-6">
            <div className="flex items-center gap-2 mb-3">
              <TagIcon className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-medium">Tags</h3>
            </div>
            
            {/* Tag list */}
            <div className="flex flex-wrap gap-2 mb-4">
              {tags.length > 0 ? (
                tags.map(tag => (
                  <div 
                    key={tag.id} 
                    className="flex items-center gap-1 px-2 py-1 bg-teams-secondary rounded-md"
                  >
                    <span className="text-xs font-medium">{tag.name}</span>
                    <span className="text-xs text-muted-foreground">({tagTypes.find(t => t.id === tag.type)?.name || tag.type})</span>
                    <button
                      onClick={() => handleRemoveTag(tag.id)}
                      className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-teams-hover teams-transition"
                      disabled={isLoading}
                    >
                      <X className="w-3 h-3 text-muted-foreground" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No tags added yet</p>
              )}
            </div>
            
            {/* Add new tag form */}
            <div className="flex flex-col sm:flex-row gap-2 items-end">
              <div className="flex-1">
                <label className="block text-xs text-muted-foreground mb-1">Tag Name</label>
                <input
                  type="text"
                  className="w-full p-2 rounded-md border border-teams-divider bg-teams-secondary"
                  placeholder="Enter tag name"
                  value={newTag.name}
                  onChange={(e) => setNewTag(prev => ({ ...prev, name: e.target.value }))}
                  disabled={isLoading}
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs text-muted-foreground mb-1">Tag Type</label>
                <div className="relative">
                  <select
                    className="w-full p-2 rounded-md border border-teams-divider bg-teams-secondary"
                    value={newTag.type}
                    onChange={(e) => setNewTag(prev => ({ ...prev, type: e.target.value }))}
                    disabled={isLoading || isLoadingTagTypes}
                  >
                    <option value="">Select tag type</option>
                    {tagTypes.length > 0 ? (
                      tagTypes.map(type => (
                        <option key={type.id} value={type.id}>{type.name}</option>
                      ))
                    ) : (
                      <option value="" disabled>No tag types available</option>
                    )}
                  </select>
                  {isLoadingTagTypes && (
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    </div>
                  )}
                </div>
                {isLoadingTagTypes && (
                  <p className="text-xs text-muted-foreground mt-1">Loading tag types...</p>
                )}
              </div>
              <button
                onClick={handleAddTag}
                className="px-3 py-2 rounded-md flex items-center gap-1 bg-teams-hover teams-transition"
                disabled={isLoading || !newTag.name.trim() || !newTag.type}
              >
                <Plus className="w-4 h-4" />
                Add Tag
              </button>
            </div>
          </div>
          
          {/* What was built and achieved */}
          <div className="bg-teams p-4 rounded-md mb-6">
            <h3 className="text-lg font-medium mb-4">Success Details</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium">What was built?</label>
                <RichTextEditor
                  value={editedSuccess.whatWasBuilt || ''}
                  onChange={(value) => handleInputChange('whatWasBuilt', value)}
                  placeholder="Describe what was built..."
                  disabled={isLoading}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium">What was achieved?</label>
                <RichTextEditor
                  value={editedSuccess.whatWasAchieved || ''}
                  onChange={(value) => handleInputChange('whatWasAchieved', value)}
                  placeholder="Describe what was achieved..."
                  disabled={isLoading}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-teams-secondary overflow-hidden flex flex-col">
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
          <h2 className="text-xl font-semibold truncate">{success.name}</h2>
        </div>
        <button
          onClick={() => {
            // Track edit click
            trackEvent('success_detail_edit_clicked', {
              success_id: success.id,
              success_name: success.name,
              timestamp: new Date().toISOString()
            });
            onEdit(success);
          }}
          className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
          disabled={isLoading}
        >
          <Pencil className="w-4 h-4 text-foreground" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {/* Deal info */}
        <div className="bg-teams p-4 rounded-md mb-6">
          <h3 className="text-lg font-medium mb-3">Deal Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Deal Name</p>
              <p className="text-sm font-medium">{success.name || "Not specified"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Won On</p>
              <p className="text-sm font-medium">{success.wonOn || "Not specified"}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Deal Status</p>
              <p className="text-sm font-medium">{success.dealStatus || "Not specified"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Description</p>
              <p className="text-sm">{success.description || "No description provided."}</p>
            </div>
          </div>
        </div>

        {/* Company info */}
        <div className="bg-teams p-4 rounded-md mb-6">
          <h3 className="text-lg font-medium mb-3">Company Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Company Name</p>
              <p className="text-sm">{success.companyName || "Not specified"}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Industry</p>
              <p className="text-sm">{success.IndustryId || "Not specified"}</p>
            </div>
          </div>
        </div>

        {/* People list */}
        {success.contactNames && (
          <div className="bg-teams p-4 rounded-md mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-medium">People Involved</h3>
            </div>
            <div className="space-y-2">
              {success.contactNames.split(',').map((name, index) => (
                name.trim() && (
                  <div key={index} className="flex items-center gap-2 p-2 bg-teams-secondary rounded-md">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                      {name.trim()[0]}
                    </div>
                    <span className="text-sm">{name.trim()}</span>
                  </div>
                )
              ))}
            </div>
          </div>
        )}
        
        {/* Tags */}
        {success.tags && success.tags.length > 0 && (
          <div className="bg-teams p-4 rounded-md mb-6">
            <div className="flex items-center gap-2 mb-3">
              <TagIcon className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-medium">Tags</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {success.tags.map(tag => (
                <div 
                  key={tag.id} 
                  className="flex items-center gap-1 px-2 py-1 bg-teams-secondary rounded-md"
                >
                  <span className="text-xs font-medium">{tag.name}</span>
                  <span className="text-xs text-muted-foreground">({tagTypes.find(t => t.id === tag.type)?.name || tag.type})</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* What was built and achieved */}
        <div className="bg-teams p-4 rounded-md">
          <h3 className="text-lg font-medium mb-4">Success Details</h3>
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-medium">What was built?</p>
              <div className="bg-teams-secondary p-3 rounded-md">
                <div className="text-sm text-muted-foreground" 
                  dangerouslySetInnerHTML={{ __html: success.whatWasBuilt || "Not specified" }} />
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">What was achieved?</p>
              <div className="bg-teams-secondary p-3 rounded-md">
                <div className="text-sm text-muted-foreground"
                  dangerouslySetInnerHTML={{ __html: success.whatWasAchieved || "Not specified" }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
