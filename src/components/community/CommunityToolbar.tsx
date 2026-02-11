import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, TrendingUp, Flame, Clock } from "lucide-react";

export type SortMode = "popular" | "newest" | "hot";

const SORT_OPTIONS: { value: SortMode; label: string; icon: typeof Flame }[] = [
  { value: "popular", label: "Top Rated", icon: TrendingUp },
  { value: "hot", label: "Trending", icon: Flame },
  { value: "newest", label: "Latest", icon: Clock },
];

type Props = {
  search: string;
  setSearch: (s: string) => void;
  sortMode: SortMode;
  setSortMode: (s: SortMode) => void;
};

const CommunityToolbar = ({ search, setSearch, sortMode, setSortMode }: Props) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="relative flex-1 sm:max-w-xs">
      <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder="Search by name, archetype, format…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="h-9 rounded-lg pl-9 text-sm"
      />
    </div>
    <div className="flex gap-1 rounded-xl bg-muted/50 p-1">
      {SORT_OPTIONS.map(({ value, label, icon: Icon }) => (
        <Button
          key={value}
          size="sm"
          variant="ghost"
          className={`h-7 gap-1.5 rounded-lg px-3 text-xs transition-all ${
            sortMode === value
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
          onClick={() => setSortMode(value)}
        >
          <Icon className="h-3 w-3" />
          {label}
        </Button>
      ))}
    </div>
  </div>
);

export default CommunityToolbar;
