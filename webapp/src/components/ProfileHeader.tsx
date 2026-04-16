"use client";
import { useState } from "react";
import Link from "next/link";

interface ProfileHeaderProps {
  user: {
    id: string;
    username: string;
    fullName: string;
    bio: string;
    avatarUrl: string;
    _count: {
      photosStarted: number;
      photosCompleted: number;
      followers: number;
      following: number;
    };
    isFollowing?: boolean;
    isOwnProfile?: boolean;
  };
  onLogout?: () => void;
}

export default function ProfileHeader({ user, onLogout }: ProfileHeaderProps) {
  const [isFollowing, setIsFollowing] = useState(user.isFollowing || false);
  const [followerCount, setFollowerCount] = useState(user._count.followers);

  async function handleFollow() {
    const res = await fetch(`/api/users/${user.id}/follow`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setIsFollowing(data.following);
      setFollowerCount((c) => (data.following ? c + 1 : c - 1));
    }
  }

  const totalPhotos = user._count.photosStarted + user._count.photosCompleted;

  return (
    <div className="bg-white px-5 py-6 text-center border-b border-gray-200">
      <div className="mb-3">
        <img
          src={user.avatarUrl}
          alt={user.username}
          className="w-20 h-20 rounded-full mx-auto object-cover bg-gray-200"
        />
      </div>
      <h3 className="text-xl font-medium mb-1">{user.username}</h3>
      {user.bio && (
        <p className="text-sm text-gray-500 mb-4 max-w-[280px] mx-auto">
          {user.bio}
        </p>
      )}
      <div className="flex justify-center gap-8 mb-4">
        <div className="flex flex-col items-center">
          <span className="text-lg font-semibold">{totalPhotos}</span>
          <span className="text-xs text-gray-500">Photos</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-lg font-semibold">{followerCount}</span>
          <span className="text-xs text-gray-500">Followers</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-lg font-semibold">{user._count.following}</span>
          <span className="text-xs text-gray-500">Following</span>
        </div>
      </div>
      <div className="flex justify-center gap-3">
        {user.isOwnProfile ? (
          <>
            <Link
              href="/profile/edit"
              className="px-6 py-2 rounded-md text-sm font-medium text-white bg-emerald-500 hover:opacity-80 transition-opacity"
            >
              Edit Profile
            </Link>
            {onLogout && (
              <button
                onClick={onLogout}
                className="px-6 py-2 rounded-md text-sm font-medium text-white bg-pink-500 hover:opacity-80 transition-opacity"
              >
                Log Out
              </button>
            )}
          </>
        ) : (
          <button
            onClick={handleFollow}
            className={`px-6 py-2 rounded-md text-sm font-medium text-white transition-opacity hover:opacity-80 ${
              isFollowing ? "bg-gray-500" : "bg-emerald-500"
            }`}
          >
            {isFollowing ? "Following" : "Follow"}
          </button>
        )}
      </div>
    </div>
  );
}
