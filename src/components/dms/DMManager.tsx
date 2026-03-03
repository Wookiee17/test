import { useState, useEffect, useCallback } from "react";
import { MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { DMTemplate, DMPayload } from "@/types";
import { DMForm } from "./DMForm";
import { DMView } from "./DMView";
import { useToast } from "@/hooks/use-toast";
import { trackEvent } from "@/utils/analytics";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";
import { DMList } from "./DMList";

interface DMManagerProps {
  selectedMenu: string;
  selectedDmId?: string;
}

export function DMManager({ selectedMenu, selectedDmId }: DMManagerProps) {
  const navigate = useNavigate();
  const [dmTemplates, setDMTemplates] = useState<DMTemplate[]>([]);
  const [selectedDM, setSelectedDM] = useState<DMTemplate | null>(null);
  const [selectedSecondaryItem, setSelectedSecondaryItem] = useState<string | null>(null);
  const [editingDM, setEditingDM] = useState<DMTemplate | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  // Fetch DM templates and return the fresh list
  const fetchDMTemplates = useCallback(async (): Promise<DMTemplate[]> => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.GET_DM_TEMPLATES}`, {
        method: 'GET',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch DM templates: ${response.status}`);
      }

      const raw = await response.json();
      // Support both shapes: Array<DMTemplate> and { success, data }
      const list: DMTemplate[] = Array.isArray(raw)
        ? raw
        : (raw?.data ?? []);
      setDMTemplates(list);
      return list;
    } catch (error) {
      console.error('Error fetching DM templates:', error);
      toast({
        variant: "destructive",
        title: "Failed to load DM templates",
        description: "Please refresh the page or try again later.",
      });
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  // Create DM template
  const handleAddDM = async (dmData: DMPayload) => {
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.CREATE_DM_TEMPLATE}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        },
        body: JSON.stringify(dmData)
      });

      if (!response.ok) {
        throw new Error(`Failed to create DM template: ${response.status}`);
      }

      // Ignore body shape; just refresh list
      await fetchDMTemplates();
      toast({
        title: "DM Template Created",
        description: `${dmData.title} has been created successfully.`,
      });

      trackEvent('dm_template_created', {
        title: dmData.title,
        industry: dmData.industry,
        show_sequence: dmData.showSequence,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error creating DM template:', error);
      toast({
        variant: "destructive",
        title: "Failed to create DM template",
        description: "Please try again later.",
      });
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update DM template
  const handleUpdateDM = async (dmData: DMPayload) => {
    if (!editingDM) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.UPDATE_DM_TEMPLATE}/${editingDM.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        },
        body: JSON.stringify(dmData)
      });

      if (!response.ok) {
        throw new Error(`Failed to update DM template: ${response.status}`);
      }

      const freshList = await fetchDMTemplates(); // Refresh and retrieve list

      // Update selected DM in view from fresh list if it was the one being edited
      if (selectedDM?.id === editingDM.id) {
        const updatedDM = freshList.find(dm => dm.id === editingDM.id);
        if (updatedDM) {
          setSelectedDM(updatedDM);
        }
      }

      toast({
        title: "DM Template Updated",
        description: `${dmData.title} has been updated successfully.`,
      });

      trackEvent('dm_template_updated', {
        dm_id: editingDM.id,
        title: dmData.title,
        industry: dmData.industry,
        show_sequence: dmData.showSequence,
        timestamp: new Date().toISOString()
      });

      setEditingDM(null);
      setSelectedSecondaryItem("details");
    } catch (error) {
      console.error('Error updating DM template:', error);
      toast({
        variant: "destructive",
        title: "Failed to update DM template",
        description: "Please try again later.",
      });
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete DM template
  const handleDeleteDM = async (dmId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.DELETE_DM_TEMPLATE}/${dmId}`, {
        method: 'DELETE',
        headers: {
          'accept': 'application/json',
          'authToken': localStorage.getItem('authToken') || ''
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to delete DM template: ${response.status}`);
      }

      // Remove from local state
      setDMTemplates(prev => prev.filter(dm => dm.id !== dmId));

      // Clear selection if deleted DM was selected
      if (selectedDM?.id === dmId) {
        setSelectedDM(null);
        setSelectedSecondaryItem(null);
      }

      toast({
        title: "DM Template Deleted",
        description: "The DM template has been deleted successfully.",
      });

      trackEvent('dm_template_deleted', {
        dm_id: dmId,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error deleting DM template:', error);
      toast({
        variant: "destructive",
        title: "Failed to delete DM template",
        description: "Please try again later.",
      });
    }
  };

  // Event handlers
  const handleDMClick = (dm: DMTemplate) => {
    setSelectedDM(dm);
    setEditingDM(null);
    navigate(`/dms/${dm.id}`, { replace: true });
  };

  const handleEditClick = (dm: DMTemplate) => {
    setEditingDM(dm);
    setSelectedDM(dm);
    setSelectedSecondaryItem("edit");
  };

  const handleFormSubmit = async (dmData: DMPayload) => {
    if (editingDM) {
      await handleUpdateDM(dmData);
    } else {
      await handleAddDM(dmData);
    }
  };

  const handleFormClose = () => {
    setEditingDM(null);
    setSelectedSecondaryItem(selectedDM ? "details" : null);
  };

  // Load DM templates on mount (only once)
  useEffect(() => {
    if (selectedMenu === "dms" && dmTemplates.length === 0) {
      fetchDMTemplates();
    }
  }, [selectedMenu]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle URL-based template selection separately
  useEffect(() => {
    if (selectedDmId && dmTemplates.length > 0 && selectedDM?.id !== selectedDmId) {
      const target = dmTemplates.find(d => d.id === selectedDmId);
      if (target) {
        setSelectedDM(target);
        setSelectedSecondaryItem("details");
      }
    }
  }, [selectedDmId, dmTemplates, selectedDM?.id]);

  // Render based on current state
  const renderContent = () => {
    if (selectedSecondaryItem === "add" || selectedSecondaryItem === "edit") {
      return (
        <DMForm
          onClose={handleFormClose}
          onSubmit={handleFormSubmit}
          editingDM={editingDM}
          isLoading={isSubmitting}
        />
      );
    }

    if (selectedSecondaryItem === "details" && selectedDM) {
      return (
        <DMView
          selectedDM={selectedDM}
          onEdit={handleEditClick}
          onClose={() => {
            setSelectedSecondaryItem(null);
            setSelectedDM(null);
          }}
        />
      );
    }

    return (
      <div className="w-full min-h-[80vh] flex items-center justify-center p-6">
        <div className="text-center max-w-xl mx-auto">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-teams-hover flex items-center justify-center">
            <MessageSquare className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xs font-medium mb-2">DM Templates</h3>
          <p className="text-xs text-muted-foreground">
            Select a DM template from the list to view details or create a new one
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-full w-full">
      <DMList
        selectedMenu={selectedMenu}
        handleDMClick={handleDMClick}
        handleEditClick={handleEditClick}
        handleDeleteClick={handleDeleteDM}
        selectedDM={selectedDM}
        dmTemplates={dmTemplates}
        selectedSecondaryItem={selectedSecondaryItem}
        onAddDM={handleAddDM}
        setSelectedSecondaryItem={setSelectedSecondaryItem}
        isLoading={isLoading}
      />
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-6xl px-8">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

