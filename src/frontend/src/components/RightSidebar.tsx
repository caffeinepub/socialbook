import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";

const SUGGESTIONS = [
  { id: 1, name: "Keanu Rivera", mutual: 12, color: "oklch(0.55 0.2 140)" },
  { id: 2, name: "Sofia Okonkwo", mutual: 5, color: "oklch(0.6 0.22 30)" },
  { id: 3, name: "Liam Zhang", mutual: 8, color: "oklch(0.55 0.22 310)" },
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function RightSidebar() {
  return (
    <aside className="sticky top-16 py-2">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-foreground px-2 pb-1">
          People You May Know
        </h3>
        {SUGGESTIONS.map((person) => (
          <div
            key={person.id}
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-accent transition-colors"
          >
            <Avatar className="h-10 w-10 flex-shrink-0">
              <AvatarFallback
                style={{
                  backgroundColor: person.color,
                  color: "white",
                  fontSize: "12px",
                }}
              >
                {getInitials(person.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {person.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {person.mutual} mutual friends
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              className="flex-shrink-0 h-8 text-xs gap-1.5 rounded-lg"
              onClick={() =>
                toast.success(`Friend request sent to ${person.name}!`)
              }
            >
              <UserPlus className="h-3.5 w-3.5" />
              Add
            </Button>
          </div>
        ))}
      </div>

      <div className="mt-6 px-2">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            Built with ❤️ using caffeine.ai
          </a>
        </p>
      </div>
    </aside>
  );
}
