"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import NavBar from "@/components/NavBar";
import TabBar from "@/components/TabBar";
import ProfileHeader from "@/components/ProfileHeader";
import FeedPage from "@/components/FeedPage";

export default function UserProfilePage() {
  const params = useParams();
  const userId = params.id as string;
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/users/${userId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.error) setUser(data);
      });
  }, [userId]);

  if (!user) {
    return (
      <>
        <NavBar title="" showBack />
        <main className="pt-[52px] pb-14 flex justify-center py-20">
          <div className="w-8 h-8 border-3 border-gray-200 border-t-emerald-500 rounded-full animate-spin" />
        </main>
        <TabBar />
      </>
    );
  }

  return (
    <>
      <NavBar title={user.fullName?.toUpperCase() || user.username} showBack />
      <main className="pt-[52px] pb-14">
        <ProfileHeader user={user} />
        <FeedPage feedType="user" userId={userId} showModeToggle />
      </main>
      <TabBar />
    </>
  );
}
