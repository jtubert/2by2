"use client";
import Link from "next/link";

interface ThumbPhoto {
  id: string;
  state: string;
  imageHalfUrl: string;
  imageFullUrl: string;
}

export default function ThumbGrid({ photos }: { photos: ThumbPhoto[] }) {
  if (photos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-400">
        <span className="text-5xl mb-4 opacity-50">📷</span>
        <p className="text-lg font-medium text-gray-500">No photos yet</p>
        <p className="text-sm">Be the first to share!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-0.5 p-0.5">
      {photos.map((photo) => {
        const imageUrl =
          photo.state === "full" && photo.imageFullUrl
            ? photo.imageFullUrl
            : photo.imageHalfUrl;

        return (
          <Link
            key={photo.id}
            href={
              photo.state === "half"
                ? `/camera?completeId=${photo.id}`
                : `/photo/${photo.id}`
            }
            className="relative aspect-square overflow-hidden bg-gray-200 group"
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt=""
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-2xl">
                📷
              </div>
            )}
            {photo.state === "half" && (
              <div className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-pink-500 border-2 border-white" />
            )}
          </Link>
        );
      })}
    </div>
  );
}
