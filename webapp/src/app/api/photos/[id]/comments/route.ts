import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: photoId } = await params;
  const comments = await prisma.comment.findMany({
    where: { photoId },
    include: {
      user: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(comments);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: photoId } = await params;
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { text } = await req.json();
  if (!text?.trim()) {
    return NextResponse.json({ error: "Comment cannot be empty" }, { status: 400 });
  }

  const comment = await prisma.comment.create({
    data: {
      text: text.trim(),
      photoId,
      userId: currentUser.id,
    },
    include: {
      user: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
    },
  });

  // Notify photo owner
  const photo = await prisma.photo.findUnique({ where: { id: photoId } });
  if (photo && photo.userId !== currentUser.id) {
    await prisma.notification.create({
      data: {
        type: "comment",
        content: `${currentUser.username} commented on your photo`,
        photoId,
        userId: photo.userId,
        byUserId: currentUser.id,
      },
    });
  }

  return NextResponse.json(comment);
}
