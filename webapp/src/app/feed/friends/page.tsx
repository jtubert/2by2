import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import NavBar from "@/components/NavBar";
import TabBar from "@/components/TabBar";
import FeedPage from "@/components/FeedPage";

export default async function FriendsFeedPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <>
      <NavBar title="Friends" />
      <main className="pt-[52px] pb-14">
        <FeedPage feedType="friends" />
      </main>
      <TabBar />
    </>
  );
}
