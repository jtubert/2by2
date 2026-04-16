"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Popular", icon: "★" },
  { href: "/feed/public", label: "Public", icon: "🌐" },
  { href: "/camera", label: "", icon: "📷", isCamera: true },
  { href: "/feed/friends", label: "Friends", icon: "👥" },
  { href: "/profile", label: "Profile", icon: "👤" },
];

export default function TabBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 w-full max-w-[430px] h-14 bg-white flex items-center justify-around border-t border-gray-200 z-50 pb-[env(safe-area-inset-bottom)]">
      {tabs.map((tab) => {
        const isActive =
          tab.href === "/"
            ? pathname === "/"
            : pathname.startsWith(tab.href);

        if (tab.isCamera) {
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="relative -mt-4"
            >
              <span className="flex items-center justify-center w-[50px] h-[50px] rounded-full bg-pink-500 text-white text-2xl shadow-lg shadow-pink-500/40">
                {tab.icon}
              </span>
            </Link>
          );
        }

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs transition-colors ${
              isActive ? "text-gray-900" : "text-gray-400"
            }`}
          >
            <span className="text-[22px]">{tab.icon}</span>
            <span className="text-[10px] font-medium">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
