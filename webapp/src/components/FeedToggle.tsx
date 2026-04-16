"use client";

interface FeedToggleProps {
  view: "grid" | "feed";
  mode: "single" | "double";
  onViewChange: (view: "grid" | "feed") => void;
  onModeChange: (mode: "single" | "double") => void;
  showModeToggle?: boolean;
}

export default function FeedToggle({
  view,
  mode,
  onViewChange,
  onModeChange,
  showModeToggle = true,
}: FeedToggleProps) {
  return (
    <div className="flex items-center justify-between px-3 py-2.5 bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="flex gap-0.5 bg-gray-100 rounded-md p-0.5">
        <button
          onClick={() => onViewChange("grid")}
          className={`px-3.5 py-1.5 text-xs font-medium rounded transition-all ${
            view === "grid"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-400"
          }`}
        >
          Grid
        </button>
        <button
          onClick={() => onViewChange("feed")}
          className={`px-3.5 py-1.5 text-xs font-medium rounded transition-all ${
            view === "feed"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-400"
          }`}
        >
          Feed
        </button>
      </div>
      {showModeToggle && (
        <div className="flex gap-0.5 bg-gray-100 rounded-md p-0.5">
          <button
            onClick={() => onModeChange("double")}
            className={`px-3.5 py-1.5 text-xs font-medium rounded transition-all ${
              mode === "double"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-400"
            }`}
          >
            Double
          </button>
          <button
            onClick={() => onModeChange("single")}
            className={`px-3.5 py-1.5 text-xs font-medium rounded transition-all ${
              mode === "single"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-400"
            }`}
          >
            Single
          </button>
        </div>
      )}
    </div>
  );
}
