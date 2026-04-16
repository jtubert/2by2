"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import TabBar from "@/components/TabBar";

export default function PhotoDetailPage() {
  const params = useParams();
  const router = useRouter();
  const photoId = params.id as string;

  const [photo, setPhoto] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [commentText, setCommentText] = useState("");
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    fetch(`/api/photos/${photoId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) return;
        setPhoto(data);
        setComments(data.comments || []);
        setLiked(data.likedByMe || false);
        setLikeCount(data._count?.likes || 0);
      });
  }, [photoId]);

  async function handleLike() {
    const res = await fetch(`/api/photos/${photoId}/like`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setLiked(data.liked);
      setLikeCount(data.count);
    }
  }

  async function handleComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim()) return;
    const res = await fetch(`/api/photos/${photoId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: commentText }),
    });
    if (res.ok) {
      const comment = await res.json();
      setComments((prev) => [...prev, comment]);
      setCommentText("");
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this photo?")) return;
    const res = await fetch(`/api/photos/${photoId}`, { method: "DELETE" });
    if (res.ok) router.push("/");
  }

  if (!photo) {
    return (
      <>
        <NavBar title="Details" showBack />
        <main className="pt-[52px] pb-14 flex justify-center py-20">
          <div className="w-8 h-8 border-3 border-gray-200 border-t-emerald-500 rounded-full animate-spin" />
        </main>
      </>
    );
  }

  const imageUrl = photo.state === "full" && photo.imageFullUrl ? photo.imageFullUrl : photo.imageHalfUrl;

  return (
    <>
      <NavBar
        title="Details"
        showBack
        rightAction={
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: "2by2 Photo", url: window.location.href });
              }
            }}
            className="px-3 py-1.5 bg-emerald-500 text-white text-sm font-medium rounded-md"
          >
            Share
          </button>
        }
      />
      <main className="pt-[52px] pb-20">
        {/* Photo Card */}
        <div className="bg-white">
          {/* Header */}
          <div className="flex items-center gap-1.5 px-3 py-2.5">
            <Link href={`/profile/${photo.user.id}`} className="flex items-center gap-2">
              <img src={photo.user.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover bg-gray-200" />
              <span className="text-sm font-medium">{photo.user.username}</span>
            </Link>
            {photo.userFull && (
              <>
                <span className="text-sm text-gray-400">&amp;</span>
                <Link href={`/profile/${photo.userFull.id}`} className="flex items-center gap-2">
                  <img src={photo.userFull.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover bg-gray-200" />
                  <span className="text-sm font-medium">{photo.userFull.username}</span>
                </Link>
              </>
            )}
          </div>

          {/* Image or Map */}
          <div className="relative w-full aspect-square bg-gray-200">
            {!showMap ? (
              imageUrl ? (
                <img src={imageUrl} alt="Photo" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">No image</div>
              )
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-700 text-white p-4 text-center text-sm whitespace-pre-line">
                {photo.locationHalfStr && `📍 ${photo.user.username}: ${photo.locationHalfStr}`}
                {photo.locationFullStr && photo.userFull && `\n📍 ${photo.userFull.username}: ${photo.locationFullStr}`}
                {!photo.locationHalfStr && !photo.locationFullStr && "No location shared"}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center gap-4 px-3 py-2 border-t border-gray-100">
            <button onClick={handleLike} className={`flex items-center gap-1 text-sm font-medium ${liked ? "text-pink-500" : "text-gray-500"}`}>
              <span className="text-lg">{liked ? "♥" : "♡"}</span> {likeCount}
            </button>
            <span className="flex items-center gap-1 text-sm font-medium text-gray-500">
              <span className="text-base">💬</span> {comments.length}
            </span>
            <button onClick={() => setShowMap(!showMap)} className={`text-sm ${showMap ? "text-emerald-500" : "text-gray-500"}`}>
              📍
            </button>
            <button onClick={handleDelete} className="text-sm text-gray-500 ml-auto">
              🗑
            </button>
          </div>
        </div>

        {/* Likers */}
        {photo.likes && photo.likes.length > 0 && (
          <div className="px-4 py-2.5 bg-white border-b border-gray-200">
            <div className="flex items-center gap-1.5 flex-wrap">
              {photo.likes.map((like: any) => (
                <img key={like.id} src={like.user.avatarUrl} alt={like.user.username} title={like.user.username} className="w-7 h-7 rounded-full object-cover bg-gray-200" />
              ))}
              <span className="text-xs text-gray-500 ml-1">
                {photo.likes.length} like{photo.likes.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        )}

        {/* Comments */}
        <div className="bg-white">
          {comments.map((comment: any) => (
            <div key={comment.id} className="px-4 py-2.5 border-b border-gray-100">
              <div className="flex items-center gap-2 mb-1">
                <img src={comment.user.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover bg-gray-200" />
                <span className="text-sm font-semibold">{comment.user.username}</span>
                <span className="text-xs text-gray-400">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm text-gray-600 pl-10">{comment.text}</p>
            </div>
          ))}
        </div>

        {/* Add Comment */}
        <form onSubmit={handleComment} className="fixed bottom-14 left-1/2 -translate-x-1/2 w-full max-w-[430px] flex gap-2 px-4 py-2.5 bg-white border-t border-gray-200 z-50">
          <input
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 px-3.5 py-2 border border-gray-200 rounded-full text-sm bg-gray-50 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
          <button type="submit" className="px-4 py-2 bg-emerald-500 text-white rounded-full text-sm font-medium hover:opacity-80">
            Send
          </button>
        </form>
      </main>
      <TabBar />
    </>
  );
}
