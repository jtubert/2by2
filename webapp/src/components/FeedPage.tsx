"use client";
import { useState, useEffect, useCallback } from "react";
import FeedCard from "./FeedCard";
import ThumbGrid from "./ThumbGrid";
import FeedToggle from "./FeedToggle";

interface FeedPageProps {
  feedType: string;
  userId?: string;
  showModeToggle?: boolean;
}

export default function FeedPage({ feedType, userId, showModeToggle = true }: FeedPageProps) {
  const [view, setView] = useState<"grid" | "feed">("grid");
  const [mode, setMode] = useState<"single" | "double">("double");
  const [photos, setPhotos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPhotos = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ feed: feedType, mode });
    if (userId) params.set("userId", userId);
    const res = await fetch(`/api/photos?${params}`);
    if (res.ok) {
      const data = await res.json();
      setPhotos(data);
    }
    setLoading(false);
  }, [feedType, mode, userId]);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  return (
    <div>
      <FeedToggle
        view={view}
        mode={mode}
        onViewChange={setView}
        onModeChange={(m) => { setMode(m); }}
        showModeToggle={showModeToggle}
      />
      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-8 h-8 border-3 border-gray-200 border-t-emerald-500 rounded-full animate-spin" />
        </div>
      ) : view === "grid" ? (
        <ThumbGrid photos={photos} />
      ) : (
        <div className="flex flex-col gap-3 p-3">
          {photos.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-5xl mb-4 opacity-50">📷</p>
              <p className="font-medium text-gray-500">No photos yet</p>
            </div>
          ) : (
            photos.map((photo: any) => (
              <FeedCard key={photo.id} photo={photo} />
            ))
          )}
        </div>
      )}
    </div>
  );
}
