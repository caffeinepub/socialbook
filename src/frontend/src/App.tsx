import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Loader2, LogOut, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { CreatePost } from "./components/CreatePost";
import { LeftSidebar } from "./components/LeftSidebar";
import { PostCard } from "./components/PostCard";
import { RightSidebar } from "./components/RightSidebar";
import { SetupProfile } from "./components/SetupProfile";
import { Stories } from "./components/Stories";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useGetAllPosts, useGetUserProfile } from "./hooks/useQueries";

const SEED_POSTS = [
  {
    id: 999n,
    content:
      "Just hiked to the summit of Mount Tamalpais at sunrise 🌅 The view was absolutely breathtaking — worth every early alarm. Anyone else up for the next trek?",
    author: "Maria Santos",
    likeCount: 47n,
    timestamp: BigInt(Date.now() - 2 * 60 * 60 * 1000) * 1_000_000n,
  },
  {
    id: 998n,
    content:
      "Finally finished my open-source project: a real-time collaborative code editor built with WebSockets and React. Drop a ⭐ if you want the GitHub link!",
    author: "Alex Chen",
    likeCount: 132n,
    timestamp: BigInt(Date.now() - 5 * 60 * 60 * 1000) * 1_000_000n,
  },
  {
    id: 997n,
    content:
      "Hot take: the best coffee in the city is still from that tiny corner shop on 3rd Ave. No queues, no pretentious menu — just perfect espresso every single time ☕",
    author: "Jordan Lee",
    likeCount: 28n,
    timestamp: BigInt(Date.now() - 1 * 24 * 60 * 60 * 1000) * 1_000_000n,
  },
];

export default function App() {
  const { login, clear, loginStatus, identity, isInitializing } =
    useInternetIdentity();
  const isAuthenticated = !!identity;
  const principal = identity?.getPrincipal().toString() ?? "";

  const { data: userProfile, isLoading: profileLoading } = useGetUserProfile();
  const { data: backendPosts = [], isLoading: postsLoading } = useGetAllPosts();

  const [profileSetupDone, setProfileSetupDone] = useState(false);

  const displayName =
    userProfile?.displayName ||
    (isAuthenticated ? principal.slice(0, 10) : "Guest");

  const needsProfileSetup =
    isAuthenticated &&
    !profileLoading &&
    !userProfile?.displayName &&
    !profileSetupDone;

  // Merge seed posts with backend posts, deduplicate
  const backendIds = new Set(backendPosts.map((p) => p.id.toString()));
  const seedPosts = SEED_POSTS.filter((p) => !backendIds.has(p.id.toString()));
  const allPosts = [...backendPosts, ...seedPosts].sort((a, b) =>
    Number(b.timestamp - a.timestamp),
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-card border-b border-border shadow-xs">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="h-9 w-9 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "oklch(0.52 0.22 255)" }}
            >
              <Users className="h-5 w-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-foreground tracking-tight">
              SocialBook
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isInitializing ? (
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            ) : isAuthenticated ? (
              <>
                <span className="hidden sm:block text-sm text-muted-foreground truncate max-w-[120px]">
                  {displayName}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clear}
                  data-ocid="nav.logout_button"
                  className="gap-1.5"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                onClick={login}
                data-ocid="nav.login_button"
                disabled={loginStatus === "logging-in"}
                className="gap-1.5"
              >
                {loginStatus === "logging-in" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : null}
                Log in
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main layout */}
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_240px] gap-4">
          {/* Left Sidebar */}
          <div className="hidden lg:block">
            <LeftSidebar displayName={displayName} principal={principal} />
          </div>

          {/* Center Feed */}
          <main className="max-w-[680px] w-full mx-auto space-y-4">
            <Stories />

            <CreatePost
              displayName={displayName}
              isAuthenticated={isAuthenticated}
              onLoginPrompt={login}
            />

            {postsLoading && backendPosts.length === 0 ? (
              <div
                data-ocid="feed.loading_state"
                className="flex justify-center py-8"
              >
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <motion.div
                className="space-y-4"
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: {},
                  visible: { transition: { staggerChildren: 0.07 } },
                }}
              >
                {allPosts.length === 0 ? (
                  <div
                    data-ocid="feed.empty_state"
                    className="bg-card rounded-xl shadow-card p-10 text-center"
                  >
                    <p className="text-muted-foreground text-sm">
                      No posts yet. Be the first to share!
                    </p>
                  </div>
                ) : (
                  allPosts.map((post, i) => (
                    <PostCard
                      key={post.id.toString()}
                      post={post}
                      index={i}
                      displayName={displayName}
                      isAuthenticated={isAuthenticated}
                    />
                  ))
                )}
              </motion.div>
            )}
          </main>

          {/* Right Sidebar */}
          <div className="hidden lg:block">
            <RightSidebar />
          </div>
        </div>
      </div>

      {/* Profile Setup Modal */}
      {needsProfileSetup && (
        <SetupProfile onComplete={() => setProfileSetupDone(true)} />
      )}

      <Toaster position="bottom-right" richColors />
    </div>
  );
}
