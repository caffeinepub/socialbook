import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSaveProfile } from "@/hooks/useQueries";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface SetupProfileProps {
  onComplete: () => void;
}

export function SetupProfile({ onComplete }: SetupProfileProps) {
  const [name, setName] = useState("");
  const saveProfile = useSaveProfile();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await saveProfile.mutateAsync({ displayName: name.trim(), bio: "" });
      toast.success("Profile saved!");
      onComplete();
    } catch {
      toast.error("Failed to save profile.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="bg-card rounded-2xl shadow-xl p-8 w-full max-w-sm mx-4">
        <h2 className="font-display text-2xl font-bold text-foreground mb-1">
          Welcome!
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          Choose a display name to get started.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              data-ocid="profile.input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Johnson"
              autoFocus
            />
          </div>
          <Button
            data-ocid="profile.submit_button"
            type="submit"
            className="w-full"
            disabled={!name.trim() || saveProfile.isPending}
          >
            {saveProfile.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Continue to SocialBook"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
