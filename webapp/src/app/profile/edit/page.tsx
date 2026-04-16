"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import NavBar from "@/components/NavBar";
import TabBar from "@/components/TabBar";

export default function EditProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/users/me")
      .then((r) => r.json())
      .then((data) => {
        if (!data.error) {
          setUser(data);
          setUsername(data.username);
          setBio(data.bio || "");
        }
      });
  }, []);

  async function handleSave() {
    setSaving(true);
    setMessage("");

    const res = await fetch("/api/users/me", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, bio }),
    });

    const data = await res.json();
    setSaving(false);

    if (res.ok) {
      setMessage("Profile saved successfully!");
      setTimeout(() => router.back(), 1000);
    } else {
      setMessage(data.error || "Failed to save profile");
    }
  }

  if (!user) {
    return (
      <>
        <NavBar title="Edit Profile" showBack />
        <main className="pt-[52px] pb-14 flex justify-center py-20">
          <div className="w-8 h-8 border-3 border-gray-200 border-t-emerald-500 rounded-full animate-spin" />
        </main>
        <TabBar />
      </>
    );
  }

  return (
    <>
      <NavBar title="Edit Profile" showBack />
      <main className="pt-[52px] pb-14">
        <div className="px-5 py-6">
          <div className="text-center mb-6">
            <img src={user.avatarUrl} alt="" className="w-20 h-20 rounded-full mx-auto object-cover bg-gray-200" />
          </div>

          <div className="mb-5">
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Name</label>
            <input value={user.fullName} readOnly className="w-full px-3.5 py-2.5 border border-gray-200 rounded-md text-sm bg-gray-50 text-gray-500" />
          </div>

          <div className="mb-5">
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Email</label>
            <input value={user.email} readOnly className="w-full px-3.5 py-2.5 border border-gray-200 rounded-md text-sm bg-gray-50 text-gray-500" />
          </div>

          <div className="mb-5">
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={30}
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-md text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="mb-5">
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={100}
              placeholder="Tell us about yourself..."
              className="w-full px-3.5 py-2.5 border border-gray-200 rounded-md text-sm min-h-[80px] resize-y focus:border-emerald-500 focus:outline-none"
            />
            <span className="block text-right text-xs text-gray-400 mt-1">{bio.length}/100</span>
          </div>

          {message && (
            <p className={`text-sm text-center mb-4 ${message.includes("success") ? "text-emerald-500" : "text-pink-500"}`}>
              {message}
            </p>
          )}

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-2.5 rounded-md text-sm font-medium text-white bg-emerald-500 hover:opacity-80 transition-opacity disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </main>
      <TabBar />
    </>
  );
}
