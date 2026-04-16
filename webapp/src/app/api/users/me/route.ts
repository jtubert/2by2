import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const fullUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      username: true,
      fullName: true,
      bio: true,
      email: true,
      avatarUrl: true,
      _count: {
        select: {
          photosStarted: true,
          photosCompleted: true,
          followers: true,
          following: true,
        },
      },
    },
  });

  return NextResponse.json(fullUser);
}

export async function PUT(req: NextRequest) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { username, bio } = await req.json();

  if (username && username !== currentUser.username) {
    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
      return NextResponse.json(
        { error: `${username} is already taken` },
        { status: 400 }
      );
    }
  }

  const updated = await prisma.user.update({
    where: { id: currentUser.id },
    data: {
      ...(username ? { username } : {}),
      ...(bio !== undefined ? { bio } : {}),
    },
    select: {
      id: true,
      username: true,
      fullName: true,
      bio: true,
      avatarUrl: true,
    },
  });

  return NextResponse.json(updated);
}
