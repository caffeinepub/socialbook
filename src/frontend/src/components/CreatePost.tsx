import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useCreatePost } from "@/hooks/useQueries";
import { Image, Loader2, Smile, Video } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface CreatePostProps {
  displayName: string;
  isAuthenticated: boolean;
  onLoginPrompt: () => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function CreatePost({
  displayName,
  isAuthenticated,
  onLoginPrompt,
}: CreatePostProps) {
  const [content, setContent] = useState("");
  const [focused, setFocused] = useState(false);
  const createPost = useCreatePost();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isAuthenticated) {
      onLoginPrompt();
      return;
    }
    if (!content.trim()) return;
    try {
      await createPost.mutateAsync(content.trim());
      setContent("");
      setFocused(false);
      toast.success("Post shared!");
    } catch {
      toast.error("Failed to post. Please try again.");
    }
  }

  return (
    <div className="bg-card rounded-xl shadow-card p-4">
      <div className="flex gap-3">
        <Avatar className="h-10 w-10 flex-shrink-0">
          <AvatarFallback
            style={{ backgroundColor: "oklch(0.52 0.22 255)", color: "white" }}
          >
            {getInitials(displayName || "Me")}
          </AvatarFallback>
        </Avatar>
        <form onSubmit={handleSubmit} className="flex-1">
          <Textarea
            data-ocid="feed.create_post_textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setFocused(true)}
            placeholder={`What's on your mind, ${displayName || "there"}?`}
            className="resize-none rounded-full min-h-0 h-10 py-2 bg-muted/60 border-0 focus-visible:ring-1 text-sm transition-all duration-200"
            style={{
              minHeight: focused ? "80px" : "40px",
              borderRadius: focused ? "12px" : "9999px",
            }}
            rows={focused ? 3 : 1}
          />
          {focused && (
            <>
              <Separator className="my-3" />
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  <button
                    type="button"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-green-600 hover:bg-green-50 transition-colors"
                  >
                    <Image className="h-4 w-4" />
                    Photo/Video
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-yellow-500 hover:bg-yellow-50 transition-colors"
                  >
                    <Smile className="h-4 w-4" />
                    Feeling
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <Video className="h-4 w-4" />
                    Live
                  </button>
                </div>
                <Button
                  data-ocid="feed.create_post_button"
                  type="submit"
                  size="sm"
                  disabled={!content.trim() || createPost.isPending}
                  className="rounded-lg"
                >
                  {createPost.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Post"
                  )}
                </Button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
