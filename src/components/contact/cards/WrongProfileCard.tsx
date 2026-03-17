import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Person_enrichment_GoLang_API_BASE_URL } from "@/lib/utils";
import { AlertTriangle, Pencil, Loader2 } from "lucide-react";

interface WrongProfileCardProps {
  contactId: string;
  linkedinUrl: string;
  personId: string;
  onProfileUpdated?: () => void;
}

export default function WrongProfileCard({
  contactId,
  linkedinUrl,
  personId,
  onProfileUpdated,
}: WrongProfileCardProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newUrl, setNewUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!linkedinUrl) return null;

  const isValidLinkedinUrl = (url: string) => {
    return (
      url.startsWith("https://www.linkedin.com/in/") ||
      url.startsWith("https://linkedin.com/in/")
    );
  };

  const isSaveEnabled =
    !isSubmitting &&
    newUrl.trim() !== "" &&
    newUrl.trim() !== linkedinUrl &&
    isValidLinkedinUrl(newUrl.trim());

  const handleCancel = () => {
    setNewUrl("");
    setIsEditing(false);
    setIsOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setNewUrl("");
      setIsEditing(false);
      setIsSubmitting(false);
    }
  };

  const handleSave = async () => {
    if (!isSaveEnabled) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${Person_enrichment_GoLang_API_BASE_URL}/E4F7A1B2?x-client=saleslife`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          body: JSON.stringify({
            contact_id: contactId,
            new_linkedin_url: newUrl.trim(),
            old_linkedin_url: linkedinUrl,
            person_id: personId,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to update profile: ${response.status}`);
      }

      toast({
        title: "Profile Updated",
        description: "LinkedIn profile has been updated successfully.",
      });

      setIsOpen(false);
      setNewUrl("");
      setIsEditing(false);
      setIsSubmitting(false);
      onProfileUpdated?.();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Failed to update LinkedIn profile. Please try again.",
      });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 text-xs text-orange-500 hover:text-orange-600 transition-colors cursor-pointer"
      >
        <AlertTriangle className="h-4 w-4" />
        <span>Wrong profile?</span>
      </button>

      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold">
              Wrong Profile?
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Input
                value={isEditing ? newUrl : linkedinUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                readOnly={!isEditing}
                placeholder="https://www.linkedin.com/in/..."
                className="text-xs h-8 flex-1"
              />
              {!isEditing && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsEditing(true);
                    setNewUrl(linkedinUrl);
                  }}
                  className="h-8 px-2"
                >
                  <Pencil className="h-3 w-3" />
                  <span className="text-xs ml-1">Edit</span>
                </Button>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="text-xs h-8"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={!isSaveEnabled}
              className="text-xs h-8 text-white disabled:opacity-50"
              style={{ backgroundColor: "#444791" }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span className="ml-1">Saving...</span>
                </>
              ) : (
                "Save"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
