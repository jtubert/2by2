"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import NavBar from "@/components/NavBar";
import TabBar from "@/components/TabBar";

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setNotifications(data);
        setLoading(false);
      });
  }, []);

  function handleClick(notif: any) {
    if (notif.photoId) {
      router.push(`/photo/${notif.photoId}`);
    } else {
      router.push(`/profile/${notif.byUserId}`);
    }
  }

  return (
    <>
      <NavBar title="Notifications" showBack />
      <main className="pt-[52px] pb-14">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-3 border-gray-200 border-t-emerald-500 rounded-full animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-5xl mb-4 opacity-50">🔔</p>
            <p className="font-medium text-gray-500">No notifications</p>
            <p className="text-sm">You&#39;re all caught up!</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => handleClick(notif)}
              className="flex items-start gap-3 px-4 py-3.5 bg-white border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors"
            >
              <img
                src={notif.byUser.avatarUrl}
                alt=""
                className="w-8 h-8 rounded-full object-cover bg-gray-200 flex-shrink-0 mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900">{notif.content}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(notif.createdAt).toLocaleDateString()}
                </p>
              </div>
              {notif.type === "like" && <span className="text-pink-500">♥</span>}
              {notif.type === "comment" && <span>💬</span>}
              {notif.type === "follow" && <span>👤</span>}
              {notif.type === "complete" && <span>🎨</span>}
            </div>
          ))
        )}
      </main>
      <TabBar />
    </>
  );
}
