import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: photoId } = await params;
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const existing = await prisma.like.findUnique({
    where: { photoId_userId: { photoId, userId: currentUser.id } },
  });

  if (existing) {
    // Unlike
    await prisma.like.delete({ where: { id: existing.id } });
    const count = await prisma.like.count({ where: { photoId } });
    return NextResponse.json({ liked: false, count });
  } else {
    // Like
    await prisma.like.create({
      data: { photoId, userId: currentUser.id },
    });
    const count = await prisma.like.count({ where: { photoId } });

    // Notify photo owner
    const photo = await prisma.photo.findUnique({ where: { id: photoId } });
    if (photo && photo.userId !== currentUser.id) {
      await prisma.notification.create({
        data: {
          type: "like",
          content: `${currentUser.username} liked your photo`,
          photoId,
          userId: photo.userId,
          byUserId: currentUser.id,
        },
      });
    }

    return NextResponse.json({ liked: true, count });
  }
}
