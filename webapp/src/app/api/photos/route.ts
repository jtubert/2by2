import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

const photoInclude = {
  user: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
  userFull: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
  _count: { select: { likes: true, comments: true } },
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const feed = searchParams.get("feed") || "popular";
  const mode = searchParams.get("mode") || "double";
  const userId = searchParams.get("userId");
  const take = parseInt(searchParams.get("take") || "30");
  const skip = parseInt(searchParams.get("skip") || "0");

  const currentUser = await getCurrentUser();
  const state = mode === "single" ? "half" : "full";

  let where: Record<string, unknown> = {};

  switch (feed) {
    case "popular":
      where = { state: "full", featured: true };
      break;
    case "public":
      where = { state };
      break;
    case "friends": {
      if (!currentUser) return NextResponse.json([]);
      const followingIds = await prisma.follow.findMany({
        where: { followerId: currentUser.id },
        select: { followingId: true },
      });
      const ids = followingIds.map((f) => f.followingId);
      where = {
        state,
        OR: [{ userId: { in: ids } }, { userFullId: { in: ids } }],
      };
      break;
    }
    case "user": {
      const uid = userId || currentUser?.id;
      if (!uid) return NextResponse.json([]);
      where = {
        state,
        OR: [{ userId: uid }, { userFullId: uid }],
      };
      break;
    }
    case "half-available":
      where = {
        state: "half",
        ...(currentUser ? { userId: { not: currentUser.id } } : {}),
      };
      break;
  }

  const photos = await prisma.photo.findMany({
    where,
    include: photoInclude,
    orderBy: { createdAt: "desc" },
    take,
    skip,
  });

  // Check if current user liked each photo
  if (currentUser) {
    const photoIds = photos.map((p) => p.id);
    const myLikes = await prisma.like.findMany({
      where: { userId: currentUser.id, photoId: { in: photoIds } },
      select: { photoId: true },
    });
    const likedIds = new Set(myLikes.map((l) => l.photoId));
    const photosWithLikeStatus = photos.map((p) => ({
      ...p,
      likedByMe: likedIds.has(p.id),
    }));
    return NextResponse.json(photosWithLikeStatus);
  }

  return NextResponse.json(photos);
}
