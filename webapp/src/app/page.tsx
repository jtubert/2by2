import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import NavBar from "@/components/NavBar";
import TabBar from "@/components/TabBar";
import FeedPage from "@/components/FeedPage";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <>
      <NavBar title="2by2" />
      <main className="pt-[52px] pb-14">
        <FeedPage feedType="popular" showModeToggle={false} />
      </main>
      <TabBar />
    </>
  );
}
