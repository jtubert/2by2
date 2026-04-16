"use client";
import { useState, useEffect } from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import NavBar from "@/components/NavBar";
import TabBar from "@/components/TabBar";
import ProfileHeader from "@/components/ProfileHeader";
import FeedPage from "@/components/FeedPage";

export default function MyProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((data) => {
        if (!data.error) {
          setUser({ ...data, isOwnProfile: true });
        }
      });
  }, []);

  function handleLogout() {
    signOut({ callbackUrl: "/login" });
  }

  if (!user) {
    return (
      <>
        <NavBar title="Profile" />
        <main className="pt-[52px] pb-14 flex justify-center py-20">
          <div className="w-8 h-8 border-3 border-gray-200 border-t-emerald-500 rounded-full animate-spin" />
        </main>
        <TabBar />
      </>
    );
  }

  return (
    <>
      <NavBar title="Profile" />
      <main className="pt-[52px] pb-14">
        <ProfileHeader user={user} onLogout={handleLogout} />
        <FeedPage feedType="user" userId={user.id} />
      </main>
      <TabBar />
    </>
  );
}
