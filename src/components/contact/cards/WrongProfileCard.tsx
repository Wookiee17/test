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
import { Button as FluentButton, tokens } from "@fluentui/react-components";
import { Warning20Regular, Edit20Regular } from "@fluentui/react-icons";
import { Loader2 } from "lucide-react";

interface WrongProfileCardProps {
  contactId: string;
  linkedinUrl: string;
  personId: string;
  onProfileUpdated?: (newLinkedinUrl: string) => void;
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
      onProfileUpdated?.(newUrl.trim());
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
      <div style={{ border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: "6px" }}>
        <FluentButton
          appearance="secondary"
          size="medium"
          icon={<Warning20Regular />}
          onClick={() => setIsOpen(true)}
          style={{
            width: "100%",
            height: "36px",
            borderRadius: "6px",
            fontSize: "13px",
            border: "none",
          }}
        >
          Wrong LinkedIn Match?
        </FluentButton>
      </div>

      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle
              style={{
                fontSize: "14px",
                fontWeight: 600,
                color: tokens.colorNeutralForeground1,
              }}
            >
              Wrong LinkedIn Match?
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
                onMouseDown={!isEditing ? (e) => e.preventDefault() : undefined}
                onFocus={!isEditing ? (e) => e.target.blur() : undefined}
                tabIndex={!isEditing ? -1 : undefined}
                style={{
                  borderColor: tokens.colorNeutralStroke1,
                  userSelect: isEditing ? undefined : 'none',
                  cursor: isEditing ? undefined : 'default',
                }}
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
                  <Edit20Regular className="h-4 w-4" />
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
              style={{
                borderColor: tokens.colorNeutralStroke1,
                color: tokens.colorNeutralForeground1,
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={!isSaveEnabled}
              className="text-xs h-8"
              style={isSaveEnabled ? {
                backgroundColor: '#5558b6',
                color: '#ffffff',
                border: 'none',
              } : {
                backgroundColor: '#3a3b4d',
                color: '#6b7280',
                border: 'none',
                cursor: 'not-allowed',
              }}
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
