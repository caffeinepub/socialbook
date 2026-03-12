import type { Post } from "@/backend";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useAddComment, useGetComments, useLikePost } from "@/hooks/useQueries";
import { Code2, Loader2, MessageCircle, Send, ThumbsUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

interface PostCardProps {
  post: Post;
  index: number;
  displayName: string;
  isAuthenticated: boolean;
}

function formatRelativeTime(timestamp: bigint): string {
  const ms = Number(timestamp / 1_000_000n);
  const diff = Date.now() - ms;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const AVATAR_COLORS = [
  "oklch(0.52 0.22 255)",
  "oklch(0.55 0.2 140)",
  "oklch(0.6 0.22 30)",
  "oklch(0.55 0.22 310)",
  "oklch(0.58 0.2 200)",
];

export function PostCard({
  post,
  index,
  displayName,
  isAuthenticated,
}: PostCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [liked, setLiked] = useState(false);
  const [commentText, setCommentText] = useState("");

  const { data: comments = [], isLoading: commentsLoading } = useGetComments(
    post.id,
    showComments,
  );
  const likeMutation = useLikePost();
  const addCommentMutation = useAddComment();

  const avatarColor = AVATAR_COLORS[Number(post.id) % AVATAR_COLORS.length];
  const idx = index + 1;

  function handleCopyCode() {
    const snippet = `<iframe src="https://socialbook.app/post/${post.id}" width="500" height="400" frameborder="0" allowfullscreen></iframe>`;
    navigator.clipboard.writeText(snippet).then(() => {
      toast.success("Code copied!", {
        description: "Embed code copied to clipboard.",
      });
    });
  }

  async function handleLike() {
    if (!isAuthenticated) {
      toast.error("Please log in to like posts.");
      return;
    }
    setLiked((prev) => !prev);
    await likeMutation.mutateAsync({ postId: post.id, liked });
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim()) return;
    if (!isAuthenticated) {
      toast.error("Please log in to comment.");
      return;
    }
    await addCommentMutation.mutateAsync({
      postId: post.id,
      content: commentText,
    });
    setCommentText("");
  }

  const likeCount = Number(post.likeCount) + (liked ? 1 : 0);

  return (
    <motion.article
      data-ocid={`post.item.${idx}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.07 }}
      className="bg-card rounded-xl shadow-card overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <Avatar className="h-10 w-10">
          <AvatarFallback
            style={{ backgroundColor: avatarColor, color: "white" }}
          >
            {getInitials(post.author)}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-semibold text-sm text-foreground">{post.author}</p>
          <p className="text-xs text-muted-foreground">
            {formatRelativeTime(post.timestamp)}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>
      </div>

      {/* Stats bar */}
      {likeCount > 0 && (
        <div className="px-4 pb-2 flex items-center gap-1 text-xs text-muted-foreground">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <ThumbsUp className="h-2.5 w-2.5" />
          </span>
          <span>{likeCount}</span>
        </div>
      )}

      <Separator />

      {/* Action buttons */}
      <div className="flex px-2 py-1">
        <button
          type="button"
          data-ocid={`post.like_button.${idx}`}
          className={`post-action-btn ${liked ? "liked" : ""}`}
          onClick={handleLike}
        >
          <ThumbsUp className="h-4 w-4" />
          Like
        </button>
        <button
          type="button"
          data-ocid={`post.comment_button.${idx}`}
          className="post-action-btn"
          onClick={() => setShowComments((v) => !v)}
        >
          <MessageCircle className="h-4 w-4" />
          Comment
        </button>
        <button
          type="button"
          data-ocid={`post.copy_code_button.${idx}`}
          className="post-action-btn"
          onClick={handleCopyCode}
        >
          <Code2 className="h-4 w-4" />
          Copy Code
        </button>
      </div>

      {/* Comments section */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <Separator />
            <div className="p-4 bg-muted/30 space-y-3">
              {commentsLoading ? (
                <div className="flex justify-center py-2">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              ) : comments.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-1">
                  No comments yet.
                </p>
              ) : (
                comments.map((c) => (
                  <div key={c.id.toString()} className="flex gap-2">
                    <Avatar className="h-7 w-7 flex-shrink-0">
                      <AvatarFallback
                        style={{
                          backgroundColor:
                            AVATAR_COLORS[Number(c.id) % AVATAR_COLORS.length],
                          color: "white",
                          fontSize: "10px",
                        }}
                      >
                        {getInitials(c.author)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-card rounded-xl px-3 py-2 flex-1">
                      <p className="text-xs font-semibold text-foreground">
                        {c.author}
                      </p>
                      <p className="text-xs text-foreground/80 mt-0.5">
                        {c.content}
                      </p>
                    </div>
                  </div>
                ))
              )}

              {/* Add comment */}
              <form
                onSubmit={handleAddComment}
                className="flex gap-2 items-center"
              >
                <Avatar className="h-7 w-7 flex-shrink-0">
                  <AvatarFallback
                    style={{
                      backgroundColor: "oklch(0.52 0.22 255)",
                      color: "white",
                      fontSize: "10px",
                    }}
                  >
                    {getInitials(displayName || "Me")}
                  </AvatarFallback>
                </Avatar>
                <Input
                  data-ocid={`comment.input.${idx}`}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment…"
                  className="flex-1 h-8 text-xs rounded-full bg-card"
                />
                <Button
                  data-ocid={`comment.submit_button.${idx}`}
                  type="submit"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  disabled={addCommentMutation.isPending || !commentText.trim()}
                >
                  {addCommentMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
