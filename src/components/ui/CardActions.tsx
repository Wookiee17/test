import React, { useState } from "react";
import { ThumbsUp, ThumbsDown, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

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
}

/**
 * Reusable action bar with Like / Dislike (+ optional Edit) icons,
 * rainbow celebration animation, fill state & feedback dialog.
 */
const CardActions: React.FC<CardActionsProps> = ({
  onLike,
  onDislike,
  onEditSave,
  showEdit = true,
  className = "",
}) => {
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [likeAnim, setLikeAnim] = useState(false);
  const [dislikeAnim, setDislikeAnim] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [editContent, setEditContent] = useState("");

  const toggleLike = () => {
    // animate
    setLikeAnim(true);
    setTimeout(() => setLikeAnim(false), 800);

    const nextLiked = !liked;
    setLiked(nextLiked);
    if (nextLiked) setDisliked(false);
    onLike?.(nextLiked);
  };

  const handleSubmitDislike = () => {
    const nextDisliked = !disliked;
    setDisliked(nextDisliked);
    if (nextDisliked) setLiked(false);
    setDislikeAnim(true);
    setTimeout(() => setDislikeAnim(false), 800);

    onDislike?.(nextDisliked, feedback);
    setFeedback("");
  };

  const handleSaveEdit = () => {
    onEditSave?.(editContent);
    setEditContent("");
  };

  return (
    <div className={`flex mt-2 items-center space-x-2 ${className}`}>
      {/* Like */}
      <Button
        variant="ghost"
        size="icon"
        className={`w-7 h-7 ${likeAnim ? "animate-rainbow" : ""} ${liked ? "text-teams-accent" : ""}`}
        onClick={toggleLike}
        aria-label="Like"
      >
        <ThumbsUp className="w-2 h-2" fill={liked ? "currentColor" : "none"} />
      </Button>

      {/* Dislike */}
      <Dialog>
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
            <Button size="sm" onClick={handleSubmitDislike}>Submit</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit */}
      {showEdit && (
        <Dialog>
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
              <Button size="sm" onClick={handleSaveEdit}>Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default CardActions;
