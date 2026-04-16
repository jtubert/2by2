import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: targetId } = await params;
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (currentUser.id === targetId) {
    return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });
  }

  const existing = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: currentUser.id,
        followingId: targetId,
      },
    },
  });

  if (existing) {
    // Unfollow
    await prisma.follow.delete({ where: { id: existing.id } });
    return NextResponse.json({ following: false });
  } else {
    // Follow
    await prisma.follow.create({
      data: {
        followerId: currentUser.id,
        followingId: targetId,
      },
    });

    // Notify
    await prisma.notification.create({
      data: {
        type: "follow",
        content: `${currentUser.username} started following you`,
        userId: targetId,
        byUserId: currentUser.id,
      },
    });

    return NextResponse.json({ following: true });
  }
}
