"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface NavBarProps {
  title: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
}

export default function NavBar({ title, showBack, rightAction }: NavBarProps) {
  const router = useRouter();
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.ok ? r.json() : [])
      .then((data) => setNotifCount(Array.isArray(data) ? data.length : 0))
      .catch(() => {});
  }, []);

  return (
    <header className="fixed top-0 w-full max-w-[430px] h-[52px] bg-white flex items-center justify-center px-3 z-50 border-b border-gray-200">
      {showBack && (
        <button
          onClick={() => router.back()}
          className="absolute left-2 text-2xl text-gray-500 p-2"
        >
          &larr;
        </button>
      )}
      <h2 className="text-lg font-medium text-gray-900 uppercase tracking-wider">
        {title}
      </h2>
      <div className="absolute right-2">
        {rightAction}
        {!rightAction && notifCount > 0 && (
          <button
            onClick={() => router.push("/notifications")}
            className="p-2"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-pink-500 text-white text-xs font-semibold">
              {notifCount > 9 ? "9+" : notifCount}
            </span>
          </button>
        )}
      </div>
    </header>
  );
}
