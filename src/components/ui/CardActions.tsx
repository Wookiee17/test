import React, { useState } from "react";
import { ThumbsUp, ThumbsDown, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { API_BASE_URL } from "@/lib/utils";

interface CardActionsProps {
  /** Called after like is toggled */
  onLike?: (liked: boolean) => void;
  /** Called after dislike is submitted; provides feedback text & state */
  onDislike?: (disliked: boolean, feedback: string) => void;
  /** Called when edit is saved. */
  onEditSave?: (content: string) => void;
  /** Show edit icon */
  showEdit?: boolean;
  /** Optional className passed to wrapper div */
  className?: string;
  /** Card name for API identification */
  cardName: string;
  /** API base URL, defaults to empty string which will use relative URL */
  apiBaseUrl?: string;
}

/**
 * Reusable action bar with Like / Dislike (+ optional Edit) icons,
 * rainbow celebration animation, fill state & feedback dialog.
 */
const CardActions: React.FC<CardActionsProps> = ({
  onLike,
  onDislike,
  onEditSave,
  showEdit = false,
  className = "",
  cardName
}) => {
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [likeAnim, setLikeAnim] = useState(false);
  const [dislikeAnim, setDislikeAnim] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [editContent, setEditContent] = useState("");
  const [dislikeDialogOpen, setDislikeDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const toggleLike = async () => {
    // animate
    setLikeAnim(true);
    setTimeout(() => setLikeAnim(false), 800);

    const nextLiked = !liked;
    setLiked(nextLiked);
    if (nextLiked) setDisliked(false);
    
    try {
      // Call the API
      const response = await fetch(`${API_BASE_URL}/4CD2DF3E`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authToken': localStorage.getItem('authToken'),
        },
        body: JSON.stringify({
          CardName: cardName,
          IsLiked: nextLiked,
          FeedbackText: ''
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update feedback');
      }
      
      // Call the callback if provided
      onLike?.(nextLiked);
    } catch (error) {
      console.error('Error updating like status:', error);
      toast({
        title: "Error",
        description: "Failed to update feedback. Please try again.",
        variant: "destructive",
      });
      // Revert the UI state on error
      setLiked(!nextLiked);
    }
  };

  const handleSubmitDislike = async () => {
    const nextDisliked = !disliked;
    setDisliked(nextDisliked);
    if (nextDisliked) setLiked(false);
    setDislikeAnim(true);
    setTimeout(() => setDislikeAnim(false), 800);

    try {
      // Call the API
      const response = await fetch(`${API_BASE_URL}/4CD2DF3E`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authToken': localStorage.getItem('authToken'),
        },
        body: JSON.stringify({
          CardName: cardName,
          IsLiked: false,
          FeedbackText: feedback
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update feedback');
      }
      
      // Call the callback if provided
      onDislike?.(nextDisliked, feedback);
      setFeedback("");
      
      // Close the dialog after successful submission
      setDislikeDialogOpen(false);
      
      // Show success toast
      toast({
        title: "Feedback Submitted",
        description: "Thank you for your feedback.",
        variant: "default",
      });
    } catch (error) {
      console.error('Error updating dislike status:', error);
      toast({
        title: "Error",
        description: "Failed to update feedback. Please try again.",
        variant: "destructive",
      });
      // Revert the UI state on error
      setDisliked(!nextDisliked);
    }
  };

  const handleSaveEdit = () => {
    onEditSave?.(editContent);
    setEditContent("");
    setEditDialogOpen(false);
  };

  return (
    <div className={`flex mt-2 items-center space-x-2 ${className}`}>
      {/* Like */}
      {/* <Button
        variant="ghost"
        size="icon"
        className={`w-7 h-7 ${likeAnim ? "animate-rainbow" : ""} ${liked ? "text-teams-accent" : ""}`}
        onClick={toggleLike}
        aria-label="Like"
      >
        <ThumbsUp className="w-2 h-2" fill={liked ? "currentColor" : "none"} />
      </Button> */}

      {/* Dislike */}
      {/* <Dialog open={dislikeDialogOpen} onOpenChange={setDislikeDialogOpen}>
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={`w-7 h-7 ${dislikeAnim ? "animate-rainbow" : ""} ${disliked ? "text-destructive" : ""}`}
            aria-label="Dislike"
          >
            <ThumbsDown className="w-2 h-2" fill={disliked ? "currentColor" : "none"} />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Provide Feedback</DialogTitle>
          </DialogHeader>
          <textarea
            className="w-full h-24 p-2 border border-teams-border rounded-md focus:outline-none focus:ring-2 focus:ring-teams-accent resize-none"
            placeholder="Tell us what could be improved..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
          />
          <div className="flex justify-end mt-4">
            <button
              type="button"
              onClick={handleSubmitDislike}
              className="px-4 py-2 rounded-md text-sm bg-teams-icon-hover text-white teams-transition"
            >
              Submit
            </button>
          </div>
        </DialogContent>
      </Dialog> */}

      {/* Edit */}
      {showEdit && (
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="w-7 h-7" aria-label="Edit">
              <Pencil className="w-2 h-2" />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Content</DialogTitle>
            </DialogHeader>
            <textarea
              className="w-full h-40 p-2 border border-teams-border rounded-md focus:outline-none focus:ring-2 focus:ring-teams-accent resize-none"
              placeholder="Edit here..."
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
            />
            <div className="flex justify-end mt-4">
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-4 py-2 rounded-md text-sm bg-teams-icon-hover text-white teams-transition"
              >
                Save
              </button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default CardActions;
