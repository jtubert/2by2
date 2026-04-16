"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface FeedCardPhoto {
  id: string;
  state: string;
  imageHalfUrl: string;
  imageFullUrl: string;
  locationHalfStr?: string;
  locationFullStr?: string;
  user: { id: string; username: string; avatarUrl: string };
  userFull?: { id: string; username: string; avatarUrl: string } | null;
  _count: { likes: number; comments: number };
  likedByMe?: boolean;
}

export default function FeedCard({ photo }: { photo: FeedCardPhoto }) {
  const router = useRouter();
  const [liked, setLiked] = useState(photo.likedByMe || false);
  const [likeCount, setLikeCount] = useState(photo._count.likes);
  const [showMap, setShowMap] = useState(false);

  const imageUrl =
    photo.state === "full" && photo.imageFullUrl
      ? photo.imageFullUrl
      : photo.imageHalfUrl;

  async function handleLike() {
    const res = await fetch(`/api/photos/${photo.id}/like`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setLiked(data.liked);
      setLikeCount(data.count);
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this photo?")) return;
    const res = await fetch(`/api/photos/${photo.id}`, { method: "DELETE" });
    if (res.ok) {
      router.refresh();
    }
  }

  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-1.5 px-3 py-2.5">
        <Link href={`/profile/${photo.user.id}`} className="flex items-center gap-2">
          <img
            src={photo.user.avatarUrl}
            alt=""
            className="w-8 h-8 rounded-full object-cover bg-gray-200"
          />
          <span className="text-sm font-medium hover:text-emerald-500 transition-colors">
            {photo.user.username}
          </span>
        </Link>
        {photo.userFull && (
          <>
            <span className="text-sm text-gray-400">&amp;</span>
            <Link href={`/profile/${photo.userFull.id}`} className="flex items-center gap-2">
              <img
                src={photo.userFull.avatarUrl}
                alt=""
                className="w-8 h-8 rounded-full object-cover bg-gray-200"
              />
              <span className="text-sm font-medium hover:text-emerald-500 transition-colors">
                {photo.userFull.username}
              </span>
            </Link>
          </>
        )}
      </div>

      {/* Image */}
      <div className="relative w-full aspect-square bg-gray-200">
        {!showMap ? (
          <Link href={`/photo/${photo.id}`}>
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Photo"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                No image
              </div>
            )}
          </Link>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-700 text-white p-4 text-center whitespace-pre-line text-sm">
            {photo.locationHalfStr && `📍 ${photo.user.username}: ${photo.locationHalfStr}`}
            {photo.locationFullStr && photo.userFull && `\n📍 ${photo.userFull.username}: ${photo.locationFullStr}`}
            {!photo.locationHalfStr && !photo.locationFullStr && "No location shared"}
          </div>
        )}
        {photo.state === "half" && (
          <Link
            href={`/camera?completeId=${photo.id}`}
            className="absolute bottom-2 right-2 bg-emerald-500 text-white text-xs font-semibold px-3 py-1.5 rounded-full"
          >
            Complete this 2by2
          </Link>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center gap-4 px-3 py-2 border-t border-gray-100">
        <button
          onClick={handleLike}
          className={`flex items-center gap-1 text-sm font-medium transition-colors ${
            liked ? "text-pink-500" : "text-gray-500"
          }`}
        >
          <span className="text-lg">{liked ? "♥" : "♡"}</span>
          {likeCount}
        </button>
        <Link
          href={`/photo/${photo.id}`}
          className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
        >
          <span className="text-base">💬</span>
          {photo._count.comments}
        </Link>
        <button
          onClick={() => setShowMap(!showMap)}
          className={`flex items-center text-sm font-medium transition-colors ${
            showMap ? "text-emerald-500" : "text-gray-500"
          }`}
        >
          <span className="text-base">📍</span>
        </button>
        <Link
          href={`/photo/${photo.id}`}
          className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors ml-auto"
        >
          Details
        </Link>
      </div>
    </div>
  );
}
