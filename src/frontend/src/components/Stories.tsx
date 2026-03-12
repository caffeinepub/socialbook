import { Plus } from "lucide-react";

const STORIES = [
  { id: 1, name: "Maria Santos", color: "oklch(0.6 0.22 30)", emoji: "🌅" },
  { id: 2, name: "Alex Chen", color: "oklch(0.55 0.22 310)", emoji: "🎸" },
  { id: 3, name: "Jordan Lee", color: "oklch(0.55 0.2 140)", emoji: "🏔️" },
  { id: 4, name: "Priya Nair", color: "oklch(0.58 0.2 200)", emoji: "✨" },
  { id: 5, name: "Tom Walsh", color: "oklch(0.52 0.22 255)", emoji: "🎨" },
];

export function Stories() {
  return (
    <div className="bg-card rounded-xl shadow-card p-4">
      <div className="flex gap-3 overflow-x-auto pb-1">
        {/* Create story */}
        <div className="flex-shrink-0 flex flex-col items-center gap-1.5 cursor-pointer">
          <div
            className="relative h-[100px] w-[66px] rounded-xl overflow-hidden"
            style={{ background: "oklch(0.94 0.02 255)" }}
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to bottom, oklch(0.94 0.02 255) 60%, oklch(0.85 0.04 255))",
              }}
            />
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full border-4 border-card"
                style={{ backgroundColor: "oklch(0.52 0.22 255)" }}
              >
                <Plus className="h-4 w-4 text-white" />
              </div>
            </div>
          </div>
          <span className="text-xs font-medium text-foreground text-center w-16 truncate">
            Create Story
          </span>
        </div>

        {STORIES.map((story) => (
          <div
            key={story.id}
            className="flex-shrink-0 flex flex-col items-center gap-1.5 cursor-pointer"
          >
            <div className="story-ring">
              <div
                className="h-[100px] w-[66px] rounded-xl overflow-hidden flex items-center justify-center text-3xl"
                style={{ background: story.color }}
              >
                {story.emoji}
              </div>
            </div>
            <span className="text-xs font-medium text-foreground text-center w-16 truncate">
              {story.name.split(" ")[0]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
