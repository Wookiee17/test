import { LinkedInPost } from "@/types/linkedin";
import { useState } from "react";
import {
  Calendar,
  MessageSquare,
  Repeat2,
  ThumbsUp,
  ChevronDown,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import CardActions from "@/components/ui/CardActions";
import { TranslateIcon } from "@/components/common/TranslateIcon";

interface LinkedInPostsCardProps {
  posts: LinkedInPost[];
}

export default function LinkedInPostsCard({ posts }: LinkedInPostsCardProps) {
  const [showAllDialog, setShowAllDialog] = useState(false);

  // Ensure posts is an array
  const postsArray = Array.isArray(posts) ? posts : [];

  // Log for debugging
  console.log(
    "LinkedInPostsCard received posts:",
    posts,
    "isArray:",
    Array.isArray(posts)
  );

  if (!postsArray.length) {
    return null;
  }

  const formatPostDate = (relativeTime: string) => {
    // The API returns relative time strings like "1mo", "1yr", etc.
    // Just return them as is
    return relativeTime;
  };

  const visiblePosts = showAllDialog ? postsArray : postsArray.slice(0, 3);
  const hasMore = postsArray.length > 3;

  const PostItem = ({ post }: { post: LinkedInPost }) => {
    const [postDisplayText, setPostDisplayText] = useState(post.text);
    return (
    <div className="p-3 bg-teams-hover rounded-md">
      <div className="flex items-start gap-1 mb-2">
        <p className="text-xs text-teams-foreground line-clamp-3">
          {postDisplayText}
        </p>
        <TranslateIcon text={post.text} onTranslated={setPostDisplayText} onRestored={() => setPostDisplayText(post.text)} />
      </div>
      <div className="flex items-center gap-4 text-xs text-teams-foreground-secondary">
        {post.postedAt && (
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            <span>{formatPostDate(post.postedAt)}</span>
          </div>
        )}
        <div className="flex items-center gap-1">
          <ThumbsUp className="w-3 h-3" />
          <span>{post.totalReactionCount}</span>
        </div>
        <div className="flex items-center gap-1">
          <MessageSquare className="w-3 h-3" />
          <span>{post.commentsCount}</span>
        </div>
        <div className="flex items-center gap-1">
          <Repeat2 className="w-3 h-3" />
          <span>{post.repostsCount}</span>
        </div>
      </div>
      <a
        href={post.postUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-teams-accent hover:underline mt-2 inline-block"
      >
        View on LinkedIn
      </a>
    </div>
  );
  };

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Recent LinkedIn Posts
      </h2>
      <div className="space-y-4 max-h-[400px] overflow-y-auto mb-2">
        {visiblePosts.map((post, index) => (
          <PostItem key={index} post={post} />
        ))}
      </div>
      <div className="mt-4 flex justify-between items-center">
        <CardActions cardName="LinkedIn Posts" />
        {hasMore && (
          <Button
            variant="ghost"
            size="sm"
            className="text-teams-accent hover:text-teams-accent/80"
            onClick={() => setShowAllDialog(true)}
          >
            Show All
            <ChevronDown className="w-4 h-4 ml-1" />
          </Button>
        )}
      </div>

      <Dialog open={showAllDialog} onOpenChange={setShowAllDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>All LinkedIn Posts</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            {postsArray.map((post, index) => (
              <PostItem key={index} post={post} />
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

