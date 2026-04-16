import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const currentUser = await getCurrentUser();

  const photo = await prisma.photo.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
      userFull: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
      likes: {
        include: {
          user: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
        },
      },
      comments: {
        include: {
          user: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
        },
        orderBy: { createdAt: "asc" },
      },
      _count: { select: { likes: true, comments: true } },
    },
  });

  if (!photo) {
    return NextResponse.json({ error: "Photo not found" }, { status: 404 });
  }

  const likedByMe = currentUser
    ? photo.likes.some((l) => l.userId === currentUser.id)
    : false;

  return NextResponse.json({ ...photo, likedByMe });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const photo = await prisma.photo.findUnique({ where: { id } });
  if (!photo) {
    return NextResponse.json({ error: "Photo not found" }, { status: 404 });
  }

  if (photo.userId !== currentUser.id && photo.userFullId !== currentUser.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.photo.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
