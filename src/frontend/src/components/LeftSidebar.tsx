import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Bell,
  Bookmark,
  Flag,
  Home,
  MonitorPlay,
  Settings,
  ShoppingBag,
  Users,
} from "lucide-react";

interface LeftSidebarProps {
  displayName: string;
  principal: string;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const NAV_ITEMS = [
  { icon: Home, label: "Home", ocid: "nav.home_link", active: true },
  { icon: Users, label: "Friends", ocid: "nav.friends_link" },
  { icon: MonitorPlay, label: "Watch", ocid: "nav.watch_link" },
  { icon: ShoppingBag, label: "Marketplace", ocid: "nav.marketplace_link" },
  { icon: Flag, label: "Groups", ocid: "nav.groups_link" },
  { icon: Bell, label: "Notifications", ocid: "nav.notifications_link" },
  { icon: Bookmark, label: "Saved", ocid: "nav.saved_link" },
  { icon: Settings, label: "Settings", ocid: "nav.settings_link" },
];

export function LeftSidebar({ displayName, principal }: LeftSidebarProps) {
  const name = displayName || `${principal.slice(0, 8)}...`;

  return (
    <nav className="sticky top-16 flex flex-col gap-1 py-2">
      {/* Profile link */}
      <button
        type="button"
        data-ocid="nav.profile_link"
        className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-accent transition-colors w-full text-left"
      >
        <Avatar className="h-9 w-9">
          <AvatarFallback
            style={{
              backgroundColor: "oklch(0.52 0.22 255)",
              color: "white",
              fontSize: "12px",
            }}
          >
            {getInitials(name)}
          </AvatarFallback>
        </Avatar>
        <span className="font-semibold text-sm text-foreground truncate">
          {name}
        </span>
      </button>

      <div className="h-px bg-border mx-3 my-1" />

      {NAV_ITEMS.map((item) => (
        <button
          key={item.ocid}
          type="button"
          data-ocid={item.ocid}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors w-full text-left ${
            item.active
              ? "bg-primary/10 text-primary font-semibold"
              : "hover:bg-accent text-foreground font-medium"
          }`}
        >
          <item.icon
            className={`h-5 w-5 ${item.active ? "text-primary" : "text-foreground/70"}`}
          />
          <span className="text-sm">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
